import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { QUOTE_OBJECT_UID } from 'src/constants/m2-quote-identifiers';
import {
  LAM_QUOTE_FIELD_UID,
  LAMINATE_SELECTION_OBJECT_UID,
  QUOTE_LAMINATE_SELECTIONS_FIELD_UID,
} from 'src/constants/m2-selection-identifiers';

/** Inverse: laminate selections on this quote. */
export default defineField({
  universalIdentifier: QUOTE_LAMINATE_SELECTIONS_FIELD_UID,
  objectUniversalIdentifier: QUOTE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'laminateSelections',
  label: 'Laminate Selections',
  icon: 'IconColorSwatch',
  relationTargetObjectMetadataUniversalIdentifier: LAMINATE_SELECTION_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: LAM_QUOTE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
