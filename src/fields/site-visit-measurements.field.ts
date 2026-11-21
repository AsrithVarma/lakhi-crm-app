import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  MEASUREMENT_OBJECT_UID,
  MEASUREMENT_SITE_VISIT_FIELD_UID,
  SITE_VISIT_MEASUREMENTS_FIELD_UID,
  SITE_VISIT_OBJECT_UID,
} from 'src/constants/m2-identifiers';

/** Inverse: measurements captured on this visit. */
export default defineField({
  universalIdentifier: SITE_VISIT_MEASUREMENTS_FIELD_UID,
  objectUniversalIdentifier: SITE_VISIT_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'measurements',
  label: 'Measurements',
  icon: 'IconRuler',
  relationTargetObjectMetadataUniversalIdentifier: MEASUREMENT_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: MEASUREMENT_SITE_VISIT_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
