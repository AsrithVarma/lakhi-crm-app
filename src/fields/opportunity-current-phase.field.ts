import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_CURRENT_PHASE_FIELD_UID } from 'src/constants/m4-identifiers';

/** The project's current execution phase (set from the live plan task). */
export default defineField({
  universalIdentifier: OPPORTUNITY_CURRENT_PHASE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.TEXT,
  name: 'currentPhase',
  label: 'Current phase',
  description: 'Current execution phase (e.g. "Installation")',
  icon: 'IconTimelineEvent',
  isNullable: true,
});
