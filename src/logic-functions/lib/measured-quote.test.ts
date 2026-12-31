import { describe, expect, it } from 'vitest';

import { SiteVisitStatus } from 'src/constants/m2-identifiers';
import { BUILTIN_ADMIN_ROLE_UID } from 'src/constants/m2-quote-identifiers';
import {
  describeMeasuredResult,
  canGenerateMeasuredQuote,
  nextQuoteVersion,
  parseMeasuredGenerateBody,
  selectLatestCompletedVisit,
} from 'src/logic-functions/lib/measured-quote';
import designerRole from 'src/roles/designer.role';
import projectManagerRole from 'src/roles/project-manager.role';

describe('parseMeasuredGenerateBody', () => {
  it('returns the opportunity id', () => {
    expect(parseMeasuredGenerateBody({ opportunityId: 'o1' })).toEqual({ opportunityId: 'o1' });
  });

  it('rejects a missing, empty or non-object body', () => {
    expect(parseMeasuredGenerateBody({})).toBeNull();
    expect(parseMeasuredGenerateBody({ opportunityId: '' })).toBeNull();
    expect(parseMeasuredGenerateBody(null)).toBeNull();
    expect(parseMeasuredGenerateBody('x')).toBeNull();
  });
});

describe('canGenerateMeasuredQuote', () => {
  const uid = (role: { config: { universalIdentifier: string } }) => ({
    universalIdentifier: role.config.universalIdentifier,
  });

  it('allows the Designer role and the built-in Admin role', () => {
    expect(canGenerateMeasuredQuote([uid(designerRole)])).toBe(true);
    expect(canGenerateMeasuredQuote([{ universalIdentifier: BUILTIN_ADMIN_ROLE_UID }])).toBe(true);
  });

  it('refuses other roles and no roles', () => {
    expect(canGenerateMeasuredQuote([uid(projectManagerRole)])).toBe(false);
    expect(canGenerateMeasuredQuote([{ universalIdentifier: null }])).toBe(false);
    expect(canGenerateMeasuredQuote([])).toBe(false);
  });
});

describe('selectLatestCompletedVisit', () => {
  const { COMPLETED, SCHEDULED } = SiteVisitStatus;

  it('picks the completed visit with the latest visit date', () => {
    const visits = [
      { id: 'scheduled', status: SCHEDULED, visitDate: '2026-12-30' },
      { id: 'older', status: COMPLETED, visitDate: '2026-12-01' },
      { id: 'newer', status: COMPLETED, visitDate: '2026-12-20' },
    ];
    expect(selectLatestCompletedVisit(visits)?.id).toBe('newer');
  });

  it('returns null when no visit is completed', () => {
    expect(selectLatestCompletedVisit([{ id: 'a', status: SCHEDULED, visitDate: '2026-12-30' }])).toBeNull();
    expect(selectLatestCompletedVisit([])).toBeNull();
  });

  it('falls back to createdAt when visitDate is null', () => {
    const visits = [
      { id: 'dated', status: COMPLETED, visitDate: '2026-12-10', createdAt: '2026-12-09' },
      { id: 'undated', status: COMPLETED, visitDate: null, createdAt: '2026-12-15' },
    ];
    expect(selectLatestCompletedVisit(visits)?.id).toBe('undated');
  });
});

describe('nextQuoteVersion', () => {
  it('starts at 1 and follows the highest existing version', () => {
    expect(nextQuoteVersion([])).toBe(1);
    expect(nextQuoteVersion([{ version: 1 }, { version: 2 }])).toBe(3);
    expect(nextQuoteVersion([{ version: null }])).toBe(1);
  });
});

describe('describeMeasuredResult', () => {
  it('is complete only when every expected line was saved', () => {
    expect(describeMeasuredResult({ quoteId: 'q1', linesCreated: 7, linesExpected: 7, unpricedCount: 1 })).toEqual({
      kind: 'complete',
      quoteId: 'q1',
      linesCreated: 7,
      unpricedCount: 1,
    });
  });

  it('flags a short or unconfirmed line count as incomplete', () => {
    expect(describeMeasuredResult({ quoteId: 'q1', linesCreated: 3, linesExpected: 7 }).kind).toBe('incomplete');
    expect(describeMeasuredResult({ quoteId: 'q1', linesCreated: 3 }).kind).toBe('incomplete');
    expect(describeMeasuredResult({ quoteId: 'q1', linesExpected: 7 }).kind).toBe('incomplete');
  });

  it('treats a response without a quote id as unconfirmed', () => {
    expect(describeMeasuredResult({ linesCreated: 7, linesExpected: 7 }).kind).toBe('unconfirmed');
    expect(describeMeasuredResult(null).kind).toBe('unconfirmed');
  });
});
