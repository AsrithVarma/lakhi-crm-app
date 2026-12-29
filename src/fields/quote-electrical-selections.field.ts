import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { QUOTE_OBJECT_UID } from 'src/constants/m2-quote-identifiers';
import {
  ELEC_QUOTE_FIELD_UID,
  ELECTRICAL_SELECTION_OBJECT_UID,
  QUOTE_ELECTRICAL_SELECTIONS_FIELD_UID,
} from 'src/constants/m2-selection-identifiers';

/** Inverse: electrical selections on this quote. */
export default defineField({
  universalIdentifier: QUOTE_ELECTRICAL_SELECTIONS_FIELD_UID,
  objectUniversalIdentifier: QUOTE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'electricalSelections',
  label: 'Electrical Selections',
  icon: 'IconBulb',
  relationTargetObjectMetadataUniversalIdentifier: ELECTRICAL_SELECTION_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: ELEC_QUOTE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
