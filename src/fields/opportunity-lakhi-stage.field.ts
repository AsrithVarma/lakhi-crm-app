import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  LAKHI_STAGE_OPTIONS,
  LakhiStage,
  OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
} from 'src/constants/m1-identifiers';

/**
 * The Lakhi sales pipeline stage. One Opportunity carries a lead all the way to
 * project handover, so this single field drives the whole pipeline (kanban) and
 * the stage-change automations.
 */
export default defineField({
  universalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'lakhiStage',
  label: 'Lakhi stage',
  description: 'Lakhi sales pipeline stage (lead → project handover)',
  icon: 'IconProgressCheck',
  options: LAKHI_STAGE_OPTIONS,
  defaultValue: `'${LakhiStage.NEW_LEAD}'`,
});
