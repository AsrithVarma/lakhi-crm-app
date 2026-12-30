import { describe, expect, it } from 'vitest';

import { GoalMetric, KpiMetric, MetricUnit } from 'src/constants/m5-identifiers';
import {
  computeKpis,
  financialYearOf,
  fyPeriod,
  inPeriod,
  type KpiResult,
  type MetricKey,
  type OppRow,
  type QuoteRow,
  monthPeriod,
  quarterPeriod,
} from 'src/logic-functions/lib/kpi-engine';

describe('FY / period date helpers (IST calendar, FY Apr-Mar)', () => {
  it('FY: Jan-Mar belongs to the prior-year FY', () => {
    expect(financialYearOf('2027-02-15T00:00:00.000Z')).toBe('2026-27');
    expect(financialYearOf('2026-04-01T00:00:00.000Z')).toBe('2026-27');
    // 12:00Z on Mar 31 is still 17:30 IST on Mar 31 -> prior FY.
    expect(financialYearOf('2026-03-31T12:00:00.000Z')).toBe('2025-26');
  });

  it('FY period bounds: Apr 1 (IST) to next Apr 1 (IST)', () => {
    const p = fyPeriod('2026-11-10T00:00:00.000Z');
    expect(p.label).toBe('2026-27');
    expect(p.start).toBe('2026-03-31T18:30:00.000Z'); // IST 2026-04-01 00:00
    expect(p.end).toBe('2027-03-31T18:30:00.000Z'); // IST 2027-04-01 00:00
  });

  it('quarter label + bounds, festive Q3 (Oct-Dec)', () => {
    const p = quarterPeriod('2026-11-10T00:00:00.000Z');
    expect(p.label).toBe('FY26-27 Q3');
    expect(p.start).toBe('2026-09-30T18:30:00.000Z'); // IST 2026-10-01 00:00
    expect(p.end).toBe('2026-12-31T18:30:00.000Z'); // IST 2027-01-01 00:00
  });

  it('quarter: Jan-Mar is Q4 of the prior-year FY', () => {
    const p = quarterPeriod('2027-02-15T00:00:00.000Z');
    expect(p.label).toBe('FY26-27 Q4');
    expect(p.start).toBe('2026-12-31T18:30:00.000Z'); // IST 2027-01-01 00:00
    expect(p.end).toBe('2027-03-31T18:30:00.000Z'); // IST 2027-04-01 00:00
  });

  it('month label + half-open bounds', () => {
    const p = monthPeriod('2026-12-30T00:00:00.000Z');
    expect(p.label).toBe('Dec 2026');
    expect(p.start).toBe('2026-11-30T18:30:00.000Z'); // IST 2026-12-01 00:00
    expect(p.end).toBe('2026-12-31T18:30:00.000Z'); // IST 2027-01-01 00:00
    expect(inPeriod('2026-12-01T00:00:00.000+05:30', p)).toBe(true); // == start
    expect(inPeriod('2027-01-01T00:00:00.000+05:30', p)).toBe(false); // == end (exclusive)
    expect(inPeriod(null, p)).toBe(false);
  });
});

describe('computeKpis', () => {
  const DEC = monthPeriod('2026-12-15T00:00:00.000Z'); // IST Dec 2026
  const NOW = '2026-12-15T06:00:00.000Z';
  const inDec = '2026-12-10T10:00:00.000Z'; // IST Dec 10
  const inNov = '2026-11-10T10:00:00.000Z'; // IST Nov 10 (outside Dec)

  const opp = (o: Partial<OppRow> & { id: string }): OppRow => ({
    id: o.id,
    lakhiStage: o.lakhiStage ?? null,
    wonValueInr: o.wonValueInr ?? null,
    quotedValueInr: o.quotedValueInr ?? null,
    createdAt: o.createdAt ?? null,
    wonAt: o.wonAt ?? null,
    plannedHandoverDate: o.plannedHandoverDate ?? null,
    daysDelayed: o.daysDelayed ?? null,
    percentComplete: o.percentComplete ?? null,
  });

  // A: won in Dec (created Nov). B: won in Dec AND a Dec lead.
  // C,D: open Dec leads with quoted value (pipeline). E,F: open Dec leads, no value.
  // G: on-time handover due Dec. H: late handover due Dec.
  const OPPS: OppRow[] = [
    opp({ id: 'A', lakhiStage: 'WON', wonValueInr: 300000, wonAt: inDec, createdAt: inNov }),
    opp({ id: 'B', lakhiStage: 'WON', wonValueInr: 200000, wonAt: inDec, createdAt: inDec }),
    opp({ id: 'C', lakhiStage: 'QUALIFIED', quotedValueInr: 500000, createdAt: inDec }),
    opp({ id: 'D', lakhiStage: 'QUOTE_SENT', quotedValueInr: 300000, createdAt: inDec }),
    opp({ id: 'E', lakhiStage: 'NEGOTIATION', createdAt: inDec }),
    opp({ id: 'F', lakhiStage: 'NEW_LEAD', createdAt: inDec }),
    opp({ id: 'G', lakhiStage: 'HANDOVER', plannedHandoverDate: inDec, daysDelayed: 0, percentComplete: 100, createdAt: inNov, wonAt: inNov }),
    opp({ id: 'H', lakhiStage: 'HANDOVER', plannedHandoverDate: inDec, daysDelayed: 5, percentComplete: 100, createdAt: inNov, wonAt: inNov }),
  ];
  // quotes raised in Dec for 4 distinct opps (C twice -> still distinct 4).
  const QUOTES: QuoteRow[] = [
    { id: 'q1', opportunityId: 'C', createdAt: inDec },
    { id: 'q2', opportunityId: 'C', createdAt: inDec },
    { id: 'q3', opportunityId: 'D', createdAt: inDec },
    { id: 'q4', opportunityId: 'E', createdAt: inDec },
    { id: 'q5', opportunityId: 'F', createdAt: inDec },
    { id: 'q6', opportunityId: 'A', createdAt: inNov }, // outside period, ignored
  ];

  const val = (rs: KpiResult[], m: MetricKey): number | null | undefined =>
    rs.find((x) => x.metric === m)?.value;
  const unit = (rs: KpiResult[], m: MetricKey): MetricUnit | undefined =>
    rs.find((x) => x.metric === m)?.unit;

  const r = computeKpis({ opps: OPPS, quotes: QUOTES, now: NOW }, DEC);

  it('revenue booked + projects won window by wonAt; wonAt outside period excluded', () => {
    expect(val(r, KpiMetric.REVENUE_BOOKED)).toBe(500000);
    expect(val(r, GoalMetric.PROJECTS_WON)).toBe(2);
    expect(val(r, KpiMetric.AVG_DEAL_SIZE)).toBe(250000);
    expect(unit(r, KpiMetric.REVENUE_BOOKED)).toBe(MetricUnit.INR);
    expect(unit(r, GoalMetric.PROJECTS_WON)).toBe(MetricUnit.COUNT);
  });

  it('pipeline value = open opps quoted value at now (not windowed)', () => {
    expect(val(r, KpiMetric.PIPELINE_VALUE)).toBe(800000);
  });

  it('leads + lead->won %; zero-denominator -> 0 not NaN', () => {
    expect(val(r, KpiMetric.LEADS)).toBe(5);
    expect(val(r, KpiMetric.LEAD_TO_WON_PCT)).toBeCloseTo(40, 5);
    const noLeads = computeKpis(
      { opps: OPPS.map((o) => ({ ...o, createdAt: inNov })), quotes: QUOTES, now: NOW },
      DEC,
    );
    expect(val(noLeads, KpiMetric.LEADS)).toBe(0);
    expect(val(noLeads, KpiMetric.LEAD_TO_WON_PCT)).toBe(0);
  });

  it('quote-to-win % over distinct opps quoted in period; null when none', () => {
    expect(val(r, KpiMetric.QUOTE_TO_WIN_PCT)).toBeCloseTo(50, 5); // 2 won / 4 distinct quoted
    const noQuotes = computeKpis({ opps: OPPS, quotes: [], now: NOW }, DEC);
    expect(val(noQuotes, KpiMetric.QUOTE_TO_WIN_PCT)).toBeNull();
  });

  it('on-time handover % over opps due in period; null when none due', () => {
    expect(val(r, KpiMetric.ON_TIME_HANDOVER_PCT)).toBeCloseTo(50, 5); // G on time, H late
    expect(val(r, GoalMetric.ON_TIME_HANDOVERS)).toBeCloseTo(50, 5); // goal key mirrors pct
    const noHand = computeKpis(
      { opps: OPPS.map((o) => ({ ...o, plannedHandoverDate: null })), quotes: QUOTES, now: NOW },
      DEC,
    );
    expect(val(noHand, KpiMetric.ON_TIME_HANDOVER_PCT)).toBeNull();
  });

  it('deferred finance metrics return value null', () => {
    for (const m of [KpiMetric.REVENUE_COLLECTED, KpiMetric.OVERDUE_RECEIVABLES, KpiMetric.GROSS_MARGIN_PCT]) {
      expect(val(r, m)).toBeNull();
    }
  });
});
