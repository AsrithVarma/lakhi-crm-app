import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_RECEIVED_TOTAL_FIELD_UID } from 'src/constants/m3-identifiers';

/** Total payment received on this project (INR); maintained from payments. */
export default defineField({
  universalIdentifier: OPPORTUNITY_RECEIVED_TOTAL_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'receivedTotal',
  label: 'Received total',
  icon: 'IconCash',
  isNullable: true,
});
