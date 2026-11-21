import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  PROJECT_PLAN_PHASE_OBJECT_UID,
  PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  PPP_TEMPLATE_FIELD_UID,
  PPT_PHASES_FIELD_UID,
} from 'src/constants/m4-identifiers';

/** Inverse: the ordered phases in this plan template. */
export default defineField({
  universalIdentifier: PPT_PHASES_FIELD_UID,
  objectUniversalIdentifier: PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'phases',
  label: 'Phases',
  icon: 'IconTimelineEvent',
  relationTargetObjectMetadataUniversalIdentifier: PROJECT_PLAN_PHASE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PPP_TEMPLATE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
