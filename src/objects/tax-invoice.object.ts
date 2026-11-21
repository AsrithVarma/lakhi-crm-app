import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  INVOICE_STATUS_OPTIONS,
  InvoiceStatus,
  TAX_INVOICE_OBJECT_UID,
  TI_AMOUNT_RECEIVED_FIELD_UID,
  TI_BALANCE_DUE_FIELD_UID,
  TI_CGST_FIELD_UID,
  TI_DATE_FIELD_UID,
  TI_GRAND_TOTAL_FIELD_UID,
  TI_IGST_FIELD_UID,
  TI_NOTES_FIELD_UID,
  TI_NUMBER_FIELD_UID,
  TI_PLACE_OF_SUPPLY_FIELD_UID,
  TI_SGST_FIELD_UID,
  TI_STATUS_FIELD_UID,
  TI_SUBTOTAL_FIELD_UID,
  TI_TAX_TOTAL_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/**
 * Tax Invoice — GST invoice for an opportunity. Number is sequential per FY from
 * GST Settings (never reused). CGST+SGST within Telangana; IGST if inter-state.
 */
export default defineObject({
  universalIdentifier: TAX_INVOICE_OBJECT_UID,
  nameSingular: 'taxInvoice',
  namePlural: 'taxInvoices',
  labelSingular: 'Tax Invoice',
  labelPlural: 'Tax Invoices',
  description: 'A GST tax invoice',
  icon: 'IconFileInvoice',
  labelIdentifierFieldMetadataUniversalIdentifier: TI_NUMBER_FIELD_UID,
  fields: [
    { universalIdentifier: TI_NUMBER_FIELD_UID, type: FieldType.TEXT, name: 'invoiceNumber', label: 'Invoice number', description: 'e.g. LAI/26-27/0001', icon: 'IconHash' },
    { universalIdentifier: TI_DATE_FIELD_UID, type: FieldType.DATE_TIME, name: 'invoiceDate', label: 'Invoice date', icon: 'IconCalendarEvent', isNullable: true },
    { universalIdentifier: TI_STATUS_FIELD_UID, type: FieldType.SELECT, name: 'status', label: 'Status', icon: 'IconProgress', options: INVOICE_STATUS_OPTIONS, defaultValue: `'${InvoiceStatus.DRAFT}'` },
    { universalIdentifier: TI_SUBTOTAL_FIELD_UID, type: FieldType.CURRENCY, name: 'subtotal', label: 'Subtotal', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: TI_CGST_FIELD_UID, type: FieldType.CURRENCY, name: 'cgst', label: 'CGST', icon: 'IconReceiptTax', isNullable: true },
    { universalIdentifier: TI_SGST_FIELD_UID, type: FieldType.CURRENCY, name: 'sgst', label: 'SGST', icon: 'IconReceiptTax', isNullable: true },
    { universalIdentifier: TI_IGST_FIELD_UID, type: FieldType.CURRENCY, name: 'igst', label: 'IGST', description: 'Only for inter-state supply', icon: 'IconReceiptTax', isNullable: true },
    { universalIdentifier: TI_TAX_TOTAL_FIELD_UID, type: FieldType.CURRENCY, name: 'taxTotal', label: 'Tax total', icon: 'IconReceiptTax', isNullable: true },
    { universalIdentifier: TI_GRAND_TOTAL_FIELD_UID, type: FieldType.CURRENCY, name: 'grandTotal', label: 'Grand total', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: TI_AMOUNT_RECEIVED_FIELD_UID, type: FieldType.CURRENCY, name: 'amountReceived', label: 'Amount received', icon: 'IconCash', isNullable: true },
    { universalIdentifier: TI_BALANCE_DUE_FIELD_UID, type: FieldType.CURRENCY, name: 'balanceDue', label: 'Balance due', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: TI_PLACE_OF_SUPPLY_FIELD_UID, type: FieldType.TEXT, name: 'placeOfSupply', label: 'Place of supply', icon: 'IconMapPin' },
    { universalIdentifier: TI_NOTES_FIELD_UID, type: FieldType.TEXT, name: 'notes', label: 'Notes', icon: 'IconNotes' },
  ],
});
