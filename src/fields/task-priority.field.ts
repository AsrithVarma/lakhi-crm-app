import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  TASK_PRIORITY_FIELD_UID,
  TASK_PRIORITY_OPTIONS,
  TaskPriority,
} from 'src/constants/m4-identifiers';

/** Task priority (Low → Urgent) for project execution tasks. */
export default defineField({
  universalIdentifier: TASK_PRIORITY_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  type: FieldType.SELECT,
  name: 'priority',
  label: 'Priority',
  icon: 'IconFlag3',
  options: TASK_PRIORITY_OPTIONS,
  defaultValue: `'${TaskPriority.MEDIUM}'`,
});
