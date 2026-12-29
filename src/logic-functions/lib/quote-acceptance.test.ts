import { describe, expect, it } from 'vitest';

import { LakhiStage } from 'src/constants/m1-identifiers';
import { QuoteStatus } from 'src/constants/m2-quote-identifiers';

import { decideQuoteAcceptance, PROMOTE_TO_STAGE } from './quote-acceptance';

describe('decideQuoteAcceptance', () => {
  it('promotes an active opportunity when the quote is Accepted', () => {
    const d = decideQuoteAcceptance({
      quoteStatus: QuoteStatus.ACCEPTED,
      oppStage: LakhiStage.DESIGN,
      grandTotalInr: 399670,
    });
    expect(d.promote).toBe(true);
    expect(d.toStage).toBe(PROMOTE_TO_STAGE);
    expect(d.toStage).toBe(LakhiStage.WON);
    expect(d.wonValueInr).toBe(399670);
  });

  it('promotes even from a null stage, carrying a null total through', () => {
    const d = decideQuoteAcceptance({ quoteStatus: QuoteStatus.ACCEPTED, oppStage: null, grandTotalInr: null });
    expect(d.promote).toBe(true);
    expect(d.wonValueInr).toBeNull();
  });

  it('does not promote when the quote is not Accepted', () => {
    for (const status of [QuoteStatus.DRAFT, QuoteStatus.SENT, QuoteStatus.REJECTED, QuoteStatus.REVISED, null]) {
      const d = decideQuoteAcceptance({ quoteStatus: status, oppStage: LakhiStage.DESIGN, grandTotalInr: 100 });
      expect(d.promote).toBe(false);
      expect(d.toStage).toBeNull();
    }
  });

  it('never overrides an already-decided opportunity (idempotent / no reopen)', () => {
    for (const stage of [LakhiStage.WON, LakhiStage.EXECUTION, LakhiStage.HANDOVER, LakhiStage.LOST]) {
      const d = decideQuoteAcceptance({ quoteStatus: QuoteStatus.ACCEPTED, oppStage: stage, grandTotalInr: 100 });
      expect(d.promote).toBe(false);
      expect(d.reason).toContain('already decided');
    }
  });
});
