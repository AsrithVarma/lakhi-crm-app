import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { PERSON_BUDGET_MIN_FIELD_UID } from 'src/constants/m1-identifiers';

/** Lower end of the client's budget range (INR). */
export default defineField({
  universalIdentifier: PERSON_BUDGET_MIN_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'budgetMin',
  label: 'Budget (min)',
  icon: 'IconCurrencyRupee',
  isNullable: true,
});
