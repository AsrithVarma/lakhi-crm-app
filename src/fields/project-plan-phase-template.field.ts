import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  PROJECT_PLAN_PHASE_OBJECT_UID,
  PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  PPP_TEMPLATE_FIELD_UID,
  PPT_PHASES_FIELD_UID,
} from 'src/constants/m4-identifiers';

/** The template this phase belongs to (many phases -> one template). */
export default defineField({
  universalIdentifier: PPP_TEMPLATE_FIELD_UID,
  objectUniversalIdentifier: PROJECT_PLAN_PHASE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'projectPlanTemplate',
  label: 'Project Plan Template',
  icon: 'IconRoadSign',
  relationTargetObjectMetadataUniversalIdentifier: PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PPT_PHASES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'projectPlanTemplateId',
  },
});
