import { describe, expect, it } from 'vitest';

import { ProjectTaskType, TaskPriority } from 'src/constants/m4-identifiers';

import {
  decideEscalation,
  DEFAULT_ESCALATION_POLICY,
  policyFromEscalationRecord,
  type EscalationPolicy,
  type OverdueTaskLike,
} from './task-escalation';

/** Fixed "now" = 10 Jan 2027, 11:30 IST. */
const NOW = '2027-01-10T06:00:00.000Z';
const dueDaysAgo = (n: number): string => {
  const base = Date.UTC(2027, 0, 10, 6, 0, 0); // same IST date as NOW
  return new Date(base - n * 86_400_000).toISOString();
};

const task = (over: Partial<OverdueTaskLike>): OverdueTaskLike => ({
  taskType: ProjectTaskType.INSTALLATION,
  status: 'TODO',
  priority: TaskPriority.MEDIUM,
  escalatedAt: null,
  ...over,
});

const policy: EscalationPolicy = DEFAULT_ESCALATION_POLICY; // { reminderAfterDays: 0, escalateAfterDays: 3 }

describe('policyFromEscalationRecord', () => {
  it('falls back to defaults when missing', () => {
    expect(policyFromEscalationRecord(null)).toEqual(DEFAULT_ESCALATION_POLICY);
    expect(policyFromEscalationRecord(undefined)).toEqual(DEFAULT_ESCALATION_POLICY);
  });
  it('reads valid thresholds and ignores negatives', () => {
    expect(policyFromEscalationRecord({ reminderAfterDays: 1, escalateAfterDays: 7 })).toEqual({
      reminderAfterDays: 1,
      escalateAfterDays: 7,
    });
    expect(policyFromEscalationRecord({ reminderAfterDays: -2, escalateAfterDays: Number.NaN })).toEqual(
      DEFAULT_ESCALATION_POLICY,
    );
  });
});

describe('decideEscalation — non-overdue / skip cases', () => {
  it('ignores non-plan tasks (no taskType)', () => {
    expect(decideEscalation({ task: task({ taskType: null, dueAt: dueDaysAgo(5) }), now: NOW, policy }).stage).toBe('none');
  });
  it('ignores done tasks', () => {
    expect(decideEscalation({ task: task({ status: 'DONE', dueAt: dueDaysAgo(5) }), now: NOW, policy }).stage).toBe('none');
  });
  it('ignores tasks with no due date', () => {
    expect(decideEscalation({ task: task({ dueAt: null }), now: NOW, policy }).stage).toBe('none');
  });
  it('ignores tasks due today or in the future', () => {
    expect(decideEscalation({ task: task({ dueAt: dueDaysAgo(0) }), now: NOW, policy }).stage).toBe('none');
    expect(decideEscalation({ task: task({ dueAt: dueDaysAgo(-3) }), now: NOW, policy }).stage).toBe('none');
  });
});

describe('decideEscalation — ladder', () => {
  it('reminds (→ High) once overdue, below the escalate threshold', () => {
    const d = decideEscalation({ task: task({ dueAt: dueDaysAgo(1) }), now: NOW, policy });
    expect(d.stage).toBe('reminder');
    expect(d.newPriority).toBe(TaskPriority.HIGH);
    expect(d.setEscalatedAt).toBe(false);
    expect(d.daysOverdue).toBe(1);
  });

  it('escalates (→ Urgent + stamp) at the escalate threshold', () => {
    const d = decideEscalation({ task: task({ dueAt: dueDaysAgo(3) }), now: NOW, policy });
    expect(d.stage).toBe('escalate');
    expect(d.newPriority).toBe(TaskPriority.URGENT);
    expect(d.setEscalatedAt).toBe(true);
    expect(d.newlyEscalated).toBe(true);
    expect(d.daysOverdue).toBe(3);
  });

  it('does not re-stamp or re-escalate an already-escalated task', () => {
    const d = decideEscalation({
      task: task({ dueAt: dueDaysAgo(6), priority: TaskPriority.HIGH, escalatedAt: '2027-01-08T06:00:00.000Z' }),
      now: NOW,
      policy,
    });
    expect(d.stage).toBe('escalate');
    expect(d.newPriority).toBe(TaskPriority.URGENT); // still raises HIGH → URGENT
    expect(d.setEscalatedAt).toBe(false);
    expect(d.newlyEscalated).toBe(false);
  });

  it('never lowers a manually-higher priority', () => {
    const d = decideEscalation({ task: task({ dueAt: dueDaysAgo(1), priority: TaskPriority.URGENT }), now: NOW, policy });
    expect(d.stage).toBe('reminder');
    expect(d.newPriority).toBeNull(); // already above High → leave it
  });

  it('respects a non-zero reminder threshold', () => {
    const graced: EscalationPolicy = { reminderAfterDays: 2, escalateAfterDays: 5 };
    expect(decideEscalation({ task: task({ dueAt: dueDaysAgo(1) }), now: NOW, policy: graced }).stage).toBe('none');
    expect(decideEscalation({ task: task({ dueAt: dueDaysAgo(2) }), now: NOW, policy: graced }).stage).toBe('reminder');
    expect(decideEscalation({ task: task({ dueAt: dueDaysAgo(5) }), now: NOW, policy: graced }).stage).toBe('escalate');
  });
});
