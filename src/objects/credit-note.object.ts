import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  CN_AMOUNT_FIELD_UID,
  CN_DATE_FIELD_UID,
  CN_NUMBER_FIELD_UID,
  CN_REASON_FIELD_UID,
  CN_TAX_AMOUNT_FIELD_UID,
  CN_TOTAL_FIELD_UID,
  CREDIT_NOTE_OBJECT_UID,
} from 'src/constants/m3-invoice-identifiers';

/** A credit note against a tax invoice. */
export default defineObject({
  universalIdentifier: CREDIT_NOTE_OBJECT_UID,
  nameSingular: 'creditNote',
  namePlural: 'creditNotes',
  labelSingular: 'Credit Note',
  labelPlural: 'Credit Notes',
  description: 'A credit note against a tax invoice',
  icon: 'IconReceiptRefund',
  labelIdentifierFieldMetadataUniversalIdentifier: CN_NUMBER_FIELD_UID,
  fields: [
    { universalIdentifier: CN_NUMBER_FIELD_UID, type: FieldType.TEXT, name: 'creditNoteNumber', label: 'Credit note number', icon: 'IconHash' },
    { universalIdentifier: CN_DATE_FIELD_UID, type: FieldType.DATE_TIME, name: 'creditDate', label: 'Date', icon: 'IconCalendarEvent', isNullable: true },
    { universalIdentifier: CN_REASON_FIELD_UID, type: FieldType.TEXT, name: 'reason', label: 'Reason', icon: 'IconFileText' },
    { universalIdentifier: CN_AMOUNT_FIELD_UID, type: FieldType.CURRENCY, name: 'amount', label: 'Amount', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: CN_TAX_AMOUNT_FIELD_UID, type: FieldType.CURRENCY, name: 'taxAmount', label: 'Tax amount', icon: 'IconReceiptTax', isNullable: true },
    { universalIdentifier: CN_TOTAL_FIELD_UID, type: FieldType.CURRENCY, name: 'total', label: 'Total', icon: 'IconCurrencyRupee', isNullable: true },
  ],
});
