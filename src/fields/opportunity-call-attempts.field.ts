import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_CALL_ATTEMPTS_FIELD_UID } from 'src/constants/m1-identifiers';

/** Running count of outbound call attempts; the call-policy automation reads/updates it. */
export default defineField({
  universalIdentifier: OPPORTUNITY_CALL_ATTEMPTS_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.NUMBER,
  name: 'callAttempts',
  label: 'Call attempts',
  icon: 'IconPhoneCall',
  defaultValue: 0,
});
