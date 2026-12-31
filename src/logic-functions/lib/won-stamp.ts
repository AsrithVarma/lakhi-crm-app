/**
 * Decide whether to stamp Opportunity.wonAt (pure, no I/O).
 *
 * A deal is "won" once it reaches Won — or any stage beyond it (Execution,
 * Handover). wonAt must be stamped however the win happens (quote acceptance
 * OR a direct pipeline-stage change), so the KPI engine attributes revenue and
 * wins to the right period. Idempotent: never overwrite an existing wonAt.
 */

import { LakhiStage } from 'src/constants/m1-identifiers';

const WON_OR_BEYOND = new Set<string>([LakhiStage.WON, LakhiStage.EXECUTION, LakhiStage.HANDOVER]);

export function shouldStampWonAt(stage: string | null, existingWonAt: string | null): boolean {
  if (existingWonAt) return false;
  if (!stage) return false;
  return WON_OR_BEYOND.has(stage);
}
