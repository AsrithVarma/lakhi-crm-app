import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import { RATE_CARD_ITEM_OBJECT_UID } from 'src/constants/m2-identifiers';
import {
  QLI_RATE_CARD_ITEM_FIELD_UID,
  QUOTE_LINE_ITEM_OBJECT_UID,
  RATE_CARD_QUOTE_LINE_ITEMS_FIELD_UID,
} from 'src/constants/m2-quote-identifiers';

/** Optional source Rate Card Item this line was priced from. */
export default defineField({
  universalIdentifier: QLI_RATE_CARD_ITEM_FIELD_UID,
  objectUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'rateCardItem',
  label: 'Rate Card Item',
  icon: 'IconListNumbers',
  relationTargetObjectMetadataUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: RATE_CARD_QUOTE_LINE_ITEMS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'rateCardItemId',
  },
});
