/**
 * M4 — Twenty API helpers for overdue-task escalation.
 *
 * Scalar-first reads/writes under the application-role contract (no relation
 * sub-selects). The thresholds live on the shared Project Health & Escalation
 * Policy record; the task<->opportunity link (for the manager escalation task)
 * is resolved via the FK-scalar helper in project-health-client.
 */

import { appClient } from 'src/logic-functions/lib/twenty-client';
import {
  policyFromEscalationRecord,
  type EscalationPolicy,
  type OverdueTaskLike,
} from 'src/logic-functions/lib/task-escalation';

type GenqlClient = ReturnType<typeof appClient>;

export type OverdueTaskRecord = OverdueTaskLike & { id: string; title: string | null };

/** Active escalation thresholds, or working defaults if none set. */
export async function getActiveEscalationPolicy(client: GenqlClient): Promise<EscalationPolicy> {
  const res = await client.query({
    projectHealthPolicies: {
      __args: { filter: { isActive: { eq: true } }, first: 1 },
      edges: { node: { reminderAfterDays: true, escalateAfterDays: true } },
    },
  });
  return policyFromEscalationRecord(res?.projectHealthPolicies?.edges?.[0]?.node ?? null);
}

/** Tasks whose due date is on or before `nowIso` (open/done filtered by the engine). */
export async function getOverdueTasks(client: GenqlClient, nowIso: string): Promise<OverdueTaskRecord[]> {
  const res = await client.query({
    tasks: {
      __args: { filter: { dueAt: { lte: nowIso } }, first: 500 },
      edges: { node: { id: true, title: true, status: true, dueAt: true, taskType: true, priority: true, escalatedAt: true } },
    },
  });
  return (res?.tasks?.edges ?? [])
    .map((e: any) => e?.node)
    .filter((n: any) => n?.id)
    .map((n: any) => ({
      id: String(n.id),
      title: n.title ?? null,
      status: n.status ?? null,
      dueAt: n.dueAt ?? null,
      taskType: n.taskType ?? null,
      priority: n.priority ?? null,
      escalatedAt: n.escalatedAt ?? null,
    }));
}

/** Patch a task's scalar fields (priority / escalatedAt). */
export async function updateTaskFields(
  client: GenqlClient,
  id: string,
  data: Record<string, unknown>,
): Promise<void> {
  await client.mutation({ updateTask: { __args: { id, data }, id: true } });
}

/**
 * Create one Urgent "escalation" notice task for the Project Manager and link it
 * to the project. It has NO taskType, so the health roll-up never counts it as a
 * plan task and the escalation scan never re-escalates it.
 */
export async function createEscalationTask(
  client: GenqlClient,
  opportunityId: string | null,
  draft: { title: string; dueAt: string },
): Promise<string | null> {
  const res = await client.mutation({
    createTask: {
      __args: { data: { status: 'TODO', title: draft.title, dueAt: draft.dueAt, priority: 'URGENT' } },
      id: true,
    },
  });
  const taskId = res?.createTask?.id ?? null;
  if (taskId && opportunityId) {
    await client.mutation({
      createTaskTarget: { __args: { data: { taskId, targetOpportunityId: opportunityId } }, id: true },
    });
  }
  return taskId;
}
