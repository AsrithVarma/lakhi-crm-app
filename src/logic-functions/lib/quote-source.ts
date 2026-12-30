/**
 * Phase 2 — may a completed site visit auto-draft a quote?
 *
 * A package-generated DRAFT is a provisional ballpark that the measured draft
 * replaces. Any other quote is real and blocks the auto-draft.
 */

import { QuoteSource, QuoteStatus } from 'src/constants/m2-quote-identifiers';

export interface QuoteRow {
  id: string;
  status: string | null;
  source: string | null;
}

export interface AutoDraftDecision {
  action: 'skip' | 'proceed';
  supersede: string[];
}

const isProvisional = (q: QuoteRow): boolean => q.status === QuoteStatus.DRAFT && q.source === QuoteSource.PACKAGE;

export function classifyAutoDraft(existing: QuoteRow[]): AutoDraftDecision {
  if (!existing.every(isProvisional)) return { action: 'skip', supersede: [] };
  return { action: 'proceed', supersede: existing.map((q) => q.id) };
}
