/**
 * Pure helpers for the messaging layer: placeholder filling and template
 * selection. No I/O — fully unit-testable (see message-template-engine.test.ts).
 */

import {
  MessageChannel,
  MessageLanguage,
  MetaApprovalStatus,
} from 'src/constants/m6-identifiers';

/** The subset of a Message Template record the engine reads. */
export type TemplateRecord = {
  id: string;
  trigger?: string | null;
  channel?: string | null;
  language?: string | null;
  body?: string | null;
  metaTemplateName?: string | null;
  metaApprovalStatus?: string | null;
  isActive?: boolean | null;
};

export type TemplateCriteria = {
  trigger: string;
  channel: string;
  /** Preferred language; falls back to English, then any. */
  language?: string | null;
};

export type PlaceholderVars = Record<string, string | number | null | undefined>;

/**
 * Map a Person.preferredLanguage (TELUGU / HINDI / ENGLISH) to a Message Template
 * language (TE / HI / EN). Defaults to English when unset/unknown.
 */
export function mapPersonLanguage(pref?: string | null): MessageLanguage {
  switch (pref) {
    case 'TELUGU':
      return MessageLanguage.TE;
    case 'HINDI':
      return MessageLanguage.HI;
    default:
      return MessageLanguage.EN;
  }
}

const PLACEHOLDER_RE = /\{\{\s*([\w.]+)\s*\}\}/g;

/**
 * Replace {{key}} tokens in `body` with values from `vars`. Keys are trimmed
 * (so "{{ clientName }}" works). A key present in `vars` is substituted (null /
 * undefined become ''); a key NOT present is left intact so missing data is
 * visible rather than silently blanked. Returns the original body unchanged when
 * it has no placeholders.
 */
export function fillPlaceholders(body: string, vars: PlaceholderVars): string {
  if (!body) return '';
  return body.replace(PLACEHOLDER_RE, (whole, key: string) => {
    if (Object.prototype.hasOwnProperty.call(vars, key)) {
      const v = vars[key];
      return v === null || v === undefined ? '' : String(v);
    }
    return whole;
  });
}

/** Placeholder keys in `body` that `vars` does not provide (for logging/guards). */
export function missingPlaceholders(body: string, vars: PlaceholderVars): string[] {
  const missing = new Set<string>();
  if (!body) return [];
  for (const m of body.matchAll(PLACEHOLDER_RE)) {
    const key = m[1];
    if (!Object.prototype.hasOwnProperty.call(vars, key)) missing.add(key);
  }
  return [...missing];
}

/**
 * Choose the best Message Template for a trigger+channel. Rules:
 *  - must be active;
 *  - must match the trigger and channel;
 *  - WhatsApp templates must be Meta-APPROVED (Meta rejects unapproved sends);
 *    SMS / email need no approval;
 *  - prefer the requested language, else English, else any remaining match.
 * Returns null when nothing is eligible (caller records "skipped — no template").
 */
export function selectTemplate(
  templates: TemplateRecord[],
  criteria: TemplateCriteria,
): TemplateRecord | null {
  const wantLang = criteria.language ?? MessageLanguage.EN;

  const eligible = templates.filter((t) => {
    if (t.isActive === false) return false;
    if (t.trigger !== criteria.trigger) return false;
    if (t.channel !== criteria.channel) return false;
    if (criteria.channel === MessageChannel.WHATSAPP && t.metaApprovalStatus !== MetaApprovalStatus.APPROVED) {
      return false;
    }
    return true;
  });

  if (eligible.length === 0) return null;

  return (
    eligible.find((t) => t.language === wantLang) ??
    eligible.find((t) => t.language === MessageLanguage.EN) ??
    eligible[0]
  );
}
