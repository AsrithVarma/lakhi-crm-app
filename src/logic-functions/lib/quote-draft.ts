/**
 * M2 / Phase 2 — Quote draft builder (pure, no I/O).
 *
 * Turns a site visit's structured Measurements + the active Rate Card into a
 * priced draft quote, using the pricing engine (./quote-pricing). It is the
 * business logic of the auto-draft; the logic-function handler
 * (quote-draft-on-visit) only maps Twenty records to/from these plain types.
 *
 * Rules (all data-driven — rates come from Rate Card records, never hard-coded):
 *   - Each measurement becomes one line, priced by the dimensions captured:
 *       width & height  -> DIMENSIONED (feet)
 *       area only       -> AREA
 *       running ft      -> PER_UNIT (qty = running ft, rate is per rft)
 *       quantity only   -> PER_UNIT
 *       nothing priceable + no rate -> AS_PER_DESIGN (carried, unpriced)
 *   - The rate for a line is the active Rate Card sell rate for the measurement's
 *     category at the opportunity's finish tier (falling back to any active rate
 *     for that category when the exact tier is absent).
 *   - Woodwork rooms become sections A, B, C … ; false-ceiling measurements are
 *     collected into the trailing services bucket "K" (matching Lakhi's quotes).
 *   - Woodwork total + services total = grand total (pre-GST); the 10/50/35/5
 *     payment split is applied from the engine's default (editable as data).
 */

import { MeasurementItemType, RateCategory } from 'src/constants/m2-identifiers';
import {
  applyGrandTotalRules,
  computeQuote,
  DEFAULT_PAYMENT_SPLIT,
  lineAdjustmentFactor,
  NEUTRAL_PRICING_RULES,
  paymentMilestones,
  round2,
  type LineItemInput,
  type PaymentSplit,
  type PaymentStage,
  type PricingMode,
  type PricingRules,
  type RateSet,
  type SectionInput,
  type SectionKind,
} from './quote-pricing';

export type MeasurementLike = {
  id?: string | null;
  room?: string | null;
  itemType?: string | null; // MeasurementItemType value
  widthFt?: number | null;
  heightFt?: number | null;
  areaSqft?: number | null;
  runningFt?: number | null;
  quantity?: number | null;
};

export type RateCardLike = {
  id: string;
  category?: string | null; // RateCategory value
  tier?: string | null; // RateTier value
  unit?: string | null; // RateUnit value
  sellRate?: number | null; // INR per unit (converted from micros by the caller)
  gstPercent?: number | null;
  sacHsnCode?: string | null;
};

/** Measurement item type -> Rate Card category used to price it. */
const MEASUREMENT_TO_RATE_CATEGORY: Record<string, string> = {
  [MeasurementItemType.WARDROBE]: RateCategory.WARDROBE,
  [MeasurementItemType.KITCHEN]: RateCategory.MODULAR_KITCHEN,
  [MeasurementItemType.TV_UNIT]: RateCategory.TV_UNIT,
  [MeasurementItemType.POOJA_UNIT]: RateCategory.POOJA_UNIT,
  [MeasurementItemType.FALSE_CEILING]: RateCategory.FALSE_CEILING,
  [MeasurementItemType.WALL_PANELING]: RateCategory.WALL_PANELING,
  [MeasurementItemType.LOOSE_FURNITURE]: RateCategory.LOOSE_FURNITURE,
  [MeasurementItemType.OTHER]: RateCategory.OTHER,
};

/** Categories that belong in the trailing services ("K") bucket, not a woodwork room. */
export const SERVICE_CATEGORIES = new Set<string>([
  RateCategory.FALSE_CEILING,
  RateCategory.PAINTING,
  RateCategory.FLOORING,
]);

export const rateCategoryForMeasurement = (itemType?: string | null): string =>
  (itemType && MEASUREMENT_TO_RATE_CATEGORY[itemType]) || RateCategory.OTHER;

/** GST % assumed when a rate card entry carries none. */
export const DEFAULT_GST_PERCENT = 18;

export type ResolvedRateCard = {
  /** category -> sell rate (INR), for the engine */
  rates: RateSet;
  /** category -> source Rate Card Item id */
  idByCategory: Record<string, string>;
  /** category -> GST % */
  gstByCategory: Record<string, number>;
  /** category -> SAC/HSN code */
  sacByCategory: Record<string, string>;
};

/**
 * Build a rate lookup from active Rate Card items for a finish tier. Per category:
 *   - an entry whose tier matches exactly wins, used AS-IS (no multiplier);
 *   - else a tier-less "base" entry is scaled by the tier multiplier (data) for
 *     the requested tier;
 *   - else the first active entry is used as-is (so a partial rate card still
 *     prices as much as it can, never silently scaled).
 * `tierMultipliers` is optional; omitting it reproduces the pre-slice-1 behavior.
 */
export const buildRateSet = (
  entries: RateCardLike[],
  tier?: string | null,
  tierMultipliers?: Record<string, number>,
): ResolvedRateCard => {
  const rates: RateSet = {};
  const idByCategory: Record<string, string> = {};
  const gstByCategory: Record<string, number> = {};
  const sacByCategory: Record<string, string> = {};

  const byCategory = new Map<string, RateCardLike[]>();
  for (const e of entries) {
    if (!e.category || e.sellRate == null) continue;
    const list = byCategory.get(e.category) ?? [];
    list.push(e);
    byCategory.set(e.category, list);
  }

  for (const [category, list] of byCategory) {
    const exact = tier ? list.find((e) => e.tier === tier) : undefined;
    const base = list.find((e) => !e.tier);

    let chosen: RateCardLike;
    let rate: number;
    if (exact && exact.sellRate != null) {
      chosen = exact;
      rate = exact.sellRate;
    } else if (base && base.sellRate != null) {
      chosen = base;
      rate = base.sellRate * (tierMultipliers?.[tier ?? ''] ?? 1);
    } else {
      chosen = list[0];
      if (!chosen || chosen.sellRate == null) continue;
      rate = chosen.sellRate;
    }

    rates[category] = rate;
    idByCategory[category] = chosen.id;
    gstByCategory[category] = chosen.gstPercent ?? DEFAULT_GST_PERCENT;
    if (chosen.sacHsnCode) sacByCategory[category] = chosen.sacHsnCode;
  }

  return { rates, idByCategory, gstByCategory, sacByCategory };
};

const positive = (n?: number | null): number | null => (n != null && n > 0 ? n : null);

/** Decide how one measurement is priced and return an engine line input. */
export const measurementToLine = (m: MeasurementLike): LineItemInput => {
  const category = rateCategoryForMeasurement(m.itemType);
  const w = positive(m.widthFt);
  const h = positive(m.heightFt);
  const area = positive(m.areaSqft);
  const rft = positive(m.runningFt);
  const qty = positive(m.quantity);
  const base = { itemType: category, description: m.room ?? undefined };

  if (w != null && h != null) {
    const line: LineItemInput = { ...base, pricingMode: 'DIMENSIONED', width: w, height: h, unit: 'FT' };
    if (qty != null && qty > 1) line.quantity = qty;
    return line;
  }
  if (area != null) {
    return { ...base, pricingMode: 'AREA', area };
  }
  if (rft != null) {
    return { ...base, pricingMode: 'PER_UNIT', quantity: rft };
  }
  if (qty != null) {
    return { ...base, pricingMode: 'PER_UNIT', quantity: qty };
  }
  return { ...base, pricingMode: 'AS_PER_DESIGN' };
};

export type LineDraft = {
  name: string;
  sectionKind: SectionKind;
  sectionCode: string;
  room: string | null;
  pricingMode: PricingMode;
  width: number | null;
  height: number | null;
  lengthUnit: 'FT' | 'INCH';
  areaSqft: number | null;
  quantity: number | null;
  rate: number | null;
  amount: number | null;
  gstPercent: number;
  sacHsnCode: string | null;
  rateCardItemId: string | null;
  lineOrder: number;
};

export type QuoteDraft = {
  woodworkTotal: number;
  servicesTotal: number;
  /** sum of the (loading/hardware/tier-baked) line amounts; persisted as the quote subtotal */
  lineSum: number;
  /** lineSum + flat charge, rounded, then floored at the minimum order value */
  grandTotal: number;
  unpricedCount: number;
  paymentStages: PaymentStage[];
  lineDrafts: LineDraft[];
};

const sectionLetter = (index: number): string => String.fromCharCode(65 + index); // 0 -> 'A'

/**
 * Group items into engine sections: woodwork rooms are sections A, B, C … in
 * first-seen order; service items go to the trailing "K" bucket. Shared by the
 * site-visit and package paths.
 */
export const groupIntoSections = <T extends { room?: string | null }>(
  items: T[],
  toLine: (item: T) => LineItemInput,
): SectionInput[] => {
  const woodworkRooms: { room: string; lines: LineItemInput[] }[] = [];
  const roomIndex = new Map<string, number>();
  const serviceLines: LineItemInput[] = [];

  for (const item of items) {
    const line = toLine(item);
    if (SERVICE_CATEGORIES.has(line.itemType ?? RateCategory.OTHER)) {
      serviceLines.push(line);
      continue;
    }
    const room = (item.room ?? '').trim() || 'Unspecified';
    let idx = roomIndex.get(room);
    if (idx === undefined) {
      idx = woodworkRooms.length;
      roomIndex.set(room, idx);
      woodworkRooms.push({ room, lines: [] });
    }
    woodworkRooms[idx].lines.push(line);
  }

  const sections: SectionInput[] = woodworkRooms.map((r, i) => ({
    code: sectionLetter(i),
    room: r.room,
    kind: 'WOODWORK' as SectionKind,
    lines: r.lines,
  }));
  if (serviceLines.length > 0) {
    sections.push({
      code: 'K',
      room: 'Services & finishing',
      kind: 'SERVICES',
      lines: serviceLines,
    });
  }
  return sections;
};

/**
 * Build the full priced draft from a visit's measurements and the resolved rate
 * card. Pure and deterministic.
 */
export const buildQuoteDraft = (opts: {
  measurements: MeasurementLike[];
  rateCard: ResolvedRateCard;
  rules?: PricingRules;
  split?: PaymentSplit;
}): QuoteDraft => {
  const { measurements, rateCard, rules, split } = opts;
  const sections = groupIntoSections(measurements, measurementToLine);
  return buildDraftFromSections({ sections, rateCard, rules, split });
};

/** Price already-built sections into totals, persistable line drafts and payment stages. */
export const buildDraftFromSections = (opts: {
  sections: SectionInput[];
  rateCard: ResolvedRateCard;
  rules?: PricingRules;
  split?: PaymentSplit;
}): QuoteDraft => {
  const { sections, rateCard } = opts;
  const rules = opts.rules ?? NEUTRAL_PRICING_RULES;

  const totals = computeQuote(sections, rateCard.rates);

  // Flatten to persistable line drafts, carrying GST / SAC / source rate card id.
  // The priced sections line up 1:1 with the input sections/lines.
  const lineDrafts: LineDraft[] = [];
  let order = 0;
  sections.forEach((section, si) => {
    const priced = totals.sections[si];
    // Baked-in display: fold loading (all lines) and the hardware allowance
    // (woodwork only) into each line's rate and amount. Tier is already in the rate.
    const factor = lineAdjustmentFactor(rules, section.kind);
    section.lines.forEach((input, li) => {
      const p = priced.lines[li];
      const category = input.itemType ?? RateCategory.OTHER;
      lineDrafts.push({
        name: input.description ? `${input.description} — ${categoryLabel(category)}` : categoryLabel(category),
        sectionKind: section.kind,
        sectionCode: section.code ?? '',
        room: section.room ?? null,
        pricingMode: input.pricingMode,
        width: input.width ?? null,
        height: input.height ?? null,
        lengthUnit: input.unit ?? 'FT',
        areaSqft: p.area,
        quantity: input.quantity ?? null,
        rate: p.rate == null ? null : round2(p.rate * factor),
        amount: p.amount == null ? null : round2(p.amount * factor),
        gstPercent: rateCard.gstByCategory[category] ?? DEFAULT_GST_PERCENT,
        sacHsnCode: rateCard.sacByCategory[category] ?? null,
        rateCardItemId: rateCard.idByCategory[category] ?? null,
        lineOrder: order++,
      });
    });
  });

  // Totals from the baked line amounts. Flat charge, rounding and the min-order
  // floor apply to the grand total only (no new Quote fields, no adjustment rows).
  const woodworkTotal = round2(
    lineDrafts.filter((l) => l.sectionKind === 'WOODWORK').reduce((s, l) => s + (l.amount ?? 0), 0),
  );
  const servicesTotal = round2(
    lineDrafts.filter((l) => l.sectionKind === 'SERVICES').reduce((s, l) => s + (l.amount ?? 0), 0),
  );
  const lineSum = round2(woodworkTotal + servicesTotal);
  const grandTotal = applyGrandTotalRules(lineSum, rules);

  return {
    woodworkTotal,
    servicesTotal,
    lineSum,
    grandTotal,
    unpricedCount: totals.unpricedCount,
    paymentStages: paymentMilestones(grandTotal, opts.split ?? DEFAULT_PAYMENT_SPLIT),
    lineDrafts,
  };
};

/** Human label for a rate category (for the line description). */
const categoryLabel = (category: string): string => {
  switch (category) {
    case RateCategory.WARDROBE:
      return 'Wardrobe';
    case RateCategory.MODULAR_KITCHEN:
      return 'Modular kitchen';
    case RateCategory.TV_UNIT:
      return 'TV unit';
    case RateCategory.POOJA_UNIT:
      return 'Pooja unit';
    case RateCategory.FALSE_CEILING:
      return 'False ceiling';
    case RateCategory.PAINTING:
      return 'Painting';
    case RateCategory.FLOORING:
      return 'Flooring';
    case RateCategory.WALL_PANELING:
      return 'Wall paneling';
    case RateCategory.LOOSE_FURNITURE:
      return 'Loose furniture';
    default:
      return 'Item';
  }
};
