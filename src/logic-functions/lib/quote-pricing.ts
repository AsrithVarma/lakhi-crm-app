/**
 * M2 / Phase 2 — Quote pricing engine (pure, no I/O).
 *
 * Encodes exactly how Lakhi prices a quotation today (verified against real
 * quotes in docs/m2-quote-format.md), with nothing hard-coded: every rate comes
 * from a RateSet built at run time from Rate Card Item records.
 *
 * A quote is a list of SECTIONS (rooms). Each section is either WOODWORK (the
 * A, B, C … furniture rooms) or SERVICES (the trailing "K" civil/finishing
 * bucket). Each section holds ordered LINE ITEMS priced one of five ways:
 *
 *   DIMENSIONED   width × height → area (ft, or inches ÷ 144) × rate     e.g. Base unit 8.2×3×1650
 *   AREA          area given directly × rate                             e.g. Box panelling 85 sqft × 1050
 *   PER_UNIT      quantity × rate                                        e.g. 7 tandem drawers × 5000
 *   LUMP_SUM      fixed amount                                           e.g. Headboard 25000
 *   AS_PER_DESIGN carried, not yet priced (contributes 0, counted)       e.g. "charged as per design"
 *
 * Totals: woodwork total + services total = grand total (pre-GST; GST is added
 * at invoicing in M3). The 10/50/35/5 payment split is data (see PaymentSplit).
 *
 * Amounts are computed EXACT (Lakhi's sheets carry decimals like 9843.75 as
 * well as clean integers); use `round2`/`roundRupee` only where a rounded figure
 * is explicitly wanted. Dimensions default to feet; set unit `'INCH'` for the
 * inch-based sheets (area = w × h ÷ 144).
 */

export type LengthUnit = 'FT' | 'INCH';

export type PricingMode =
  | 'DIMENSIONED'
  | 'AREA'
  | 'PER_UNIT'
  | 'LUMP_SUM'
  | 'AS_PER_DESIGN';

export type SectionKind = 'WOODWORK' | 'SERVICES';

/** itemType -> sell rate (INR per the item's natural unit). Built from Rate Card records. */
export type RateSet = Record<string, number>;

export type LineItemInput = {
  description?: string;
  pricingMode: PricingMode;
  /** rate-card key; resolved against the RateSet unless an explicit `rate` is given. */
  itemType?: string | null;
  /** explicit per-unit rate; overrides the RateSet when present. */
  rate?: number | null;
  /** DIMENSIONED */
  width?: number | null;
  height?: number | null;
  unit?: LengthUnit; // default 'FT'
  /** AREA (explicit sqft) */
  area?: number | null;
  /** PER_UNIT count (also a multiplier for DIMENSIONED if > 1) */
  quantity?: number | null;
  /** LUMP_SUM fixed amount */
  amount?: number | null;
  /** optional cosmetic grouping inside a room, e.g. 'East' | 'West' (no effect on maths) */
  zone?: string | null;
};

export type SectionInput = {
  /** section letter/label, e.g. 'A', 'B', 'K' */
  code?: string;
  /** room name, e.g. 'Kitchen', 'Master bedroom' */
  room?: string;
  kind: SectionKind;
  lines: LineItemInput[];
};

export type LinePriced = {
  description?: string;
  pricingMode: PricingMode;
  /** computed area in sqft, when the line is dimensioned/area-based */
  area: number | null;
  /** resolved per-unit rate used, when applicable */
  rate: number | null;
  /** computed line amount (INR, pre-GST); null when carried but unpriced */
  amount: number | null;
  /** true once the line has a concrete amount (incl. explicit 0) */
  priced: boolean;
  zone?: string | null;
};

export type SectionTotal = {
  code?: string;
  room?: string;
  kind: SectionKind;
  lines: LinePriced[];
  subtotal: number;
  /** lines carried but not yet priced (AS_PER_DESIGN, or missing a rate) */
  unpricedCount: number;
};

export type QuoteTotals = {
  sections: SectionTotal[];
  woodworkTotal: number;
  servicesTotal: number;
  grandTotal: number;
  unpricedCount: number;
};

export type PaymentStage = { label: string; percent: number; amount: number };
export type PaymentSplit = { label: string; percent: number }[];

/** Lakhi's standard split, seen on every quote. Data — editable via settings. */
export const DEFAULT_PAYMENT_SPLIT: PaymentSplit = [
  { label: 'On order (initiate 3D & 2D designs)', percent: 10 },
  { label: 'False ceiling & wood carcass / material procurement', percent: 50 },
  { label: 'Doors, finishing & miscellaneous', percent: 35 },
  { label: 'Cleaning & painting', percent: 5 },
];

export const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;
export const roundRupee = (n: number): number => Math.round(n);

// ── Pricing rules (Phase 2 slice 1) — DATA from Quote Pricing Settings ───────

/** Finish-tier multipliers keyed by the FinishTier/RateTier enum values. */
export type TierMultipliers = Record<'STANDARD' | 'PREMIUM' | 'LUXURY', number>;

/**
 * The quote pricing rules, read from the active Quote Pricing Settings record.
 * Loading/hardware/tier are baked into line figures; flat/round/floor adjust the
 * grand total. Neutral values (0 / multipliers 1) leave every total unchanged.
 */
export type PricingRules = {
  loadingPercent: number;
  hardwareAllowancePercent: number;
  flatChargeAmount: number;
  roundGrandTotalTo: number;
  minimumOrderValue: number;
  tierMultipliers: TierMultipliers;
};

export const NEUTRAL_PRICING_RULES: PricingRules = Object.freeze({
  loadingPercent: 0,
  hardwareAllowancePercent: 0,
  flatChargeAmount: 0,
  roundGrandTotalTo: 0,
  minimumOrderValue: 0,
  tierMultipliers: Object.freeze({ STANDARD: 1, PREMIUM: 1, LUXURY: 1 }),
});

/**
 * Per-line multiplier for baked-in adjustments: loading applies to every line,
 * the hardware allowance only to woodwork lines. Tier is already in the rate.
 */
export const lineAdjustmentFactor = (rules: PricingRules, kind: SectionKind): number =>
  (1 + rules.loadingPercent / 100) *
  (kind === 'WOODWORK' ? 1 + rules.hardwareAllowancePercent / 100 : 1);

/** Round to the nearest step (step ≤ 0 → unchanged). */
export const roundToStep = (n: number, step: number): number =>
  step > 0 ? Math.round(n / step) * step : n;

/**
 * Grand total from an (already loading/hardware-baked) line sum: add the flat
 * charge, round to the step, then apply the minimum-order floor LAST so rounding
 * can never push the quote below the stated minimum.
 */
export const applyGrandTotalRules = (lineSum: number, rules: PricingRules): number =>
  Math.max(roundToStep(lineSum + rules.flatChargeAmount, rules.roundGrandTotalTo), rules.minimumOrderValue);

/** Area in sqft for a width × height, honouring the length unit (inches ÷ 144). */
export const toSqft = (
  width: number | null | undefined,
  height: number | null | undefined,
  unit: LengthUnit = 'FT',
): number | null => {
  if (width == null || height == null) return null;
  const raw = width * height;
  return unit === 'INCH' ? raw / 144 : raw;
};

/** Resolve a line's per-unit rate: explicit rate wins, else the RateSet by itemType. */
export const resolveRate = (
  line: LineItemInput,
  rates: RateSet,
): number | null => {
  if (line.rate != null) return line.rate;
  if (line.itemType && Object.prototype.hasOwnProperty.call(rates, line.itemType)) {
    return rates[line.itemType];
  }
  return null;
};

/** Price one line. Pure; never throws. Unpriceable lines come back priced:false, amount:null. */
export const priceLine = (line: LineItemInput, rates: RateSet = {}): LinePriced => {
  const base: Omit<LinePriced, 'area' | 'rate' | 'amount' | 'priced'> = {
    description: line.description,
    pricingMode: line.pricingMode,
    zone: line.zone ?? null,
  };

  if (line.pricingMode === 'AS_PER_DESIGN') {
    return { ...base, area: null, rate: null, amount: null, priced: false };
  }

  if (line.pricingMode === 'LUMP_SUM') {
    const amount = line.amount ?? null;
    return { ...base, area: null, rate: null, amount, priced: amount != null };
  }

  const rate = resolveRate(line, rates);

  if (line.pricingMode === 'PER_UNIT') {
    const qty = line.quantity ?? null;
    if (rate == null || qty == null) {
      return { ...base, area: null, rate, amount: null, priced: false };
    }
    return { ...base, area: null, rate, amount: qty * rate, priced: true };
  }

  // DIMENSIONED or AREA
  const area =
    line.pricingMode === 'AREA'
      ? line.area ?? null
      : toSqft(line.width, line.height, line.unit ?? 'FT');

  if (area == null || rate == null) {
    return { ...base, area, rate, amount: null, priced: false };
  }
  const qty = line.quantity ?? 1;
  return { ...base, area, rate, amount: area * qty * rate, priced: true };
};

/** Price one section (room) and subtotal its priced lines. */
export const priceSection = (section: SectionInput, rates: RateSet = {}): SectionTotal => {
  const lines = section.lines.map((l) => priceLine(l, rates));
  const subtotal = lines.reduce((s, l) => s + (l.amount ?? 0), 0);
  const unpricedCount = lines.filter((l) => !l.priced).length;
  return { code: section.code, room: section.room, kind: section.kind, lines, subtotal, unpricedCount };
};

/** Price a whole quote: woodwork + services → grand total (pre-GST). */
export const computeQuote = (sections: SectionInput[], rates: RateSet = {}): QuoteTotals => {
  const priced = sections.map((s) => priceSection(s, rates));
  const woodworkTotal = priced
    .filter((s) => s.kind === 'WOODWORK')
    .reduce((sum, s) => sum + s.subtotal, 0);
  const servicesTotal = priced
    .filter((s) => s.kind === 'SERVICES')
    .reduce((sum, s) => sum + s.subtotal, 0);
  const unpricedCount = priced.reduce((n, s) => n + s.unpricedCount, 0);
  return {
    sections: priced,
    woodworkTotal,
    servicesTotal,
    grandTotal: woodworkTotal + servicesTotal,
    unpricedCount,
  };
};

/**
 * Split a grand total into payment stages. Percentages are data; the final
 * stage absorbs any rounding remainder so stage amounts always sum to the total.
 */
export const paymentMilestones = (
  grandTotal: number,
  split: PaymentSplit = DEFAULT_PAYMENT_SPLIT,
): PaymentStage[] => {
  if (split.length === 0) return [];
  const stages: PaymentStage[] = [];
  let allocated = 0;
  split.forEach((s, i) => {
    const isLast = i === split.length - 1;
    const amount = isLast ? round2(grandTotal - allocated) : round2((grandTotal * s.percent) / 100);
    allocated = round2(allocated + amount);
    stages.push({ label: s.label, percent: s.percent, amount });
  });
  return stages;
};
