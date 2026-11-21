import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_COST_TOTAL_FIELD_UID } from 'src/constants/m3-identifiers';

/** Total cost on this project (INR) — finance-only; maintained from vendor bills. */
export default defineField({
  universalIdentifier: OPPORTUNITY_COST_TOTAL_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'costTotal',
  label: 'Cost total',
  icon: 'IconReceipt2',
  isNullable: true,
});
