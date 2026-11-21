import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  QLI_QUOTE_FIELD_UID,
  QUOTE_LINE_ITEM_OBJECT_UID,
  QUOTE_LINE_ITEMS_FIELD_UID,
  QUOTE_OBJECT_UID,
} from 'src/constants/m2-quote-identifiers';

/** Inverse: line items on this quote. */
export default defineField({
  universalIdentifier: QUOTE_LINE_ITEMS_FIELD_UID,
  objectUniversalIdentifier: QUOTE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'lineItems',
  label: 'Line Items',
  icon: 'IconListDetails',
  relationTargetObjectMetadataUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: QLI_QUOTE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
