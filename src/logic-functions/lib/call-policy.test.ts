import { describe, expect, it } from 'vitest';

import { CallOutcome, LakhiStage, LostReason } from 'src/constants/m1-identifiers';
import {
  computeFirstCallDueAt,
  computeNextAttemptDueAt,
  decideCallOutcome,
  parseCallPolicy,
  type ParsedCallPolicy,
} from 'src/logic-functions/lib/call-policy';

/** The questionnaire #3 working defaults, as the seed record will store them. */
const DEFAULT_POLICY: ParsedCallPolicy = parseCallPolicy({
  slaWorkingHours: 2,
  callingHourStart: 9,
  callingHourEnd: 19,
  callingDays: 'Mon,Tue,Wed,Thu,Fri,Sat',
  maxAttempts: 4,
  attemptIntervalDays: '0,1,3,5',
  whatsappAfterAttempt: 2,
  lostAfterAttempt: 4,
  reEngageMonths: 3,
});

describe('parseCallPolicy', () => {
  it('parses weekday and interval lists', () => {
    expect(DEFAULT_POLICY.callingDays).toEqual([1, 2, 3, 4, 5, 6]);
    expect(DEFAULT_POLICY.attemptIntervalDays).toEqual([0, 1, 3, 5]);
  });

  it('falls back to safe defaults for a null record', () => {
    const p = parseCallPolicy(null);
    expect(p.slaWorkingHours).toBe(2);
    expect(p.lostAfterAttempt).toBe(4);
    expect(p.callingDays).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('respects edited values (rules are data)', () => {
    const p = parseCallPolicy({ maxAttempts: 5, lostAfterAttempt: 5, attemptIntervalDays: '0,2,4,6,8' });
    expect(p.maxAttempts).toBe(5);
    expect(p.lostAfterAttempt).toBe(5);
    expect(p.attemptIntervalDays).toEqual([0, 2, 4, 6, 8]);
  });
});

describe('decideCallOutcome', () => {
  it('Interested → Qualified', () => {
    const d = decideCallOutcome({ outcome: CallOutcome.INTERESTED, attemptNumber: 1, policy: DEFAULT_POLICY });
    expect(d.setStage).toBe(LakhiStage.QUALIFIED);
    expect(d.sendWhatsApp).toBe(false);
  });

  it('Not interested → Lost (Not interested)', () => {
    const d = decideCallOutcome({ outcome: CallOutcome.NOT_INTERESTED, attemptNumber: 1, policy: DEFAULT_POLICY });
    expect(d.setStage).toBe(LakhiStage.LOST);
    expect(d.setLostReason).toBe(LostReason.NOT_INTERESTED);
  });

  it('Call back → follow-up task, no stage change', () => {
    const d = decideCallOutcome({ outcome: CallOutcome.CALL_BACK, attemptNumber: 1, policy: DEFAULT_POLICY });
    expect(d.task?.kind).toBe('FOLLOW_UP');
    expect(d.setStage).toBeUndefined();
  });

  it('Not reachable (attempt 1) → schedule attempt 2, no WhatsApp yet', () => {
    const d = decideCallOutcome({ outcome: CallOutcome.NOT_REACHABLE, attemptNumber: 1, policy: DEFAULT_POLICY });
    expect(d.task).toEqual({ kind: 'NEXT_ATTEMPT', attemptNumber: 2 });
    expect(d.sendWhatsApp).toBe(false);
    expect(d.setStage).toBeUndefined();
  });

  it('Not reachable (attempt 2) → schedule attempt 3 AND send WhatsApp', () => {
    const d = decideCallOutcome({ outcome: CallOutcome.NOT_REACHABLE, attemptNumber: 2, policy: DEFAULT_POLICY });
    expect(d.task).toEqual({ kind: 'NEXT_ATTEMPT', attemptNumber: 3 });
    expect(d.sendWhatsApp).toBe(true);
  });

  it('Not reachable (attempt 4 = lost threshold) → Lost (Not reachable), no task', () => {
    const d = decideCallOutcome({ outcome: CallOutcome.NOT_REACHABLE, attemptNumber: 4, policy: DEFAULT_POLICY });
    expect(d.setStage).toBe(LakhiStage.LOST);
    expect(d.setLostReason).toBe(LostReason.NOT_REACHABLE);
    expect(d.task).toBeUndefined();
  });

  it('honours an edited lost threshold (data, not code)', () => {
    const policy = parseCallPolicy({ lostAfterAttempt: 6, whatsappAfterAttempt: 3 });
    const d = decideCallOutcome({ outcome: CallOutcome.NOT_REACHABLE, attemptNumber: 4, policy });
    expect(d.setStage).toBeUndefined();
    expect(d.task).toEqual({ kind: 'NEXT_ATTEMPT', attemptNumber: 5 });
  });
});

/**
 * Calling windows are defined in IST. These helpers express inputs as IST
 * wall-clock instants and read results back as IST wall-clock, so the tests are
 * independent of the machine's own timezone.
 */
const IST_MS = (5 * 60 + 30) * 60000;
/** An instant whose IST wall-clock is the given Y/M/D H:M. */
const istDate = (y: number, mo: number, d: number, h: number, mi = 0) =>
  new Date(Date.UTC(y, mo, d, h, mi) - IST_MS);
/** [year, month, date, hour, minute] of an instant's IST wall-clock. */
const istParts = (date: Date) => {
  const s = new Date(date.getTime() + IST_MS);
  return [s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate(), s.getUTCHours(), s.getUTCMinutes()];
};
/** IST weekday (0 = Sunday … 6 = Saturday) of an instant. */
const istWeekday = (date: Date) => new Date(date.getTime() + IST_MS).getUTCDay();

describe('computeFirstCallDueAt (IST)', () => {
  // 2026-12-07 is a Monday; 2026-12-05 is a Saturday (in IST).
  it('adds SLA hours inside the same calling window', () => {
    const due = computeFirstCallDueAt(istDate(2026, 11, 7, 10, 0), DEFAULT_POLICY);
    expect(istParts(due)).toEqual([2026, 11, 7, 12, 0]);
  });

  it('clamps a before-hours lead to the window start', () => {
    const due = computeFirstCallDueAt(istDate(2026, 11, 7, 7, 0), DEFAULT_POLICY);
    expect(istParts(due).slice(2, 4)).toEqual([7, 11]);
  });

  it('spills remaining SLA time into the next calling day', () => {
    // Mon 18:00 IST → 1h left today, 1h tomorrow (Tue) from 09:00 → 10:00.
    const due = computeFirstCallDueAt(istDate(2026, 11, 7, 18, 0), DEFAULT_POLICY);
    expect(istParts(due).slice(2, 4)).toEqual([8, 10]);
  });

  it('skips a non-calling day (Sunday)', () => {
    // Sat 18:30 IST → 0.5h today, 1.5h left; Sunday skipped; Mon 09:00 + 1.5h → 10:30.
    const due = computeFirstCallDueAt(istDate(2026, 11, 5, 18, 30), DEFAULT_POLICY);
    expect(istParts(due).slice(2, 5)).toEqual([7, 10, 30]);
  });

  it('produces a UTC instant 5.5h behind the IST wall-clock', () => {
    // Mon 10:00 IST + 2h = 12:00 IST = 06:30 UTC.
    const due = computeFirstCallDueAt(istDate(2026, 11, 7, 10, 0), DEFAULT_POLICY);
    expect(due.toISOString()).toBe('2026-12-07T06:30:00.000Z');
  });
});

describe('computeNextAttemptDueAt (IST)', () => {
  const leadCreated = istDate(2026, 11, 7, 14, 0); // Mon 14:00 IST

  it('uses the configured day offset for the attempt', () => {
    const due = computeNextAttemptDueAt(leadCreated, 2, DEFAULT_POLICY); // offset 1 day
    expect(istParts(due).slice(2, 4)).toEqual([8, 9]);
  });

  it('clamps attempts beyond the offset list to the last offset', () => {
    const due = computeNextAttemptDueAt(leadCreated, 6, DEFAULT_POLICY); // last offset = 5 → Dec 12
    expect(istParts(due).slice(1, 3)).toEqual([11, 12]);
  });

  it('rolls a due date on a non-calling day forward', () => {
    // Mon-Fri only; offset 6 → Dec 13 (Sunday) → rolls to Mon Dec 14.
    const policy = parseCallPolicy({ callingDays: 'Mon,Tue,Wed,Thu,Fri', attemptIntervalDays: '6' });
    const due = computeNextAttemptDueAt(leadCreated, 1, policy);
    expect([...istParts(due).slice(2, 3), istWeekday(due), istParts(due)[3]]).toEqual([14, 1, 9]);
  });
});
