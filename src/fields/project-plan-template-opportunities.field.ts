import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_PLAN_TEMPLATE_FIELD_UID,
  PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  PPT_OPPORTUNITIES_FIELD_UID,
} from 'src/constants/m4-identifiers';

/** Inverse: projects (opportunities) built from this plan template. */
export default defineField({
  universalIdentifier: PPT_OPPORTUNITIES_FIELD_UID,
  objectUniversalIdentifier: PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'opportunities',
  label: 'Opportunities',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_PLAN_TEMPLATE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
