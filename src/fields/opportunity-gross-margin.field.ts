import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_GROSS_MARGIN_FIELD_UID } from 'src/constants/m3-identifiers';

/** Gross margin on this project (INR) = value - cost — finance-only. */
export default defineField({
  universalIdentifier: OPPORTUNITY_GROSS_MARGIN_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'grossMargin',
  label: 'Gross margin',
  icon: 'IconTrendingUp',
  isNullable: true,
});
