import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { TASK_PHASE_NAME_FIELD_UID } from 'src/constants/m4-identifiers';

/** The plan phase this task belongs to (e.g. "Installation"). */
export default defineField({
  universalIdentifier: TASK_PHASE_NAME_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  type: FieldType.TEXT,
  name: 'phaseName',
  label: 'Phase',
  description: 'Project plan phase this task belongs to',
  icon: 'IconTimelineEvent',
  isNullable: true,
});
