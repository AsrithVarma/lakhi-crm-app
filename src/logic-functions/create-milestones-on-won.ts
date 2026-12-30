/**
 * M3 — Payment milestones on Won.
 *
 * When an Opportunity is Won (or in Execution) with a booked value, create its
 * Payment Milestones from the matching Milestone Template. Names, percentages
 * and triggers are DATA held in the template records.
 *
 * Idempotent: if the opportunity already has any payment milestone, the function
 * no-ops. Runs with the application role (see src/default-role.ts).
 */

import { defineLogicFunction, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordUpdateEvent } from 'twenty-sdk/logic-function';

import {
  OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
  OPPORTUNITY_WON_VALUE_FIELD_UID,
} from 'src/constants/m1-identifiers';
import { CREATE_MILESTONES_ON_WON_LOGIC_FUNCTION_UID } from 'src/constants/m4-automation-identifiers';
import {
  countPaymentMilestones,
  createPaymentMilestone,
  getOpportunityForMilestones,
  resolveMilestoneTemplate,
} from 'src/logic-functions/lib/milestone-client';
import { composeMilestones, shouldCreateMilestones } from 'src/logic-functions/lib/milestone-compose';
import { appClient } from 'src/logic-functions/lib/twenty-client';

type OpportunityUpdated = { id?: string };

/** Tolerance when checking that a template's percentages add up to 100. */
const PERCENT_SUM_EPSILON = 0.01;

export default defineLogicFunction({
  universalIdentifier: CREATE_MILESTONES_ON_WON_LOGIC_FUNCTION_UID,
  name: 'create-milestones-on-won',
  description:
    'On Opportunity Won/Execution with a won value: create the Payment Milestones from the matching Milestone Template.',
  timeoutSeconds: 30,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    action: 'updated',
    // Only stage/value changes can make a deal eligible. Without this filter any
    // other edit right after Won (e.g. auto-plan-on-won setting the handover
    // date) runs concurrently, both runs see no milestones, and both create them.
    watchedFieldUniversalIdentifiers: [OPPORTUNITY_LAKHI_STAGE_FIELD_UID, OPPORTUNITY_WON_VALUE_FIELD_UID],
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordUpdateEvent<OpportunityUpdated>>) => {
    const after = event.properties?.after;
    const opportunityId = event.recordId ?? after?.id;
    if (!opportunityId) {
      return { skipped: 'no opportunity id' };
    }

    try {
      const client = appClient();
      const opp = await getOpportunityForMilestones(client, opportunityId);
      if (!opp) {
        return { skipped: 'opportunity not found' };
      }

      const existingCount = await countPaymentMilestones(client, opportunityId);
      if (
        !shouldCreateMilestones({
          stage: opp.lakhiStage,
          existingCount,
          wonValueInr: opp.wonValueInr,
        })
      ) {
        const reason =
          existingCount > 0
            ? 'payment milestones already exist'
            : !((opp.wonValueInr ?? 0) > 0)
              ? 'no positive won value'
              : `stage ${opp.lakhiStage} is not Won/Execution`;
        return { skipped: reason };
      }

      const template = await resolveMilestoneTemplate(client, { projectType: opp.projectType });
      if (!template) {
        console.warn('[create-milestones-on-won] no active milestone template', opportunityId);
        return { skipped: 'no active milestone template' };
      }

      // The last milestone absorbs the rounding remainder, so a template that
      // doesn't add up to 100 yields a wrong last amount. Warn, don't block.
      const percentSum = template.lines.reduce((sum, l) => sum + (l.percentage ?? 0), 0);
      if (Math.abs(percentSum - 100) > PERCENT_SUM_EPSILON) {
        console.warn(
          `[create-milestones-on-won] template ${template.id} percentages sum to ${percentSum}, not 100`,
          opportunityId,
        );
      }

      const milestones = composeMilestones(template.lines, opp.wonValueInr!);
      let created = 0;
      for (const milestone of milestones) {
        const id = await createPaymentMilestone(client, opportunityId, milestone);
        if (id) created += 1;
      }

      return { opportunityId, templateId: template.id, created };
    } catch (err) {
      console.error(
        '[create-milestones-on-won] error for opportunity',
        opportunityId,
        err instanceof Error ? err.message : String(err),
      );
      throw err; // let Twenty retry the logic function
    }
  },
});
