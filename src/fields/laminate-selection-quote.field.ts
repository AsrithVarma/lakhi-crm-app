import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

import { QUOTE_OBJECT_UID } from 'src/constants/m2-quote-identifiers';
import {
  LAM_QUOTE_FIELD_UID,
  LAMINATE_SELECTION_OBJECT_UID,
  QUOTE_LAMINATE_SELECTIONS_FIELD_UID,
} from 'src/constants/m2-selection-identifiers';

/** The quote this laminate selection belongs to (many selections -> one quote). */
export default defineField({
  universalIdentifier: LAM_QUOTE_FIELD_UID,
  objectUniversalIdentifier: LAMINATE_SELECTION_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'quote',
  label: 'Quote',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: QUOTE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: QUOTE_LAMINATE_SELECTIONS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'quoteId',
  },
});
