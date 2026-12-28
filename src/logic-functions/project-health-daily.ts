/**
 * M4 — Project health roll-up (daily cron).
 *
 * Health is partly time-based: a project crosses its planned handover date with
 * no task change, so an event trigger alone can never move it to At risk /
 * Delayed on the right day. This cron recomputes every in-flight project daily
 * using the same engine + active Project Health Policy as the task-change
 * trigger. Idempotent — rewrites the same values when nothing drifted.
 *
 * (The overdue-reminders/escalation piece — next in M4 — reuses this daily
 * schedule.) Runs with the application role.
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { CronPayload } from 'twenty-sdk/logic-function';

import { PROJECT_HEALTH_DAILY_LOGIC_FUNCTION_UID } from 'src/constants/m4-automation-identifiers';
import { appClient } from 'src/logic-functions/lib/twenty-client';
import {
  getActiveHealthPolicy,
  getActiveProjectOpportunities,
  recomputeOpportunityHealth,
} from 'src/logic-functions/lib/project-health-client';

export default defineLogicFunction({
  universalIdentifier: PROJECT_HEALTH_DAILY_LOGIC_FUNCTION_UID,
  name: 'project-health-daily',
  description:
    'Daily: recompute health for every in-flight project so date-based status (At risk / Delayed) stays current.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '0 2 * * *' }, // 02:00 daily
  handler: async (_event: CronPayload) => {
    const client = appClient();
    const policy = await getActiveHealthPolicy(client);
    const projects = await getActiveProjectOpportunities(client);
    const now = new Date().toISOString();

    const byStatus: Record<string, number> = {};
    let updated = 0;
    for (const project of projects) {
      try {
        const health = await recomputeOpportunityHealth(client, project.id, {
          plannedHandoverDate: project.plannedHandoverDate,
          policy,
          now,
        });
        updated += 1;
        byStatus[health.healthStatus] = (byStatus[health.healthStatus] ?? 0) + 1;
      } catch (err) {
        // One bad project must not abort the whole sweep.
        console.error(
          '[project-health-daily] error for opportunity',
          project.id,
          err instanceof Error ? err.message : String(err),
        );
      }
    }

    return { projects: projects.length, updated, byStatus };
  },
});
