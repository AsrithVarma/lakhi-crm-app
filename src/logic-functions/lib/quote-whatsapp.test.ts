import { describe, expect, it } from 'vitest';

import { quoteAmountDigits, quotePdfUrl, quoteSentVars } from 'src/logic-functions/lib/quote-whatsapp';

describe('quoteAmountDigits', () => {
  it('formats INR with Indian grouping and no rupee sign (the template prefixes it)', () => {
    expect(quoteAmountDigits(174100)).toBe('1,74,100');
    expect(quoteAmountDigits(5000)).toBe('5,000');
    expect(quoteAmountDigits(900)).toBe('900');
  });

  it('returns an empty string when the total is unknown', () => {
    expect(quoteAmountDigits(null)).toBe('');
    expect(quoteAmountDigits(undefined)).toBe('');
  });
});

describe('quotePdfUrl', () => {
  it('builds the one-click PDF download URL under the app route prefix', () => {
    expect(quotePdfUrl('http://localhost:3000', 'q1')).toBe(
      'http://localhost:3000/s/quote-document?quoteId=q1&format=pdf',
    );
  });

  it('trims a trailing slash on the base', () => {
    expect(quotePdfUrl('https://crm.lakhi.in/', 'abc-123')).toBe(
      'https://crm.lakhi.in/s/quote-document?quoteId=abc-123&format=pdf',
    );
  });
});

describe('quoteSentVars', () => {
  it('builds the QUOTE_SENT vars (clientName is added by the dispatcher)', () => {
    expect(
      quoteSentVars({
        grandTotalInr: 174100,
        projectName: '3BHK — Gachibowli',
        quoteLink: 'http://x/s/quote-document?quoteId=q1&format=pdf',
      }),
    ).toEqual({
      quoteAmount: '1,74,100',
      projectScope: '3BHK — Gachibowli',
      quoteLink: 'http://x/s/quote-document?quoteId=q1&format=pdf',
    });
  });

  it('falls back to "your project" when the opportunity has no usable name', () => {
    expect(quoteSentVars({ grandTotalInr: null, projectName: '   ', quoteLink: 'L' })).toEqual({
      quoteAmount: '',
      projectScope: 'your project',
      quoteLink: 'L',
    });
    expect(quoteSentVars({ grandTotalInr: 1000, projectName: null, quoteLink: 'L' })).toEqual({
      quoteAmount: '1,000',
      projectScope: 'your project',
      quoteLink: 'L',
    });
  });
});
