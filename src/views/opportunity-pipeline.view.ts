import { defineView, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS, ViewType } from 'twenty-sdk/define';

import {
  LAKHI_STAGE_OPTIONS,
  OPPORTUNITY_FIRST_CALL_DUE_AT_FIELD_UID,
  OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
  OPPORTUNITY_PROPERTY_FIELD_UID,
  OPPORTUNITY_QUOTED_VALUE_FIELD_UID,
  OPPORTUNITY_SCOPE_TAGS_FIELD_UID,
} from 'src/constants/m1-identifiers';

/** The Lakhi sales pipeline as a kanban board, grouped by lakhiStage. */
const GROUP_IDS = [
  '9100ae18-451e-42ad-a9d0-30c71c86d3b7',
  '1aed4b73-3865-4fc4-905c-c11726c0be5b',
  '3b7d69a4-daf4-4c34-8195-f0dcd6091155',
  '551019f7-71b9-40a1-ad4a-52b2d1d45b1f',
  'd9505928-ccac-40fc-968b-4235c4728d4d',
  '2977a23e-d840-40b0-a05b-994ad595d005',
  '5fa427b8-a50c-4a07-bc83-c9e2566a4384',
  '34e47f72-b99b-42f6-9b76-f8963a5c67ca',
  '669dbcf3-dca2-4a99-807a-9e0730575760',
  '85a741c5-1316-4f5a-aabf-aef09caa14e1',
  'f350ee3b-2e9e-4018-b835-b376b4b50e18',
  'a1f324f8-8069-4458-a20f-66c5ea8c13a8',
];

export default defineView({
  universalIdentifier: '08cd84ae-1355-4126-b5d2-aae9a838fc1c',
  name: 'Lakhi Pipeline',
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: ViewType.KANBAN,
  icon: 'IconLayoutKanban',
  position: 0,
  mainGroupByFieldMetadataUniversalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
  fields: [
    { universalIdentifier: '7d829cf8-4cbe-449d-9424-fe7983556da5', fieldMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.fields.name.universalIdentifier, position: 0, isVisible: true, size: 200 },
    { universalIdentifier: '6b91362d-db37-4be4-a729-cdf87b18eaf0', fieldMetadataUniversalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID, position: 1, isVisible: true, size: 150 },
    { universalIdentifier: '43604375-e8f4-429a-8941-d782f3eda87f', fieldMetadataUniversalIdentifier: OPPORTUNITY_SCOPE_TAGS_FIELD_UID, position: 2, isVisible: true, size: 180 },
    { universalIdentifier: '7194d76c-84bd-4e64-b422-7c857b9d7915', fieldMetadataUniversalIdentifier: OPPORTUNITY_QUOTED_VALUE_FIELD_UID, position: 3, isVisible: true, size: 150 },
    { universalIdentifier: '60efd59a-6eac-46bb-9944-824277da99d5', fieldMetadataUniversalIdentifier: OPPORTUNITY_PROPERTY_FIELD_UID, position: 4, isVisible: true, size: 180 },
    { universalIdentifier: '9859124f-0173-4ec6-a51d-ea3e63eac181', fieldMetadataUniversalIdentifier: OPPORTUNITY_FIRST_CALL_DUE_AT_FIELD_UID, position: 5, isVisible: true, size: 160 },
  ],
  groups: LAKHI_STAGE_OPTIONS.map((option, index) => ({
    universalIdentifier: GROUP_IDS[index],
    fieldValue: option.value,
    position: index,
    isVisible: true,
  })),
});
