/**
 * Phase 2 — may a completed site visit auto-draft a quote?
 *
 * A package-generated DRAFT is a provisional ballpark that the measured draft
 * replaces. A package draft already retired (Revised) is inert, so a retry is
 * never stranded by it. Any other quote is real and blocks the auto-draft;
 * provisional drafts are retired either way.
 */

import { QuoteSource, QuoteStatus } from 'src/constants/m2-quote-identifiers';

export interface QuoteRow {
  id: string;
  status: string | null;
  source: string | null;
}

export interface AutoDraftDecision {
  create: boolean;
  supersede: string[];
}

const isProvisional = (q: QuoteRow): boolean => q.status === QuoteStatus.DRAFT && q.source === QuoteSource.PACKAGE;

const isRetiredPackage = (q: QuoteRow): boolean =>
  q.status === QuoteStatus.REVISED && q.source === QuoteSource.PACKAGE;

const isBlocker = (q: QuoteRow): boolean => !isProvisional(q) && !isRetiredPackage(q);

export function classifyAutoDraft(existing: QuoteRow[]): AutoDraftDecision {
  return {
    create: !existing.some(isBlocker),
    supersede: existing.filter(isProvisional).map((q) => q.id),
  };
}
