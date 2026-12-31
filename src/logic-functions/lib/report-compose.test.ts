import { describe, expect, it } from 'vitest';

import { LakhiStage } from 'src/constants/m1-identifiers';
import { ProjectHealthStatus } from 'src/constants/m4-identifiers';
import { GoalMetric, GoalPeriod, MetricUnit } from 'src/constants/m5-identifiers';
import { fyPeriod, monthPeriod } from 'src/logic-functions/lib/kpi-engine';
import {
  composeMonthly,
  composeWeekly,
  elapsedFraction,
  FOLLOWUP_WINDOW_DAYS,
  previousMonthAnchor,
  type ReportGoal,
  type ReportOpp,
  reportEnabled,
} from 'src/logic-functions/lib/report-compose';

function mkOpp(p: Partial<ReportOpp>): ReportOpp {
  return {
    id: p.id ?? 'x',
    lakhiStage: p.lakhiStage ?? null,
    wonValueInr: p.wonValueInr ?? null,
    quotedValueInr: p.quotedValueInr ?? null,
    createdAt: p.createdAt ?? null,
    wonAt: p.wonAt ?? null,
    plannedHandoverDate: p.plannedHandoverDate ?? null,
    daysDelayed: p.daysDelayed ?? null,
    percentComplete: p.percentComplete ?? null,
    name: p.name ?? null,
    healthStatus: p.healthStatus ?? null,
    callAttempts: p.callAttempts ?? null,
    firstCallDueAt: p.firstCallDueAt ?? null,
  };
}

describe('reportEnabled', () => {
  it('defaults on when no schedule record exists', () => {
    expect(reportEnabled(null)).toBe(true);
  });
  it('off only when the record says enabled=false', () => {
    expect(reportEnabled({ enabled: false })).toBe(false);
    expect(reportEnabled({ enabled: true })).toBe(true);
    expect(reportEnabled({ enabled: null })).toBe(true);
  });
});

describe('elapsedFraction', () => {
  const fy = fyPeriod('2026-06-01T00:00:00.000Z'); // FY 2026-27: Apr 1 2026 → Apr 1 2027
  it('≈0.5 near the midpoint', () => {
    const f = elapsedFraction(fy, '2026-10-01T06:30:00.000Z'); // ~183/365
    expect(f).toBeGreaterThan(0.48);
    expect(f).toBeLessThan(0.52);
  });
  it('clamps to [0,1] outside the period', () => {
    expect(elapsedFraction(fy, '2025-01-01T00:00:00.000Z')).toBe(0);
    expect(elapsedFraction(fy, '2030-01-01T00:00:00.000Z')).toBe(1);
  });
});

describe('composeWeekly', () => {
  const now = '2026-12-30T06:00:00.000Z'; // Wed 30 Dec 2026, FY 2026-27 Q3
  const goals: ReportGoal[] = [
    { metric: GoalMetric.REVENUE_BOOKED, period: GoalPeriod.ANNUAL, financialYear: '2026-27', unit: MetricUnit.INR, targetValue: 12000000, actualValue: 3000000 },
    { metric: GoalMetric.PROJECTS_WON, period: GoalPeriod.Q3, financialYear: '2026-27', unit: MetricUnit.COUNT, targetValue: 20, actualValue: 8 },
    { metric: GoalMetric.ON_TIME_HANDOVERS, period: GoalPeriod.Q3, financialYear: '2026-27', unit: MetricUnit.PERCENT, targetValue: 90, actualValue: 75 },
  ];
  const opps: ReportOpp[] = [
    mkOpp({ id: 'c', lakhiStage: LakhiStage.QUOTE_SENT, quotedValueInr: 300000 }),
    mkOpp({ id: 'd', lakhiStage: LakhiStage.QUOTE_SENT, quotedValueInr: 500000 }),
    mkOpp({ id: 'e', lakhiStage: LakhiStage.NEW_LEAD, callAttempts: 0, firstCallDueAt: '2026-12-20T00:00:00.000Z' }),
    mkOpp({ id: 'g', lakhiStage: LakhiStage.EXECUTION, healthStatus: ProjectHealthStatus.AT_RISK, daysDelayed: 5, name: 'Flat 4B' }),
  ];
  const tasks = [
    { id: 't1', title: 'Call client', dueAt: '2026-12-25T00:00:00.000Z' }, // overdue
    { id: 't2', title: 'Site visit', dueAt: '2027-01-01T00:00:00.000Z' }, // due in 2 days
  ];

  const r = composeWeekly({ goals, opps, quotes: [], tasks }, now);

  it('labels the report by its week', () => {
    expect(r.periodLabel).toBe('Week of 28 Dec 2026');
    expect(r.periodStart).toBe('2026-12-27T18:30:00.000Z');
  });
  it('renders the pipeline total with Indian INR grouping', () => {
    expect(r.body).toContain('Pipeline');
    expect(r.body).toContain('₹8,00,000'); // 300000 + 500000
  });
  it('lists delayed/at-risk projects by name', () => {
    expect(r.body).toContain('Flat 4B');
  });
  it('shows a rate goal as target+actual with NO pro-rated expected', () => {
    expect(r.body).toMatch(/On-time handovers.*90.*75/);
    expect(r.body).not.toMatch(/expected.*22\.5/i);
  });
  it('includes cumulative goals and follow-up tasks, and stubs receivables', () => {
    expect(r.body).toContain('Revenue booked');
    expect(r.body).toContain('Call client');
    expect(r.body).toContain('Pending M3');
  });

  it('empty inputs render "None" sections without throwing', () => {
    const empty = composeWeekly({ goals: [], opps: [], quotes: [], tasks: [] }, now);
    expect(empty.body).toContain('Pipeline');
    expect(empty.body).toMatch(/None/);
  });

  // Finding #2: closed (LOST) opps keep stale M4 health fields; they must not
  // linger in the weekly delayed/at-risk list. Gate to active project stages.
  it('excludes closed (LOST) opps with stale health fields from delayed/at-risk', () => {
    const lost = mkOpp({ id: 'lost', name: 'ZZ Lost Deal', lakhiStage: LakhiStage.LOST, healthStatus: ProjectHealthStatus.DELAYED, daysDelayed: 9 });
    const exec = mkOpp({ id: 'exec', name: 'Active Exec', lakhiStage: LakhiStage.EXECUTION, healthStatus: ProjectHealthStatus.AT_RISK, daysDelayed: 2 });
    const r = composeWeekly({ goals: [], opps: [lost, exec], quotes: [], tasks: [] }, now);
    expect(r.body).toContain('Active Exec');
    expect(r.body).not.toContain('ZZ Lost Deal');
  });

  // Finding #4: a never-called lead whose callAttempts is null (not 0) is still
  // awaiting its first call.
  it('counts a never-called lead with null callAttempts as awaiting first call', () => {
    const lead = mkOpp({ id: 'nl', name: 'ZZ Null Attempts Lead', lakhiStage: LakhiStage.NEW_LEAD, callAttempts: null, firstCallDueAt: '2026-12-20T00:00:00.000Z' });
    const r = composeWeekly({ goals: [], opps: [lead], quotes: [], tasks: [] }, now);
    expect(r.body).toContain('ZZ Null Attempts Lead');
  });

  // Finding #3: the follow-up horizon is one shared constant; a task beyond it
  // is excluded.
  it('uses the shared FOLLOWUP_WINDOW_DAYS horizon for follow-up tasks', () => {
    expect(FOLLOWUP_WINDOW_DAYS).toBe(7);
    const near = { id: 'tn', title: 'ZZ Due Soon', dueAt: '2027-01-02T00:00:00.000Z' }; // ~3 days
    const far = { id: 'tf', title: 'ZZ Due Far', dueAt: '2027-01-20T00:00:00.000Z' }; // ~21 days
    const r = composeWeekly({ goals: [], opps: [], quotes: [], tasks: [near, far] }, now);
    expect(r.body).toContain('ZZ Due Soon');
    expect(r.body).not.toContain('ZZ Due Far');
  });
});

describe('previousMonthAnchor', () => {
  it('resolves to a day inside the month that just ended', () => {
    expect(monthPeriod(previousMonthAnchor('2027-01-01T03:00:00.000Z')).label).toBe('Dec 2026');
    expect(monthPeriod(previousMonthAnchor('2027-04-01T03:00:00.000Z')).label).toBe('Mar 2027');
    expect(monthPeriod(previousMonthAnchor('2026-12-01T03:00:00.000Z')).label).toBe('Nov 2026');
  });
});

describe('composeMonthly', () => {
  const decGoals: ReportGoal[] = [
    { metric: GoalMetric.REVENUE_BOOKED, period: GoalPeriod.ANNUAL, financialYear: '2026-27', unit: MetricUnit.INR, targetValue: 12000000, actualValue: 9000000 },
    { metric: GoalMetric.PROJECTS_WON, period: GoalPeriod.Q3, financialYear: '2026-27', unit: MetricUnit.COUNT, targetValue: 20, actualValue: 18 },
  ];
  const decOpps: ReportOpp[] = [
    // Win dated the LAST day of Dec — the daily snapshot (02:00 on 31 Dec) would miss it; live recompute catches it.
    mkOpp({ id: 'w', name: 'Villa 7', lakhiStage: LakhiStage.WON, wonValueInr: 1234567, wonAt: '2026-12-31T12:00:00.000Z', createdAt: '2026-12-02T00:00:00.000Z' }),
    mkOpp({ id: 'l', lakhiStage: LakhiStage.NEW_LEAD, createdAt: '2026-12-10T00:00:00.000Z' }),
  ];

  it('reports the completed month at a quarter boundary (Jan 1 -> Dec, Q3)', () => {
    const r = composeMonthly({ goals: decGoals, opps: decOpps, quotes: [] }, '2027-01-01T03:00:00.000Z');
    expect(r.periodLabel).toBe('Dec 2026');
    expect(r.body).toMatch(/Revenue booked/);
    expect(r.body).toContain('₹12,34,567'); // live recompute includes the 31 Dec win
    expect(r.body).toMatch(/Q3/); // goal progress keyed to the reported month's quarter
    expect(r.body).toContain('Villa 7'); // wins list
    expect(r.body).toContain('Pending M3'); // registers/GST stub
  });

  it('reports the completed month at an FY boundary (Apr 1 -> Mar, prior FY)', () => {
    const r = composeMonthly({ goals: [], opps: [], quotes: [] }, '2027-04-01T03:00:00.000Z');
    expect(r.periodLabel).toBe('Mar 2027');
  });

  it('monthly KPIs are an honest allow-list (null non-finance = no activity; only finance = Pending M3)', () => {
    // Dec had a win + a lead but NO quotes and NO handovers due → quote-to-win
    // and on-time-handover % come back null from computeKpis.
    const r = composeMonthly({ goals: decGoals, opps: decOpps, quotes: [] }, '2027-01-01T03:00:00.000Z');
    for (const label of ['Revenue booked', 'Projects won', 'Leads', 'Lead → Won %', 'Average deal size', 'On-time handover %']) {
      expect(r.body).toContain(label);
    }
    // point-in-time pipeline + quote-to-win + the duplicate on-time key are NOT in the month report
    expect(r.body).not.toMatch(/Pipeline value/);
    expect(r.body).not.toMatch(/Quote-to-win/);
    // a null OPERATIONAL metric reads "no activity", never "Pending M3"
    expect(r.body).toMatch(/On-time handover %:.*no activity/i);
    // "Pending M3" appears exactly once — the finance registers/GST stub, nothing else
    expect((r.body.match(/Pending M3/g) ?? []).length).toBe(1);
  });

  it('empty month renders without throwing', () => {
    const r = composeMonthly({ goals: [], opps: [], quotes: [] }, '2027-01-01T03:00:00.000Z');
    expect(r.periodLabel).toBe('Dec 2026');
    expect(r.body).toMatch(/None/);
  });
});
