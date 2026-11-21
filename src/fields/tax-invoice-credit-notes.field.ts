import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  CN_INVOICE_FIELD_UID,
  CREDIT_NOTE_OBJECT_UID,
  TAX_INVOICE_OBJECT_UID,
  TI_CREDIT_NOTES_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** Inverse: credit notes against this invoice. */
export default defineField({
  universalIdentifier: TI_CREDIT_NOTES_FIELD_UID,
  objectUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'creditNotes',
  label: 'Credit Notes',
  icon: 'IconReceiptRefund',
  relationTargetObjectMetadataUniversalIdentifier: CREDIT_NOTE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: CN_INVOICE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
