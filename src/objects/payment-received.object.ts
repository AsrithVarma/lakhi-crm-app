import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_RECEIVED_OBJECT_UID,
  PR_AMOUNT_FIELD_UID,
  PR_DATE_FIELD_UID,
  PR_METHOD_FIELD_UID,
  PR_NAME_FIELD_UID,
  PR_NOTES_FIELD_UID,
  PR_REFERENCE_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** A payment received from a client (advance or against an invoice). */
export default defineObject({
  universalIdentifier: PAYMENT_RECEIVED_OBJECT_UID,
  nameSingular: 'paymentReceived',
  namePlural: 'paymentsReceived',
  labelSingular: 'Payment Received',
  labelPlural: 'Payments Received',
  description: 'A payment received from a client',
  icon: 'IconCash',
  labelIdentifierFieldMetadataUniversalIdentifier: PR_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: PR_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Reference', description: 'e.g. "Booking advance - Sharma"', icon: 'IconAbc' },
    { universalIdentifier: PR_DATE_FIELD_UID, type: FieldType.DATE_TIME, name: 'paymentDate', label: 'Payment date', icon: 'IconCalendarEvent', isNullable: true },
    { universalIdentifier: PR_AMOUNT_FIELD_UID, type: FieldType.CURRENCY, name: 'amount', label: 'Amount', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: PR_METHOD_FIELD_UID, type: FieldType.SELECT, name: 'method', label: 'Method', icon: 'IconCreditCard', options: PAYMENT_METHOD_OPTIONS, isNullable: true },
    { universalIdentifier: PR_REFERENCE_FIELD_UID, type: FieldType.TEXT, name: 'referenceNumber', label: 'Reference number', description: 'UTR / cheque / txn id', icon: 'IconHash' },
    { universalIdentifier: PR_NOTES_FIELD_UID, type: FieldType.TEXT, name: 'notes', label: 'Notes', icon: 'IconNotes' },
  ],
});
