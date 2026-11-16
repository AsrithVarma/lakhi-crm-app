import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  LOST_REASON_OPTIONS,
  OPPORTUNITY_LOST_REASON_FIELD_UID,
} from 'src/constants/m1-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITY_LOST_REASON_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'lostReason',
  label: 'Lost reason',
  description: 'Why a lead was lost (set when stage = Lost)',
  icon: 'IconThumbDown',
  options: LOST_REASON_OPTIONS,
  isNullable: true,
});
