import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  MILESTONE_TEMPLATE_LINE_OBJECT_UID,
  MILESTONE_TEMPLATE_OBJECT_UID,
  MT_LINES_FIELD_UID,
  MTL_TEMPLATE_FIELD_UID,
} from 'src/constants/m2-milestone-identifiers';

/** The template this line belongs to (many lines -> one template). */
export default defineField({
  universalIdentifier: MTL_TEMPLATE_FIELD_UID,
  objectUniversalIdentifier: MILESTONE_TEMPLATE_LINE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'milestoneTemplate',
  label: 'Milestone Template',
  icon: 'IconTemplate',
  relationTargetObjectMetadataUniversalIdentifier: MILESTONE_TEMPLATE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: MT_LINES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'milestoneTemplateId',
  },
});
