/**
 * Phase 2 — Input, access, visit-selection and versioning rules for "generate a
 * quote from site visit measurements" (pure, no I/O).
 */

import { SiteVisitStatus } from 'src/constants/m2-identifiers';
import { QUOTE_FROM_PACKAGE_ROLE_UIDS } from 'src/constants/m2-quote-identifiers';

export interface VisitRow {
  id: string;
  status?: string | null;
  visitDate?: string | null;
  createdAt?: string | null;
}

export const MISSING_OPPORTUNITY_ERROR = 'opportunityId is required';
export const NO_COMPLETED_VISIT_ERROR = 'no completed site visit for this opportunity';
export const NO_MEASUREMENTS_ERROR = 'the latest completed site visit has no measurements';

/** The opportunity id from a request body, or null when it is missing. */
export const parseMeasuredGenerateBody = (body: unknown): { opportunityId: string } | null => {
  const value = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).opportunityId : null;
  const opportunityId = typeof value === 'string' ? value.trim() : '';
  return opportunityId ? { opportunityId } : null;
};

/** Whether any of the caller's roles may generate a measured quote (same set as packages). */
export const canGenerateMeasuredQuote = (roles: { universalIdentifier?: string | null }[]): boolean =>
  roles.some((role) => QUOTE_FROM_PACKAGE_ROLE_UIDS.includes(role.universalIdentifier ?? ''));

const visitSortKey = (visit: VisitRow): string => visit.visitDate ?? visit.createdAt ?? '';

/** The most recent completed visit (by visit date, else creation time), or null. */
export const selectLatestCompletedVisit = (visits: VisitRow[]): VisitRow | null =>
  visits
    .filter((visit) => visit.status === SiteVisitStatus.COMPLETED)
    .sort((a, b) => visitSortKey(b).localeCompare(visitSortKey(a)))[0] ?? null;

/** One past the highest existing quote version; a blank version counts as 0. */
export const nextQuoteVersion = (existing: { version?: number | null }[]): number =>
  Math.max(0, ...existing.map((quote) => quote.version ?? 0)) + 1;

/** What the generate route answers on success. */
export interface MeasuredGenerateResponse {
  quoteId?: string | null;
  linesCreated?: number;
  linesExpected?: number;
  unpricedCount?: number;
}

export type MeasuredResult =
  | { kind: 'complete' | 'incomplete'; quoteId: string; linesCreated: number; unpricedCount: number; linesExpected?: number }
  | { kind: 'unconfirmed' };

/**
 * How to report a success response. Lines are written one by one, so a quote can
 * exist with some missing: it is complete only when both counts are present and match.
 */
export const describeMeasuredResult = (response: MeasuredGenerateResponse | null | undefined): MeasuredResult => {
  if (!response?.quoteId) return { kind: 'unconfirmed' };
  const { quoteId, linesCreated, linesExpected, unpricedCount = 0 } = response;
  const complete = linesCreated !== undefined && linesExpected !== undefined && linesCreated >= linesExpected;
  return complete
    ? { kind: 'complete', quoteId, linesCreated, unpricedCount }
    : { kind: 'incomplete', quoteId, linesCreated: linesCreated ?? 0, linesExpected, unpricedCount };
};
