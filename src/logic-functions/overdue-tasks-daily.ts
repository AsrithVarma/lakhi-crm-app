/**
 * M4 — Overdue tasks: reminders & escalation (daily cron).
 *
 * Each day, scan overdue project (plan) tasks and apply the two-stage ladder
 * from the active Project Health & Escalation Policy:
 *   - Reminder : raise the task to High priority.
 *   - Escalate : raise to Urgent, stamp escalatedAt, and create one manager
 *                escalation task linked to the project (done once per task).
 *
 * Idempotent: priority is only ever raised, escalatedAt is stamped once, and the
 * manager task is created only on the first escalation (guarded by escalatedAt).
 * The manager task is created BEFORE escalatedAt is stamped, so a failure simply
 * retries next run. In-app WhatsApp/email reminders get wired in here at M6.
 *
 * Runs with the application role.
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { CronPayload } from 'twenty-sdk/logic-function';

import { OVERDUE_TASKS_DAILY_LOGIC_FUNCTION_UID } from 'src/constants/m4-automation-identifiers';
import { appClient } from 'src/logic-functions/lib/twenty-client';
import { decideEscalation } from 'src/logic-functions/lib/task-escalation';
import {
  createEscalationTask,
  getActiveEscalationPolicy,
  getOverdueTasks,
  updateTaskFields,
} from 'src/logic-functions/lib/escalation-client';
import { getOpportunityIdsForTask } from 'src/logic-functions/lib/project-health-client';

export default defineLogicFunction({
  universalIdentifier: OVERDUE_TASKS_DAILY_LOGIC_FUNCTION_UID,
  name: 'overdue-tasks-daily',
  description:
    'Daily: raise priority on overdue project tasks (reminder) and escalate past the threshold (Urgent + escalatedAt + a manager task).',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '0 2 * * *' }, // 02:00 daily
  handler: async (_event: CronPayload) => {
    const client = appClient();
    const policy = await getActiveEscalationPolicy(client);
    const now = new Date().toISOString();
    const tasks = await getOverdueTasks(client, now);

    let reminders = 0;
    let escalations = 0;
    let managerTasks = 0;

    for (const task of tasks) {
      const decision = decideEscalation({ task, now, policy });
      if (decision.stage === 'none') continue;

      try {
        // Create the manager escalation task first, so a failure retries next
        // run (escalatedAt is only stamped after this succeeds).
        if (decision.newlyEscalated) {
          const oppIds = await getOpportunityIdsForTask(client, task.id);
          const title = `Escalation: "${task.title ?? 'Task'}" is ${decision.daysOverdue} day(s) overdue`;
          await createEscalationTask(client, oppIds[0] ?? null, { title, dueAt: now });
          managerTasks += 1;
        }

        const data: Record<string, unknown> = {};
        if (decision.newPriority) data.priority = decision.newPriority;
        if (decision.setEscalatedAt) data.escalatedAt = now;
        if (Object.keys(data).length > 0) await updateTaskFields(client, task.id, data);

        if (decision.stage === 'escalate') escalations += 1;
        else reminders += 1;
      } catch (err) {
        // One bad task must not abort the whole sweep.
        console.error(
          '[overdue-tasks-daily] error for task',
          task.id,
          err instanceof Error ? err.message : String(err),
        );
      }
    }

    return { scanned: tasks.length, reminders, escalations, managerTasks };
  },
});
