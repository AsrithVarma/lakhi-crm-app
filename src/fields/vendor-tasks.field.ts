import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { TASK_VENDOR_FIELD_UID, VENDOR_TASKS_FIELD_UID } from 'src/constants/m4-identifiers';
import { VENDOR_OBJECT_UID } from 'src/constants/m3-vendor-identifiers';

/** Inverse: project tasks assigned to this vendor. */
export default defineField({
  universalIdentifier: VENDOR_TASKS_FIELD_UID,
  objectUniversalIdentifier: VENDOR_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'tasks',
  label: 'Tasks',
  icon: 'IconChecklist',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: TASK_VENDOR_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
