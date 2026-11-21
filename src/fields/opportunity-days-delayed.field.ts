import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_DAYS_DELAYED_FIELD_UID } from 'src/constants/m4-identifiers';

/** Days the project is running past its planned handover date. */
export default defineField({
  universalIdentifier: OPPORTUNITY_DAYS_DELAYED_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.NUMBER,
  name: 'daysDelayed',
  label: 'Days delayed',
  description: 'Days past planned handover (drives health status)',
  icon: 'IconClockExclamation',
  isNullable: true,
});
