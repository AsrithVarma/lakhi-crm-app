import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_FIRST_CALL_DUE_AT_FIELD_UID } from 'src/constants/m1-identifiers';

/** Deadline for the first outbound call, computed from the Call Policy SLA at lead creation. */
export default defineField({
  universalIdentifier: OPPORTUNITY_FIRST_CALL_DUE_AT_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'firstCallDueAt',
  label: 'First call due at',
  icon: 'IconClockHour4',
  isNullable: true,
});
