/**
 * M4 — Twenty API helpers for the project health roll-up.
 *
 * Thin genql-shaped wrappers, same app-role contract as twenty-client.ts /
 * project-client.ts. Reads are scalar-first; the opportunity<->task link is read
 * through the proven `taskTargets` traversal used by the M1 helpers. The pure
 * rule lives in project-health.ts; these functions only move data in and out.
 */

import { LakhiStage } from 'src/constants/m1-identifiers';
import { appClient, updateOpportunity } from 'src/logic-functions/lib/twenty-client';
import {
  policyFromRecord,
  rollUpHealth,
  type HealthPolicy,
  type HealthRollUp,
  type PlanTaskLike,
} from 'src/logic-functions/lib/project-health';

type GenqlClient = ReturnType<typeof appClient>;

/** Stages where a project is in flight and its health is worth tracking. */
const PROJECT_STAGES = [LakhiStage.WON, LakhiStage.EXECUTION, LakhiStage.HANDOVER];

export type ProjectOpportunity = { id: string; plannedHandoverDate: string | null };

/* -------------------------------------------------------------------------- */
/* Reads                                                                      */
/* -------------------------------------------------------------------------- */

/** In-flight project opportunities and their handover dates (for the daily cron). */
export async function getActiveProjectOpportunities(client: GenqlClient): Promise<ProjectOpportunity[]> {
  const res = await client.query({
    opportunities: {
      __args: { filter: { lakhiStage: { in: PROJECT_STAGES } }, first: 200 },
      edges: { node: { id: true, plannedHandoverDate: true } },
    },
  });
  const edges = res?.opportunities?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter((n: any) => n?.id)
    .map((n: any) => ({ id: String(n.id), plannedHandoverDate: n.plannedHandoverDate ?? null }));
}

/**
 * Plan tasks linked to an opportunity (taskType + status) for the roll-up.
 * Done without relation sub-selects: the restricted application role can't
 * traverse `opportunity.taskTargets.task`, so the link is read from the
 * TaskTarget join by its FK scalar and the task scalars fetched separately.
 */
export async function getPlanTasksForOpportunity(
  client: GenqlClient,
  opportunityId: string,
): Promise<PlanTaskLike[]> {
  const links = await client.query({
    taskTargets: {
      __args: { filter: { targetOpportunityId: { eq: opportunityId } }, first: 200 },
      edges: { node: { taskId: true } },
    },
  });
  const taskIds = (links?.taskTargets?.edges ?? [])
    .map((e: any) => e?.node?.taskId)
    .filter(Boolean)
    .map((id: any) => String(id));
  if (taskIds.length === 0) return [];

  const res = await client.query({
    tasks: {
      __args: { filter: { id: { in: taskIds } }, first: 200 },
      edges: { node: { id: true, status: true, taskType: true } },
    },
  });
  return (res?.tasks?.edges ?? [])
    .map((e: any) => e?.node)
    .filter(Boolean)
    .map((t: any) => ({ taskType: t.taskType ?? null, status: t.status ?? null }));
}

/**
 * The opportunities a task is linked to (reverse lookup from a task event).
 * Reads the TaskTarget join by its taskId FK and returns the opportunity FK
 * scalar — no relation sub-select, which the application role can't do.
 */
export async function getOpportunityIdsForTask(client: GenqlClient, taskId: string): Promise<string[]> {
  const res = await client.query({
    taskTargets: {
      __args: { filter: { taskId: { eq: taskId } }, first: 50 },
      edges: { node: { targetOpportunityId: true } },
    },
  });
  return (res?.taskTargets?.edges ?? [])
    .map((e: any) => e?.node?.targetOpportunityId)
    .filter(Boolean)
    .map((id: any) => String(id));
}

/** The opportunity's planned handover date (scalar) for the roll-up. */
export async function getOpportunityHandoverDate(
  client: GenqlClient,
  opportunityId: string,
): Promise<string | null> {
  const res = await client.query({
    opportunity: { __args: { filter: { id: { eq: opportunityId } } }, id: true, plannedHandoverDate: true },
  });
  return res?.opportunity?.plannedHandoverDate ?? null;
}

/** The active Project Health Policy thresholds, or working defaults if none set. */
export async function getActiveHealthPolicy(client: GenqlClient): Promise<HealthPolicy> {
  const res = await client.query({
    projectHealthPolicies: {
      __args: { filter: { isActive: { eq: true } }, first: 1 },
      edges: { node: { atRiskWindowDays: true, delayedGraceDays: true } },
    },
  });
  return policyFromRecord(res?.projectHealthPolicies?.edges?.[0]?.node ?? null);
}

/* -------------------------------------------------------------------------- */
/* Seeding (post-install)                                                     */
/* -------------------------------------------------------------------------- */

export async function countProjectHealthPolicies(client: GenqlClient): Promise<number> {
  const res = await client.query({
    projectHealthPolicies: { __args: { first: 1 }, edges: { node: { id: true } } },
  });
  return res?.projectHealthPolicies?.edges?.length ?? 0;
}

export async function createProjectHealthPolicy(
  client: GenqlClient,
  data: Record<string, unknown>,
): Promise<string | null> {
  const res = await client.mutation({ createProjectHealthPolicy: { __args: { data }, id: true } });
  return res?.createProjectHealthPolicy?.id ?? null;
}

/* -------------------------------------------------------------------------- */
/* Write + recompute                                                          */
/* -------------------------------------------------------------------------- */

/** Write the rolled-up health fields back onto the opportunity. */
export async function writeOpportunityHealth(
  client: GenqlClient,
  opportunityId: string,
  health: HealthRollUp,
): Promise<void> {
  await updateOpportunity(client, opportunityId, {
    percentComplete: health.percentComplete,
    daysDelayed: health.daysDelayed,
    healthStatus: health.healthStatus,
  });
}

/**
 * Recompute and persist one opportunity's health. Shared by the task-change
 * event and the daily cron. Idempotent: re-running with no changes rewrites the
 * same values. Pass `plannedHandoverDate`/`policy`/`now` to avoid refetching.
 */
export async function recomputeOpportunityHealth(
  client: GenqlClient,
  opportunityId: string,
  opts: { plannedHandoverDate?: string | null; policy?: HealthPolicy; now?: string } = {},
): Promise<HealthRollUp> {
  const policy = opts.policy ?? (await getActiveHealthPolicy(client));
  const plannedHandoverDate =
    opts.plannedHandoverDate !== undefined
      ? opts.plannedHandoverDate
      : await getOpportunityHandoverDate(client, opportunityId);
  const tasks = await getPlanTasksForOpportunity(client, opportunityId);
  const now = opts.now ?? new Date().toISOString();
  const health = rollUpHealth({ tasks, plannedHandoverDate, now, policy });
  await writeOpportunityHealth(client, opportunityId, health);
  return health;
}
