import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  PLAN_PROJECT_TYPE_OPTIONS,
  PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  PPT_DESCRIPTION_FIELD_UID,
  PPT_DURATION_DAYS_FIELD_UID,
  PPT_IS_ACTIVE_FIELD_UID,
  PPT_NAME_FIELD_UID,
  PPT_PROJECT_TYPE_FIELD_UID,
} from 'src/constants/m4-identifiers';

/**
 * Project Plan Template — a named, reusable project plan (e.g. "Standard 30-day
 * full home", "Kitchen only 15-day"). Its ordered phases are used to build the
 * per-project task plan when an Opportunity is Won. Business rule = data.
 */
export default defineObject({
  universalIdentifier: PROJECT_PLAN_TEMPLATE_OBJECT_UID,
  nameSingular: 'projectPlanTemplate',
  namePlural: 'projectPlanTemplates',
  labelSingular: 'Project Plan Template',
  labelPlural: 'Project Plan Templates',
  description: 'A reusable project plan (phases, durations, owners) by project type',
  icon: 'IconRoadSign',
  labelIdentifierFieldMetadataUniversalIdentifier: PPT_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: PPT_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', description: 'e.g. "Standard 30-day full home"', icon: 'IconAbc' },
    { universalIdentifier: PPT_PROJECT_TYPE_FIELD_UID, type: FieldType.SELECT, name: 'projectType', label: 'Project type', icon: 'IconHome', options: PLAN_PROJECT_TYPE_OPTIONS, isNullable: true },
    { universalIdentifier: PPT_DURATION_DAYS_FIELD_UID, type: FieldType.NUMBER, name: 'durationDays', label: 'Duration (days)', description: 'Target handover from kick-off', icon: 'IconCalendarStats', isNullable: true },
    { universalIdentifier: PPT_DESCRIPTION_FIELD_UID, type: FieldType.TEXT, name: 'description', label: 'Description', icon: 'IconFileDescription', isNullable: true },
    { universalIdentifier: PPT_IS_ACTIVE_FIELD_UID, type: FieldType.BOOLEAN, name: 'isActive', label: 'Active', icon: 'IconToggleRight', defaultValue: true },
  ],
});
