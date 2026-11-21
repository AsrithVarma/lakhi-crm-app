import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_SITE_VISITS_FIELD_UID,
  SITE_VISIT_OBJECT_UID,
  SITE_VISIT_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m2-identifiers';

/** The opportunity this site visit is for (many visits -> one opportunity). */
export default defineField({
  universalIdentifier: SITE_VISIT_OPPORTUNITY_FIELD_UID,
  objectUniversalIdentifier: SITE_VISIT_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Opportunity',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_SITE_VISITS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'opportunityId',
  },
});
