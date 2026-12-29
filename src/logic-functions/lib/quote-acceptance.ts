/**
 * M2 / Slice 5 — Quote acceptance decision (pure, no I/O).
 *
 * When a Quote reaches "Accepted" we want to close the loop into execution:
 * move its Opportunity to Won, which the live M4 `auto-plan-on-won` function
 * turns into the project task plan. This module holds the decision only, so it
 * is unit-tested without Twenty:
 *   - promote only when the quote is actually Accepted; and
 *   - never override an Opportunity whose win/lose outcome is already decided
 *     (Won / Execution / Handover / Lost) — that keeps the handler idempotent
 *     and stops a late quote edit from reopening or rebuilding a live project.
 *
 * (Wiring an accepted quote into M3 GST invoicing is deliberately NOT done here:
 * the M3 finance automations are on hold pending CA-confirmed GST data.)
 */

import { LakhiStage } from 'src/constants/m1-identifiers';
import { QuoteStatus } from 'src/constants/m2-quote-identifiers';

/** Stages whose win/lose outcome is already settled — a quote event must not change them. */
export const DECIDED_STAGES: ReadonlySet<string> = new Set<string>([
  LakhiStage.WON,
  LakhiStage.EXECUTION,
  LakhiStage.HANDOVER,
  LakhiStage.LOST,
]);

/** The stage an accepted quote promotes its opportunity to. */
export const PROMOTE_TO_STAGE: string = LakhiStage.WON;

export type AcceptanceInput = {
  quoteStatus: string | null;
  oppStage: string | null;
  grandTotalInr: number | null;
};

export type AcceptanceDecision = {
  promote: boolean;
  reason: string;
  toStage: string | null;
  wonValueInr: number | null;
};

/** Decide whether an accepted quote should promote its opportunity, and to what. */
export const decideQuoteAcceptance = (input: AcceptanceInput): AcceptanceDecision => {
  if (input.quoteStatus !== QuoteStatus.ACCEPTED) {
    return {
      promote: false,
      reason: `quote status ${input.quoteStatus ?? 'null'} is not Accepted`,
      toStage: null,
      wonValueInr: null,
    };
  }
  if (input.oppStage && DECIDED_STAGES.has(input.oppStage)) {
    return {
      promote: false,
      reason: `opportunity stage ${input.oppStage} is already decided`,
      toStage: null,
      wonValueInr: null,
    };
  }
  return {
    promote: true,
    reason: 'quote accepted; promoting opportunity to Won',
    toStage: PROMOTE_TO_STAGE,
    wonValueInr: input.grandTotalInr,
  };
};
