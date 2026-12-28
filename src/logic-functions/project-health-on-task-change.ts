/**
 * M4 — Project health roll-up (instant, on task change).
 *
 * When a project Task changes, recompute its Opportunity's health fields
 * (% complete, days delayed, health status) so the project bar updates the
 * moment a task is marked done. Date-based drift (projects crossing their
 * handover date with no task change) is handled by the daily cron sibling.
 *
 * Idempotent and loop-safe: it writes only the Opportunity, never the Task, so
 * it cannot re-trigger itself. Runs with the application role.
 */

import { defineLogicFunction, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordUpdateEvent } from 'twenty-sdk/logic-function';

import { PROJECT_HEALTH_ON_TASK_CHANGE_LOGIC_FUNCTION_UID } from 'src/constants/m4-automation-identifiers';
import { appClient } from 'src/logic-functions/lib/twenty-client';
import {
  getActiveHealthPolicy,
  getOpportunityIdsForTask,
  recomputeOpportunityHealth,
} from 'src/logic-functions/lib/project-health-client';

type TaskUpdated = { id?: string };

export default defineLogicFunction({
  universalIdentifier: PROJECT_HEALTH_ON_TASK_CHANGE_LOGIC_FUNCTION_UID,
  name: 'project-health-on-task-change',
  description:
    'When a project task changes, recompute % complete / days delayed / health status on its Opportunity.',
  timeoutSeconds: 30,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
    action: 'updated',
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordUpdateEvent<TaskUpdated>>) => {
    const taskId = event.recordId ?? event.properties?.after?.id;
    if (!taskId) {
      return { skipped: 'no task id' };
    }

    try {
      const client = appClient();
      const opportunityIds = await getOpportunityIdsForTask(client, taskId);
      if (opportunityIds.length === 0) {
        return { skipped: 'task not linked to an opportunity' };
      }

      // One policy read for the (usually single) linked opportunity.
      const policy = await getActiveHealthPolicy(client);
      const results = [];
      for (const opportunityId of opportunityIds) {
        const health = await recomputeOpportunityHealth(client, opportunityId, { policy });
        results.push({ opportunityId, ...health });
      }

      return { taskId, recomputed: results.length, results };
    } catch (err) {
      console.error(
        '[project-health-on-task-change] error for task',
        taskId,
        err instanceof Error ? err.message : String(err),
      );
      throw err; // let Twenty retry the logic function
    }
  },
});
