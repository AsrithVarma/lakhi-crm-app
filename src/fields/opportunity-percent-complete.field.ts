import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_PERCENT_COMPLETE_FIELD_UID } from 'src/constants/m4-identifiers';

/** Project completion (% of plan tasks done). Rolled up by automation (deferred). */
export default defineField({
  universalIdentifier: OPPORTUNITY_PERCENT_COMPLETE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.NUMBER,
  name: 'percentComplete',
  label: '% complete',
  description: 'Share of project plan tasks completed',
  icon: 'IconPercentage',
  isNullable: true,
});
