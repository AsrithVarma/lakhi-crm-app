import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  CN_INVOICE_FIELD_UID,
  CREDIT_NOTE_OBJECT_UID,
  TAX_INVOICE_OBJECT_UID,
  TI_CREDIT_NOTES_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** The invoice this credit note is against. */
export default defineField({
  universalIdentifier: CN_INVOICE_FIELD_UID,
  objectUniversalIdentifier: CREDIT_NOTE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'taxInvoice',
  label: 'Tax Invoice',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: TI_CREDIT_NOTES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'taxInvoiceId',
  },
});
