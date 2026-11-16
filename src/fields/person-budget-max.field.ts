import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { PERSON_BUDGET_MAX_FIELD_UID } from 'src/constants/m1-identifiers';

/** Upper end of the client's budget range (INR). */
export default defineField({
  universalIdentifier: PERSON_BUDGET_MAX_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'budgetMax',
  label: 'Budget (max)',
  icon: 'IconCurrencyRupee',
  isNullable: true,
});
