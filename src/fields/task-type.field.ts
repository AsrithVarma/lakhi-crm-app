import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  PROJECT_TASK_TYPE_OPTIONS,
  TASK_TYPE_FIELD_UID,
} from 'src/constants/m4-identifiers';

/** Project task type (kick-off, measurement, installation, …). */
export default defineField({
  universalIdentifier: TASK_TYPE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  type: FieldType.SELECT,
  name: 'taskType',
  label: 'Task type',
  icon: 'IconCategory',
  options: PROJECT_TASK_TYPE_OPTIONS,
  isNullable: true,
});
