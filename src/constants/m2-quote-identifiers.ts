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
