/**
 * New lead automation: when an Opportunity is created, set the first-call SLA
 * deadline from the active Call Policy and create a "First call" task on the
 * lead. Skips opportunities that aren't cold leads (e.g. a Calendly booking that
 * starts at Consultation booked). Idempotent: it no-ops once firstCallDueAt is set.
 *
 * Runs with the application role (see src/default-role.ts).
 */

import { defineLogicFunction, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordCreateEvent } from 'twenty-sdk/logic-function';

import { FIRST_CALL_TASK_TITLE, LEAD_CREATED_LOGIC_FUNCTION_UID } from 'src/constants/m1-automation-identifiers';
import { LakhiStage } from 'src/constants/m1-identifiers';
import { computeFirstCallDueAt, parseCallPolicy } from 'src/logic-functions/lib/call-policy';
import {
  appClient,
  createTaskForOpportunity,
  getActiveCallPolicy,
  getOpportunity,
  openTaskTitlesForOpportunity,
  updateOpportunity,
} from 'src/logic-functions/lib/twenty-client';

type OpportunityCreated = {
  id?: string;
  name?: string | null;
  lakhiStage?: string | null;
  firstCallDueAt?: string | null;
  createdAt?: string | null;
};

export default defineLogicFunction({
  universalIdentifier: LEAD_CREATED_LOGIC_FUNCTION_UID,
  name: 'lead-created',
  description: 'On new Opportunity: set the first-call SLA and create the First call task per the active Call Policy.',
  timeoutSeconds: 15,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    action: 'created',
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordCreateEvent<OpportunityCreated>>) => {
    const after = event.properties?.after;
    const opportunityId = event.recordId ?? after?.id;
    if (!opportunityId) {
      return { skipped: 'no opportunity id' };
    }

    try {
      const client = appClient();
      const opp = await getOpportunity(client, opportunityId);
      if (!opp) {
        return { skipped: 'opportunity not found' };
      }

      const stage: string | null = opp.lakhiStage ?? after?.lakhiStage ?? null;
      const isColdLead = stage === null || stage === LakhiStage.NEW_LEAD || stage === LakhiStage.COLD_CALL;
      if (!isColdLead) {
        return { skipped: `stage ${stage} is not a cold lead` };
      }

      // Idempotent guard: first-call SLA already computed => we have already run.
      if (opp.firstCallDueAt) {
        return { skipped: 'firstCallDueAt already set' };
      }

      const policy = parseCallPolicy(await getActiveCallPolicy(client));
      const createdAt = opp.createdAt ? new Date(opp.createdAt) : new Date();
      const dueAt = computeFirstCallDueAt(createdAt, policy).toISOString();

      await updateOpportunity(client, opportunityId, {
        firstCallDueAt: dueAt,
        lakhiStage: stage ?? LakhiStage.NEW_LEAD,
      });

      const existingTitles = await openTaskTitlesForOpportunity(client, opportunityId);
      if (!existingTitles.some((t) => t.startsWith(FIRST_CALL_TASK_TITLE))) {
        await createTaskForOpportunity(client, opportunityId, {
          title: `${FIRST_CALL_TASK_TITLE} — ${opp.name ?? 'lead'}`,
          dueAt,
        });
      }

      return { opportunityId, firstCallDueAt: dueAt };
    } catch (err) {
      console.error('[lead-created] error for opportunity', opportunityId, err instanceof Error ? err.message : String(err));
      throw err; // let Twenty retry the logic function
    }
  },
});
