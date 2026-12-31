import { describe, expect, it } from 'vitest';

import { LakhiStage } from 'src/constants/m1-identifiers';
import { shouldStampWonAt } from 'src/logic-functions/lib/won-stamp';

describe('shouldStampWonAt', () => {
  it('stamps when entering a won-or-beyond stage with no existing wonAt', () => {
    expect(shouldStampWonAt(LakhiStage.WON, null)).toBe(true);
    expect(shouldStampWonAt(LakhiStage.EXECUTION, null)).toBe(true);
    expect(shouldStampWonAt(LakhiStage.HANDOVER, null)).toBe(true);
  });

  it('does not stamp when wonAt is already set (idempotent)', () => {
    expect(shouldStampWonAt(LakhiStage.WON, '2026-12-01T00:00:00.000Z')).toBe(false);
  });

  it('does not stamp for non-won stages, lost, or missing stage', () => {
    expect(shouldStampWonAt(LakhiStage.QUOTE_SENT, null)).toBe(false);
    expect(shouldStampWonAt(LakhiStage.NEGOTIATION, null)).toBe(false);
    expect(shouldStampWonAt(LakhiStage.LOST, null)).toBe(false);
    expect(shouldStampWonAt(null, null)).toBe(false);
  });
});
