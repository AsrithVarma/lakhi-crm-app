/**
 * M2 — Site visit, design & quotes: universal identifiers, enum values and
 * select-option arrays. Fresh UUID v4 per identifier and per option id, assigned
 * once and never reused (see CLAUDE.md). Money in INR. Rate card, packages,
 * discount limits and T&C are editable in-app by Owner/Admin.
 */
import type { QuotePricingMode } from 'src/constants/m2-quote-identifiers';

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

export const PACKAGE_TIER_FIELD_UID = 'c6baa7c0-e553-40b9-b64b-80a8d9352284';
export const PACKAGE_KIND_FIELD_UID = '681ca3bf-9181-4979-801e-0bdedad03839';
export const PACKAGE_PAYMENT_SPLIT_FIELD_UID = 'fe1a4ad6-3632-4d55-90ef-0e090ffedfcf';

export enum PackageKind {
  FIXED = 'FIXED',
  SCOPE = 'SCOPE',
}

export const PACKAGE_KIND_OPTIONS: SelectOption[] = [
  { id: 'd7bfa876-fc87-423f-9de2-01bc2bf2132e', value: PackageKind.FIXED, label: 'Fixed price', position: 0, color: 'green' },
  { id: 'e9981b64-9f00-4938-9a3b-6407315a9048', value: PackageKind.SCOPE, label: 'Scope (line-priced)', position: 1, color: 'blue' },
];

// Same values as RATE_TIER_OPTIONS, but fresh option ids (ids must be unique per field).
export const PACKAGE_TIER_OPTIONS: SelectOption[] = [
  { id: '56fb340b-7ab6-4729-b246-1432e16ce4e9', value: RateTier.STANDARD, label: 'Standard', position: 0, color: 'gray' },
  { id: '7b3c3e2b-6e17-4bbc-b8bb-d890a28efccb', value: RateTier.PREMIUM, label: 'Premium', position: 1, color: 'blue' },
  { id: '6e1f63b2-638d-4597-a1fc-f0e64ebb564b', value: RateTier.LUXURY, label: 'Luxury', position: 2, color: 'purple' },
];

/* ----------------------------------------------------------------------------
 * Package Line (new object) — one scope line inside a SCOPE-kind package.
 * -------------------------------------------------------------------------- */
export const PACKAGE_LINE_OBJECT_UID = 'f898d0e6-fcdc-49a1-bfb2-8d0b725901e9';
export const PL_NAME_FIELD_UID = 'a88c757f-c280-45ed-aecb-6cd8e362f27c';
export const PL_CATEGORY_FIELD_UID = 'ba58db92-a75c-494e-877e-68fcf93bd998';
export const PL_PRICING_MODE_FIELD_UID = 'fa380c9b-783e-4150-80eb-5461898487b2';
export const PL_DEFAULT_AREA_FIELD_UID = '406101b6-5681-417f-809e-ffbf27be5603';
export const PL_DEFAULT_QTY_FIELD_UID = '58b8703d-70b3-4ebc-9bc5-e18c42dc6ef2';
export const PL_UNIT_RATE_FIELD_UID = '3ec11be2-13a2-40b7-be4f-5cab0bf10ca8';
export const PL_AMOUNT_FIELD_UID = '5a8e7c0d-3e28-410b-8381-d065da0c8651';
export const PL_ROOM_FIELD_UID = 'db76eb94-f8c9-4665-a2bd-e14bcca8c742';
export const PL_SEQUENCE_FIELD_UID = '6a7f327e-6a55-40e7-987a-09d7bf88b24c';
export const PL_PACKAGE_FIELD_UID = 'c813dbb3-6c4c-4a5e-b2eb-871d385807e8';
export const PACKAGE_LINES_FIELD_UID = '649c2ce0-5442-4c51-b679-3db8092a6300';

export const PACKAGE_LINE_CATEGORY_OPTIONS: SelectOption[] = [
  { id: 'b6e5db53-78aa-43f0-a68e-bc5e6448f9d0', value: RateCategory.WARDROBE, label: 'Wardrobe', position: 0, color: 'blue' },
  { id: 'd6969899-5fc3-43a7-862f-12a4321902ee', value: RateCategory.MODULAR_KITCHEN, label: 'Modular kitchen', position: 1, color: 'orange' },
  { id: '5562fede-1913-4f57-9aea-4071cb0857f5', value: RateCategory.TV_UNIT, label: 'TV unit', position: 2, color: 'purple' },
  { id: '007e5df3-7921-4c08-9705-798c6230c257', value: RateCategory.POOJA_UNIT, label: 'Pooja unit', position: 3, color: 'yellow' },
  { id: '3d4934f8-7812-4c6a-a4e7-ec70cfbbc6ec', value: RateCategory.FALSE_CEILING, label: 'False ceiling', position: 4, color: 'sky' },
  { id: 'c78d640c-89f8-4fad-a0e2-27576aa514d5', value: RateCategory.PAINTING, label: 'Painting', position: 5, color: 'green' },
  { id: 'a6c26258-1344-4038-ab9d-93f7c12a17da', value: RateCategory.FLOORING, label: 'Flooring', position: 6, color: 'bronze' },
  { id: '2340ee41-061b-41ea-9bbc-66bd17d0c967', value: RateCategory.WALL_PANELING, label: 'Wall paneling', position: 7, color: 'turquoise' },
  { id: 'dbb51b00-7a38-4d7c-9c23-28dd85bbaa3e', value: RateCategory.LOOSE_FURNITURE, label: 'Loose furniture', position: 8, color: 'pink' },
  { id: 'b7c6f15e-588a-44bd-808b-33eccd5267cd', value: RateCategory.OTHER, label: 'Other', position: 9, color: 'gray' },
];

// Values mirror QuotePricingMode. Type-only import: m2-quote-identifiers imports
// this module at runtime, so a value import would be a load-order cycle.
export const PACKAGE_LINE_PRICING_MODE_OPTIONS: SelectOption[] = [
  { id: 'bf7d5103-3757-4e08-9cfd-11bae8f4f6ac', value: 'DIMENSIONED' satisfies `${QuotePricingMode}`, label: 'Dimensioned (W × H)', position: 0, color: 'blue' },
  { id: '0425ac20-1351-4930-8265-269e8fdb1af8', value: 'AREA' satisfies `${QuotePricingMode}`, label: 'Area (sq ft)', position: 1, color: 'green' },
  { id: '2e0e3da0-3ba8-4ce8-85bc-31c0294ba44b', value: 'PER_UNIT' satisfies `${QuotePricingMode}`, label: 'Per unit (qty)', position: 2, color: 'orange' },
  { id: 'e6f7b115-51aa-453e-aed9-b98b41396a50', value: 'LUMP_SUM' satisfies `${QuotePricingMode}`, label: 'Lump sum', position: 3, color: 'gray' },
  { id: 'b2d5a34f-735f-4504-913f-83c1074c8205', value: 'AS_PER_DESIGN' satisfies `${QuotePricingMode}`, label: 'As per design', position: 4, color: 'purple' },
];

/* ----------------------------------------------------------------------------
 * Site Visit (new object) — a design / measurement visit on an opportunity.
 * -------------------------------------------------------------------------- */
export const SITE_VISIT_OBJECT_UID = '70f5d8b3-3d9c-455b-8e8d-25acc45ad5bc';
export const SITE_VISIT_NAME_FIELD_UID = 'e6aeb51b-297d-4425-be11-b90302366ab1';
export const SITE_VISIT_DATE_FIELD_UID = '782fa2a2-93d7-4977-81f5-53a9289e94b8';
export const SITE_VISIT_STATUS_FIELD_UID = '38e588d6-e466-4fba-897a-f5c31ec13678';
export const SITE_VISIT_NOTES_FIELD_UID = 'a5b907f1-fef8-417e-9635-2d66da009216';
export const SITE_VISIT_SUMMARY_FIELD_UID = '98c0e249-3f33-4245-b034-9a2251f4d002';

export enum SiteVisitStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

export const SITE_VISIT_STATUS_OPTIONS: SelectOption[] = [
  { id: 'af590233-978d-4c54-b301-3b942874f280', value: SiteVisitStatus.SCHEDULED, label: 'Scheduled', position: 0, color: 'blue' },
  { id: '3cea5cb5-47a0-4392-94f5-023e104ec986', value: SiteVisitStatus.COMPLETED, label: 'Completed', position: 1, color: 'green' },
  { id: 'f8845108-b590-49de-9040-644c368309a4', value: SiteVisitStatus.CANCELLED, label: 'Cancelled', position: 2, color: 'red' },
  { id: '230feb60-3399-4774-9ff2-ad5870b83d82', value: SiteVisitStatus.NO_SHOW, label: 'No show', position: 3, color: 'orange' },
];

export const SITE_VISIT_OPPORTUNITY_FIELD_UID = '1a965dc6-8394-402f-ba28-114af092c0a5';
export const OPPORTUNITY_SITE_VISITS_FIELD_UID = 'a09a42cb-c573-4add-87ad-a59cc9f7ca17';
export const SITE_VISIT_PROPERTY_FIELD_UID = '04fb2f4e-d925-4fdb-8d12-85f1a408fe34';
export const PROPERTY_SITE_VISITS_FIELD_UID = '6627fb09-1646-47c1-9f17-7e8db9e6d519';
export const SITE_VISIT_MEASUREMENTS_FIELD_UID = 'dec9a1e6-f5c6-4267-b5b8-3ac005c3ed13';

/* ----------------------------------------------------------------------------
 * Measurement (new object) — one structured room/item measurement on a visit.
 * Kept structured (per room/item, numeric) so Phase-2 auto-pricing can read it.
 * -------------------------------------------------------------------------- */
export const MEASUREMENT_OBJECT_UID = 'e0f4053b-3eba-4ccd-b7d4-8259cb50f261';
export const MEASUREMENT_NAME_FIELD_UID = '9f823223-6a24-406e-9227-a8f2391a5f5b';
export const MEASUREMENT_ROOM_FIELD_UID = '5cec4c6a-9829-41d8-952e-004cf96076b4';
export const MEASUREMENT_ITEM_TYPE_FIELD_UID = 'e2b44a2c-0494-41b1-8836-861b1fa720b5';
export const MEASUREMENT_WIDTH_FIELD_UID = '02f218b9-7627-4eb5-b997-c7da1d9db65e';
export const MEASUREMENT_HEIGHT_FIELD_UID = 'd31d8304-5429-4593-8518-277c881f378e';
export const MEASUREMENT_DEPTH_FIELD_UID = '97ecce8c-6eae-4ba0-b249-c66365c6fd81';
export const MEASUREMENT_AREA_FIELD_UID = '4896848d-19d4-465a-9bbc-f858505d262a';
export const MEASUREMENT_RUNNING_FT_FIELD_UID = 'a60f2ba7-5a5c-4760-977f-b6e306deee7d';
export const MEASUREMENT_QUANTITY_FIELD_UID = 'fd687242-856a-4ca3-9278-15152ea1227a';
export const MEASUREMENT_NOTES_FIELD_UID = 'a147e76a-99dd-4edf-93ae-1fa382154235';
export const MEASUREMENT_SITE_VISIT_FIELD_UID = '9af2f7a8-c1bb-4973-89af-2dce32581856';

export enum MeasurementItemType {
  WARDROBE = 'WARDROBE',
  KITCHEN = 'KITCHEN',
  TV_UNIT = 'TV_UNIT',
  POOJA_UNIT = 'POOJA_UNIT',
  FALSE_CEILING = 'FALSE_CEILING',
  WALL_PANELING = 'WALL_PANELING',
  LOOSE_FURNITURE = 'LOOSE_FURNITURE',
  OTHER = 'OTHER',
}

export const MEASUREMENT_ITEM_TYPE_OPTIONS: SelectOption[] = [
  { id: '95938eff-66c9-4c80-92ba-f334804abf99', value: MeasurementItemType.WARDROBE, label: 'Wardrobe', position: 0, color: 'blue' },
  { id: '722ff92d-40bf-4d02-89bf-b3a97b0ee670', value: MeasurementItemType.KITCHEN, label: 'Kitchen', position: 1, color: 'orange' },
  { id: '32d75116-326a-4ad7-be76-06a29beb6cbe', value: MeasurementItemType.TV_UNIT, label: 'TV unit', position: 2, color: 'purple' },
  { id: 'cbaf467b-c129-4189-b43b-adb237f670aa', value: MeasurementItemType.POOJA_UNIT, label: 'Pooja unit', position: 3, color: 'yellow' },
  { id: 'e497f7a6-8b35-44d1-84a5-77f45645651b', value: MeasurementItemType.FALSE_CEILING, label: 'False ceiling', position: 4, color: 'sky' },
  { id: '81946046-b140-4f96-b610-4f45703626ce', value: MeasurementItemType.WALL_PANELING, label: 'Wall paneling', position: 5, color: 'turquoise' },
  { id: '3089962f-80d1-4cf3-b59e-ac5effe9133d', value: MeasurementItemType.LOOSE_FURNITURE, label: 'Loose furniture', position: 6, color: 'pink' },
  { id: 'ac4cae8d-bf6f-4737-8677-bc7fe54f979d', value: MeasurementItemType.OTHER, label: 'Other', position: 7, color: 'gray' },
];
