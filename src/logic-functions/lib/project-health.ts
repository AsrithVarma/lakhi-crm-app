/**
 * M4 — Project health engine (pure, no I/O).
 *
 * Rolls a project's plan tasks + its planned handover date into the three
 * Opportunity health fields: % complete, days delayed, health status. The
 * thresholds are DATA (Project Health Policy record); this module only applies
 * the date-based rule and is unit-tested in isolation.
 *
 * Rule (date-based):
 *   - % complete = done plan-tasks / total plan-tasks (only tasks with a
 *     taskType count, so ad-hoc/call tasks never dilute the project bar).
 *   - Delayed  : more than `delayedGraceDays` past planned handover and < 100%.
 *   - At risk  : handover is within `atRiskWindowDays` (or within the grace
 *                past it) and the project is not finished.
 *   - On track : otherwise, or finished, or no handover date to judge against.
 *
 * Day math is done on IST calendar dates (the instance runs in IST), so a
 * handover "today" is not counted as a day delayed.
 */

import { ProjectHealthStatus } from 'src/constants/m4-identifiers';

export type HealthPolicy = {
  atRiskWindowDays: number;
  delayedGraceDays: number;
};

/** Working defaults — mirror the Project Health Policy seed; editable in-app. */
export const DEFAULT_HEALTH_POLICY: HealthPolicy = {
  atRiskWindowDays: 5,
  delayedGraceDays: 0,
};

export type PlanTaskLike = {
  taskType?: string | null;
  status?: string | null;
};

export type HealthRollUp = {
  percentComplete: number | null;
  daysDelayed: number;
  healthStatus: ProjectHealthStatus;
};

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

/** UTC-ms of IST midnight for the IST calendar date containing `iso`. */
function istMidnightUtcMs(iso: string): number | null {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  const ist = new Date(ms + IST_OFFSET_MS);
  return Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
}

/**
 * Whole-day difference between two instants on the IST calendar.
 * Positive when `nowISO`'s date is after `targetISO`'s date (i.e. overdue).
 */
export function istDateDiffDays(nowISO: string, targetISO: string): number | null {
  const a = istMidnightUtcMs(nowISO);
  const b = istMidnightUtcMs(targetISO);
  if (a === null || b === null) return null;
  return Math.round((a - b) / 86_400_000);
}

/** Share of plan tasks completed (0–100), or null when there is no plan yet. */
export function computePercentComplete(tasks: PlanTaskLike[]): number | null {
  const plan = tasks.filter((t) => t.taskType != null && t.taskType !== '');
  if (plan.length === 0) return null;
  const done = plan.filter((t) => t.status === 'DONE').length;
  return Math.round((done / plan.length) * 100);
}

/** Read a Project Health Policy record into a HealthPolicy, falling back to defaults. */
export function policyFromRecord(record: {
  atRiskWindowDays?: number | null;
  delayedGraceDays?: number | null;
} | null | undefined): HealthPolicy {
  if (!record) return DEFAULT_HEALTH_POLICY;
  const atRisk = Number(record.atRiskWindowDays);
  const grace = Number(record.delayedGraceDays);
  return {
    atRiskWindowDays: Number.isFinite(atRisk) && atRisk >= 0 ? atRisk : DEFAULT_HEALTH_POLICY.atRiskWindowDays,
    delayedGraceDays: Number.isFinite(grace) && grace >= 0 ? grace : DEFAULT_HEALTH_POLICY.delayedGraceDays,
  };
}

/** Roll a project's tasks + handover date into the three health fields. */
export function rollUpHealth(input: {
  tasks: PlanTaskLike[];
  plannedHandoverDate: string | null;
  now: string;
  policy: HealthPolicy;
}): HealthRollUp {
  const { tasks, plannedHandoverDate, now, policy } = input;
  const percentComplete = computePercentComplete(tasks);
  const complete = percentComplete === 100;

  // No handover date → timing can't be judged; report completion only.
  if (!plannedHandoverDate) {
    return { percentComplete, daysDelayed: 0, healthStatus: ProjectHealthStatus.ON_TRACK };
  }

  const diff = istDateDiffDays(now, plannedHandoverDate); // > 0 = past handover
  if (diff === null) {
    return { percentComplete, daysDelayed: 0, healthStatus: ProjectHealthStatus.ON_TRACK };
  }

  const daysDelayed = diff > 0 ? diff : 0;

  // Finished → on track, no delay carried forward.
  if (complete) {
    return { percentComplete, daysDelayed: 0, healthStatus: ProjectHealthStatus.ON_TRACK };
  }

  // Past handover beyond the grace → Delayed.
  if (daysDelayed > policy.delayedGraceDays) {
    return { percentComplete, daysDelayed, healthStatus: ProjectHealthStatus.DELAYED };
  }

  // Handover today, within the window ahead, or within the grace just past it → At risk.
  const daysUntilHandover = diff < 0 ? -diff : 0;
  if (daysUntilHandover <= policy.atRiskWindowDays) {
    return { percentComplete, daysDelayed, healthStatus: ProjectHealthStatus.AT_RISK };
  }

  return { percentComplete, daysDelayed, healthStatus: ProjectHealthStatus.ON_TRACK };
}
