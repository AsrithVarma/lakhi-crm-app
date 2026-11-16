import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_WON_VALUE_FIELD_UID } from 'src/constants/m1-identifiers';

/** Final agreed value (INR) when the opportunity is Won. */
export default defineField({
  universalIdentifier: OPPORTUNITY_WON_VALUE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'wonValue',
  label: 'Won value',
  icon: 'IconCurrencyRupee',
  isNullable: true,
});
