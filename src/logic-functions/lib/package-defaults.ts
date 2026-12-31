/**
 * Phase 2 — starter Packages: owner-approved defaults (signed off 2026-12-30), editable in-app.
 *
 * Packages are DATA: these are seeded once when no Package exists and are edited
 * in-app afterwards. Room-wise areas are estimates sized against the woodwork
 * and services totals in docs/pricing/rate-card-and-rules-from-drive.md (the
 * past quotes give totals, not a standard area per item). The rental fixed price
 * is a placeholder. SCOPE lines carry no rate: they price from the Rate Card at
 * the package tier. Package Line has no width/height, so never DIMENSIONED.
 *
 * scopeSummary is copied onto the notes of quotes generated from the package and
 * printed for the customer; the working-default marker lives in `description`,
 * which is internal.
 */

import {
  PackageKind,
  PackageProjectType,
  RateCategory,
  RateTier,
} from 'src/constants/m2-identifiers';

export interface DefaultPackageLine {
  name: string;
  category: string;
  pricingMode: string;
  defaultAreaSqft?: number | null;
  defaultQty?: number | null;
  room?: string | null;
  sequence: number;
}

export interface DefaultPackage {
  name: string;
  tier: string | null;
  kind: string;
  projectType: string | null;
  fixedPriceInr: number | null;
  paymentSplit: string | null;
  description: string;
  scopeSummary: string;
  lines: DefaultPackageLine[];
}

const APPROVED_DEFAULT = 'Owner-approved default (signed off 2026-12-30); edit in-app per project.';

type LineSpec = Omit<DefaultPackageLine, 'sequence'>;

const area = (room: string, name: string, category: RateCategory, sqft: number): LineSpec => ({
  room,
  name,
  category,
  pricingMode: 'AREA',
  defaultAreaSqft: sqft,
});

const asPerDesign = (room: string, name: string, category: RateCategory): LineSpec => ({
  room,
  name,
  category,
  pricingMode: 'AS_PER_DESIGN',
});

type CoreAreas = {
  kitchen: number;
  masterWardrobe: number;
  secondWardrobe: number;
  thirdWardrobe: number;
  tvUnit: number;
  poojaUnit: number;
  falseCeiling: number;
  painting: number;
};

const coreLines = (a: CoreAreas): LineSpec[] => [
  area('Kitchen', 'Base and overhead cabinets', RateCategory.MODULAR_KITCHEN, a.kitchen),
  area('Master Bedroom', 'Master wardrobe with loft', RateCategory.WARDROBE, a.masterWardrobe),
  area('Bedroom 2', 'Wardrobe with loft', RateCategory.WARDROBE, a.secondWardrobe),
  area('Bedroom 3', 'Wardrobe with loft', RateCategory.WARDROBE, a.thirdWardrobe),
  area('Living Room', 'TV unit and storage', RateCategory.TV_UNIT, a.tvUnit),
  area('Pooja', 'Pooja unit', RateCategory.POOJA_UNIT, a.poojaUnit),
  area('Whole home', 'Gypsum board false ceiling', RateCategory.FALSE_CEILING, a.falseCeiling),
  area('Whole home', 'Putty and painting', RateCategory.PAINTING, a.painting),
];

const fullHome = (name: string, tier: RateTier, summary: string, lines: LineSpec[]): DefaultPackage => ({
  name,
  tier,
  kind: PackageKind.SCOPE,
  projectType: PackageProjectType.FULL_HOME_INTERIOR,
  fixedPriceInr: null,
  paymentSplit: null,
  description: APPROVED_DEFAULT,
  scopeSummary: summary,
  lines: lines.map((line, i) => ({ ...line, sequence: i + 1 })),
});

export function buildDefaultPackages(): DefaultPackage[] {
  return [
    fullHome(
      'Full home 3BHK — Standard',
      RateTier.STANDARD,
      'Kitchen, three wardrobes, TV and pooja units, false ceiling and painting.',
      coreLines({
        kitchen: 180,
        masterWardrobe: 110,
        secondWardrobe: 90,
        thirdWardrobe: 90,
        tvUnit: 70,
        poojaUnit: 25,
        falseCeiling: 1100,
        painting: 1700,
      }),
    ),
    fullHome(
      'Full home 3BHK — Premium',
      RateTier.PREMIUM,
      'Kitchen, three wardrobes, TV and pooja units, living room wall panelling, false ceiling and painting.',
      [
        ...coreLines({
          kitchen: 200,
          masterWardrobe: 120,
          secondWardrobe: 100,
          thirdWardrobe: 100,
          tvUnit: 80,
          poojaUnit: 30,
          falseCeiling: 1200,
          painting: 1800,
        }),
        area('Living Room', 'Wall panelling', RateCategory.WALL_PANELING, 100),
      ],
    ),
    fullHome(
      'Full home 3BHK — Luxury',
      RateTier.LUXURY,
      'Kitchen, three wardrobes, TV and pooja units, living room and bed-back panelling, false ceiling and painting; loose furniture and feature walls priced as per design.',
      [
        ...coreLines({
          kitchen: 220,
          masterWardrobe: 140,
          secondWardrobe: 110,
          thirdWardrobe: 110,
          tvUnit: 100,
          poojaUnit: 40,
          falseCeiling: 1300,
          painting: 2000,
        }),
        area('Living Room', 'Wall panelling', RateCategory.WALL_PANELING, 140),
        area('Master Bedroom', 'Bed-back wall panelling', RateCategory.WALL_PANELING, 60),
        asPerDesign('Living Room', 'Feature walls', RateCategory.OTHER),
        asPerDesign('Master Bedroom', 'Headboard and side tables', RateCategory.LOOSE_FURNITURE),
      ],
    ),
    {
      name: 'Rental makeover',
      tier: null,
      kind: PackageKind.FIXED,
      projectType: PackageProjectType.RENTAL_MAKEOVER,
      fixedPriceInr: 350000,
      paymentSplit: '50/50',
      description: APPROVED_DEFAULT,
      scopeSummary: 'Essential storage, painting and basic finishing for a rental home.',
      lines: [],
    },
  ];
}
