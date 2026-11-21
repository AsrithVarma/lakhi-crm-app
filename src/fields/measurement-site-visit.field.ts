import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  MEASUREMENT_OBJECT_UID,
  MEASUREMENT_SITE_VISIT_FIELD_UID,
  SITE_VISIT_MEASUREMENTS_FIELD_UID,
  SITE_VISIT_OBJECT_UID,
} from 'src/constants/m2-identifiers';

/** The site visit this measurement belongs to (many measurements -> one visit). */
export default defineField({
  universalIdentifier: MEASUREMENT_SITE_VISIT_FIELD_UID,
  objectUniversalIdentifier: MEASUREMENT_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'siteVisit',
  label: 'Site Visit',
  icon: 'IconHomeSearch',
  relationTargetObjectMetadataUniversalIdentifier: SITE_VISIT_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: SITE_VISIT_MEASUREMENTS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'siteVisitId',
  },
});
