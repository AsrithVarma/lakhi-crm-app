/**
 * M2 — Site visit, design & quotes: universal identifiers, enum values and
 * select-option arrays. Fresh UUID v4 per identifier and per option id, assigned
 * once and never reused (see CLAUDE.md). Money in INR. Rate card, packages,
 * discount limits and T&C are editable in-app by Owner/Admin.
 */

type TagColor =
  | 'red' | 'ruby' | 'crimson' | 'tomato' | 'orange' | 'amber' | 'yellow' | 'lime'
  | 'grass' | 'green' | 'jade' | 'mint' | 'turquoise' | 'cyan' | 'sky' | 'blue'
  | 'iris' | 'violet' | 'purple' | 'plum' | 'pink' | 'bronze' | 'gold' | 'brown' | 'gray';

type SelectOption = {
  id: string;
  value: string;
  label: string;
  position: number;
  color: TagColor;
};

/* ----------------------------------------------------------------------------
 * Rate Card Item (new object — Lakhi Settings) — the price list.
 * Sell rate is visible to Designer/sales; cost rate is finance-only (field
 * permissions added with the finance roles). SAC/HSN + GST% feed M3 invoicing.
 * -------------------------------------------------------------------------- */
export const RATE_CARD_ITEM_OBJECT_UID = '9732ae36-32ab-447c-bd82-9619dd82dc12';
export const RATE_CARD_NAME_FIELD_UID = '4e511c04-59f9-492e-a4ee-aa9e869c86cd';
export const RATE_CARD_CATEGORY_FIELD_UID = 'dcda0c15-15dc-4a9d-8c4d-fbfe92200eea';
export const RATE_CARD_UNIT_FIELD_UID = '1653263b-2fd9-42a6-b42b-2bacdbd69b68';
export const RATE_CARD_TIER_FIELD_UID = '127f7f38-264b-4f74-a951-d3ec810765c9';
export const RATE_CARD_SELL_RATE_FIELD_UID = '862a85a2-0297-4de5-8aa5-8ce3b0994d8a';
export const RATE_CARD_COST_RATE_FIELD_UID = 'b37856cd-f381-4e10-8bb9-fa3ff72b2de2';
export const RATE_CARD_SAC_HSN_FIELD_UID = 'd483f319-b41a-47e3-8dcf-26292b9951f4';
export const RATE_CARD_GST_PERCENT_FIELD_UID = '2044a6c5-3e88-475e-ad7e-c0fefa768203';
export const RATE_CARD_IS_ACTIVE_FIELD_UID = '10122a85-6d59-4cb1-b4a9-55cc1ca7bedd';
export const RATE_CARD_NOTES_FIELD_UID = 'fbdfa01c-baa4-4844-a719-d2ddc2842429';

export enum RateCategory {
  WARDROBE = 'WARDROBE',
  MODULAR_KITCHEN = 'MODULAR_KITCHEN',
  TV_UNIT = 'TV_UNIT',
  POOJA_UNIT = 'POOJA_UNIT',
  FALSE_CEILING = 'FALSE_CEILING',
  PAINTING = 'PAINTING',
  FLOORING = 'FLOORING',
  WALL_PANELING = 'WALL_PANELING',
  LOOSE_FURNITURE = 'LOOSE_FURNITURE',
  OTHER = 'OTHER',
}

export const RATE_CATEGORY_OPTIONS: SelectOption[] = [
  { id: 'c6d70381-2773-4933-9aa2-2b3e901bb8b7', value: RateCategory.WARDROBE, label: 'Wardrobe', position: 0, color: 'blue' },
  { id: 'a4363e50-4804-4b38-ba85-f1c3da3dd24a', value: RateCategory.MODULAR_KITCHEN, label: 'Modular kitchen', position: 1, color: 'orange' },
  { id: '6160f60f-f7c6-4e07-beb6-73c11cc3006c', value: RateCategory.TV_UNIT, label: 'TV unit', position: 2, color: 'purple' },
  { id: '98cbc522-b528-48ff-a8c3-96221edc7543', value: RateCategory.POOJA_UNIT, label: 'Pooja unit', position: 3, color: 'yellow' },
  { id: '568fcdb5-e388-4fa2-9a0d-ac77c5574821', value: RateCategory.FALSE_CEILING, label: 'False ceiling', position: 4, color: 'sky' },
  { id: '32833080-d809-4670-8db9-74aab5a04d1f', value: RateCategory.PAINTING, label: 'Painting', position: 5, color: 'green' },
  { id: '43b7b3ef-a432-4391-9a2f-ae4899b9ca7d', value: RateCategory.FLOORING, label: 'Flooring', position: 6, color: 'bronze' },
  { id: 'd7e83e48-1fcb-4a84-89a1-dab0f48cfb97', value: RateCategory.WALL_PANELING, label: 'Wall paneling', position: 7, color: 'turquoise' },
  { id: 'f2f5da24-ae7a-40c1-aa20-adff7f6d0e87', value: RateCategory.LOOSE_FURNITURE, label: 'Loose furniture', position: 8, color: 'pink' },
  { id: 'b2333b12-daef-4140-8ca2-b8f08f8139d9', value: RateCategory.OTHER, label: 'Other', position: 9, color: 'gray' },
];

export enum RateUnit {
  PER_SQFT = 'PER_SQFT',
  PER_RFT = 'PER_RFT',
  PER_ITEM = 'PER_ITEM',
  PER_PACKAGE = 'PER_PACKAGE',
  LUMP_SUM = 'LUMP_SUM',
}

export const RATE_UNIT_OPTIONS: SelectOption[] = [
  { id: '99f8d35e-cc6a-4d68-b9f4-eb17b33a3624', value: RateUnit.PER_SQFT, label: 'Per sq ft', position: 0, color: 'blue' },
  { id: '1c6a47b1-5964-4fce-821f-66adbe078fba', value: RateUnit.PER_RFT, label: 'Per running ft', position: 1, color: 'green' },
  { id: '9f3411fa-dc09-42ed-b7a7-9196b3598bf5', value: RateUnit.PER_ITEM, label: 'Per item', position: 2, color: 'orange' },
  { id: '9b901329-30ab-4e46-8ff9-480e41a2ff8a', value: RateUnit.PER_PACKAGE, label: 'Per package', position: 3, color: 'purple' },
  { id: 'af969938-5265-487b-959d-09293d6f901c', value: RateUnit.LUMP_SUM, label: 'Lump sum', position: 4, color: 'gray' },
];

export enum RateTier {
  STANDARD = 'STANDARD',
  PREMIUM = 'PREMIUM',
  LUXURY = 'LUXURY',
}

export const RATE_TIER_OPTIONS: SelectOption[] = [
  { id: 'ca1fc3fd-9d96-4d84-8f77-7f50a5c318ba', value: RateTier.STANDARD, label: 'Standard', position: 0, color: 'gray' },
  { id: 'c69de520-ee15-4567-a479-0f3c9a36ceb7', value: RateTier.PREMIUM, label: 'Premium', position: 1, color: 'blue' },
  { id: '7406f79d-6479-4c2a-9445-9a524378a372', value: RateTier.LUXURY, label: 'Luxury', position: 2, color: 'purple' },
];

/* ----------------------------------------------------------------------------
 * Package (new object) — a fixed-price bundle (e.g. "2BHK rental makeover").
 * -------------------------------------------------------------------------- */
export const PACKAGE_OBJECT_UID = 'b792a722-871b-41f5-af5e-e1c01985bd51';
export const PACKAGE_NAME_FIELD_UID = '193cd35b-c59c-4594-b2d3-b9ba7708d1d4';
export const PACKAGE_DESCRIPTION_FIELD_UID = 'cf845c1c-a3c7-4c6c-a71a-c06363de3f28';
export const PACKAGE_PROJECT_TYPE_FIELD_UID = '339f35a2-e951-469a-ae8d-f734fe0a583b';
export const PACKAGE_FIXED_PRICE_FIELD_UID = 'bb2d021b-3b72-4ceb-ac15-ab3ebfc75b11';
export const PACKAGE_SCOPE_SUMMARY_FIELD_UID = '03909f66-cf8e-4e58-a41d-4bf6ffb1b81a';
export const PACKAGE_IS_ACTIVE_FIELD_UID = '697e50ef-e179-42a2-893b-599be4a797c1';

export enum PackageProjectType {
  FULL_HOME_INTERIOR = 'FULL_HOME_INTERIOR',
  KITCHEN_ONLY = 'KITCHEN_ONLY',
  RENTAL_MAKEOVER = 'RENTAL_MAKEOVER',
  SINGLE_ROOM = 'SINGLE_ROOM',
  COMMERCIAL = 'COMMERCIAL',
}

export const PACKAGE_PROJECT_TYPE_OPTIONS: SelectOption[] = [
  { id: '9e117eff-efea-4601-8978-1266e58335fb', value: PackageProjectType.FULL_HOME_INTERIOR, label: 'Full home interior', position: 0, color: 'blue' },
  { id: '488e589c-1991-4e33-90d0-7d44d336dcf9', value: PackageProjectType.KITCHEN_ONLY, label: 'Kitchen only', position: 1, color: 'orange' },
  { id: 'ef21fe60-41dc-4e58-b6e5-322f7d8f3b95', value: PackageProjectType.RENTAL_MAKEOVER, label: 'Rental makeover', position: 2, color: 'green' },
  { id: 'b6888322-e3c8-4fcb-ae6a-ec5db6daf458', value: PackageProjectType.SINGLE_ROOM, label: 'Single room', position: 3, color: 'purple' },
  { id: 'd142fb5e-f7a5-41d6-ad94-c0639da9856c', value: PackageProjectType.COMMERCIAL, label: 'Commercial', position: 4, color: 'gray' },
];
