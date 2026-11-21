import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_PLANNED_HANDOVER_FIELD_UID } from 'src/constants/m4-identifiers';

/** Planned handover date (kick-off + plan duration). */
export default defineField({
  universalIdentifier: OPPORTUNITY_PLANNED_HANDOVER_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'plannedHandoverDate',
  label: 'Planned handover',
  description: 'Target handover (kick-off + plan duration)',
  icon: 'IconCalendarCheck',
  isNullable: true,
});
