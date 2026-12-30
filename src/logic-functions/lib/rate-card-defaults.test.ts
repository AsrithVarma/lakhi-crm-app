import { describe, expect, it } from 'vitest';

import { RateCategory, RateTier, RateUnit } from 'src/constants/m2-identifiers';

import {
  buildReferenceRateCardItems,
  REFERENCE_RATES_PER_SQFT,
} from './rate-card-defaults';

describe('buildReferenceRateCardItems', () => {
  const items = buildReferenceRateCardItems();

  it('produces one seedable item per category × tier (3 tiers each)', () => {
    expect(items).toHaveLength(REFERENCE_RATES_PER_SQFT.length * 3);
    for (const row of REFERENCE_RATES_PER_SQFT) {
      expect(items.filter((i) => i.category === row.category)).toHaveLength(3);
    }
  });

  it('seeds per-sqft, active items with a source note and unique names', () => {
    expect(items.every((i) => i.unit === RateUnit.PER_SQFT)).toBe(true);
    expect(items.every((i) => i.isActive)).toBe(true);
    expect(items.every((i) => i.notes.length > 0)).toBe(true);
    expect(new Set(items.map((i) => i.name)).size).toBe(items.length);
  });

  it('carries the reference rates with the right tier mapping', () => {
    const kitchenPremium = items.find(
      (i) => i.category === RateCategory.MODULAR_KITCHEN && i.tier === RateTier.PREMIUM,
    );
    expect(kitchenPremium?.sellRateInr).toBe(1750);
    expect(kitchenPremium?.name).toBe('Modular kitchen — Premium');

    const wardrobeLuxury = items.find(
      (i) => i.category === RateCategory.WARDROBE && i.tier === RateTier.LUXURY,
    );
    expect(wardrobeLuxury?.sellRateInr).toBe(1750);

    const falseCeilingStandard = items.find(
      (i) => i.category === RateCategory.FALSE_CEILING && i.tier === RateTier.STANDARD,
    );
    expect(falseCeilingStandard?.sellRateInr).toBe(60);
  });
});
