import { describe, expect, it } from 'vitest';

import { MeasurementItemType, RateCategory, RateTier } from 'src/constants/m2-identifiers';

import { NEUTRAL_PRICING_RULES, round2, type PricingRules } from './quote-pricing';
import {
  buildQuoteDraft,
  buildRateSet,
  measurementToLine,
  rateCategoryForMeasurement,
  type MeasurementLike,
  type RateCardLike,
} from './quote-draft';

const rate = (
  id: string,
  category: string,
  sellRate: number,
  tier: string = RateTier.STANDARD,
  extra: Partial<RateCardLike> = {},
): RateCardLike => ({ id, category, tier, sellRate, gstPercent: 18, ...extra });

describe('rateCategoryForMeasurement', () => {
  it('maps measurement item types to rate categories', () => {
    expect(rateCategoryForMeasurement(MeasurementItemType.KITCHEN)).toBe(RateCategory.MODULAR_KITCHEN);
    expect(rateCategoryForMeasurement(MeasurementItemType.WARDROBE)).toBe(RateCategory.WARDROBE);
    expect(rateCategoryForMeasurement(null)).toBe(RateCategory.OTHER);
    expect(rateCategoryForMeasurement('SOMETHING_ELSE')).toBe(RateCategory.OTHER);
  });
});

describe('buildRateSet', () => {
  it('prefers the entry matching the finish tier', () => {
    const rc = buildRateSet(
      [rate('a', RateCategory.WARDROBE, 1550, RateTier.STANDARD), rate('b', RateCategory.WARDROBE, 1850, RateTier.PREMIUM)],
      RateTier.STANDARD,
    );
    expect(rc.rates[RateCategory.WARDROBE]).toBe(1550);
    expect(rc.idByCategory[RateCategory.WARDROBE]).toBe('a');
  });
  it('falls back to any active entry when the tier is absent', () => {
    const rc = buildRateSet([rate('b', RateCategory.WARDROBE, 1850, RateTier.PREMIUM)], RateTier.STANDARD);
    expect(rc.rates[RateCategory.WARDROBE]).toBe(1850);
    expect(rc.idByCategory[RateCategory.WARDROBE]).toBe('b');
  });
  it('skips entries with no category or no sell rate', () => {
    const rc = buildRateSet(
      [
        { id: 'x', category: RateCategory.WARDROBE, sellRate: null },
        { id: 'y', category: null, sellRate: 1000 },
        rate('z', RateCategory.TV_UNIT, 1350),
      ],
      RateTier.STANDARD,
    );
    expect(rc.rates[RateCategory.WARDROBE]).toBeUndefined();
    expect(rc.rates[RateCategory.TV_UNIT]).toBe(1350);
  });
});

describe('buildRateSet tier multiplier (Phase 2 slice 1)', () => {
  const MULT = { STANDARD: 3, PREMIUM: 2, LUXURY: 1.5 };

  it('uses an exact-tier rate as-is, ignoring the multiplier', () => {
    const rc = buildRateSet([rate('p', RateCategory.WARDROBE, 1000, RateTier.PREMIUM)], RateTier.PREMIUM, MULT);
    expect(rc.rates[RateCategory.WARDROBE]).toBe(1000);
  });

  it('scales a tier-less base rate by the tier multiplier', () => {
    const base: RateCardLike = { id: 'b', category: RateCategory.WARDROBE, sellRate: 1000, gstPercent: 18 };
    const rc = buildRateSet([base], RateTier.LUXURY, MULT);
    expect(rc.rates[RateCategory.WARDROBE]).toBe(1500);
    expect(rc.idByCategory[RateCategory.WARDROBE]).toBe('b');
  });

  it('leaves a non-matching tiered rate unscaled when there is no base', () => {
    const rc = buildRateSet([rate('l', RateCategory.WARDROBE, 1000, RateTier.LUXURY)], RateTier.STANDARD, MULT);
    expect(rc.rates[RateCategory.WARDROBE]).toBe(1000);
  });

  it('leaves a tier-less base rate unchanged when multipliers are omitted (back-compat)', () => {
    const base: RateCardLike = { id: 'b', category: RateCategory.WARDROBE, sellRate: 1000, gstPercent: 18 };
    const rc = buildRateSet([base], RateTier.LUXURY);
    expect(rc.rates[RateCategory.WARDROBE]).toBe(1000);
  });
});

describe('measurementToLine', () => {
  it('width + height -> DIMENSIONED in feet', () => {
    const l = measurementToLine({ itemType: MeasurementItemType.WARDROBE, widthFt: 8, heightFt: 9 });
    expect(l.pricingMode).toBe('DIMENSIONED');
    expect(l.width).toBe(8);
    expect(l.height).toBe(9);
    expect(l.unit).toBe('FT');
  });
  it('carries a quantity multiplier when more than one identical unit', () => {
    const l = measurementToLine({ itemType: MeasurementItemType.WARDROBE, widthFt: 8, heightFt: 9, quantity: 2 });
    expect(l.quantity).toBe(2);
  });
  it('area only -> AREA', () => {
    const l = measurementToLine({ itemType: MeasurementItemType.FALSE_CEILING, areaSqft: 200 });
    expect(l.pricingMode).toBe('AREA');
    expect(l.area).toBe(200);
  });
  it('running ft -> PER_UNIT with qty = running ft', () => {
    const l = measurementToLine({ itemType: MeasurementItemType.OTHER, runningFt: 12 });
    expect(l.pricingMode).toBe('PER_UNIT');
    expect(l.quantity).toBe(12);
  });
  it('quantity only -> PER_UNIT', () => {
    const l = measurementToLine({ itemType: MeasurementItemType.LOOSE_FURNITURE, quantity: 3 });
    expect(l.pricingMode).toBe('PER_UNIT');
    expect(l.quantity).toBe(3);
  });
  it('nothing priceable -> AS_PER_DESIGN', () => {
    const l = measurementToLine({ itemType: MeasurementItemType.OTHER });
    expect(l.pricingMode).toBe('AS_PER_DESIGN');
  });
});

describe('buildQuoteDraft', () => {
  const rateCard = buildRateSet(
    [
      rate('rc-ward', RateCategory.WARDROBE, 1550, RateTier.STANDARD, { sacHsnCode: '9403' }),
      rate('rc-kit', RateCategory.MODULAR_KITCHEN, 1650, RateTier.STANDARD),
      rate('rc-fc', RateCategory.FALSE_CEILING, 65, RateTier.STANDARD),
    ],
    RateTier.STANDARD,
  );

  const measurements: MeasurementLike[] = [
    { room: 'Master bedroom', itemType: MeasurementItemType.WARDROBE, widthFt: 8, heightFt: 9 }, // 72 x 1550 = 111600
    { room: 'Kitchen', itemType: MeasurementItemType.KITCHEN, widthFt: 10, heightFt: 3 }, // 30 x 1650 = 49500
    { room: 'Living', itemType: MeasurementItemType.FALSE_CEILING, areaSqft: 200 }, // 200 x 65 = 13000 (services)
  ];

  it('splits woodwork rooms (A, B) from the services bucket (K) and totals them', () => {
    const d = buildQuoteDraft({ measurements, rateCard });
    expect(d.woodworkTotal).toBe(161100);
    expect(d.servicesTotal).toBe(13000);
    expect(d.grandTotal).toBe(174100);
    expect(d.unpricedCount).toBe(0);
    expect(d.lineDrafts.map((l) => l.sectionCode)).toEqual(['A', 'B', 'K']);
  });

  it('produces persistable line drafts carrying rate, amount, GST and source rate card id', () => {
    const d = buildQuoteDraft({ measurements, rateCard });
    const ward = d.lineDrafts[0];
    expect(ward.sectionKind).toBe('WOODWORK');
    expect(ward.areaSqft).toBe(72);
    expect(ward.rate).toBe(1550);
    expect(ward.amount).toBe(111600);
    expect(ward.gstPercent).toBe(18);
    expect(ward.sacHsnCode).toBe('9403');
    expect(ward.rateCardItemId).toBe('rc-ward');
    expect(ward.lineOrder).toBe(0);

    const fc = d.lineDrafts[2];
    expect(fc.sectionKind).toBe('SERVICES');
    expect(fc.pricingMode).toBe('AREA');
    expect(fc.amount).toBe(13000);
    expect(fc.rateCardItemId).toBe('rc-fc');
  });

  it('applies the 10/50/35/5 split that sums back to the grand total', () => {
    const d = buildQuoteDraft({ measurements, rateCard });
    expect(d.paymentStages.map((s) => s.percent)).toEqual([10, 50, 35, 5]);
    expect(d.paymentStages[0].amount).toBe(17410);
    const sum = d.paymentStages.reduce((s, x) => s + x.amount, 0);
    expect(sum).toBeCloseTo(174100, 2);
  });

  it('carries a line with no available rate as unpriced (does not crash or inflate the total)', () => {
    const d = buildQuoteDraft({
      measurements: [
        { room: 'Study', itemType: MeasurementItemType.WARDROBE, widthFt: 4, heightFt: 7 }, // priced 28 x 1550
        { room: 'Study', itemType: MeasurementItemType.OTHER, widthFt: 2, heightFt: 2 }, // no OTHER rate
      ],
      rateCard,
    });
    expect(d.unpricedCount).toBe(1);
    expect(d.woodworkTotal).toBe(28 * 1550);
    const unpriced = d.lineDrafts.find((l) => l.amount == null);
    expect(unpriced).toBeDefined();
    expect(unpriced?.rateCardItemId).toBeNull();
  });

  it('is deterministic — same input, same output', () => {
    expect(buildQuoteDraft({ measurements, rateCard })).toEqual(buildQuoteDraft({ measurements, rateCard }));
  });

  describe('pricing rules (Phase 2 slice 1)', () => {
    it('neutral rules leave every total and line amount unchanged', () => {
      const withNeutral = buildQuoteDraft({ measurements, rateCard, rules: NEUTRAL_PRICING_RULES });
      const without = buildQuoteDraft({ measurements, rateCard });
      expect(withNeutral).toEqual(without);
      expect(withNeutral.lineSum).toBe(174100);
      expect(withNeutral.grandTotal).toBe(174100);
    });

    it('bakes loading into every line (rate and amount), reflected in lineSum', () => {
      const rules: PricingRules = { ...NEUTRAL_PRICING_RULES, loadingPercent: 10 };
      const d = buildQuoteDraft({ measurements, rateCard, rules });
      expect(d.woodworkTotal).toBe(177210); // 161100 × 1.1
      expect(d.servicesTotal).toBe(14300); // 13000 × 1.1
      expect(d.lineSum).toBe(191510);
      expect(d.grandTotal).toBe(191510);
      const ward = d.lineDrafts[0];
      expect(ward.rate).toBe(1705); // 1550 × 1.1
      expect(ward.amount).toBe(122760); // 111600 × 1.1
    });

    it('applies the hardware allowance to woodwork only', () => {
      const rules: PricingRules = { ...NEUTRAL_PRICING_RULES, hardwareAllowancePercent: 5 };
      const d = buildQuoteDraft({ measurements, rateCard, rules });
      expect(d.woodworkTotal).toBe(169155); // 161100 × 1.05
      expect(d.servicesTotal).toBe(13000); // unchanged
      expect(d.lineSum).toBe(182155);
    });

    it('adds the flat charge to the grand total but not to any line or lineSum', () => {
      const rules: PricingRules = { ...NEUTRAL_PRICING_RULES, flatChargeAmount: 5000 };
      const d = buildQuoteDraft({ measurements, rateCard, rules });
      expect(d.lineSum).toBe(174100);
      expect(d.grandTotal).toBe(179100);
      expect(d.lineDrafts[0].amount).toBe(111600); // line unchanged
      const sum = d.paymentStages.reduce((s, x) => s + x.amount, 0);
      expect(sum).toBeCloseTo(179100, 2); // split is on the final grand total
    });

    it('rounds and floors the grand total only (lineSum stays raw)', () => {
      const rounded = buildQuoteDraft({ measurements, rateCard, rules: { ...NEUTRAL_PRICING_RULES, roundGrandTotalTo: 1000 } });
      expect(rounded.lineSum).toBe(174100);
      expect(rounded.grandTotal).toBe(174000); // nearest 1000

      const floored = buildQuoteDraft({ measurements, rateCard, rules: { ...NEUTRAL_PRICING_RULES, minimumOrderValue: 200000 } });
      expect(floored.lineSum).toBe(174100);
      expect(floored.grandTotal).toBe(200000);
    });

    it('keeps an unpriceable line null under rules (no 0, no NaN)', () => {
      const d = buildQuoteDraft({
        measurements: [
          { room: 'Study', itemType: MeasurementItemType.WARDROBE, widthFt: 4, heightFt: 7 }, // 28 × 1550
          { room: 'Study', itemType: MeasurementItemType.OTHER, widthFt: 2, heightFt: 2 }, // no rate
        ],
        rateCard,
        rules: { ...NEUTRAL_PRICING_RULES, loadingPercent: 10 },
      });
      expect(d.unpricedCount).toBe(1);
      const unpriced = d.lineDrafts.find((l) => l.rate == null);
      expect(unpriced?.amount).toBeNull();
      const priced = d.lineDrafts.find((l) => l.amount != null);
      expect(priced?.amount).toBe(47740); // 28 × 1550 × 1.1
    });

    it('rounds each line amount to paise (≤2 decimals) under neutral rules for a fractional area', () => {
      const fcCard = buildRateSet(
        [rate('rc-fc', RateCategory.FALSE_CEILING, 65, RateTier.STANDARD)],
        RateTier.STANDARD,
      );
      const raw = 200.125 * 65; // 13008.125 — more than two decimal places
      const d = buildQuoteDraft({
        measurements: [{ room: 'Living', itemType: MeasurementItemType.FALSE_CEILING, areaSqft: 200.125 }],
        rateCard: fcCard,
        rules: NEUTRAL_PRICING_RULES,
      });
      const amt = d.lineDrafts[0].amount;
      expect(amt).toBe(round2(raw)); // persisted in paise, not the raw product
      expect(amt).not.toBe(raw); // demonstrates the baked-amount rounding (pre-branch stored raw)
      expect(d.servicesTotal).toBe(round2(raw));
    });
  });
});
