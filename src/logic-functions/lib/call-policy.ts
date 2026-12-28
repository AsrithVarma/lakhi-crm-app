/**
 * Call Policy engine — PURE business logic for M1 automations.
 *
 * The call rules (SLA, attempts, intervals, calling hours, WhatsApp/Lost
 * thresholds) are DATA: they live in the active Call Policy record and are parsed
 * here at run time. Nothing in this file hard-codes a policy number — the fallbacks
 * below are only a last-resort guard for a half-filled record, mirroring the
 * questionnaire #3 working defaults. The logic-function handlers stay thin and
 * delegate every decision to these functions, which are unit-tested.
 */

import { CallOutcome, LakhiStage, LostReason } from 'src/constants/m1-identifiers';

/** A Call Policy record as returned by the API (fields may be null/absent). */
export type RawCallPolicy = {
  slaWorkingHours?: number | null;
  callingHourStart?: number | null;
  callingHourEnd?: number | null;
  callingDays?: string | null;
  maxAttempts?: number | null;
  attemptIntervalDays?: string | null;
  whatsappAfterAttempt?: number | null;
  lostAfterAttempt?: number | null;
  reEngageMonths?: number | null;
};

/** The policy after parsing, ready for the scheduling/decision helpers. */
export type ParsedCallPolicy = {
  slaWorkingHours: number;
  callingHourStart: number;
  callingHourEnd: number;
  /** JS getDay() values (0 = Sunday … 6 = Saturday) that are calling days. */
  callingDays: number[];
  maxAttempts: number;
  /** Day offsets from lead creation, one per attempt, e.g. [0, 1, 3, 5]. */
  attemptIntervalDays: number[];
  whatsappAfterAttempt: number;
  lostAfterAttempt: number;
  reEngageMonths: number;
};

/** Last-resort guards mirroring questionnaire #3 — the seed record sets real values. */
const FALLBACK: ParsedCallPolicy = {
  slaWorkingHours: 2,
  callingHourStart: 9,
  callingHourEnd: 19,
  callingDays: [1, 2, 3, 4, 5, 6], // Mon–Sat
  maxAttempts: 4,
  attemptIntervalDays: [0, 1, 3, 5],
  whatsappAfterAttempt: 2,
  lostAfterAttempt: 4,
  reEngageMonths: 3,
};

const WEEKDAY_TO_INDEX: Record<string, number> = {
  sun: 0, sunday: 0,
  mon: 1, monday: 1,
  tue: 2, tues: 2, tuesday: 2,
  wed: 3, wednesday: 3,
  thu: 4, thur: 4, thurs: 4, thursday: 4,
  fri: 5, friday: 5,
  sat: 6, saturday: 6,
};

function parseWeekdays(raw: string | null | undefined): number[] {
  if (!raw) {
    return FALLBACK.callingDays;
  }
  const days = raw
    .split(',')
    .map((part) => WEEKDAY_TO_INDEX[part.trim().toLowerCase()])
    .filter((value): value is number => value !== undefined);
  return days.length > 0 ? Array.from(new Set(days)).sort((a, b) => a - b) : FALLBACK.callingDays;
}

function parseIntList(raw: string | null | undefined, fallback: number[]): number[] {
  if (!raw) {
    return fallback;
  }
  const list = raw
    .split(',')
    .map((part) => Number(part.trim()))
    .filter((value) => Number.isFinite(value) && value >= 0);
  return list.length > 0 ? list : fallback;
}

function num(value: number | null | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/** Parse a raw Call Policy record into a fully-resolved policy for the engine. */
export function parseCallPolicy(raw: RawCallPolicy | null | undefined): ParsedCallPolicy {
  if (!raw) {
    return { ...FALLBACK };
  }
  return {
    slaWorkingHours: num(raw.slaWorkingHours, FALLBACK.slaWorkingHours),
    callingHourStart: num(raw.callingHourStart, FALLBACK.callingHourStart),
    callingHourEnd: num(raw.callingHourEnd, FALLBACK.callingHourEnd),
    callingDays: parseWeekdays(raw.callingDays),
    maxAttempts: num(raw.maxAttempts, FALLBACK.maxAttempts),
    attemptIntervalDays: parseIntList(raw.attemptIntervalDays, FALLBACK.attemptIntervalDays),
    whatsappAfterAttempt: num(raw.whatsappAfterAttempt, FALLBACK.whatsappAfterAttempt),
    lostAfterAttempt: num(raw.lostAfterAttempt, FALLBACK.lostAfterAttempt),
    reEngageMonths: num(raw.reEngageMonths, FALLBACK.reEngageMonths),
  };
}

/* -------------------------------------------------------------------------- */
/* Scheduling (pure; calling hours/days are interpreted in IST, +05:30, no DST) */
/* -------------------------------------------------------------------------- */

/**
 * Calling windows and SLA are defined in India Standard Time. The worker runtime
 * runs on UTC, so we do the wall-clock arithmetic in an IST-shifted frame: a Date
 * shifted by +05:30 whose UTC getters and setters read and write IST wall-clock,
 * then shift back to a real UTC instant. This is correct regardless of the
 * container's own timezone (India has no daylight saving).
 */
const IST_OFFSET_MINUTES = 5 * 60 + 30;

/** View a real instant as an IST wall-clock Date (read its getUTC* fields). */
function toIstWall(instant: Date): Date {
  return new Date(instant.getTime() + IST_OFFSET_MINUTES * 60000);
}

/** Convert an IST wall-clock Date back to the real UTC instant. */
function fromIstWall(wall: Date): Date {
  return new Date(wall.getTime() - IST_OFFSET_MINUTES * 60000);
}

function isCallingDay(wall: Date, policy: ParsedCallPolicy): boolean {
  return policy.callingDays.includes(wall.getUTCDay());
}

/** Move an IST wall-clock date to the start of the next calling window at/after it. */
function toNextCallingWindow(wall: Date, policy: ParsedCallPolicy): Date {
  const cur = new Date(wall);
  // Walk at most ~2 weeks of days to find a calling day with remaining window.
  for (let i = 0; i < 15; i++) {
    if (isCallingDay(cur, policy)) {
      const hour = cur.getUTCHours() + cur.getUTCMinutes() / 60;
      if (hour < policy.callingHourStart) {
        cur.setUTCHours(policy.callingHourStart, 0, 0, 0);
        return cur;
      }
      if (hour < policy.callingHourEnd) {
        return cur; // already inside a calling window
      }
    }
    // Not a calling day, or past the window — jump to next day's window start.
    cur.setUTCDate(cur.getUTCDate() + 1);
    cur.setUTCHours(policy.callingHourStart, 0, 0, 0);
  }
  return cur;
}

/**
 * The first-call SLA deadline: `slaWorkingHours` of calling-window time counted
 * forward from when the lead was created, skipping nights and non-calling days.
 * Computed in IST; returns the real UTC instant.
 */
export function computeFirstCallDueAt(createdAt: Date, policy: ParsedCallPolicy): Date {
  let cur = toNextCallingWindow(toIstWall(createdAt), policy);
  let remainingMinutes = Math.max(0, Math.round(policy.slaWorkingHours * 60));

  // Consume the window of the current day, then roll to the next window.
  while (remainingMinutes > 0) {
    const windowEnd = new Date(cur);
    windowEnd.setUTCHours(policy.callingHourEnd, 0, 0, 0);
    const availableMinutes = Math.round((windowEnd.getTime() - cur.getTime()) / 60000);

    if (availableMinutes >= remainingMinutes) {
      cur = new Date(cur.getTime() + remainingMinutes * 60000);
      remainingMinutes = 0;
    } else {
      remainingMinutes -= availableMinutes;
      // Jump to the next calling window.
      const nextDay = new Date(windowEnd);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);
      nextDay.setUTCHours(policy.callingHourStart, 0, 0, 0);
      cur = toNextCallingWindow(nextDay, policy);
    }
  }
  return fromIstWall(cur);
}

/**
 * When the next attempt is due: lead-creation date + the configured day offset
 * for that attempt, at the start of the IST calling window, rolled to a calling
 * day. `nextAttemptNumber` is 1-based (the attempt about to be scheduled).
 * Returns the real UTC instant.
 */
export function computeNextAttemptDueAt(
  leadCreatedAt: Date,
  nextAttemptNumber: number,
  policy: ParsedCallPolicy,
): Date {
  const offsets = policy.attemptIntervalDays;
  const index = Math.min(Math.max(nextAttemptNumber - 1, 0), offsets.length - 1);
  const offsetDays = offsets[index] ?? 0;

  const due = toIstWall(leadCreatedAt);
  due.setUTCDate(due.getUTCDate() + offsetDays);
  due.setUTCHours(policy.callingHourStart, 0, 0, 0);
  return fromIstWall(toNextCallingWindow(due, policy));
}

/* -------------------------------------------------------------------------- */
/* Decision: what a saved Call Log means for the lead                          */
/* -------------------------------------------------------------------------- */

export type CallTaskKind = 'FOLLOW_UP' | 'NEXT_ATTEMPT';

export type CallDecision = {
  /** New pipeline stage to set on the opportunity, if any. */
  setStage?: LakhiStage;
  /** Lost reason to set (only when setStage === LOST). */
  setLostReason?: LostReason;
  /** Running attempt count to persist on the opportunity, if any. */
  setCallAttempts?: number;
  /** A task to create (its due date is computed by the handler via the schedulers). */
  task?: { kind: CallTaskKind; attemptNumber?: number };
  /** Whether a WhatsApp nudge should be sent (M6 wires the actual send). */
  sendWhatsApp: boolean;
  /** Human-readable explanation, logged by the handler. */
  reason: string;
};

/**
 * Decide the outcome of a saved Call Log, per the active Call Policy. Pure.
 *
 * @param outcome        the Call Log's outcome
 * @param attemptNumber  which attempt this call log represents (1-based)
 * @param policy         the parsed active Call Policy
 */
export function decideCallOutcome(params: {
  outcome: CallOutcome;
  attemptNumber: number;
  policy: ParsedCallPolicy;
}): CallDecision {
  const { outcome, attemptNumber, policy } = params;

  switch (outcome) {
    case CallOutcome.INTERESTED:
      return {
        setStage: LakhiStage.QUALIFIED,
        setCallAttempts: attemptNumber,
        sendWhatsApp: false,
        reason: 'Interested → Qualified',
      };

    case CallOutcome.NOT_INTERESTED:
      return {
        setStage: LakhiStage.LOST,
        setLostReason: LostReason.NOT_INTERESTED,
        setCallAttempts: attemptNumber,
        sendWhatsApp: false,
        reason: 'Not interested → Lost',
      };

    case CallOutcome.CALL_BACK:
      return {
        setCallAttempts: attemptNumber,
        task: { kind: 'FOLLOW_UP' },
        sendWhatsApp: false,
        reason: 'Call back later → follow-up task',
      };

    case CallOutcome.NOT_REACHABLE: {
      const reachedLostThreshold = attemptNumber >= policy.lostAfterAttempt;
      if (reachedLostThreshold) {
        return {
          setStage: LakhiStage.LOST,
          setLostReason: LostReason.NOT_REACHABLE,
          setCallAttempts: attemptNumber,
          // Send the final nudge if the WhatsApp threshold is at/under the last attempt.
          sendWhatsApp: false,
          reason: `Not reachable on attempt ${attemptNumber} ≥ ${policy.lostAfterAttempt} → Lost`,
        };
      }
      return {
        setCallAttempts: attemptNumber,
        task: { kind: 'NEXT_ATTEMPT', attemptNumber: attemptNumber + 1 },
        // Nudge exactly when this attempt reaches the WhatsApp threshold.
        sendWhatsApp: attemptNumber === policy.whatsappAfterAttempt,
        reason: `Not reachable on attempt ${attemptNumber} → schedule attempt ${attemptNumber + 1}`,
      };
    }

    default:
      return { sendWhatsApp: false, reason: 'No matching outcome; no action' };
  }
}
