import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
} from 'twenty-sdk/define';

import {
  TASK_ESCALATED_AT_FIELD_UID,
  TASK_PHASE_NAME_FIELD_UID,
  TASK_PRIORITY_FIELD_UID,
} from 'src/constants/m4-identifiers';

const TASK = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task;

/** Escalated overdue project tasks — most recently escalated first. */
export default defineView({
  universalIdentifier: '63d0930d-374c-4b36-8f6b-4718ffb5d77e',
  name: 'Overdue & escalated',
  objectUniversalIdentifier: TASK.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconAlertTriangle',
  position: 2,
  fields: [
    { universalIdentifier: '0ba444c8-8cd0-4188-8bd0-d99cc7ab84b7', fieldMetadataUniversalIdentifier: TASK.fields.title.universalIdentifier, position: 0, isVisible: true, size: 240 },
    { universalIdentifier: '4e5a03e2-0f59-4bf5-bada-a9ad4480e74c', fieldMetadataUniversalIdentifier: TASK_PHASE_NAME_FIELD_UID, position: 1, isVisible: true, size: 160 },
    { universalIdentifier: '9f238c25-d87a-486b-a409-5ca150a09b01', fieldMetadataUniversalIdentifier: TASK_PRIORITY_FIELD_UID, position: 2, isVisible: true, size: 110 },
    { universalIdentifier: '698b8863-5730-4130-90c6-c715f33817a7', fieldMetadataUniversalIdentifier: TASK.fields.dueAt.universalIdentifier, position: 3, isVisible: true, size: 150 },
    { universalIdentifier: '08cc30af-0613-4f09-950c-f71706041c45', fieldMetadataUniversalIdentifier: TASK_ESCALATED_AT_FIELD_UID, position: 4, isVisible: true, size: 160 },
    { universalIdentifier: 'b973987f-0a26-4eba-8d49-3be2d627240a', fieldMetadataUniversalIdentifier: TASK.fields.status.universalIdentifier, position: 5, isVisible: true, size: 130 },
    { universalIdentifier: '77149084-dc12-4c5b-96c9-6166113d859a', fieldMetadataUniversalIdentifier: TASK.fields.assignee.universalIdentifier, position: 6, isVisible: true, size: 160 },
  ],
  filters: [
    {
      universalIdentifier: '96a86b47-1987-4edb-976e-4e45f9deb6d1',
      fieldMetadataUniversalIdentifier: TASK_ESCALATED_AT_FIELD_UID,
      operand: ViewFilterOperand.IS_NOT_EMPTY,
      value: '',
    },
  ],
  sorts: [
    {
      universalIdentifier: '4f2384c4-17d0-416d-aac4-fa54f9a6e0d7',
      fieldMetadataUniversalIdentifier: TASK_ESCALATED_AT_FIELD_UID,
      direction: ViewSortDirection.DESC,
    },
  ],
});
