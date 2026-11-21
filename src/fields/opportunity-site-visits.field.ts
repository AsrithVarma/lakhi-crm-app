import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_SITE_VISITS_FIELD_UID,
  SITE_VISIT_OBJECT_UID,
  SITE_VISIT_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m2-identifiers';

/** Inverse: site visits for this opportunity. */
export default defineField({
  universalIdentifier: OPPORTUNITY_SITE_VISITS_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'siteVisits',
  label: 'Site Visits',
  icon: 'IconHomeSearch',
  relationTargetObjectMetadataUniversalIdentifier: SITE_VISIT_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: SITE_VISIT_OPPORTUNITY_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
