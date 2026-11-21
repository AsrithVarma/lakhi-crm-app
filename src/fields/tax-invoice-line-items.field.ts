import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  ILI_INVOICE_FIELD_UID,
  INVOICE_LINE_ITEM_OBJECT_UID,
  TAX_INVOICE_OBJECT_UID,
  TI_LINE_ITEMS_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** Inverse: line items on this invoice. */
export default defineField({
  universalIdentifier: TI_LINE_ITEMS_FIELD_UID,
  objectUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'lineItems',
  label: 'Line Items',
  icon: 'IconListDetails',
  relationTargetObjectMetadataUniversalIdentifier: INVOICE_LINE_ITEM_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: ILI_INVOICE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
