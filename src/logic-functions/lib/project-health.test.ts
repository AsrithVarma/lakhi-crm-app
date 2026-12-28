import { describe, expect, it } from 'vitest';

import { ProjectHealthStatus, ProjectTaskType } from 'src/constants/m4-identifiers';

import {
  computePercentComplete,
  DEFAULT_HEALTH_POLICY,
  istDateDiffDays,
  policyFromRecord,
  rollUpHealth,
  type HealthPolicy,
  type PlanTaskLike,
} from './project-health';

/** Fixed "now" = 10 Jan 2027, 11:30 IST. */
const NOW = '2027-01-10T06:00:00.000Z';
const handoverDaysAway = (istDays: number): string => {
  // Midday-UTC anchors keep every instant inside one IST calendar date.
  const base = Date.UTC(2027, 0, 10, 6, 0, 0); // same IST date as NOW
  return new Date(base + istDays * 86_400_000).toISOString();
};

const plan = (type: ProjectTaskType, status: string): PlanTaskLike => ({ taskType: type, status });

describe('computePercentComplete', () => {
  it('is null when there are no plan tasks', () => {
    expect(computePercentComplete([])).toBeNull();
    expect(computePercentComplete([{ taskType: null, status: 'DONE' }])).toBeNull();
  });

  it('counts only plan tasks (ignores ad-hoc tasks with no taskType)', () => {
    const tasks: PlanTaskLike[] = [
      plan(ProjectTaskType.KICKOFF, 'DONE'),
      plan(ProjectTaskType.MEASUREMENT, 'TODO'),
      { taskType: null, status: 'DONE' }, // ad-hoc/call task — must not count
    ];
    expect(computePercentComplete(tasks)).toBe(50);
  });

  it('is 0 when all plan tasks are open and 100 when all are done', () => {
    expect(
      computePercentComplete([plan(ProjectTaskType.KICKOFF, 'TODO'), plan(ProjectTaskType.SNAG, 'IN_PROGRESS')]),
    ).toBe(0);
    expect(
      computePercentComplete([plan(ProjectTaskType.KICKOFF, 'DONE'), plan(ProjectTaskType.SNAG, 'DONE')]),
    ).toBe(100);
  });

  it('rounds to the nearest whole percent', () => {
    const three = [
      plan(ProjectTaskType.KICKOFF, 'DONE'),
      plan(ProjectTaskType.MEASUREMENT, 'TODO'),
      plan(ProjectTaskType.SNAG, 'TODO'),
    ];
    expect(computePercentComplete(three)).toBe(33); // 1/3
  });
});

describe('istDateDiffDays', () => {
  it('is 0 for two instants on the same IST calendar date', () => {
    expect(istDateDiffDays(NOW, '2027-01-10T03:00:00.000Z')).toBe(0);
  });

  it('is positive when now is past the target date (overdue)', () => {
    expect(istDateDiffDays(NOW, handoverDaysAway(-1))).toBe(1);
    expect(istDateDiffDays(NOW, handoverDaysAway(-4))).toBe(4);
  });

  it('is negative when the target date is in the future', () => {
    expect(istDateDiffDays(NOW, handoverDaysAway(3))).toBe(-3);
  });

  it('is null for an unparseable date', () => {
    expect(istDateDiffDays(NOW, 'not-a-date')).toBeNull();
  });
});

describe('policyFromRecord', () => {
  it('falls back to defaults when the record is missing', () => {
    expect(policyFromRecord(null)).toEqual(DEFAULT_HEALTH_POLICY);
    expect(policyFromRecord(undefined)).toEqual(DEFAULT_HEALTH_POLICY);
  });

  it('reads valid threshold values', () => {
    expect(policyFromRecord({ atRiskWindowDays: 7, delayedGraceDays: 3 })).toEqual({
      atRiskWindowDays: 7,
      delayedGraceDays: 3,
    });
  });

  it('ignores negative or non-numeric values', () => {
    expect(policyFromRecord({ atRiskWindowDays: -1, delayedGraceDays: Number.NaN })).toEqual(
      DEFAULT_HEALTH_POLICY,
    );
  });
});

describe('rollUpHealth (date-based rule)', () => {
  const incomplete: PlanTaskLike[] = [
    plan(ProjectTaskType.KICKOFF, 'DONE'),
    plan(ProjectTaskType.SNAG, 'TODO'),
  ];
  const done: PlanTaskLike[] = [plan(ProjectTaskType.KICKOFF, 'DONE'), plan(ProjectTaskType.SNAG, 'DONE')];
  const policy: HealthPolicy = DEFAULT_HEALTH_POLICY; // { atRiskWindowDays: 5, delayedGraceDays: 0 }

  it('is On track with no handover date (timing cannot be judged)', () => {
    const r = rollUpHealth({ tasks: incomplete, plannedHandoverDate: null, now: NOW, policy });
    expect(r).toEqual({ percentComplete: 50, daysDelayed: 0, healthStatus: ProjectHealthStatus.ON_TRACK });
  });

  it('is On track when handover is comfortably ahead', () => {
    const r = rollUpHealth({ tasks: incomplete, plannedHandoverDate: handoverDaysAway(10), now: NOW, policy });
    expect(r.healthStatus).toBe(ProjectHealthStatus.ON_TRACK);
    expect(r.daysDelayed).toBe(0);
  });

  it('is At risk when handover is inside the window and work is unfinished', () => {
    const r = rollUpHealth({ tasks: incomplete, plannedHandoverDate: handoverDaysAway(3), now: NOW, policy });
    expect(r.healthStatus).toBe(ProjectHealthStatus.AT_RISK);
    expect(r.daysDelayed).toBe(0);
  });

  it('is At risk on the handover day itself (not yet delayed)', () => {
    const r = rollUpHealth({ tasks: incomplete, plannedHandoverDate: handoverDaysAway(0), now: NOW, policy });
    expect(r.healthStatus).toBe(ProjectHealthStatus.AT_RISK);
    expect(r.daysDelayed).toBe(0);
  });

  it('is Delayed the day after handover when grace is 0', () => {
    const r = rollUpHealth({ tasks: incomplete, plannedHandoverDate: handoverDaysAway(-1), now: NOW, policy });
    expect(r.healthStatus).toBe(ProjectHealthStatus.DELAYED);
    expect(r.daysDelayed).toBe(1);
  });

  it('respects the delayed grace: still At risk within grace days past handover', () => {
    const graced: HealthPolicy = { atRiskWindowDays: 5, delayedGraceDays: 2 };
    const r = rollUpHealth({ tasks: incomplete, plannedHandoverDate: handoverDaysAway(-1), now: NOW, policy: graced });
    expect(r.healthStatus).toBe(ProjectHealthStatus.AT_RISK);
    expect(r.daysDelayed).toBe(1);
  });

  it('reports the full days delayed well past handover', () => {
    const r = rollUpHealth({ tasks: incomplete, plannedHandoverDate: handoverDaysAway(-4), now: NOW, policy });
    expect(r.healthStatus).toBe(ProjectHealthStatus.DELAYED);
    expect(r.daysDelayed).toBe(4);
  });

  it('is On track once complete, even if the handover date passed', () => {
    const r = rollUpHealth({ tasks: done, plannedHandoverDate: handoverDaysAway(-4), now: NOW, policy });
    expect(r).toEqual({ percentComplete: 100, daysDelayed: 0, healthStatus: ProjectHealthStatus.ON_TRACK });
  });
});
