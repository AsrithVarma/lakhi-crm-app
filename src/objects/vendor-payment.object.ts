import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  VENDOR_PAYMENT_METHOD_OPTIONS,
  VENDOR_PAYMENT_OBJECT_UID,
  VP_AMOUNT_FIELD_UID,
  VP_DATE_FIELD_UID,
  VP_METHOD_FIELD_UID,
  VP_NAME_FIELD_UID,
  VP_NOTES_FIELD_UID,
  VP_REFERENCE_FIELD_UID,
} from 'src/constants/m3-vendor-identifiers';

/** A payment made to a vendor (against a bill or on account). */
export default defineObject({
  universalIdentifier: VENDOR_PAYMENT_OBJECT_UID,
  nameSingular: 'vendorPayment',
  namePlural: 'vendorPayments',
  labelSingular: 'Vendor Payment',
  labelPlural: 'Vendor Payments',
  description: 'A payment made to a vendor',
  icon: 'IconCashBanknote',
  labelIdentifierFieldMetadataUniversalIdentifier: VP_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: VP_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Reference', icon: 'IconAbc' },
    { universalIdentifier: VP_DATE_FIELD_UID, type: FieldType.DATE_TIME, name: 'paymentDate', label: 'Payment date', icon: 'IconCalendarEvent', isNullable: true },
    { universalIdentifier: VP_AMOUNT_FIELD_UID, type: FieldType.CURRENCY, name: 'amount', label: 'Amount', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: VP_METHOD_FIELD_UID, type: FieldType.SELECT, name: 'method', label: 'Method', icon: 'IconCreditCard', options: VENDOR_PAYMENT_METHOD_OPTIONS, isNullable: true },
    { universalIdentifier: VP_REFERENCE_FIELD_UID, type: FieldType.TEXT, name: 'referenceNumber', label: 'Reference number', icon: 'IconHash' },
    { universalIdentifier: VP_NOTES_FIELD_UID, type: FieldType.TEXT, name: 'notes', label: 'Notes', icon: 'IconNotes' },
  ],
});
