import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_WON_AT_FIELD_UID } from 'src/constants/m5-automation-identifiers';

/** When the opportunity was won. Stamped by quote-accepted on the Won
 *  transition; used by the KPI engine to attribute revenue/wins to a period. */
export default defineField({
  universalIdentifier: OPPORTUNITY_WON_AT_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'wonAt',
  label: 'Won at',
  icon: 'IconTrophy',
  isNullable: true,
});
