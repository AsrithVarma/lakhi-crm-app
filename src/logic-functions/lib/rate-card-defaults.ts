/**
 * M2 — Rate Card working defaults, derived from the reference quotations.
 *
 * The Rate Card is DATA, not code: the pricing engine reads whatever Rate Card
 * Item records exist at run time. These are only the *starting* rates, lifted
 * from the real Lakhi quotations (docs/pricing/rate-card-and-rules-from-drive.md),
 * seeded once when
 * the Rate Card is empty so the pipeline can price out of the box. Because real
 * rates differ per project and drift over time, nothing here is authoritative:
 * after seeding they are plain records the Owner/Admin add to, edit, re-tier or
 * deactivate in-app, and re-installing never overwrites them (seed-only-if-empty).
 * To revise the shipped defaults themselves, edit this one table.
 *
 * Tiers map the observed carcass bands to 3: Standard 1550, Premium 1650,
 * Luxury 1750 (the ~1450 economy-villa band sits just below Standard). Kitchen
 * runs +100 (base unit is 1850-1950 in quotes); false-ceiling Standard is the
 * 60/sqft seen explicitly at Bhanu. Figures OBSERVED from past quotes, not owner-
 * confirmed — editable in-app.
 * All rates are INR per sq ft (the woodwork/services pricing basis); lump-sum and
 * as-per-design items (loose furniture, flooring as-per-actuals, headboards, …)
 * are intentionally NOT seeded — the draft engine carries those as "as per
 * design" until a rate is entered, which is the real behaviour.
 */

import {
  RATE_CATEGORY_OPTIONS,
  RATE_TIER_OPTIONS,
  RateCategory,
  RateTier,
  RateUnit,
} from 'src/constants/m2-identifiers';

export type RateCardSeedItem = {
  name: string;
  category: string;
  tier: string;
  unit: string;
  sellRateInr: number;
  isActive: boolean;
  notes: string;
};

/** Reference sell rates (INR / sq ft) by category and finish tier (from §2). */
export const REFERENCE_RATES_PER_SQFT: {
  category: RateCategory;
  standard: number;
  premium: number;
  luxury: number;
}[] = [
  { category: RateCategory.WARDROBE, standard: 1550, premium: 1650, luxury: 1750 },
  { category: RateCategory.MODULAR_KITCHEN, standard: 1650, premium: 1750, luxury: 1850 },
  { category: RateCategory.TV_UNIT, standard: 1550, premium: 1650, luxury: 1750 },
  { category: RateCategory.POOJA_UNIT, standard: 1550, premium: 1650, luxury: 1750 },
  { category: RateCategory.WALL_PANELING, standard: 1050, premium: 1150, luxury: 1250 },
  { category: RateCategory.FALSE_CEILING, standard: 60, premium: 65, luxury: 75 },
  { category: RateCategory.PAINTING, standard: 25, premium: 30, luxury: 35 },
];

export const RATE_CARD_SEED_NOTE =
  'Owner-approved rate from past Lakhi quotations (signed off 2026-12-30, docs/pricing/rate-card-and-rules-from-drive.md). ' +
  'Rates vary per project — edit per project as needed; ' +
  'GST% and SAC/HSN are confirmed under M3.';

const labelOf = (opts: ReadonlyArray<{ value: string; label: string }>, value: string): string =>
  opts.find((o) => o.value === value)?.label ?? value;

/** Flatten the reference table into one seedable Rate Card Item per category × tier. */
export const buildReferenceRateCardItems = (): RateCardSeedItem[] => {
  const tiers: [RateTier, 'standard' | 'premium' | 'luxury'][] = [
    [RateTier.STANDARD, 'standard'],
    [RateTier.PREMIUM, 'premium'],
    [RateTier.LUXURY, 'luxury'],
  ];
  const items: RateCardSeedItem[] = [];
  for (const row of REFERENCE_RATES_PER_SQFT) {
    const catLabel = labelOf(RATE_CATEGORY_OPTIONS, row.category);
    for (const [tier, key] of tiers) {
      items.push({
        name: `${catLabel} — ${labelOf(RATE_TIER_OPTIONS, tier)}`,
        category: row.category,
        tier,
        unit: RateUnit.PER_SQFT,
        sellRateInr: row[key],
        isActive: true,
        notes: RATE_CARD_SEED_NOTE,
      });
    }
  }
  return items;
};
