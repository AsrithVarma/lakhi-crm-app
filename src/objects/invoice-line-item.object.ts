import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  ILI_AMOUNT_FIELD_UID,
  ILI_GST_PERCENT_FIELD_UID,
  ILI_LINE_TOTAL_FIELD_UID,
  ILI_NAME_FIELD_UID,
  ILI_QUANTITY_FIELD_UID,
  ILI_RATE_FIELD_UID,
  ILI_SAC_HSN_FIELD_UID,
  ILI_TAX_AMOUNT_FIELD_UID,
  ILI_UNIT_FIELD_UID,
  INVOICE_LINE_ITEM_OBJECT_UID,
} from 'src/constants/m3-invoice-identifiers';

/** One line on a tax invoice (with SAC/HSN and GST). */
export default defineObject({
  universalIdentifier: INVOICE_LINE_ITEM_OBJECT_UID,
  nameSingular: 'invoiceLineItem',
  namePlural: 'invoiceLineItems',
  labelSingular: 'Invoice Line Item',
  labelPlural: 'Invoice Line Items',
  description: 'A line on a tax invoice',
  icon: 'IconListDetails',
  labelIdentifierFieldMetadataUniversalIdentifier: ILI_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: ILI_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Description', icon: 'IconAbc' },
    { universalIdentifier: ILI_SAC_HSN_FIELD_UID, type: FieldType.TEXT, name: 'sacHsnCode', label: 'SAC / HSN', icon: 'IconReceiptTax' },
    { universalIdentifier: ILI_QUANTITY_FIELD_UID, type: FieldType.NUMBER, name: 'quantity', label: 'Quantity', icon: 'IconListNumbers', defaultValue: 1 },
    { universalIdentifier: ILI_UNIT_FIELD_UID, type: FieldType.TEXT, name: 'unit', label: 'Unit', icon: 'IconRuler2' },
    { universalIdentifier: ILI_RATE_FIELD_UID, type: FieldType.CURRENCY, name: 'rate', label: 'Rate', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: ILI_AMOUNT_FIELD_UID, type: FieldType.CURRENCY, name: 'amount', label: 'Amount', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: ILI_GST_PERCENT_FIELD_UID, type: FieldType.NUMBER, name: 'gstPercent', label: 'GST %', icon: 'IconPercentage', defaultValue: 18 },
    { universalIdentifier: ILI_TAX_AMOUNT_FIELD_UID, type: FieldType.CURRENCY, name: 'taxAmount', label: 'Tax amount', icon: 'IconReceiptTax', isNullable: true },
    { universalIdentifier: ILI_LINE_TOTAL_FIELD_UID, type: FieldType.CURRENCY, name: 'lineTotal', label: 'Line total', icon: 'IconCurrencyRupee', isNullable: true },
  ],
});
