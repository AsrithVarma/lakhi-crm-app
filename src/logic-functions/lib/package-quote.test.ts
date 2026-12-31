import { describe, expect, it } from 'vitest';

import { MeasurementItemType, RateCategory, RateTier } from 'src/constants/m2-identifiers';

import {
  buildDraftFromSections,
  buildQuoteDraft,
  buildRateSet,
  type MeasurementLike,
} from './quote-draft';
import {
  buildPackageQuoteDraft,
  packageLinesToSections,
  parsePaymentSplit,
  type PackageLike,
  type PackageLineLike,
} from './package-quote';
import {
  computeQuote,
  DEFAULT_PAYMENT_SPLIT,
  NEUTRAL_PRICING_RULES,
  type SectionInput,
} from './quote-pricing';

const rateCard = buildRateSet(
  [
    { id: 'rc-ward', category: RateCategory.WARDROBE, tier: RateTier.STANDARD, sellRate: 1650, gstPercent: 18 },
    { id: 'rc-fc', category: RateCategory.FALSE_CEILING, tier: RateTier.STANDARD, sellRate: 65, gstPercent: 18 },
  ],
  RateTier.STANDARD,
);

const scopePkg: PackageLike = { name: '2BHK', kind: 'SCOPE', fixedPriceInr: null, paymentSplit: null };

describe('parsePaymentSplit', () => {
  it('parses 50/50 into two stages summing to 100', () => {
    const split = parsePaymentSplit('50/50');
    expect(split.map((s) => s.percent)).toEqual([50, 50]);
    expect(split.every((s) => s.label.length > 0)).toBe(true);
  });

  it('keeps the standard stage labels when the percentages match the fallback', () => {
    expect(parsePaymentSplit('10/50/35/5')).toEqual(DEFAULT_PAYMENT_SPLIT);
  });

  it.each(['10/50/35', '', 'abc', '50/50/', '150/-50', '100/0', null, undefined])(
    'falls back to the default for %j',
    (text) => {
      expect(parsePaymentSplit(text)).toEqual(DEFAULT_PAYMENT_SPLIT);
    },
  );

  it('uses the supplied fallback when invalid', () => {
    const fallback = [{ label: 'All', percent: 100 }];
    expect(parsePaymentSplit('nope', fallback)).toEqual(fallback);
  });
});

describe('packageLinesToSections', () => {
  it('groups woodwork by room (A, B) and collects services into K, in sequence order', () => {
    const sections = packageLinesToSections([
      { category: RateCategory.FALSE_CEILING, pricingMode: 'AREA', defaultAreaSqft: 100, sequence: 1 },
      { category: RateCategory.TV_UNIT, pricingMode: 'AREA', room: 'Living', sequence: 3 },
      { category: RateCategory.WARDROBE, pricingMode: 'AREA', room: 'Bedroom', sequence: 2 },
    ]);
    expect(sections.map((s) => [s.code, s.room, s.kind])).toEqual([
      ['A', 'Bedroom', 'WOODWORK'],
      ['B', 'Living', 'WOODWORK'],
      ['K', 'Services & finishing', 'SERVICES'],
    ]);
  });
});

describe('buildPackageQuoteDraft — FIXED', () => {
  const pkg: PackageLike = { name: 'Rental', kind: 'FIXED', fixedPriceInr: 350000, paymentSplit: '50/50' };

  it('is one lump-sum line at the fixed price with the package split', () => {
    const d = buildPackageQuoteDraft({ pkg, lines: [], rateCard });
    expect(d.grandTotal).toBe(350000);
    expect(d.lineSum).toBe(350000);
    expect(d.woodworkTotal).toBe(0);
    expect(d.servicesTotal).toBe(0);
    expect(d.lineDrafts).toHaveLength(1);
    expect(d.lineDrafts[0]).toMatchObject({ name: 'Rental', pricingMode: 'LUMP_SUM', amount: 350000 });
    expect(d.paymentStages.map((s) => s.amount)).toEqual([175000, 175000]);
    expect(d.unpricedCount).toBe(0);
  });

  it('does not apply grand-total rules to a fixed price', () => {
    const rules = { ...NEUTRAL_PRICING_RULES, flatChargeAmount: 5000, minimumOrderValue: 500000 };
    expect(buildPackageQuoteDraft({ pkg, lines: [], rateCard, rules }).grandTotal).toBe(350000);
  });

  it('treats a missing fixed price as 0', () => {
    const d = buildPackageQuoteDraft({ pkg: { ...pkg, fixedPriceInr: null }, lines: [], rateCard });
    expect(d.grandTotal).toBe(0);
  });
});

describe('buildPackageQuoteDraft — SCOPE', () => {
  it('prices lines through the engine, with false ceiling in the services bucket', () => {
    const lines: PackageLineLike[] = [
      { category: RateCategory.WARDROBE, pricingMode: 'AREA', defaultAreaSqft: 120, room: 'Bedroom' },
      { category: RateCategory.FALSE_CEILING, pricingMode: 'AREA', defaultAreaSqft: 100 },
    ];
    const equivalent: SectionInput[] = [
      { kind: 'WOODWORK', lines: [{ itemType: RateCategory.WARDROBE, pricingMode: 'AREA', area: 120 }] },
      { kind: 'SERVICES', lines: [{ itemType: RateCategory.FALSE_CEILING, pricingMode: 'AREA', area: 100 }] },
    ];
    const expected = computeQuote(equivalent, rateCard.rates);

    const d = buildPackageQuoteDraft({ pkg: scopePkg, lines, rateCard });
    expect(d.woodworkTotal).toBe(expected.woodworkTotal);
    expect(d.servicesTotal).toBe(expected.servicesTotal);
    expect(d.grandTotal).toBe(expected.grandTotal);
    expect(d.lineDrafts.map((l) => l.sectionKind)).toEqual(['WOODWORK', 'SERVICES']);
    expect(d.paymentStages.map((s) => s.percent)).toEqual(DEFAULT_PAYMENT_SPLIT.map((s) => s.percent));
  });

  it('lets an explicit unit rate win over the rate card', () => {
    const d = buildPackageQuoteDraft({
      pkg: scopePkg,
      lines: [{ category: RateCategory.WARDROBE, pricingMode: 'PER_UNIT', unitRateInr: 5000, defaultQty: 7 }],
      rateCard,
    });
    expect(d.lineDrafts[0].amount).toBe(35000);
  });

  it('uses the explicit amount of a lump-sum line', () => {
    const d = buildPackageQuoteDraft({
      pkg: scopePkg,
      lines: [{ name: 'Headboard', category: RateCategory.OTHER, pricingMode: 'LUMP_SUM', amountInr: 25000 }],
      rateCard,
    });
    expect(d.grandTotal).toBe(25000);
    expect(d.lineDrafts[0].name).toContain('Headboard');
  });

  it('carries a line with no rate or amount as unpriced', () => {
    const d = buildPackageQuoteDraft({
      pkg: scopePkg,
      lines: [{ category: RateCategory.TV_UNIT, pricingMode: 'AREA', defaultAreaSqft: 40 }],
      rateCard,
    });
    expect(d.unpricedCount).toBe(1);
    expect(d.lineDrafts[0].amount).toBeNull();
    expect(d.grandTotal).toBe(0);
  });

  it('carries a line with no pricing mode as unpriced, under OTHER when no category', () => {
    const d = buildPackageQuoteDraft({ pkg: scopePkg, lines: [{ name: 'TBD' }], rateCard });
    expect(d.unpricedCount).toBe(1);
    expect(d.lineDrafts[0].pricingMode).toBe('AS_PER_DESIGN');
  });
});

describe('buildDraftFromSections (refactor guard)', () => {
  it('gives the same draft as buildQuoteDraft for the equivalent sections', () => {
    const measurements: MeasurementLike[] = [
      { room: 'Bedroom', itemType: MeasurementItemType.WARDROBE, areaSqft: 120 },
      { room: 'Living', itemType: MeasurementItemType.FALSE_CEILING, areaSqft: 100 },
    ];
    const sections: SectionInput[] = [
      {
        code: 'A',
        room: 'Bedroom',
        kind: 'WOODWORK',
        lines: [{ itemType: RateCategory.WARDROBE, description: 'Bedroom', pricingMode: 'AREA', area: 120 }],
      },
      {
        code: 'K',
        room: 'Services & finishing',
        kind: 'SERVICES',
        lines: [{ itemType: RateCategory.FALSE_CEILING, description: 'Living', pricingMode: 'AREA', area: 100 }],
      },
    ];
    expect(buildDraftFromSections({ sections, rateCard })).toEqual(buildQuoteDraft({ measurements, rateCard }));
  });
});
