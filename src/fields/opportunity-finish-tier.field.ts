import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  FINISH_TIER_OPTIONS,
  OPPORTUNITY_FINISH_TIER_FIELD_UID,
} from 'src/constants/m1-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITY_FINISH_TIER_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'finishTier',
  label: 'Finish tier',
  description: 'Standard / Premium / Luxury finish level',
  icon: 'IconStars',
  options: FINISH_TIER_OPTIONS,
  isNullable: true,
});
