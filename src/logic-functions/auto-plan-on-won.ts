/**
 * M4 — Auto-plan on Won.
 *
 * When an Opportunity moves to Won (or Execution), build the project's task plan
 * from its Project Plan Template: one Task per template phase (due = kick-off +
 * phase dayEnd), set the planned handover date and the current phase.
 *
 * Template selection (all DATA-driven):
 *   1. the Opportunity's explicitly linked Project Plan Template, else
 *   2. an active template matching the Opportunity's project type, else
 *   3. the active full-home default template.
 *
 * Idempotent AND concurrency-safe: the durable guard is "no live plan tasks
 * exist" (so deleting the plan and re-Winning repairs, while a partial delete
 * does not re-create — replacing the old plannedHandoverDate flag, which never
 * repaired), and an atomic claim on the Opportunity serialises two
 * near-simultaneous Won events so only one builds the plan. See
 * lib/won-idempotency.ts. Runs with the application role (see src/default-role.ts).
 */

import { defineLogicFunction, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordUpdateEvent } from 'twenty-sdk/logic-function';

import {
  AUTO_PLAN_ON_WON_LOGIC_FUNCTION_UID,
  PLAN_CLAIMED_AT_FIELD_NAME,
} from 'src/constants/m4-automation-identifiers';
import { ProjectHealthStatus } from 'src/constants/m4-identifiers';
import { LakhiStage } from 'src/constants/m1-identifiers';
import {
  buildPlanTasks,
  computePlannedHandover,
  firstPhaseName,
  mapToPlanProjectType,
} from 'src/logic-functions/lib/project-plan';
import {
  countPlanTasks,
  createProjectPlanTask,
  getOpportunityForPlan,
  resolvePlanTemplate,
} from 'src/logic-functions/lib/project-client';
import { appClient, updateOpportunity } from 'src/logic-functions/lib/twenty-client';
import {
  claimOpportunityConcern,
  createChildrenOnce,
  releaseOpportunityConcern,
} from 'src/logic-functions/lib/won-idempotency';

type OpportunityUpdated = {
  id?: string;
  lakhiStage?: string | null;
};

/** Stages at which the project is live and its plan should exist. */
const PLAN_STAGES = new Set<string>([LakhiStage.WON, LakhiStage.EXECUTION]);

export default defineLogicFunction({
  universalIdentifier: AUTO_PLAN_ON_WON_LOGIC_FUNCTION_UID,
  name: 'auto-plan-on-won',
  description:
    'On Opportunity Won/Execution: create the project task plan from its Project Plan Template, set planned handover and current phase.',
  timeoutSeconds: 30,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    action: 'updated',
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordUpdateEvent<OpportunityUpdated>>) => {
    const after = event.properties?.after;
    const opportunityId = event.recordId ?? after?.id;
    if (!opportunityId) {
      return { skipped: 'no opportunity id' };
    }

    try {
      const client = appClient();
      const opp = await getOpportunityForPlan(client, opportunityId);
      if (!opp) {
        return { skipped: 'opportunity not found' };
      }

      const stage = opp.lakhiStage ?? after?.lakhiStage ?? null;
      if (!stage || !PLAN_STAGES.has(stage)) {
        return { skipped: `stage ${stage} is not Won/Execution` };
      }

      // Fast gate: this function fires on EVERY opportunity update, so short-circuit
      // the common case (plan already built) without resolving a template or
      // claiming. The atomic claim inside createChildrenOnce is what prevents
      // duplicates; this is only an optimisation.
      if ((await countPlanTasks(client, opportunityId)) > 0) {
        return { skipped: 'project plan tasks already exist' };
      }

      const mapped = mapToPlanProjectType(opp.projectType);
      const template = await resolvePlanTemplate(client, {
        explicitId: opp.planTemplateId,
        planProjectType: mapped,
      });
      if (!template) {
        console.warn('[auto-plan-on-won] no active plan template for opportunity', opportunityId);
        return { skipped: 'no active plan template with phases' };
      }

      const outcome = await createChildrenOnce({
        countLive: () => countPlanTasks(client, opportunityId),
        claim: () => claimOpportunityConcern(client, opportunityId, PLAN_CLAIMED_AT_FIELD_NAME),
        release: () => releaseOpportunityConcern(client, opportunityId, PLAN_CLAIMED_AT_FIELD_NAME),
        create: async () => {
          const kickoff = new Date();
          const tasks = buildPlanTasks({
            phases: template.phases,
            kickoff,
            opportunityName: opp.name ?? 'Project',
          });

          let created = 0;
          for (const task of tasks) {
            const id = await createProjectPlanTask(client, opportunityId, {
              title: task.title,
              dueAt: task.dueAt,
              phaseName: task.phaseName,
              taskType: task.taskType,
            });
            if (id) created += 1;
          }

          const plannedHandover = computePlannedHandover({
            kickoff,
            durationDays: template.durationDays,
            phases: template.phases,
          });

          await updateOpportunity(client, opportunityId, {
            plannedHandoverDate: plannedHandover,
            currentPhase: firstPhaseName(template.phases),
            // Record which template drove the plan (also marks the manual link).
            projectPlanTemplateId: template.id,
            // Seed the health fields for a fresh plan (all tasks TODO, handover ahead).
            // The health roll-up (task-change event + daily cron) maintains them after.
            percentComplete: 0,
            daysDelayed: 0,
            healthStatus: ProjectHealthStatus.ON_TRACK,
          });

          return created;
        },
      });

      if ('created' in outcome) {
        return { opportunityId, templateId: template.id, tasksCreated: outcome.created };
      }
      return outcome;
    } catch (err) {
      console.error(
        '[auto-plan-on-won] error for opportunity',
        opportunityId,
        err instanceof Error ? err.message : String(err),
      );
      throw err; // let Twenty retry the logic function
    }
  },
});
