import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_QUOTED_VALUE_FIELD_UID } from 'src/constants/m1-identifiers';

/** Latest quoted value (INR). Won value is captured separately on close. */
export default defineField({
  universalIdentifier: OPPORTUNITY_QUOTED_VALUE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'quotedValue',
  label: 'Quoted value',
  icon: 'IconCurrencyRupee',
  isNullable: true,
});
