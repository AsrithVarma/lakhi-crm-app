import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewSortDirection,
  ViewType,
} from 'twenty-sdk/define';

import {
  TASK_PHASE_NAME_FIELD_UID,
  TASK_PRIORITY_FIELD_UID,
  TASK_TYPE_FIELD_UID,
  TASK_VENDOR_FIELD_UID,
} from 'src/constants/m4-identifiers';

const TASK = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task;

/** Project tasks by phase and priority, soonest due first. */
export default defineView({
  universalIdentifier: '526bb0bf-97f5-49da-913b-3659c30ba6f2',
  name: 'Project tasks',
  objectUniversalIdentifier: TASK.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconChecklist',
  position: 1,
  fields: [
    { universalIdentifier: '7d829cbb-2a71-4d8f-9fc9-f2850f64e79e', fieldMetadataUniversalIdentifier: TASK.fields.title.universalIdentifier, position: 0, isVisible: true, size: 220 },
    { universalIdentifier: '926c57f8-eebf-4646-9ed8-c23c6042c2a3', fieldMetadataUniversalIdentifier: TASK_PHASE_NAME_FIELD_UID, position: 1, isVisible: true, size: 160 },
    { universalIdentifier: '857f6847-2595-419b-aa58-f08a900a7fae', fieldMetadataUniversalIdentifier: TASK_TYPE_FIELD_UID, position: 2, isVisible: true, size: 150 },
    { universalIdentifier: 'fb37ff21-d60d-4895-975a-b2ea3c07d2b8', fieldMetadataUniversalIdentifier: TASK_PRIORITY_FIELD_UID, position: 3, isVisible: true, size: 120 },
    { universalIdentifier: 'ce87b994-fac7-46a8-8a80-87a7dad19c5b', fieldMetadataUniversalIdentifier: TASK.fields.dueAt.universalIdentifier, position: 4, isVisible: true, size: 150 },
    { universalIdentifier: 'f1398819-d9fe-4353-9bae-cb27479da7cf', fieldMetadataUniversalIdentifier: TASK.fields.status.universalIdentifier, position: 5, isVisible: true, size: 130 },
    { universalIdentifier: '7ee697d8-94a1-40f1-bc82-6e0e586cd5dd', fieldMetadataUniversalIdentifier: TASK.fields.assignee.universalIdentifier, position: 6, isVisible: true, size: 160 },
    { universalIdentifier: '8a1a6f24-86d1-46f4-bf2b-7d433d873124', fieldMetadataUniversalIdentifier: TASK_VENDOR_FIELD_UID, position: 7, isVisible: true, size: 160 },
  ],
  sorts: [
    {
      universalIdentifier: 'b146b1d6-eb22-4eb9-9a61-6f65499d7a82',
      fieldMetadataUniversalIdentifier: TASK.fields.dueAt.universalIdentifier,
      direction: ViewSortDirection.ASC,
    },
  ],
});
