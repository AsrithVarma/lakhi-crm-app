/**
 * Phase 2 — Input and access rules for "generate a quote from a package"
 * (pure, no I/O).
 */

import { PackageKind, RateTier } from 'src/constants/m2-identifiers';
import { QUOTE_FROM_PACKAGE_ROLE_UIDS } from 'src/constants/m2-quote-identifiers';
import type { PackageLike } from 'src/logic-functions/lib/package-quote';

export interface GenerateInputs {
  opportunityId: string;
  packageId: string;
  tier: string | null;
}

export type GenerateInputsResult = { ok: true; inputs: GenerateInputs } | { ok: false; error: string };

export const MISSING_IDS_ERROR = 'opportunityId and packageId are required';
export const NO_LINES_ERROR = 'package has no lines';

const asRecord = (body: unknown): Record<string, unknown> =>
  typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {};

const asId = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** The two record ids from a request body, or null when either is missing. */
export const parseGenerateIds = (body: unknown): { opportunityId: string; packageId: string } | null => {
  const record = asRecord(body);
  const opportunityId = asId(record.opportunityId);
  const packageId = asId(record.packageId);
  return opportunityId && packageId ? { opportunityId, packageId } : null;
};

const isRateTier = (value: unknown): value is RateTier =>
  (Object.values(RateTier) as unknown[]).includes(value);

/** Validate a request against its loaded package and settle the finish tier. */
export function resolveGenerateInputs(
  body: unknown,
  pkg: PackageLike & { tier: string | null },
  lineCount: number,
): GenerateInputsResult {
  const ids = parseGenerateIds(body);
  if (!ids) return { ok: false, error: MISSING_IDS_ERROR };

  // Without this a fixed package with a blank price would quote as ₹0.
  if (pkg.kind === PackageKind.FIXED && pkg.fixedPriceInr == null) {
    return { ok: false, error: 'fixed package has no price' };
  }

  // Flat charges and the minimum order would give an empty scope a total.
  if (pkg.kind === PackageKind.SCOPE && lineCount === 0) {
    return { ok: false, error: NO_LINES_ERROR };
  }

  const requested = asRecord(body).tier;
  const tier = isRateTier(requested) ? requested : (pkg.tier ?? null);

  return { ok: true, inputs: { ...ids, tier } };
}

/** Whether any of the caller's roles may generate a package quote. */
export const canGeneratePackageQuote = (roles: { universalIdentifier?: string | null }[]): boolean =>
  roles.some((role) => QUOTE_FROM_PACKAGE_ROLE_UIDS.includes(role.universalIdentifier ?? ''));
