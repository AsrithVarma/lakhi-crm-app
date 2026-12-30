/**
 * M3 — Payment milestone composition (pure, no I/O).
 *
 * Turns milestone template lines (data from records) into the milestones to
 * create for a won deal, and decides whether they should be created at all.
 */
import { LakhiStage } from 'src/constants/m1-identifiers';
import { paymentMilestones, type PaymentSplit } from 'src/logic-functions/lib/quote-pricing';

export type MilestoneTemplateLineInput = {
  name: string;
  percentage: number | null;
  trigger: string | null;
  sequence: number | null;
};

export type ComposedMilestone = {
  name: string;
  percentage: number;
  amountInr: number;
  trigger: string | null;
  sequence: number;
  status: 'PENDING';
};

/** Order by sequence (nulls last) and split the project value across the lines. */
export const composeMilestones = (
  lines: MilestoneTemplateLineInput[],
  projectValueInr: number,
): ComposedMilestone[] => {
  const sorted = [...lines].sort((a, b) => {
    if (a.sequence == null) return b.sequence == null ? 0 : 1;
    if (b.sequence == null) return -1;
    return a.sequence - b.sequence;
  });
  const split: PaymentSplit = sorted.map((l) => ({ label: l.name, percent: l.percentage ?? 0 }));
  const stages = paymentMilestones(projectValueInr, split);
  return sorted.map((line, i) => ({
    name: line.name,
    percentage: line.percentage ?? 0,
    // A misconfigured template whose percentages exceed 100 drives the
    // last (remainder-absorbing) line negative; never emit a negative amount.
    amountInr: Math.max(0, stages[i].amount),
    trigger: line.trigger,
    sequence: line.sequence ?? i,
    status: 'PENDING',
  }));
};

/** True only for a won/executing deal with a positive value and no milestones yet. */
export const shouldCreateMilestones = (input: {
  stage: string | null;
  existingCount: number;
  wonValueInr: number | null;
}): boolean =>
  (input.stage === LakhiStage.WON || input.stage === LakhiStage.EXECUTION) &&
  input.existingCount === 0 &&
  (input.wonValueInr ?? 0) > 0;
