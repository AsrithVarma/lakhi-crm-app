import { describe, expect, it } from 'vitest';

import { classifyAutoDraft, type QuoteRow } from './quote-source';

const row = (id: string, status: string | null, source: string | null): QuoteRow => ({ id, status, source });

describe('classifyAutoDraft', () => {
  it('proceeds with nothing to supersede when there are no quotes', () => {
    expect(classifyAutoDraft([])).toEqual({ action: 'proceed', supersede: [] });
  });

  it('proceeds and supersedes every provisional package draft', () => {
    expect(classifyAutoDraft([row('p1', 'DRAFT', 'PACKAGE'), row('p2', 'DRAFT', 'PACKAGE')])).toEqual({
      action: 'proceed',
      supersede: ['p1', 'p2'],
    });
  });

  it.each([
    ['a manual draft', 'DRAFT', 'MANUAL'],
    ['a site-visit draft', 'DRAFT', 'SITE_VISIT'],
    ['a sent package quote', 'SENT', 'PACKAGE'],
    ['a draft of unknown provenance', 'DRAFT', null],
  ])('skips when %s exists', (_label, status, source) => {
    expect(classifyAutoDraft([row('q1', status, source)])).toEqual({ action: 'skip', supersede: [] });
  });

  it('supersedes nothing when a real quote sits beside a provisional one', () => {
    expect(classifyAutoDraft([row('p1', 'DRAFT', 'PACKAGE'), row('q1', 'SENT', 'MANUAL')])).toEqual({
      action: 'skip',
      supersede: [],
    });
  });
});
