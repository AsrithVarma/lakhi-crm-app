import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  PAYMENT_RECEIVED_OBJECT_UID,
  PR_INVOICE_FIELD_UID,
  TAX_INVOICE_OBJECT_UID,
  TI_PAYMENTS_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** The invoice this payment is applied to (optional — advances have none). */
export default defineField({
  universalIdentifier: PR_INVOICE_FIELD_UID,
  objectUniversalIdentifier: PAYMENT_RECEIVED_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'taxInvoice',
  label: 'Tax Invoice',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: TI_PAYMENTS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'taxInvoiceId',
  },
});
