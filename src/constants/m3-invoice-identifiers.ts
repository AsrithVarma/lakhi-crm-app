/**
 * M3 — Tax Invoice, Invoice Line Item, Credit Note, Payment Received identifiers.
 * Money in INR. GST split CGST+SGST (within Telangana) or IGST (inter-state).
 * Invoice numbers sequential per FY, never reused. Fresh UUID v4 per id/option.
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
 * Tax Invoice (new object)
 * -------------------------------------------------------------------------- */
export const TAX_INVOICE_OBJECT_UID = '4d0e6a09-fcf6-4c27-8185-a7139af48715';
export const TI_NUMBER_FIELD_UID = '3b4bb2fa-4b9b-4760-a1d1-b94802013de4';
export const TI_DATE_FIELD_UID = 'fb501815-304a-48f0-804e-d43c04b74abf';
export const TI_STATUS_FIELD_UID = '24f2417a-7f8b-48da-b43f-a73090f6bd58';
export const TI_SUBTOTAL_FIELD_UID = 'ee83c097-f93a-4ea9-a7f1-6e17c45ba7ff';
export const TI_CGST_FIELD_UID = '4e40bc89-1f4b-4863-a1e6-d4f1c3cf6194';
export const TI_SGST_FIELD_UID = '8d19dbc5-43be-4cb8-abdb-766d1f6ee6c6';
export const TI_IGST_FIELD_UID = '2e41f8fa-bec8-423f-a73f-6543e5ca9109';
export const TI_TAX_TOTAL_FIELD_UID = '7790f366-6ae4-4b11-aade-95ed60af465c';
export const TI_GRAND_TOTAL_FIELD_UID = '099b5512-2260-4e70-ba05-e72ea0bd8bae';
export const TI_AMOUNT_RECEIVED_FIELD_UID = '69d9a313-babd-4e59-9353-992baf53af91';
export const TI_BALANCE_DUE_FIELD_UID = 'd7920411-f2cb-4f0f-93f3-53000cdba9c6';
export const TI_PLACE_OF_SUPPLY_FIELD_UID = '344b58e9-7012-4150-807f-1eb1ec967a35';
export const TI_NOTES_FIELD_UID = '025e1a4e-6b27-4c16-acb6-b84600d696e9';

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  ISSUED = 'ISSUED',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
}

export const INVOICE_STATUS_OPTIONS: SelectOption[] = [
  { id: '3d19a5fc-96ad-413c-956a-03e717befd0c', value: InvoiceStatus.DRAFT, label: 'Draft', position: 0, color: 'gray' },
  { id: 'da30174b-cf5e-4fbf-a42e-4d53a5c3ab15', value: InvoiceStatus.ISSUED, label: 'Issued', position: 1, color: 'blue' },
  { id: 'e528ad6b-6e2c-43c3-bbb6-f6ed7e278660', value: InvoiceStatus.PARTIALLY_PAID, label: 'Partially paid', position: 2, color: 'yellow' },
  { id: '987771cb-5229-44cf-8bb9-0a5e825450b1', value: InvoiceStatus.PAID, label: 'Paid', position: 3, color: 'green' },
  { id: '4f07bcd8-7a76-4cb0-a952-e29aed606c2a', value: InvoiceStatus.CANCELLED, label: 'Cancelled', position: 4, color: 'red' },
];

export const TI_OPPORTUNITY_FIELD_UID = '09b24767-5a9c-4f00-a644-b11c21cefc83';
export const OPPORTUNITY_TAX_INVOICES_FIELD_UID = 'b2d8a0b7-2dc4-48f3-a328-0c9589af2dc8';
export const TI_LINE_ITEMS_FIELD_UID = '599844a3-ecd7-4577-9a4e-80ec3f8e6946';
export const TI_PAYMENTS_FIELD_UID = 'ff9053e7-b6d9-4f0a-bb65-f21e53c79b48';
export const TI_CREDIT_NOTES_FIELD_UID = 'c484eb66-ff5d-4eb2-bc56-e097876218d3';

/* ----------------------------------------------------------------------------
 * Invoice Line Item (new object)
 * -------------------------------------------------------------------------- */
export const INVOICE_LINE_ITEM_OBJECT_UID = 'f3bbf0b6-e027-4521-b548-d0d0fac8a93e';
export const ILI_NAME_FIELD_UID = '00c080ef-bdb4-47ba-afe3-c37ca53edbf3';
export const ILI_SAC_HSN_FIELD_UID = 'c3fa60d9-91e7-49d5-9a7a-e8d325dda72c';
export const ILI_QUANTITY_FIELD_UID = 'ec356bd8-6172-423f-9e37-0f9f8696572e';
export const ILI_UNIT_FIELD_UID = 'b6f2afac-1a9c-45ba-8a79-8746ae335625';
export const ILI_RATE_FIELD_UID = '62f66dee-1704-4c79-8c61-a80b04dcd414';
export const ILI_AMOUNT_FIELD_UID = '3b82316d-08f9-4bd5-8c7b-fd51ca6753f5';
export const ILI_GST_PERCENT_FIELD_UID = 'ed172bba-bfaf-441c-a425-0c057818e642';
export const ILI_TAX_AMOUNT_FIELD_UID = 'fa1c974a-0f5a-486e-a546-4dc176722ed7';
export const ILI_LINE_TOTAL_FIELD_UID = 'becee3df-7d60-4df0-83f9-90acccd4be26';
export const ILI_INVOICE_FIELD_UID = '03b52113-353a-4cf3-8a6d-a22521c80b43';

/* ----------------------------------------------------------------------------
 * Credit Note (new object)
 * -------------------------------------------------------------------------- */
export const CREDIT_NOTE_OBJECT_UID = 'c0a146ee-d0db-4d69-a936-428c745f3805';
export const CN_NUMBER_FIELD_UID = '5cfc1937-b997-4f66-aeae-2e6f239a7060';
export const CN_DATE_FIELD_UID = 'c4f161c2-aa52-4ac0-baf3-d22daed94b31';
export const CN_REASON_FIELD_UID = '41ce9527-91dd-4481-9968-1dc75fffa960';
export const CN_AMOUNT_FIELD_UID = '2832f83f-da9c-4817-90e8-e602c2e2d086';
export const CN_TAX_AMOUNT_FIELD_UID = '7544ea8e-950f-4c2f-ba11-0b201d368d94';
export const CN_TOTAL_FIELD_UID = 'acfa7c00-0695-4d28-a0ce-a026449061f6';
export const CN_INVOICE_FIELD_UID = '601519c4-dd54-41dc-868e-5a901ceeeddf';

/* ----------------------------------------------------------------------------
 * Payment Received (new object)
 * -------------------------------------------------------------------------- */
export const PAYMENT_RECEIVED_OBJECT_UID = 'b5ca0070-4f81-4a38-b0f3-38000c1cffdc';
export const PR_NAME_FIELD_UID = '8f835d88-aed8-4e50-99e0-f7a628bac29d';
export const PR_DATE_FIELD_UID = 'e2d6a6df-52c8-4019-a55d-51177e33931c';
export const PR_AMOUNT_FIELD_UID = '63a1ee21-32c2-4d3d-be38-8b6562229dcc';
export const PR_METHOD_FIELD_UID = '0952006e-0c59-46a0-9b9c-908b9e568a22';
export const PR_REFERENCE_FIELD_UID = 'd6ab3375-bc0b-42f9-a50a-b79f5a321119';
export const PR_NOTES_FIELD_UID = '38a265ac-4999-417a-9190-5723444a9edd';

export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  UPI = 'UPI',
  CHEQUE = 'CHEQUE',
  CARD = 'CARD',
  OTHER = 'OTHER',
}

export const PAYMENT_METHOD_OPTIONS: SelectOption[] = [
  { id: 'dce68efc-94b0-4d44-bb36-5eda52443733', value: PaymentMethod.CASH, label: 'Cash', position: 0, color: 'green' },
  { id: '0b7196b0-5fb5-49f3-99d5-5fccb71fc632', value: PaymentMethod.BANK_TRANSFER, label: 'Bank transfer', position: 1, color: 'blue' },
  { id: 'abf9a834-0f66-409b-85f6-40e77c83faf4', value: PaymentMethod.UPI, label: 'UPI', position: 2, color: 'purple' },
  { id: 'efd56ccf-427a-4396-8f7f-1d63af50f423', value: PaymentMethod.CHEQUE, label: 'Cheque', position: 3, color: 'orange' },
  { id: 'fc16a4ea-66a2-4f33-bf6c-9bad260d3001', value: PaymentMethod.CARD, label: 'Card', position: 4, color: 'sky' },
  { id: 'd06f1f4b-74f9-4ab9-a12a-ff11f49e38f4', value: PaymentMethod.OTHER, label: 'Other', position: 5, color: 'gray' },
];

export const PR_OPPORTUNITY_FIELD_UID = '77477f4a-d137-41da-acf4-433f4a79afce';
export const OPPORTUNITY_PAYMENTS_FIELD_UID = '6e37da11-e001-467b-b7d7-b48fa4ac372b';
export const PR_INVOICE_FIELD_UID = 'cb8ff872-c7b8-4eee-a41d-e884be240082';

/* Nav items */
export const TAX_INVOICE_NAV_UID = '565ebff4-610d-47d9-b917-b0be5eda1658';
export const PAYMENT_RECEIVED_NAV_UID = '0411d5b8-2482-461f-9a9b-f372d1bc5555';
