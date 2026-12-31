/**
 * M2 — Quote & Quote Line Item identifiers. Quotes are stored as STRUCTURED
 * line items (never only a PDF) so the Phase-2 generator and GST invoicing (M3)
 * can read them. Money in INR. Fresh UUID v4 per identifier/option id.
 */
import { RateUnit } from 'src/constants/m2-identifiers';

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
 * Quote (new object) — a versioned quotation for an opportunity.
 * -------------------------------------------------------------------------- */
export const QUOTE_OBJECT_UID = '6136ce07-e2a1-46cb-b010-fa3c44b30569';
export const QUOTE_NAME_FIELD_UID = '5e08a820-a533-4831-8a26-7812ba964b73';
export const QUOTE_VERSION_FIELD_UID = 'a259262f-af15-44ca-960f-a83c0927ca58';
export const QUOTE_STATUS_FIELD_UID = '600706d1-3201-4516-9402-de9939dfa682';
export const QUOTE_VALID_UNTIL_FIELD_UID = '1cc4fbc1-a363-4c81-9695-0f8ebba34e0a';
export const QUOTE_SUBTOTAL_FIELD_UID = '0d161889-6c77-414b-86de-1f8e1ef2c635';
export const QUOTE_DISCOUNT_AMOUNT_FIELD_UID = 'd77cf05a-3ba1-4607-9e33-8b4318d3f712';
export const QUOTE_DISCOUNT_PERCENT_FIELD_UID = '9ef9b1e4-cf36-480e-b65d-8da7b0a223f3';
export const QUOTE_TAX_TOTAL_FIELD_UID = '2905e69f-36a9-46ae-8589-7839f8bdcf71';
export const QUOTE_GRAND_TOTAL_FIELD_UID = 'eb6c8d0d-76a5-4cf3-86d4-07df38768537';
export const QUOTE_TERMS_FIELD_UID = 'b11ed104-795f-4c9d-8c1d-6f1d13a84477';
export const QUOTE_NOTES_FIELD_UID = 'c997479c-31bd-4adf-a38f-9d2f3fffb881';
export const QUOTE_SENT_AT_FIELD_UID = 'f4896254-c799-4a12-b05b-6c2693bbcc73';

export enum QuoteStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  REVISED = 'REVISED',
}

export const QUOTE_STATUS_OPTIONS: SelectOption[] = [
  { id: '6ce2b2e1-9bdc-4782-b005-aa12d729e795', value: QuoteStatus.DRAFT, label: 'Draft', position: 0, color: 'gray' },
  { id: 'b1ab1887-4dc7-4318-ac25-77c6c116ff00', value: QuoteStatus.SENT, label: 'Sent', position: 1, color: 'blue' },
  { id: 'e44ae8da-2e48-402c-95bf-406d328327bc', value: QuoteStatus.ACCEPTED, label: 'Accepted', position: 2, color: 'green' },
  { id: '4e3a8989-5c37-495d-85e9-42b1aaaada2d', value: QuoteStatus.REJECTED, label: 'Rejected', position: 3, color: 'red' },
  { id: '35389df1-d7aa-4d1d-86df-ada963b3ba5e', value: QuoteStatus.EXPIRED, label: 'Expired', position: 4, color: 'orange' },
  { id: '7360da20-05b0-4960-a3c5-7ba3e6a1a5a0', value: QuoteStatus.REVISED, label: 'Revised', position: 5, color: 'purple' },
];

export const QUOTE_SOURCE_FIELD_UID = '93da8b67-6cd2-4c5a-87bf-9b394f7454ea';
export const QUOTE_PAYMENT_SPLIT_FIELD_UID = '1e8da3ab-08cb-427f-a556-698f2853442c';

export enum QuoteSource {
  SITE_VISIT = 'SITE_VISIT',
  PACKAGE = 'PACKAGE',
  MANUAL = 'MANUAL',
}

export const QUOTE_SOURCE_OPTIONS: SelectOption[] = [
  { id: '765c54a6-c57a-4896-9778-e569d290e65d', value: QuoteSource.SITE_VISIT, label: 'Site visit', position: 0, color: 'green' },
  { id: '170a21fa-5c48-4668-b3aa-dce514921789', value: QuoteSource.PACKAGE, label: 'Package', position: 1, color: 'purple' },
  { id: '6c42a290-eb66-4f0c-9b4b-7bec64657249', value: QuoteSource.MANUAL, label: 'Manual', position: 2, color: 'gray' },
];

export const QUOTE_OPPORTUNITY_FIELD_UID = '211f7d11-ff4d-425b-b1fe-885b7f75a2c4';
export const OPPORTUNITY_QUOTES_FIELD_UID = '29fc702d-51ca-4a0c-8298-622547ee2bd3';
export const QUOTE_LINE_ITEMS_FIELD_UID = '911bb190-a446-41ce-bfec-3fd6ae987a9b';

/* ----------------------------------------------------------------------------
 * Quote Line Item (new object) — one priced line on a quote.
 * -------------------------------------------------------------------------- */
export const QUOTE_LINE_ITEM_OBJECT_UID = 'a7041865-e300-4437-bbae-544c3faa4e9a';
export const QLI_NAME_FIELD_UID = '0f86a497-f216-40cd-b2a9-9f75074d7c88';
export const QLI_UNIT_FIELD_UID = 'f0841d0b-b410-4bd0-b048-240eb70c1325';
export const QLI_QUANTITY_FIELD_UID = 'eceaa2d3-1748-4d2b-880a-3cfd5d427955';
export const QLI_RATE_FIELD_UID = '55fbf24c-d658-4c50-9da1-03f2122bbd09';
export const QLI_AMOUNT_FIELD_UID = '224dc401-e959-49d6-941e-7711728b4310';
export const QLI_GST_PERCENT_FIELD_UID = '95cca9cc-acb4-4e1b-80ac-38dd06f142be';
export const QLI_TAX_AMOUNT_FIELD_UID = '2c7a5826-7fd7-4a2b-b750-d9e441856ec7';
export const QLI_LINE_TOTAL_FIELD_UID = '08676120-4403-47e9-869a-7fd759bd4cd8';
export const QLI_SAC_HSN_FIELD_UID = '08af7f56-58ad-4361-8e44-d8acf9753bc2';
export const QLI_POSITION_FIELD_UID = '78db974a-b199-4293-a38f-36a7f41b80d4';

export const QUOTE_LINE_UNIT_OPTIONS: SelectOption[] = [
  { id: '65ee6084-38fc-4262-86d3-3668ab0a5c43', value: RateUnit.PER_SQFT, label: 'Per sq ft', position: 0, color: 'blue' },
  { id: '3baf2d92-a90c-4908-988b-399b32f56901', value: RateUnit.PER_RFT, label: 'Per running ft', position: 1, color: 'green' },
  { id: '1b1c6235-93cb-4d40-98dd-687a6a4b0aa1', value: RateUnit.PER_ITEM, label: 'Per item', position: 2, color: 'orange' },
  { id: '753b66db-7715-42be-a94b-a4854dd9de98', value: RateUnit.PER_PACKAGE, label: 'Per package', position: 3, color: 'purple' },
  { id: '0c58c8c8-fc3d-42a2-b06d-583cafde311a', value: RateUnit.LUMP_SUM, label: 'Lump sum', position: 4, color: 'gray' },
];

export const QLI_QUOTE_FIELD_UID = '6995657a-a09e-4aa6-b55b-fe0b709a1a62';
export const QLI_RATE_CARD_ITEM_FIELD_UID = 'f7530095-e66d-4604-8546-92df3ff27e5f';
export const RATE_CARD_QUOTE_LINE_ITEMS_FIELD_UID = 'e833e75b-8d25-4b94-94ae-e1179f57b911';

/* ----------------------------------------------------------------------------
 * Logic functions (M2 / Phase 2 automations).
 * -------------------------------------------------------------------------- */
export const QUOTE_DRAFT_ON_VISIT_LOGIC_FUNCTION_UID = '960a5ea7-7b41-4bcb-94f3-c2624aef9a38';
/** On a Quote reaching Accepted: promote its Opportunity to Won (fires auto-plan). */
export const QUOTE_ACCEPTED_LOGIC_FUNCTION_UID = 'c7a4e1b9-2d6f-4a83-9b1e-5f0c3d8a46e2';
/** HTTP route that renders a quote as the branded, shareable document (Slice 4 generator). */
export const QUOTE_DOCUMENT_ROUTE_LOGIC_FUNCTION_UID = 'b487efa2-e666-4159-b0f7-5bb4724baeee';
/** Path of the quote-document export route (app route prefix below is prepended for the public URL). */
export const QUOTE_DOCUMENT_ROUTE = '/quote-document';
/** Twenty serves app HTTP routes under this prefix: public URL = <public base> + '/s' + route path. */
export const APP_ROUTE_PREFIX = '/s';

/** Fills the Quote "Document" link field with the branded-export URL on quote creation. */
export const QUOTE_DOCUMENT_LINK_LOGIC_FUNCTION_UID = 'f27147b0-76b7-4334-b230-2ffc983cc26c';
/** LINKS field on Quote: clickable branded document (Open / Download). */
export const QUOTE_DOCUMENT_FIELD_UID = '420dbc80-728d-4f2d-8e4c-72f8ce77a3fd';
/** App variable: public origin (what a staff browser can reach) used to build the document link. */
export const PUBLIC_BASE_URL_VARIABLE_UID = '89b7ce09-1b36-4727-9cc5-957e42ec258c';
export const PUBLIC_BASE_URL_ENV = 'LAKHI_PUBLIC_BASE_URL';

/* ----------------------------------------------------------------------------
 * Quote Line Item — dimensional & pricing fields (M2 slice 2). These let a
 * stored line feed the pricing engine (src/logic-functions/lib/quote-pricing.ts):
 * a room/section holds line items priced by W x H / area / qty / lump sum /
 * as-per-design, in feet or inches. The enum string VALUES match the engine's
 * PricingMode / LengthUnit / SectionKind types exactly (1:1 mapping).
 * -------------------------------------------------------------------------- */
export const QLI_PRICING_MODE_FIELD_UID = '822c2300-aa57-49a1-8c27-bc905152c00d';
export const QLI_WIDTH_FIELD_UID = 'b89ddfa9-0786-44a6-9db0-365b2ad5e2b4';
export const QLI_HEIGHT_FIELD_UID = 'dcc9bc9d-b0fc-4c58-b260-4a518770956f';
export const QLI_LENGTH_UNIT_FIELD_UID = '3653eaaf-3c39-4fd1-99d7-13cbc3d5c2f5';
export const QLI_AREA_FIELD_UID = '5d58a2ba-3805-4af3-9ead-8a6235cd6b4c';
export const QLI_SECTION_CODE_FIELD_UID = 'be76988a-624a-4f72-858b-29fcdbe4372c';
export const QLI_ROOM_FIELD_UID = '8e13f807-3676-490d-a3af-6fbde132195b';
export const QLI_SECTION_KIND_FIELD_UID = '0c5482b6-4077-4ccd-a727-c4361f2bb2be';
export const QLI_ZONE_FIELD_UID = 'a1ff8854-7dde-4832-89d6-9bf74097ac6e';

export enum QuotePricingMode {
  DIMENSIONED = 'DIMENSIONED',
  AREA = 'AREA',
  PER_UNIT = 'PER_UNIT',
  LUMP_SUM = 'LUMP_SUM',
  AS_PER_DESIGN = 'AS_PER_DESIGN',
}

export const QLI_PRICING_MODE_OPTIONS: SelectOption[] = [
  { id: 'ff8ad03a-ee0c-4345-bb8b-2ef080dc8360', value: QuotePricingMode.DIMENSIONED, label: 'Dimensioned (W × H)', position: 0, color: 'blue' },
  { id: '3ad10e8d-fee2-4bef-a204-94a69a46699c', value: QuotePricingMode.AREA, label: 'Area (sq ft)', position: 1, color: 'green' },
  { id: '26293220-aba9-4fbd-95ed-b43e56e8b16c', value: QuotePricingMode.PER_UNIT, label: 'Per unit (qty)', position: 2, color: 'orange' },
  { id: '48af2fe6-a7af-40f0-9e8e-f13e5f311a87', value: QuotePricingMode.LUMP_SUM, label: 'Lump sum', position: 3, color: 'gray' },
  { id: 'e53017e1-4c89-4183-92a9-16ea7c5b5a09', value: QuotePricingMode.AS_PER_DESIGN, label: 'As per design', position: 4, color: 'purple' },
];

export enum QuoteLengthUnit {
  FT = 'FT',
  INCH = 'INCH',
}

export const QLI_LENGTH_UNIT_OPTIONS: SelectOption[] = [
  { id: '3b8ec376-3cec-4a8c-9a42-7c851e213805', value: QuoteLengthUnit.FT, label: 'Feet', position: 0, color: 'blue' },
  { id: '53b0ad19-5c80-4314-8b26-a9d4738617db', value: QuoteLengthUnit.INCH, label: 'Inches', position: 1, color: 'green' },
];

export enum QuoteSectionKind {
  WOODWORK = 'WOODWORK',
  SERVICES = 'SERVICES',
}

export const QLI_SECTION_KIND_OPTIONS: SelectOption[] = [
  { id: '4ab9ff89-5cd1-4569-9e43-1bc3f26bb64e', value: QuoteSectionKind.WOODWORK, label: 'Woodwork', position: 0, color: 'blue' },
  { id: '34f488bf-b3dd-43c3-bcf6-bcd41bdfb643', value: QuoteSectionKind.SERVICES, label: 'Services & finishing', position: 1, color: 'sky' },
];

/* ----------------------------------------------------------------------------
 * Generate a quote from a package (authenticated, role-gated POST route).
 * -------------------------------------------------------------------------- */
export const QUOTE_FROM_PACKAGE_ROUTE = '/quote-from-package';
export const QUOTE_FROM_PACKAGE_ROUTE_LOGIC_FUNCTION_UID = '2126e485-95c0-4555-b282-4413c4edd68c';
/**
 * Twenty's built-in "Admin" standard role (seeded UUID, `20202020-` convention).
 * The workspace owner/primary admin holds this role and cannot be reassigned off
 * it, so the gate honours it directly — otherwise the owner (the most likely
 * person to generate) could never pass, even with the custom Owner / Admin role.
 */
export const BUILTIN_ADMIN_ROLE_UID = '20202020-02c2-43f2-b94d-cab1f2b532eb';
/** Roles allowed to call it: Designer, Sales Caller, the custom Owner / Admin, and the built-in Admin (src/roles). */
export const QUOTE_FROM_PACKAGE_ROLE_UIDS: readonly string[] = [
  'e341eac1-adcd-4040-9c73-749eb7925894', // Designer
  '1c75e40a-6e2c-4657-8932-5251de053481', // Sales Caller
  '52a54c26-1763-4139-86a5-b966722f94ab', // Owner / Admin (custom app role)
  BUILTIN_ADMIN_ROLE_UID, // Twenty built-in Admin (the workspace owner)
];

/* ----------------------------------------------------------------------------
 * Generate a quote from the latest completed site visit's measurements
 * (authenticated POST route; same role gate as the package generator).
 * -------------------------------------------------------------------------- */
export const QUOTE_FROM_MEASUREMENTS_ROUTE = '/quote-from-measurements';
export const QUOTE_FROM_MEASUREMENTS_ROUTE_LOGIC_FUNCTION_UID = '096fa469-5b2f-4aab-a12c-1df83063e6ec';

/* ----------------------------------------------------------------------------
 * Active-packages listing route + the Opportunity record-page front component
 * (Phase 2, Task 5). The front component reads the current opportunity id, lists
 * active packages via this GET route, and POSTs the role-gated generate route
 * above. Listing is low-risk, so this route needs only a signed-in user (no role
 * gate); the generate route enforces Designer / Sales Caller.
 * -------------------------------------------------------------------------- */
export const ACTIVE_PACKAGES_ROUTE = '/active-packages';
export const ACTIVE_PACKAGES_ROUTE_LOGIC_FUNCTION_UID = 'ed694d2d-fb90-4669-97db-717c40f99a1c';
/** Front component: the Opportunity "Generate quote from package" button/picker. */
export const QUOTE_FROM_PACKAGE_FRONT_COMPONENT_UID = '4bbafb3f-85b1-4713-bd5d-8dba588e837b';
/**
 * Page-layout widget that additively pins the front component onto the STANDARD
 * Opportunity record page (its home tab) so it is visible without each user
 * adding it from the widget picker.
 */
export const QUOTE_FROM_PACKAGE_WIDGET_UID = '0f834935-8b6a-4322-86e6-e70b714143b3';
