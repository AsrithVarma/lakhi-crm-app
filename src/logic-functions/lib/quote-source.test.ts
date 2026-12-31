import { describe, expect, it } from 'vitest';

import { classifyAutoDraft, type QuoteRow } from './quote-source';

const row = (id: string, status: string | null, source: string | null): QuoteRow => ({ id, status, source });

describe('classifyAutoDraft', () => {
  it('creates with nothing to supersede when there are no quotes', () => {
    expect(classifyAutoDraft([])).toEqual({ create: true, supersede: [] });
  });

  it('creates and supersedes every provisional package draft', () => {
    expect(classifyAutoDraft([row('p1', 'DRAFT', 'PACKAGE'), row('p2', 'DRAFT', 'PACKAGE')])).toEqual({
      create: true,
      supersede: ['p1', 'p2'],
    });
  });

  it('creates when only a retired package draft exists (stranded-retry recovery)', () => {
    expect(classifyAutoDraft([row('r1', 'REVISED', 'PACKAGE')])).toEqual({ create: true, supersede: [] });
  });

  it('creates and supersedes only the live draft beside a retired one', () => {
    expect(classifyAutoDraft([row('r1', 'REVISED', 'PACKAGE'), row('p1', 'DRAFT', 'PACKAGE')])).toEqual({
      create: true,
      supersede: ['p1'],
    });
  });

  it.each([
    ['a manual draft', 'DRAFT', 'MANUAL'],
    ['a site-visit draft', 'DRAFT', 'SITE_VISIT'],
    ['a revised site-visit quote', 'REVISED', 'SITE_VISIT'],
    ['a sent package quote', 'SENT', 'PACKAGE'],
    ['a draft of unknown provenance', 'DRAFT', null],
  ])('does not create when %s exists', (_label, status, source) => {
    expect(classifyAutoDraft([row('q1', status, source)])).toEqual({ create: false, supersede: [] });
  });

  it('retires the provisional draft without creating when a real quote sits beside it', () => {
    expect(classifyAutoDraft([row('p1', 'DRAFT', 'PACKAGE'), row('q1', 'SENT', 'MANUAL')])).toEqual({
      create: false,
      supersede: ['p1'],
    });
  });
});
