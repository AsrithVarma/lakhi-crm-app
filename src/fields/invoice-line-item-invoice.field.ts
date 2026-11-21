import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  ILI_INVOICE_FIELD_UID,
  INVOICE_LINE_ITEM_OBJECT_UID,
  TAX_INVOICE_OBJECT_UID,
  TI_LINE_ITEMS_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** The invoice this line belongs to (many lines -> one invoice). */
export default defineField({
  universalIdentifier: ILI_INVOICE_FIELD_UID,
  objectUniversalIdentifier: INVOICE_LINE_ITEM_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'taxInvoice',
  label: 'Tax Invoice',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: TI_LINE_ITEMS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'taxInvoiceId',
  },
});
