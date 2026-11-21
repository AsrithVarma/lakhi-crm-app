import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_PLAN_TEMPLATE_FIELD_UID,
  PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  PPT_OPPORTUNITIES_FIELD_UID,
} from 'src/constants/m4-identifiers';

/** The plan template this project follows (many opportunities -> one template). */
export default defineField({
  universalIdentifier: OPPORTUNITY_PLAN_TEMPLATE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'projectPlanTemplate',
  label: 'Project Plan Template',
  icon: 'IconRoadSign',
  relationTargetObjectMetadataUniversalIdentifier: PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PPT_OPPORTUNITIES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'projectPlanTemplateId',
  },
});
