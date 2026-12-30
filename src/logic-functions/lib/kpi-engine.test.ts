import { describe, expect, it } from 'vitest';

import {
  financialYearOf,
  fyPeriod,
  inPeriod,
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
