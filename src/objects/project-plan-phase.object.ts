import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  PHASE_OWNER_ROLE_OPTIONS,
  PROJECT_PLAN_PHASE_OBJECT_UID,
  PPP_CHECKLIST_FIELD_UID,
  PPP_DAY_END_FIELD_UID,
  PPP_DAY_START_FIELD_UID,
  PPP_NAME_FIELD_UID,
  PPP_OWNER_ROLE_FIELD_UID,
  PPP_SEQUENCE_FIELD_UID,
} from 'src/constants/m4-identifiers';

/**
 * Project Plan Phase — one ordered phase inside a Project Plan Template
 * (name, day offsets from kick-off, owning role, checklist). On Won these
 * become the project's tasks with due dates = kick-off + dayEnd.
 */
export default defineObject({
  universalIdentifier: PROJECT_PLAN_PHASE_OBJECT_UID,
  nameSingular: 'projectPlanPhase',
  namePlural: 'projectPlanPhases',
  labelSingular: 'Project Plan Phase',
  labelPlural: 'Project Plan Phases',
  description: 'A phase (day range, owner role, checklist) inside a plan template',
  icon: 'IconTimelineEvent',
  labelIdentifierFieldMetadataUniversalIdentifier: PPP_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: PPP_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', description: 'e.g. "Final measurements & design sign-off"', icon: 'IconAbc' },
    { universalIdentifier: PPP_DAY_START_FIELD_UID, type: FieldType.NUMBER, name: 'dayStart', label: 'Day start', description: 'Days from kick-off (day 0)', icon: 'IconCalendarPlus', isNullable: true },
    { universalIdentifier: PPP_DAY_END_FIELD_UID, type: FieldType.NUMBER, name: 'dayEnd', label: 'Day end', description: 'Days from kick-off (drives task due date)', icon: 'IconCalendarDue', isNullable: true },
    { universalIdentifier: PPP_OWNER_ROLE_FIELD_UID, type: FieldType.SELECT, name: 'ownerRole', label: 'Owner role', icon: 'IconUserCog', options: PHASE_OWNER_ROLE_OPTIONS, isNullable: true },
    { universalIdentifier: PPP_CHECKLIST_FIELD_UID, type: FieldType.TEXT, name: 'checklist', label: 'Checklist', description: 'What this phase must deliver', icon: 'IconListCheck', isNullable: true },
    { universalIdentifier: PPP_SEQUENCE_FIELD_UID, type: FieldType.NUMBER, name: 'sequence', label: 'Sequence', icon: 'IconSortAscendingNumbers', isNullable: true },
  ],
});
