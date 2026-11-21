import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { TASK_ESCALATED_AT_FIELD_UID } from 'src/constants/m4-identifiers';

/** When this task was escalated for being overdue (set by automation, deferred). */
export default defineField({
  universalIdentifier: TASK_ESCALATED_AT_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'escalatedAt',
  label: 'Escalated at',
  description: 'When this overdue task was escalated',
  icon: 'IconAlertTriangle',
  isNullable: true,
});
