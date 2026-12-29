import { describe, expect, it } from 'vitest';

import {
  computeQuote,
  DEFAULT_PAYMENT_SPLIT,
  paymentMilestones,
  priceLine,
  priceSection,
  resolveRate,
  toSqft,
  type LineItemInput,
  type SectionInput,
} from './quote-pricing';

/**
 * Fixtures are the EXACT numbers from real Lakhi quotes (client identities
 * masked — figures only). They lock the engine to how Lakhi prices today.
 */

describe('toSqft', () => {
  it('multiplies feet directly', () => {
    expect(toSqft(8.2, 3)).toBeCloseTo(24.6, 6);
    expect(toSqft(5, 3, 'FT')).toBe(15);
  });
  it('divides inches by 144', () => {
    // Real inch-based line: 89.5" × 31" = 19.2673611 sqft
    expect(toSqft(89.5, 31, 'INCH')).toBeCloseTo(19.2673611, 6);
  });
  it('is null when a dimension is missing', () => {
    expect(toSqft(null, 3)).toBeNull();
    expect(toSqft(8, undefined)).toBeNull();
  });
});

describe('resolveRate', () => {
  const rates = { BASE_UNIT: 1650, OVERHEAD: 1550 };
  it('prefers an explicit line rate over the rate set', () => {
    expect(resolveRate({ pricingMode: 'DIMENSIONED', itemType: 'BASE_UNIT', rate: 1850 }, rates)).toBe(1850);
  });
  it('falls back to the rate set by itemType', () => {
    expect(resolveRate({ pricingMode: 'DIMENSIONED', itemType: 'OVERHEAD' }, rates)).toBe(1550);
  });
  it('is null when neither is available', () => {
    expect(resolveRate({ pricingMode: 'DIMENSIONED', itemType: 'UNKNOWN' }, rates)).toBeNull();
    expect(resolveRate({ pricingMode: 'DIMENSIONED' }, rates)).toBeNull();
  });
});

describe('priceLine — the five pricing modes', () => {
  it('DIMENSIONED: width × height × rate (Base unit 8.2×3×1650)', () => {
    const l = priceLine({ pricingMode: 'DIMENSIONED', width: 8.2, height: 3, rate: 1650 });
    expect(l.area).toBeCloseTo(24.6, 6);
    expect(l.amount).toBe(40590);
    expect(l.priced).toBe(true);
  });
  it('DIMENSIONED in inches (89.5×31 ÷144 × 1950)', () => {
    const l = priceLine({ pricingMode: 'DIMENSIONED', width: 89.5, height: 31, unit: 'INCH', rate: 1950 });
    expect(l.amount).toBeCloseTo(37571.3542, 3);
  });
  it('DIMENSIONED pulls its rate from the rate set when no explicit rate', () => {
    const l = priceLine({ pricingMode: 'DIMENSIONED', itemType: 'BASE_UNIT', width: 5, height: 3 }, { BASE_UNIT: 1650 });
    expect(l.amount).toBe(24750);
  });
  it('AREA: explicit sqft × rate (box panelling 85 × 1050)', () => {
    const l = priceLine({ pricingMode: 'AREA', area: 85, rate: 1050 });
    expect(l.amount).toBe(89250);
  });
  it('PER_UNIT: quantity × rate (7 tandem drawers × 5000; 50 points × 750)', () => {
    expect(priceLine({ pricingMode: 'PER_UNIT', quantity: 7, rate: 5000 }).amount).toBe(35000);
    expect(priceLine({ pricingMode: 'PER_UNIT', quantity: 50, rate: 750 }).amount).toBe(37500);
  });
  it('LUMP_SUM: fixed amount (headboard 25000)', () => {
    const l = priceLine({ pricingMode: 'LUMP_SUM', amount: 25000 });
    expect(l.amount).toBe(25000);
    expect(l.priced).toBe(true);
  });
  it('AS_PER_DESIGN: carried, unpriced (contributes nothing)', () => {
    const l = priceLine({ pricingMode: 'AS_PER_DESIGN', description: 'Bed back wall design' });
    expect(l.amount).toBeNull();
    expect(l.priced).toBe(false);
  });
  it('a dimensioned line missing its rate is carried unpriced, not crashed', () => {
    const l = priceLine({ pricingMode: 'DIMENSIONED', width: 4, height: 3 });
    expect(l.area).toBe(12);
    expect(l.amount).toBeNull();
    expect(l.priced).toBe(false);
  });
});

/** Real woodwork room "A" (Kitchen, East) — 8 dimensioned lines, subtotal 153,070. */
const kitchenA: SectionInput = {
  code: 'A',
  room: 'Kitchen',
  kind: 'WOODWORK',
  lines: [
    { pricingMode: 'DIMENSIONED', description: 'Base unit', width: 8.2, height: 3, rate: 1650 },
    { pricingMode: 'DIMENSIONED', description: 'Overhead cabinet', width: 5.2, height: 2, rate: 1550 },
    { pricingMode: 'DIMENSIONED', description: 'Loft', width: 8.2, height: 1.5, rate: 1550 },
    { pricingMode: 'DIMENSIONED', description: 'Base unit', width: 5, height: 3, rate: 1650 },
    { pricingMode: 'DIMENSIONED', description: 'Tall unit', width: 2, height: 7, rate: 1550 },
    { pricingMode: 'DIMENSIONED', description: 'Loft', width: 4.6, height: 1.5, rate: 1550 },
    { pricingMode: 'DIMENSIONED', description: 'Base unit', width: 2.6, height: 3, rate: 1550 },
    { pricingMode: 'DIMENSIONED', description: 'Overhead cabinet', width: 2.6, height: 2, rate: 1550 },
  ],
};

/** Real services "K" bucket — 12 lump-sum finishing lines, subtotal 452,485.2. */
const servicesK: SectionInput = {
  code: 'K',
  room: 'Services & finishing',
  kind: 'SERVICES',
  lines: [
    { pricingMode: 'LUMP_SUM', description: 'False ceiling (gypsum)', amount: 86910.2 },
    { pricingMode: 'LUMP_SUM', description: 'Ceiling wiring', amount: 60000 },
    { pricingMode: 'LUMP_SUM', description: 'Kitchen granite', amount: 31600 },
    { pricingMode: 'LUMP_SUM', description: 'Kitchen wall tiles', amount: 22800 },
    { pricingMode: 'LUMP_SUM', description: 'Tandem drawers', amount: 42000 },
    { pricingMode: 'LUMP_SUM', description: 'Utility storage', amount: 7750 },
    { pricingMode: 'LUMP_SUM', description: 'Putty (ceiling + walls)', amount: 33425 },
    { pricingMode: 'LUMP_SUM', description: 'Glass / mirrors / fittings', amount: 75000 },
    { pricingMode: 'LUMP_SUM', description: 'Painting', amount: 60000 },
    { pricingMode: 'LUMP_SUM', description: 'Floor protectors', amount: 10000 },
    { pricingMode: 'LUMP_SUM', description: 'Debris removal', amount: 8000 },
    { pricingMode: 'LUMP_SUM', description: 'Deep cleaning', amount: 15000 },
  ],
};

describe('priceSection', () => {
  it('subtotals a real woodwork room exactly (153,070)', () => {
    const s = priceSection(kitchenA);
    expect(s.subtotal).toBe(153070);
    expect(s.unpricedCount).toBe(0);
    expect(s.lines[0].amount).toBe(40590);
  });
  it('subtotals the real services "K" bucket (452,485.2)', () => {
    const s = priceSection(servicesK);
    expect(s.subtotal).toBeCloseTo(452485.2, 2);
  });
  it('counts unpriced (as-per-design) lines and excludes them from the subtotal', () => {
    const s = priceSection({
      code: 'B',
      kind: 'WOODWORK',
      lines: [
        { pricingMode: 'DIMENSIONED', description: 'Wardrobe', width: 8, height: 9, rate: 1550 }, // 111600
        { pricingMode: 'AS_PER_DESIGN', description: 'Bed back wall design' },
      ],
    });
    expect(s.subtotal).toBe(111600);
    expect(s.unpricedCount).toBe(1);
  });
});

describe('computeQuote', () => {
  it('splits woodwork vs services and sums the grand total', () => {
    const q = computeQuote([kitchenA, servicesK]);
    expect(q.woodworkTotal).toBe(153070);
    expect(q.servicesTotal).toBeCloseTo(452485.2, 2);
    expect(q.grandTotal).toBeCloseTo(605555.2, 2);
    expect(q.unpricedCount).toBe(0);
  });

  it('prices real services lines given as quantity×rate / area×rate', () => {
    // Upendra "K": false ceiling 1057 sqft × 65, electrician 50 pts × 750, 7 tandems × 5000
    const q = computeQuote([
      {
        code: 'K',
        kind: 'SERVICES',
        lines: [
          { pricingMode: 'AREA', description: 'False ceiling', area: 1057, rate: 65 }, // 68705
          { pricingMode: 'PER_UNIT', description: 'Electrical points', quantity: 50, rate: 750 }, // 37500
          { pricingMode: 'PER_UNIT', description: 'Tandem drawers', quantity: 7, rate: 5000 }, // 35000
        ],
      },
    ]);
    expect(q.servicesTotal).toBe(68705 + 37500 + 35000);
    expect(q.grandTotal).toBe(141205);
  });

  it('prices a higher-tier acrylic room (Aristo profile 8×9×2500, profile shutter 2×7×550)', () => {
    const q = computeQuote([
      {
        code: 'B',
        kind: 'WOODWORK',
        lines: [
          { pricingMode: 'DIMENSIONED', description: 'Aristo profile doors', width: 8, height: 9, rate: 2500 }, // 180000
          { pricingMode: 'DIMENSIONED', description: 'Profile shutter + glass', width: 2, height: 7, rate: 550 }, // 7700
        ],
      },
    ]);
    expect(q.woodworkTotal).toBe(187700);
  });

  it('prices a room from a RateSet without per-line rates', () => {
    const rates = { BASE_UNIT: 1650, OVERHEAD: 1550, LOFT: 1550 };
    const q = computeQuote(
      [
        {
          code: 'A',
          kind: 'WOODWORK',
          lines: [
            { pricingMode: 'DIMENSIONED', itemType: 'BASE_UNIT', width: 8.2, height: 3 },
            { pricingMode: 'DIMENSIONED', itemType: 'OVERHEAD', width: 5.2, height: 2 },
          ],
        },
      ],
      rates,
    );
    expect(q.woodworkTotal).toBe(40590 + 16120);
  });
});

describe('paymentMilestones (10/50/35/5)', () => {
  it('splits a real grand total (1,767,480.2) into the four stages', () => {
    const stages = paymentMilestones(1767480.2);
    expect(stages.map((s) => s.percent)).toEqual([10, 50, 35, 5]);
    expect(stages[0].amount).toBeCloseTo(176748.02, 2);
    expect(stages[1].amount).toBeCloseTo(883740.1, 2);
    expect(stages[2].amount).toBeCloseTo(618618.07, 2);
    expect(stages[3].amount).toBeCloseTo(88374.01, 2);
  });
  it('stage amounts always sum back to the grand total (last absorbs rounding)', () => {
    for (const total of [1767480.2, 970250, 999999.99, 1510218.75, 1]) {
      const stages = paymentMilestones(total);
      const sum = stages.reduce((s, x) => s + x.amount, 0);
      expect(sum).toBeCloseTo(total, 2);
    }
  });
  it('uses the default split of four stages', () => {
    expect(DEFAULT_PAYMENT_SPLIT).toHaveLength(4);
    expect(DEFAULT_PAYMENT_SPLIT.reduce((s, x) => s + x.percent, 0)).toBe(100);
  });
});
