import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { RATE_CARD_ITEM_OBJECT_UID } from 'src/constants/m2-identifiers';
import {
  QLI_RATE_CARD_ITEM_FIELD_UID,
  QUOTE_LINE_ITEM_OBJECT_UID,
  RATE_CARD_QUOTE_LINE_ITEMS_FIELD_UID,
} from 'src/constants/m2-quote-identifiers';

/** Inverse: quote lines priced from this rate card item. */
export default defineField({
  universalIdentifier: RATE_CARD_QUOTE_LINE_ITEMS_FIELD_UID,
  objectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'quoteLineItems',
  label: 'Quote Line Items',
  icon: 'IconListDetails',
  relationTargetObjectMetadataUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: QLI_RATE_CARD_ITEM_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
