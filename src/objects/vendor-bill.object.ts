import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  VB_AMOUNT_FIELD_UID,
  VB_AMOUNT_PAID_FIELD_UID,
  VB_BALANCE_DUE_FIELD_UID,
  VB_CATEGORY_FIELD_UID,
  VB_DATE_FIELD_UID,
  VB_INPUT_GST_FIELD_UID,
  VB_NOTES_FIELD_UID,
  VB_NUMBER_FIELD_UID,
  VB_STATUS_FIELD_UID,
  VB_TOTAL_FIELD_UID,
  VENDOR_BILL_CATEGORY_OPTIONS,
  VENDOR_BILL_OBJECT_UID,
  VENDOR_BILL_STATUS_OPTIONS,
  VendorBillStatus,
} from 'src/constants/m3-vendor-identifiers';

/** A vendor bill (materials / labour / subcontract) with input GST. */
export default defineObject({
  universalIdentifier: VENDOR_BILL_OBJECT_UID,
  nameSingular: 'vendorBill',
  namePlural: 'vendorBills',
  labelSingular: 'Vendor Bill',
  labelPlural: 'Vendor Bills',
  description: 'A bill from a vendor (materials / labour / subcontract)',
  icon: 'IconReceipt2',
  labelIdentifierFieldMetadataUniversalIdentifier: VB_NUMBER_FIELD_UID,
  fields: [
    { universalIdentifier: VB_NUMBER_FIELD_UID, type: FieldType.TEXT, name: 'billNumber', label: 'Bill number', icon: 'IconHash' },
    { universalIdentifier: VB_DATE_FIELD_UID, type: FieldType.DATE_TIME, name: 'billDate', label: 'Bill date', icon: 'IconCalendarEvent', isNullable: true },
    { universalIdentifier: VB_CATEGORY_FIELD_UID, type: FieldType.SELECT, name: 'category', label: 'Category', icon: 'IconCategory', options: VENDOR_BILL_CATEGORY_OPTIONS, isNullable: true },
    { universalIdentifier: VB_AMOUNT_FIELD_UID, type: FieldType.CURRENCY, name: 'amount', label: 'Amount (pre-GST)', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: VB_INPUT_GST_FIELD_UID, type: FieldType.CURRENCY, name: 'inputGstAmount', label: 'Input GST', icon: 'IconReceiptTax', isNullable: true },
    { universalIdentifier: VB_TOTAL_FIELD_UID, type: FieldType.CURRENCY, name: 'total', label: 'Total', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: VB_AMOUNT_PAID_FIELD_UID, type: FieldType.CURRENCY, name: 'amountPaid', label: 'Amount paid', icon: 'IconCash', isNullable: true },
    { universalIdentifier: VB_BALANCE_DUE_FIELD_UID, type: FieldType.CURRENCY, name: 'balanceDue', label: 'Balance due', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: VB_STATUS_FIELD_UID, type: FieldType.SELECT, name: 'status', label: 'Status', icon: 'IconProgress', options: VENDOR_BILL_STATUS_OPTIONS, defaultValue: `'${VendorBillStatus.UNPAID}'` },
    { universalIdentifier: VB_NOTES_FIELD_UID, type: FieldType.TEXT, name: 'notes', label: 'Notes', icon: 'IconNotes' },
  ],
});
