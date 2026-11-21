import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { PROPERTY_OBJECT_UID } from 'src/constants/m1-identifiers';
import {
  PROPERTY_SITE_VISITS_FIELD_UID,
  SITE_VISIT_OBJECT_UID,
  SITE_VISIT_PROPERTY_FIELD_UID,
} from 'src/constants/m2-identifiers';

/** Inverse: site visits at this property. */
export default defineField({
  universalIdentifier: PROPERTY_SITE_VISITS_FIELD_UID,
  objectUniversalIdentifier: PROPERTY_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'siteVisits',
  label: 'Site Visits',
  icon: 'IconHomeSearch',
  relationTargetObjectMetadataUniversalIdentifier: SITE_VISIT_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: SITE_VISIT_PROPERTY_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
