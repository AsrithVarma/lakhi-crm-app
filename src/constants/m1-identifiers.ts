/**
 * M1 — Leads & sales pipeline: universal identifiers, enum values and select-option arrays.
 *
 * Every universalIdentifier and every select-option `id` is a fresh UUID v4, assigned once
 * and never reused or edited after it is committed (see CLAUDE.md).
 *
 * Business rules (call policy, etc.) are DATA, not code — only structural option sets live here.
 * Pipeline stages, scope tags, lost reasons and lead sources are editable in-app by Owner/Admin;
 * these are the working defaults from the requirements questionnaire (example answers).
 */

/** Twenty tag colors (SDK `TAG_COLORS`). Keep in sync with the SDK's union. */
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
 * Opportunity — pipeline stage (lakhiStage)
 * Default pipeline (questionnaire #2). Editable in-app; adding a stage that must
 * TRIGGER automation needs a developer.
 * -------------------------------------------------------------------------- */
export enum LakhiStage {
  NEW_LEAD = 'NEW_LEAD',
  COLD_CALL = 'COLD_CALL',
  QUALIFIED = 'QUALIFIED',
  CONSULTATION_BOOKED = 'CONSULTATION_BOOKED',
  SITE_VISIT = 'SITE_VISIT',
  DESIGN = 'DESIGN',
  QUOTE_SENT = 'QUOTE_SENT',
  NEGOTIATION = 'NEGOTIATION',
  WON = 'WON',
  EXECUTION = 'EXECUTION',
  HANDOVER = 'HANDOVER',
  LOST = 'LOST',
}

export const OPPORTUNITY_LAKHI_STAGE_FIELD_UID = 'fa4e2785-cc56-415b-90fe-84496d138c6a';

export const LAKHI_STAGE_OPTIONS: SelectOption[] = [
  { id: '88b6d47e-aa39-4e87-9d30-5eb37f30a55e', value: LakhiStage.NEW_LEAD, label: 'New lead', position: 0, color: 'gray' },
  { id: 'f11daed9-5471-41a8-9afc-70fb5d9be198', value: LakhiStage.COLD_CALL, label: 'Cold call', position: 1, color: 'sky' },
  { id: 'a0f8f804-1646-4717-8f62-5802340c4308', value: LakhiStage.QUALIFIED, label: 'Qualified', position: 2, color: 'blue' },
  { id: '51c9adf7-dcfe-4eba-a2a7-69fbda85c1bf', value: LakhiStage.CONSULTATION_BOOKED, label: 'Consultation booked', position: 3, color: 'turquoise' },
  { id: '5d06695c-fcee-407c-9ac0-ef9112b4eb0b', value: LakhiStage.SITE_VISIT, label: 'Site visit', position: 4, color: 'purple' },
  { id: '4e248d5e-c9f1-4a0d-b213-82c91ec1ea16', value: LakhiStage.DESIGN, label: 'Design', position: 5, color: 'pink' },
  { id: '79095ffb-5564-40f7-9c1a-18b4bde44810', value: LakhiStage.QUOTE_SENT, label: 'Quote sent', position: 6, color: 'yellow' },
  { id: '7772cd24-eb1c-4865-b17c-5cc14540ca94', value: LakhiStage.NEGOTIATION, label: 'Negotiation', position: 7, color: 'orange' },
  { id: 'f10ddd44-6888-4e8d-b5b4-6a22b3463ca1', value: LakhiStage.WON, label: 'Won', position: 8, color: 'green' },
  { id: '5d01fbb5-16ce-4b5b-be4a-9c5916295e59', value: LakhiStage.EXECUTION, label: 'Execution', position: 9, color: 'blue' },
  { id: 'c22e6864-7ba4-4f09-9926-6b7e5416b0ff', value: LakhiStage.HANDOVER, label: 'Handover', position: 10, color: 'turquoise' },
  { id: 'a3bf4429-d9a7-477e-b930-7663aa1ee975', value: LakhiStage.LOST, label: 'Lost', position: 11, color: 'red' },
];

/* ----------------------------------------------------------------------------
 * Opportunity — lost reason (set when stage = LOST)
 * -------------------------------------------------------------------------- */
export enum LostReason {
  NOT_REACHABLE = 'NOT_REACHABLE',
  BUDGET_TOO_LOW = 'BUDGET_TOO_LOW',
  CHOSE_COMPETITOR = 'CHOSE_COMPETITOR',
  POSTPONED = 'POSTPONED',
  NOT_INTERESTED = 'NOT_INTERESTED',
  OUTSIDE_SERVICE_AREA = 'OUTSIDE_SERVICE_AREA',
}

export const OPPORTUNITY_LOST_REASON_FIELD_UID = 'c27030de-5e6f-4a23-b530-1ea0413e82c8';

export const LOST_REASON_OPTIONS: SelectOption[] = [
  { id: '6ce9fe0e-9da2-472f-b00f-d5dd9ddb4930', value: LostReason.NOT_REACHABLE, label: 'Not reachable', position: 0, color: 'orange' },
  { id: '3038f790-c833-484c-a8bd-989c6d9093f9', value: LostReason.BUDGET_TOO_LOW, label: 'Budget too low', position: 1, color: 'yellow' },
  { id: 'a27308bc-526f-40cc-9a1b-88d51dad9aa1', value: LostReason.CHOSE_COMPETITOR, label: 'Chose competitor', position: 2, color: 'red' },
  { id: '6060e004-c942-4415-a2dc-0a959b1d4e48', value: LostReason.POSTPONED, label: 'Postponed', position: 3, color: 'gray' },
  { id: '046233bf-b256-4f6d-aa72-3f6615daa8df', value: LostReason.NOT_INTERESTED, label: 'Not interested', position: 4, color: 'red' },
  { id: '2dbc1613-042c-47ce-8368-ad5921c56b9a', value: LostReason.OUTSIDE_SERVICE_AREA, label: 'Outside service area', position: 5, color: 'gray' },
];

/* ----------------------------------------------------------------------------
 * Opportunity — scope tags (multi-select) & project type & finish tier
 * -------------------------------------------------------------------------- */
export enum ScopeTag {
  WARDROBES = 'WARDROBES',
  KITCHEN = 'KITCHEN',
  TV_UNIT = 'TV_UNIT',
  POOJA_MANDIR = 'POOJA_MANDIR',
  FALSE_CEILING = 'FALSE_CEILING',
  PAINTING = 'PAINTING',
  FULL_HOME = 'FULL_HOME',
  LIVING_ROOM = 'LIVING_ROOM',
  BEDROOM = 'BEDROOM',
  BATHROOM = 'BATHROOM',
}

export const OPPORTUNITY_SCOPE_TAGS_FIELD_UID = '0e0713b5-8988-4f20-a337-cd68389afe3d';

export const SCOPE_TAG_OPTIONS: SelectOption[] = [
  { id: '6f9e46aa-1a9b-44bd-9b94-3d46fe5d0df5', value: ScopeTag.WARDROBES, label: 'Wardrobes', position: 0, color: 'blue' },
  { id: 'f9eab139-c6c7-40a0-9fbb-cd8c7848e731', value: ScopeTag.KITCHEN, label: 'Kitchen', position: 1, color: 'orange' },
  { id: '102568e4-5d10-4e80-88f7-86d737ad8a6b', value: ScopeTag.TV_UNIT, label: 'TV unit', position: 2, color: 'purple' },
  { id: '7f7c1524-758d-4c59-a53f-4805214c2bda', value: ScopeTag.POOJA_MANDIR, label: 'Pooja mandir', position: 3, color: 'yellow' },
  { id: '1e92fe90-1be8-4c11-80f8-3c20e27ff5d8', value: ScopeTag.FALSE_CEILING, label: 'False ceiling', position: 4, color: 'sky' },
  { id: 'b75a8d9d-c332-411c-a61f-730cf02cc7cb', value: ScopeTag.PAINTING, label: 'Painting', position: 5, color: 'green' },
  { id: '632fa37a-ee25-414a-9dac-181b0038555e', value: ScopeTag.FULL_HOME, label: 'Full home', position: 6, color: 'red' },
  { id: '2327aef0-e247-4c34-bbc8-6eb2f55e73c1', value: ScopeTag.LIVING_ROOM, label: 'Living room', position: 7, color: 'turquoise' },
  { id: '128c242c-922c-4f40-b0a6-8fcc95a50a63', value: ScopeTag.BEDROOM, label: 'Bedroom', position: 8, color: 'pink' },
  { id: '1e7a7536-ef81-4c58-9fb7-832c57f3c610', value: ScopeTag.BATHROOM, label: 'Bathroom', position: 9, color: 'gray' },
];

export enum ProjectType {
  FULL_HOME_INTERIOR = 'FULL_HOME_INTERIOR',
  KITCHEN_ONLY = 'KITCHEN_ONLY',
  RENTAL_MAKEOVER = 'RENTAL_MAKEOVER',
  SINGLE_ROOM = 'SINGLE_ROOM',
  COMMERCIAL = 'COMMERCIAL',
}

export const OPPORTUNITY_PROJECT_TYPE_FIELD_UID = '81844f13-1f52-465b-91ba-e60320b1c5de';

export const PROJECT_TYPE_OPTIONS: SelectOption[] = [
  { id: '1b61dd73-ffe3-4838-aa94-3ffc4804f41d', value: ProjectType.FULL_HOME_INTERIOR, label: 'Full home interior', position: 0, color: 'blue' },
  { id: '3cbf3031-2fbf-4aa7-9ec0-b1e8034578d7', value: ProjectType.KITCHEN_ONLY, label: 'Kitchen only', position: 1, color: 'orange' },
  { id: '39ef0a1b-d2f8-42ba-b9ed-69e32fc75337', value: ProjectType.RENTAL_MAKEOVER, label: 'Rental makeover', position: 2, color: 'green' },
  { id: '8dcab97b-1e51-4069-83d1-f398c28559de', value: ProjectType.SINGLE_ROOM, label: 'Single room', position: 3, color: 'purple' },
  { id: 'd646b72b-cb4c-43f5-95bb-a6f502a23084', value: ProjectType.COMMERCIAL, label: 'Commercial', position: 4, color: 'gray' },
];

export enum FinishTier {
  STANDARD = 'STANDARD',
  PREMIUM = 'PREMIUM',
  LUXURY = 'LUXURY',
}

export const OPPORTUNITY_FINISH_TIER_FIELD_UID = 'b6b40cce-7587-434c-9697-7c53ef909fc7';

export const FINISH_TIER_OPTIONS: SelectOption[] = [
  { id: 'd79e1712-f568-4dff-90b8-71d38c623d94', value: FinishTier.STANDARD, label: 'Standard', position: 0, color: 'gray' },
  { id: 'c5d8849c-780a-4ea1-8d56-e31298a352b8', value: FinishTier.PREMIUM, label: 'Premium', position: 1, color: 'blue' },
  { id: '3fb2bbf0-3239-4ac8-9ac1-413cbdb6cfe8', value: FinishTier.LUXURY, label: 'Luxury', position: 2, color: 'purple' },
];

/* ----------------------------------------------------------------------------
 * Opportunity — scalar Lakhi fields
 * -------------------------------------------------------------------------- */
export const OPPORTUNITY_QUOTED_VALUE_FIELD_UID = 'f19aeff6-5af0-4dab-980b-45d1e8c3c3a3';
export const OPPORTUNITY_WON_VALUE_FIELD_UID = 'bf35d8d7-ca5c-4b72-a7d2-9690280b74a0';
export const OPPORTUNITY_CALL_ATTEMPTS_FIELD_UID = '94ff0b72-1da5-4188-b74c-b22692075599';
export const OPPORTUNITY_FIRST_CALL_DUE_AT_FIELD_UID = '3d8cedfa-dde9-4e1d-9a2f-81fed4e63d1e';

/* Money is in INR (CLAUDE.md). */
export const DEFAULT_CURRENCY_CODE = 'INR';

/* ----------------------------------------------------------------------------
 * Property (new object) — a flat/home a lead or project is for
 * -------------------------------------------------------------------------- */
export const PROPERTY_OBJECT_UID = 'd222e076-1107-40f5-a715-a799b061a9e9';
export const PROPERTY_NAME_FIELD_UID = '83c93917-d1d9-4353-87f3-f6b7603f64b6';
export const PROPERTY_TYPE_FIELD_UID = '86a25eda-2436-46eb-a9c8-8f1e0a16a59e';
export const PROPERTY_CONFIGURATION_FIELD_UID = 'ba3b0e03-97f6-4993-8cdf-2075714f71e1';
export const PROPERTY_CARPET_AREA_FIELD_UID = 'e9f8ae6f-c113-48ef-80c1-8f51133cb8e4';
export const PROPERTY_LOCALITY_FIELD_UID = '7e6f9f7b-92a3-4e76-b404-4ae214bfbbec';
export const PROPERTY_ADDRESS_FIELD_UID = '6aad1544-af63-4522-a59d-33cc1c16d2dc';

export enum PropertyType {
  APARTMENT = 'APARTMENT',
  INDEPENDENT_HOUSE = 'INDEPENDENT_HOUSE',
  VILLA = 'VILLA',
  PLOT = 'PLOT',
  COMMERCIAL = 'COMMERCIAL',
}

export const PROPERTY_TYPE_OPTIONS: SelectOption[] = [
  { id: 'aa9a83ec-a7da-465f-b093-68b889b38c9e', value: PropertyType.APARTMENT, label: 'Apartment / Flat', position: 0, color: 'blue' },
  { id: '2847c2bb-5087-4758-a638-fe703546cc0d', value: PropertyType.INDEPENDENT_HOUSE, label: 'Independent house', position: 1, color: 'green' },
  { id: 'b9dc2360-3a25-40e6-8d2e-28bba386428a', value: PropertyType.VILLA, label: 'Villa', position: 2, color: 'purple' },
  { id: '53c9ca37-82c0-4dea-a786-c7eec48fd8c6', value: PropertyType.PLOT, label: 'Plot', position: 3, color: 'gray' },
  { id: 'a90b09e8-a096-411b-911c-37302c3dc564', value: PropertyType.COMMERCIAL, label: 'Commercial', position: 4, color: 'orange' },
];

/* ----------------------------------------------------------------------------
 * Person — lead / client contact Lakhi fields
 * clientType & leadSource option sets are editable in-app by Owner/Admin
 * (questionnaire #1/#2 working defaults). Phones stored as +91XXXXXXXXXX.
 * -------------------------------------------------------------------------- */
export const PERSON_CLIENT_TYPE_FIELD_UID = '7b2dfb85-4f46-49ee-b068-8f8c157533ae';
export const PERSON_LEAD_SOURCE_FIELD_UID = 'a8fab447-5c75-467b-b5eb-4335a9b8e41d';
export const PERSON_LOCALITY_FIELD_UID = '49406917-df2c-4f66-b273-5600b252f320';
export const PERSON_WHATSAPP_FIELD_UID = '20f63e9b-8ab3-43fc-a280-4550594bb2f2';
export const PERSON_BUDGET_MIN_FIELD_UID = '2136ef9e-08a7-4c59-b67a-aec5e0056489';
export const PERSON_BUDGET_MAX_FIELD_UID = '06a1774a-e2e6-4016-8f1a-b6a9de947072';
export const PERSON_GSTIN_FIELD_UID = 'eaa632cb-1209-4891-befc-3e234a7ef1f9';
export const PERSON_PREFERRED_LANGUAGE_FIELD_UID = '253737eb-7a02-4655-b0af-e83c1b6028a7';

export enum ClientType {
  HOMEOWNER = 'HOMEOWNER',
  LANDLORD_INVESTOR = 'LANDLORD_INVESTOR',
}

export const CLIENT_TYPE_OPTIONS: SelectOption[] = [
  { id: 'd334aaec-885c-480b-8d2e-09930685bc59', value: ClientType.HOMEOWNER, label: 'Homeowner', position: 0, color: 'green' },
  { id: '1c7c8855-503f-46fc-9bc5-bbe3210af7ae', value: ClientType.LANDLORD_INVESTOR, label: 'Landlord / Investor', position: 1, color: 'blue' },
];

export enum LeadSource {
  WEBSITE = 'WEBSITE',
  WHATSAPP = 'WHATSAPP',
  INSTAGRAM = 'INSTAGRAM',
  FACEBOOK = 'FACEBOOK',
  GOOGLE = 'GOOGLE',
  JUSTDIAL = 'JUSTDIAL',
  REFERRAL = 'REFERRAL',
  WALK_IN = 'WALK_IN',
  NOBROKER = 'NOBROKER',
  HOUSING = 'HOUSING',
  FLYER = 'FLYER',
  OTHER = 'OTHER',
}

export const LEAD_SOURCE_OPTIONS: SelectOption[] = [
  { id: 'fe5b3110-4650-43ec-ad0a-0218c9ad2cf2', value: LeadSource.WEBSITE, label: 'Website', position: 0, color: 'blue' },
  { id: '84cd556c-6a84-4ac7-b428-b756b07f9f2b', value: LeadSource.WHATSAPP, label: 'WhatsApp', position: 1, color: 'green' },
  { id: 'd13de98a-109c-4d7f-85ee-11282cb932d8', value: LeadSource.INSTAGRAM, label: 'Instagram', position: 2, color: 'pink' },
  { id: '58249472-7c81-4191-a063-e35d67854713', value: LeadSource.FACEBOOK, label: 'Facebook', position: 3, color: 'sky' },
  { id: 'e179f9aa-2694-4aa4-8a6e-a54bea10c90e', value: LeadSource.GOOGLE, label: 'Google', position: 4, color: 'red' },
  { id: '6f9b81c2-4789-49ee-bebe-e4c88a247444', value: LeadSource.JUSTDIAL, label: 'JustDial', position: 5, color: 'orange' },
  { id: '7f014242-4b37-4811-bccb-aee6f09e1bf0', value: LeadSource.REFERRAL, label: 'Referral', position: 6, color: 'turquoise' },
  { id: 'e3d99e85-1cb9-43bd-af6d-a349a109ca86', value: LeadSource.WALK_IN, label: 'Walk-in', position: 7, color: 'purple' },
  { id: 'b3edfddd-0ef3-4ecc-a85d-7a838964f077', value: LeadSource.NOBROKER, label: 'NoBroker', position: 8, color: 'yellow' },
  { id: '3c90158c-17c7-46a2-aba5-11b5092a8424', value: LeadSource.HOUSING, label: 'Housing.com', position: 9, color: 'iris' },
  { id: '13ed683b-9196-4268-b2f9-4e29c58f9008', value: LeadSource.FLYER, label: 'Flyer / Hoarding', position: 10, color: 'gray' },
  { id: 'f680db86-225c-4e27-93a3-73fe3b144583', value: LeadSource.OTHER, label: 'Other', position: 11, color: 'gray' },
];

export enum PreferredLanguage {
  TELUGU = 'TELUGU',
  HINDI = 'HINDI',
  ENGLISH = 'ENGLISH',
}

export const PREFERRED_LANGUAGE_OPTIONS: SelectOption[] = [
  { id: '4e9249b6-8b7f-42de-9842-dc59a826ee11', value: PreferredLanguage.TELUGU, label: 'Telugu', position: 0, color: 'orange' },
  { id: 'f5b450b6-f300-41e5-801c-5ff3e73744f6', value: PreferredLanguage.HINDI, label: 'Hindi', position: 1, color: 'green' },
  { id: '0d9da7c5-da19-4771-bd75-b8bbd48992a6', value: PreferredLanguage.ENGLISH, label: 'English', position: 2, color: 'blue' },
];

/* ----------------------------------------------------------------------------
 * Company — GSTIN for business clients / landlord companies / builders
 * -------------------------------------------------------------------------- */
export const COMPANY_GSTIN_FIELD_UID = '4c12280b-f261-49e1-852a-637402f10f58';

/* ----------------------------------------------------------------------------
 * Call Log (new object) — one row per outbound call attempt on a lead
 * -------------------------------------------------------------------------- */
export const CALL_LOG_OBJECT_UID = '4eef3e10-398a-4343-a50f-40b2a71d9597';
export const CALL_LOG_SUBJECT_FIELD_UID = 'ecc9a0fc-e0cd-4a90-8f31-c0b85947d225';
export const CALL_LOG_OUTCOME_FIELD_UID = '2087b1ef-80f6-43fe-84c4-db106d4dd10c';
export const CALL_LOG_ATTEMPT_NUMBER_FIELD_UID = '2f22da54-95d9-4417-9571-6d90ed9f7ae0';
export const CALL_LOG_NOTES_FIELD_UID = '25e586bc-f0b8-405a-9fe0-910c267378cd';
export const CALL_LOG_NEXT_ACTION_AT_FIELD_UID = '0c8b20cf-9aa3-489f-93ec-b8620280aa8e';
export const CALL_LOG_CALLED_AT_FIELD_UID = 'df1e062d-9632-4ed5-b35a-65cd8152e307';

export enum CallOutcome {
  INTERESTED = 'INTERESTED',
  CALL_BACK = 'CALL_BACK',
  NOT_REACHABLE = 'NOT_REACHABLE',
  NOT_INTERESTED = 'NOT_INTERESTED',
}

export const CALL_OUTCOME_OPTIONS: SelectOption[] = [
  { id: '2fb80622-c583-4836-a6fe-bde64b5d66ad', value: CallOutcome.INTERESTED, label: 'Interested', position: 0, color: 'green' },
  { id: '58641d6f-f597-40d6-8527-d882a362ce00', value: CallOutcome.CALL_BACK, label: 'Call back later', position: 1, color: 'yellow' },
  { id: '9188a8f1-5c3d-4ea4-8e4b-2be3256efb95', value: CallOutcome.NOT_REACHABLE, label: 'Not reachable', position: 2, color: 'orange' },
  { id: 'cea811df-0e76-4c82-ac3c-9da5adbe16fc', value: CallOutcome.NOT_INTERESTED, label: 'Not interested', position: 3, color: 'red' },
];

/* ----------------------------------------------------------------------------
 * Call Policy (new object — Lakhi Settings) — the call rules AS DATA.
 * One editable record; the first-call and call-policy automations read it at
 * run time (questionnaire #3 working defaults; never hard-coded in logic).
 * attemptIntervalDays is a comma list of day offsets, e.g. "0,1,3,5".
 * -------------------------------------------------------------------------- */
export const CALL_POLICY_OBJECT_UID = '8f9b8c2f-d61e-46f2-b645-52fa72352f9b';
export const CALL_POLICY_NAME_FIELD_UID = '23afdd4e-41a9-46a6-8d26-93167a252fd7';
export const CALL_POLICY_SLA_HOURS_FIELD_UID = '7b2adb13-cba5-4a45-acd6-90522db51e98';
export const CALL_POLICY_CALLING_HOUR_START_FIELD_UID = '31ed5a51-c078-4ed3-8e0d-a28499e2d0c8';
export const CALL_POLICY_CALLING_HOUR_END_FIELD_UID = 'f7c143d8-57b8-42cb-96e3-ae730533bf75';
export const CALL_POLICY_CALLING_DAYS_FIELD_UID = '5767f939-d852-4a85-8c36-ee9cc228a761';
export const CALL_POLICY_MAX_ATTEMPTS_FIELD_UID = 'aeac389a-dc90-4529-8b0a-2e96704d70f5';
export const CALL_POLICY_ATTEMPT_INTERVALS_FIELD_UID = '4f990452-6f7a-4042-9236-11a25bad9732';
export const CALL_POLICY_WHATSAPP_AFTER_ATTEMPT_FIELD_UID = '00a46919-dba8-4d4a-9ccc-d59912b45006';
export const CALL_POLICY_LOST_AFTER_ATTEMPT_FIELD_UID = '19d68612-e069-4036-8453-e9e24ed19deb';
export const CALL_POLICY_RE_ENGAGE_MONTHS_FIELD_UID = 'f60abe4f-7d57-4f2e-84d5-4c34739de12f';
export const CALL_POLICY_IS_ACTIVE_FIELD_UID = '65c16ad2-23d6-489b-b816-f540e618ea8a';

/* ----------------------------------------------------------------------------
 * Relations (two-sided). The owning / many-to-one side carries the join column.
 * -------------------------------------------------------------------------- */
export const OPPORTUNITY_PROPERTY_FIELD_UID = 'b3aabf97-cd54-4d38-a37f-738b0b811627';
export const PROPERTY_OPPORTUNITIES_FIELD_UID = '4eea6d70-8aef-45fb-a4eb-ba1af35ed941';
export const CALL_LOG_OPPORTUNITY_FIELD_UID = '300a7b0a-89b3-4b1a-a483-b05e5e512b6c';
export const OPPORTUNITY_CALL_LOGS_FIELD_UID = '3ade28fa-d1a5-4441-b7eb-8870a43e6e7c';
export const CALL_LOG_PERSON_FIELD_UID = 'ec526926-34c3-45ad-8216-96849c42d971';
export const PERSON_CALL_LOGS_FIELD_UID = '78b9f515-43e1-4912-ab3e-e709b23a98d7';
