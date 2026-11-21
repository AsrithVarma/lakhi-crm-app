import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  MILESTONE_TEMPLATE_LINE_OBJECT_UID,
  MILESTONE_TEMPLATE_OBJECT_UID,
  MT_LINES_FIELD_UID,
  MTL_TEMPLATE_FIELD_UID,
} from 'src/constants/m2-milestone-identifiers';

/** Inverse: the ordered milestone lines in this template. */
export default defineField({
  universalIdentifier: MT_LINES_FIELD_UID,
  objectUniversalIdentifier: MILESTONE_TEMPLATE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'lines',
  label: 'Lines',
  icon: 'IconListCheck',
  relationTargetObjectMetadataUniversalIdentifier: MILESTONE_TEMPLATE_LINE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: MTL_TEMPLATE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
