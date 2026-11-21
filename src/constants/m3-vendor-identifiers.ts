/**
 * M3 — Vendor, Vendor Bill, Vendor Payment identifiers. Input GST tracked on
 * bills. Money in INR. Fresh UUID v4 per id/option.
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

type RatingOption = { id: string; value: string; label: string; position: number };

/* ----------------------------------------------------------------------------
 * Vendor (new object)
 * -------------------------------------------------------------------------- */
export const VENDOR_OBJECT_UID = '894c8676-b3d8-4e48-861d-e6ed6831e5b3';
export const V_NAME_FIELD_UID = 'e8383965-ad1a-4273-89d4-41892bad8f47';
export const V_TRADE_FIELD_UID = '2f53116e-f042-4901-beec-09b2487b4c05';
export const V_PHONE_FIELD_UID = 'cdc72144-3527-45c2-9e65-4c1fd00a570b';
export const V_GSTIN_FIELD_UID = '24dbb8d5-bd6c-47e0-9d88-d164892e341d';
export const V_ADDRESS_FIELD_UID = '489835b7-c571-4e32-84eb-d3b9fd70db76';
export const V_RATING_FIELD_UID = '3989a9ee-4491-421b-b41c-60d5cfed6e2c';
export const V_NOTES_FIELD_UID = 'a7ca0fef-04e6-4d29-a829-643c36bb7405';
export const V_IS_ACTIVE_FIELD_UID = '3663c4bc-18ae-429a-87dd-931302fc27d1';

export enum VendorTrade {
  CARPENTER = 'CARPENTER',
  MODULAR_FACTORY = 'MODULAR_FACTORY',
  ELECTRICIAN = 'ELECTRICIAN',
  PAINTER = 'PAINTER',
  FALSE_CEILING = 'FALSE_CEILING',
  PLUMBER = 'PLUMBER',
  HARDWARE_SUPPLIER = 'HARDWARE_SUPPLIER',
  LAMINATE_SUPPLIER = 'LAMINATE_SUPPLIER',
  CIVIL = 'CIVIL',
  OTHER = 'OTHER',
}

export const VENDOR_TRADE_OPTIONS: SelectOption[] = [
  { id: '9c4e2a0b-1181-43e1-bddb-b94fed913f4f', value: VendorTrade.CARPENTER, label: 'Carpenter', position: 0, color: 'blue' },
  { id: '0b19bb12-b27f-469a-8fbb-b196cccb9efa', value: VendorTrade.MODULAR_FACTORY, label: 'Modular factory', position: 1, color: 'orange' },
  { id: 'bc0f0e0e-162d-4bfc-b43d-16aa5f76f7ab', value: VendorTrade.ELECTRICIAN, label: 'Electrician', position: 2, color: 'yellow' },
  { id: '775966ed-26c5-4e38-b83a-796eb6297cb8', value: VendorTrade.PAINTER, label: 'Painter', position: 3, color: 'green' },
  { id: '04e5e0e7-61f9-4b2a-b676-37145a0356e8', value: VendorTrade.FALSE_CEILING, label: 'False ceiling', position: 4, color: 'sky' },
  { id: 'b31c5f6d-72b0-4eb0-a603-7c024ec86ca9', value: VendorTrade.PLUMBER, label: 'Plumber', position: 5, color: 'cyan' },
  { id: '51f3fec1-34a8-49a2-a779-4727fffdd9b9', value: VendorTrade.HARDWARE_SUPPLIER, label: 'Hardware supplier', position: 6, color: 'purple' },
  { id: 'd095947f-74c5-45f6-b34c-a583de781d3e', value: VendorTrade.LAMINATE_SUPPLIER, label: 'Laminate supplier', position: 7, color: 'pink' },
  { id: '8611011e-c5bf-4d4c-ad98-478ff628e4dc', value: VendorTrade.CIVIL, label: 'Civil', position: 8, color: 'bronze' },
  { id: 'f8401ef6-5376-4ffd-8e94-3ed8298fd04b', value: VendorTrade.OTHER, label: 'Other', position: 9, color: 'gray' },
];

export const VENDOR_RATING_OPTIONS: RatingOption[] = [
  { id: 'e2120c52-82a3-4a81-a582-a1f7b5faef1c', value: 'RATING_1', label: '1', position: 0 },
  { id: '01b1e16b-4549-49be-a898-dd81ff12d722', value: 'RATING_2', label: '2', position: 1 },
  { id: 'b9a9d996-3f6e-4441-9567-a0f94895cbea', value: 'RATING_3', label: '3', position: 2 },
  { id: 'af33d623-ea69-44d9-959c-2ec272d8c2de', value: 'RATING_4', label: '4', position: 3 },
  { id: 'b563f3af-c4bd-4119-8eaa-1f722d94fc33', value: 'RATING_5', label: '5', position: 4 },
];

export const V_BILLS_FIELD_UID = '18a9795b-204b-4790-b135-4552f878cbc3';
export const V_PAYMENTS_FIELD_UID = '3123fa5e-7129-4504-874b-03b8bab9af5e';

/* ----------------------------------------------------------------------------
 * Vendor Bill (new object) — materials / labour / subcontract, with input GST.
 * -------------------------------------------------------------------------- */
export const VENDOR_BILL_OBJECT_UID = '6995ab0c-af32-439e-83fb-a7bb337517ba';
export const VB_NUMBER_FIELD_UID = 'a00cfcf8-18a0-4c71-a0ee-6feafa942ad7';
export const VB_DATE_FIELD_UID = '16dacd37-d484-4bf8-b1e7-b79d13808a6b';
export const VB_CATEGORY_FIELD_UID = 'd1c5be7d-66ef-4490-a4f0-1730e9b3b6be';
export const VB_AMOUNT_FIELD_UID = '622dfe02-86df-4a50-9d86-aaa63633a3a6';
export const VB_INPUT_GST_FIELD_UID = '51f8a2aa-a2a3-4fc9-ae90-d068dcb87a17';
export const VB_TOTAL_FIELD_UID = '938b904b-ad6b-49e1-9bea-d879662e1a33';
export const VB_AMOUNT_PAID_FIELD_UID = '3820249d-3b56-4ff3-921b-0944cf12a02e';
export const VB_BALANCE_DUE_FIELD_UID = 'a90de04d-e437-48e6-aa2c-bfa0175532fe';
export const VB_STATUS_FIELD_UID = '55e565d3-6489-4deb-bf29-9958c48a4614';
export const VB_NOTES_FIELD_UID = 'c7e09f22-8e5c-4d4a-8d30-3b4a25b71c5d';

export enum VendorBillCategory {
  MATERIALS = 'MATERIALS',
  LABOUR = 'LABOUR',
  SUBCONTRACT = 'SUBCONTRACT',
  OTHER = 'OTHER',
}

export const VENDOR_BILL_CATEGORY_OPTIONS: SelectOption[] = [
  { id: '0084a1e4-d5f6-4f91-84d3-7bfca43a84ce', value: VendorBillCategory.MATERIALS, label: 'Materials', position: 0, color: 'blue' },
  { id: '81e1c7ee-6a2d-46a9-834c-ff90409b7ba3', value: VendorBillCategory.LABOUR, label: 'Labour', position: 1, color: 'orange' },
  { id: 'a54c77fe-ebd3-417a-af61-dec8474feec1', value: VendorBillCategory.SUBCONTRACT, label: 'Subcontract', position: 2, color: 'purple' },
  { id: 'cf015100-1815-4948-afe7-0863bbe88eaa', value: VendorBillCategory.OTHER, label: 'Other', position: 3, color: 'gray' },
];

export enum VendorBillStatus {
  UNPAID = 'UNPAID',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
}

export const VENDOR_BILL_STATUS_OPTIONS: SelectOption[] = [
  { id: 'cdac33b5-3d33-475c-96ff-778208d39d45', value: VendorBillStatus.UNPAID, label: 'Unpaid', position: 0, color: 'red' },
  { id: 'ac72d0c5-7517-423c-84ef-c3c1d9d954c9', value: VendorBillStatus.PARTIALLY_PAID, label: 'Partially paid', position: 1, color: 'yellow' },
  { id: '127fd6d0-f445-4bcd-a816-752053d765dc', value: VendorBillStatus.PAID, label: 'Paid', position: 2, color: 'green' },
];

export const VB_VENDOR_FIELD_UID = 'f74e30fa-0d5b-47e1-bfe9-094d4871719b';
export const VB_OPPORTUNITY_FIELD_UID = 'aebe4dda-17e5-4560-85f6-71af750b61dc';
export const OPPORTUNITY_VENDOR_BILLS_FIELD_UID = '6584b520-60e9-42e8-bb84-a431e585e793';
export const VB_PAYMENTS_FIELD_UID = '3a6d3de2-3254-41d4-b38e-b1adbd0e175d';

/* ----------------------------------------------------------------------------
 * Vendor Payment (new object)
 * -------------------------------------------------------------------------- */
export const VENDOR_PAYMENT_OBJECT_UID = '85d8aba5-6e55-4319-b6f9-b0bc6dca60f4';
export const VP_NAME_FIELD_UID = '82022f27-6bd2-48e3-b89d-c0f4edb78fba';
export const VP_DATE_FIELD_UID = '53d29b16-c45b-4935-bef1-6aa0916bb29d';
export const VP_AMOUNT_FIELD_UID = 'a12bef86-3b62-49ef-aa76-e044a023db59';
export const VP_METHOD_FIELD_UID = '169212f8-c7d8-42fd-9af7-d975a6863948';
export const VP_REFERENCE_FIELD_UID = 'd5768702-65fc-4ec5-9042-87564e91dfb5';
export const VP_NOTES_FIELD_UID = 'be6fac64-bcf8-4157-af92-9fc5a030a5d6';

export enum VendorPaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  UPI = 'UPI',
  CHEQUE = 'CHEQUE',
  CARD = 'CARD',
  OTHER = 'OTHER',
}

export const VENDOR_PAYMENT_METHOD_OPTIONS: SelectOption[] = [
  { id: '9afd9cea-20f7-4056-8ebc-62f7c53c5478', value: VendorPaymentMethod.CASH, label: 'Cash', position: 0, color: 'green' },
  { id: '38a3bfb3-52ed-4d4f-9d67-5a9227c6630d', value: VendorPaymentMethod.BANK_TRANSFER, label: 'Bank transfer', position: 1, color: 'blue' },
  { id: 'a40ebdd6-084c-4b98-a878-0aedf1f85a75', value: VendorPaymentMethod.UPI, label: 'UPI', position: 2, color: 'purple' },
  { id: 'f584186a-6781-4b89-bd13-dc47c4589aa7', value: VendorPaymentMethod.CHEQUE, label: 'Cheque', position: 3, color: 'orange' },
  { id: '3936b4e4-699e-4195-a4b1-a1342b1d4442', value: VendorPaymentMethod.CARD, label: 'Card', position: 4, color: 'sky' },
  { id: '51cf8d42-0147-49e3-9d86-33cab3d5a8c9', value: VendorPaymentMethod.OTHER, label: 'Other', position: 5, color: 'gray' },
];

export const VP_VENDOR_FIELD_UID = 'a68e4058-d2c7-4bb5-aa37-7ca40dbb5411';
export const VP_BILL_FIELD_UID = '1e5c9a5f-0f25-468b-a330-b7bcd4d34632';

/* Nav items */
export const VENDOR_NAV_UID = 'a37b0e75-052d-4f0c-a1ca-f4ec61fb5f9d';
export const VENDOR_BILL_NAV_UID = '9a6b56f3-78dd-4e81-abfa-cbd0adcc07a8';
