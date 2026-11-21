import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  QLI_QUOTE_FIELD_UID,
  QUOTE_LINE_ITEM_OBJECT_UID,
  QUOTE_LINE_ITEMS_FIELD_UID,
  QUOTE_OBJECT_UID,
} from 'src/constants/m2-quote-identifiers';

/** The quote this line belongs to (many lines -> one quote). */
export default defineField({
  universalIdentifier: QLI_QUOTE_FIELD_UID,
  objectUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'quote',
  label: 'Quote',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: QUOTE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: QUOTE_LINE_ITEMS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'quoteId',
  },
});
