/**
 * M4 — Overdue-task escalation engine (pure, no I/O).
 *
 * Decides what to do with one overdue project (plan) task, given the active
 * thresholds. Two-stage ladder:
 *   - Reminder : overdue ≥ reminderAfterDays  → raise priority to High.
 *   - Escalate : overdue ≥ escalateAfterDays   → raise priority to Urgent,
 *                stamp escalatedAt (once), and (caller) create a manager task.
 *
 * Only ever RAISES priority — a manually-set higher priority is never lowered.
 * Idempotent: escalatedAt is stamped only on the first run that escalates, so
 * the manager escalation task is created exactly once. Overdue days are counted
 * on IST calendar dates (shared with the health engine).
 */

import { TaskPriority } from 'src/constants/m4-identifiers';
import { istDateDiffDays } from 'src/logic-functions/lib/project-health';

export type EscalationPolicy = {
  reminderAfterDays: number;
  escalateAfterDays: number;
};

/** Working defaults — mirror the Project Health & Escalation Policy seed. */
export const DEFAULT_ESCALATION_POLICY: EscalationPolicy = {
  reminderAfterDays: 0,
  escalateAfterDays: 3,
};

export type EscalationStage = 'none' | 'reminder' | 'escalate';

export type OverdueTaskLike = {
  dueAt?: string | null;
  status?: string | null;
  taskType?: string | null;
  priority?: string | null;
  escalatedAt?: string | null;
};

export type EscalationDecision = {
  stage: EscalationStage;
  daysOverdue: number;
  /** Priority to set, or null to leave unchanged (never lowers). */
  newPriority: TaskPriority | null;
  /** Whether escalatedAt should be stamped now (only when not already set). */
  setEscalatedAt: boolean;
  /** True when this run transitions the task into the escalated state. */
  newlyEscalated: boolean;
};

const PRIORITY_RANK: Record<string, number> = { LOW: 0, MEDIUM: 1, HIGH: 2, URGENT: 3 };

/** Return `target` only if it is strictly higher than the current priority. */
function raiseTo(current: string | null | undefined, target: TaskPriority): TaskPriority | null {
  const cur = PRIORITY_RANK[current ?? ''] ?? -1;
  return PRIORITY_RANK[target] > cur ? target : null;
}

/** Read a policy record's escalation thresholds, falling back to defaults. */
export function policyFromEscalationRecord(record: {
  reminderAfterDays?: number | null;
  escalateAfterDays?: number | null;
} | null | undefined): EscalationPolicy {
  if (!record) return DEFAULT_ESCALATION_POLICY;
  const r = Number(record.reminderAfterDays);
  const e = Number(record.escalateAfterDays);
  return {
    reminderAfterDays: Number.isFinite(r) && r >= 0 ? r : DEFAULT_ESCALATION_POLICY.reminderAfterDays,
    escalateAfterDays: Number.isFinite(e) && e >= 0 ? e : DEFAULT_ESCALATION_POLICY.escalateAfterDays,
  };
}

const NONE: EscalationDecision = {
  stage: 'none',
  daysOverdue: 0,
  newPriority: null,
  setEscalatedAt: false,
  newlyEscalated: false,
};

/** Decide the reminder/escalation action for one task. */
export function decideEscalation(input: {
  task: OverdueTaskLike;
  now: string;
  policy: EscalationPolicy;
}): EscalationDecision {
  const { task, now, policy } = input;

  if (!task.taskType) return NONE; // only plan tasks are tracked
  if (task.status === 'DONE') return NONE; // finished
  if (!task.dueAt) return NONE; // nothing to be overdue against

  const diff = istDateDiffDays(now, task.dueAt); // > 0 means past due
  if (diff === null || diff <= 0) return NONE; // not overdue
  const daysOverdue = diff;

  const alreadyEscalated = !!task.escalatedAt;

  if (daysOverdue >= policy.escalateAfterDays) {
    return {
      stage: 'escalate',
      daysOverdue,
      newPriority: raiseTo(task.priority, TaskPriority.URGENT),
      setEscalatedAt: !alreadyEscalated,
      newlyEscalated: !alreadyEscalated,
    };
  }

  if (daysOverdue >= policy.reminderAfterDays) {
    return {
      stage: 'reminder',
      daysOverdue,
      newPriority: raiseTo(task.priority, TaskPriority.HIGH),
      setEscalatedAt: false,
      newlyEscalated: false,
    };
  }

  return NONE;
}
