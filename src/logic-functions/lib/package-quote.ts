/**
 * Phase 2 — Package -> priced quote draft (pure, no I/O).
 *
 * Turns a Package and its lines into the same QuoteDraft the site-visit path
 * produces. SCOPE packages are priced line by line through the shared engine;
 * FIXED packages are a single lump-sum line at the package price.
 */

import { RateCategory } from 'src/constants/m2-identifiers';
import {
  buildDraftFromSections,
  DEFAULT_GST_PERCENT,
  groupIntoSections,
  type QuoteDraft,
  type ResolvedRateCard,
} from './quote-draft';
import {
  DEFAULT_PAYMENT_SPLIT,
  paymentMilestones,
  type LineItemInput,
  type PaymentSplit,
  type PricingMode,
  type PricingRules,
  type SectionInput,
} from './quote-pricing';

export interface PackageLike {
  name: string;
  kind: 'FIXED' | 'SCOPE';
  fixedPriceInr: number | null;
  paymentSplit: string | null;
}

export interface PackageLineLike {
  name?: string;
  category?: string;
  pricingMode?: string;
  defaultAreaSqft?: number | null;
  defaultQty?: number | null;
  unitRateInr?: number | null;
  amountInr?: number | null;
  room?: string | null;
  sequence?: number | null;
}

/**
 * Parse "50/50" or "10/50/35/5" into payment stages. Invalid text (non-positive
 * parts, or not summing to 100) yields the fallback. Percentages matching the
 * fallback keep its stage labels; otherwise stages are numbered.
 */
export const parsePaymentSplit = (
  text: string | null | undefined,
  fallback: PaymentSplit = DEFAULT_PAYMENT_SPLIT,
): PaymentSplit => {
  const percents = (text ?? '').split('/').map((part) => Number(part.trim()));
  const total = percents.reduce((sum, p) => sum + p, 0);
  if (!percents.every((p) => p > 0) || Math.abs(total - 100) > 1e-9) return fallback;

  const matchesFallback =
    percents.length === fallback.length && percents.every((p, i) => p === fallback[i].percent);
  if (matchesFallback) return fallback;

  return percents.map((percent, i) => ({ label: `Payment stage ${i + 1}`, percent }));
};

const PRICING_MODES: readonly string[] = [
  'DIMENSIONED',
  'AREA',
  'PER_UNIT',
  'LUMP_SUM',
  'AS_PER_DESIGN',
] satisfies PricingMode[];

const packageLineToInput = (line: PackageLineLike): LineItemInput => {
  const input: LineItemInput = {
    itemType: line.category || RateCategory.OTHER,
    description: line.name || line.room || undefined,
    pricingMode: PRICING_MODES.includes(line.pricingMode ?? '')
      ? (line.pricingMode as PricingMode)
      : 'AS_PER_DESIGN',
    area: line.defaultAreaSqft,
    quantity: line.defaultQty,
  };
  if (line.unitRateInr != null) input.rate = line.unitRateInr;
  if (line.amountInr != null) input.amount = line.amountInr;
  return input;
};

/** Package lines -> engine sections, ordered by sequence (unsequenced lines last). */
export const packageLinesToSections = (lines: PackageLineLike[]): SectionInput[] => {
  const ordered = [...lines].sort(
    (a, b) => (a.sequence ?? Number.MAX_SAFE_INTEGER) - (b.sequence ?? Number.MAX_SAFE_INTEGER),
  );
  return groupIntoSections(ordered, packageLineToInput);
};

export const buildPackageQuoteDraft = (opts: {
  pkg: PackageLike;
  lines: PackageLineLike[];
  rateCard: ResolvedRateCard;
  rules?: PricingRules;
}): QuoteDraft => {
  const { pkg, lines, rateCard, rules } = opts;
  const split = parsePaymentSplit(pkg.paymentSplit);

  if (pkg.kind === 'SCOPE') {
    return buildDraftFromSections({ sections: packageLinesToSections(lines), rateCard, rules, split });
  }

  // A fixed price is final (before GST): no loading, flat charge, rounding or floor.
  const price = pkg.fixedPriceInr ?? 0;
  return {
    woodworkTotal: 0,
    servicesTotal: 0,
    lineSum: price,
    grandTotal: price,
    unpricedCount: 0,
    paymentStages: paymentMilestones(price, split),
    lineDrafts: [
      {
        name: pkg.name,
        sectionKind: 'WOODWORK',
        sectionCode: 'A',
        room: null,
        pricingMode: 'LUMP_SUM',
        width: null,
        height: null,
        lengthUnit: 'FT',
        areaSqft: null,
        quantity: null,
        rate: null,
        amount: price,
        gstPercent: DEFAULT_GST_PERCENT,
        sacHsnCode: null,
        rateCardItemId: null,
        lineOrder: 0,
      },
    ],
  };
};
