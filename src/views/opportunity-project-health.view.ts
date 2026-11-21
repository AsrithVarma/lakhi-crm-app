import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewSortDirection,
  ViewType,
} from 'twenty-sdk/define';

import { OPPORTUNITY_LAKHI_STAGE_FIELD_UID } from 'src/constants/m1-identifiers';
import {
  OPPORTUNITY_CURRENT_PHASE_FIELD_UID,
  OPPORTUNITY_DAYS_DELAYED_FIELD_UID,
  OPPORTUNITY_HEALTH_STATUS_FIELD_UID,
  OPPORTUNITY_PERCENT_COMPLETE_FIELD_UID,
  OPPORTUNITY_PLANNED_HANDOVER_FIELD_UID,
} from 'src/constants/m4-identifiers';

const OPP = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity;

/** Live project health — most delayed first. */
export default defineView({
  universalIdentifier: '94cc65b0-05bb-4de8-b760-991fd9ffe998',
  name: 'Project health',
  objectUniversalIdentifier: OPP.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconHeartbeat',
  position: 3,
  fields: [
    { universalIdentifier: '224a3388-5102-493a-a3c2-c32c7826b210', fieldMetadataUniversalIdentifier: OPP.fields.name.universalIdentifier, position: 0, isVisible: true, size: 200 },
    { universalIdentifier: '01ff33e7-4095-4ed5-a151-09cf73f576aa', fieldMetadataUniversalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID, position: 1, isVisible: true, size: 150 },
    { universalIdentifier: 'e1a36c8f-2161-4a42-8305-67e643e646cb', fieldMetadataUniversalIdentifier: OPPORTUNITY_HEALTH_STATUS_FIELD_UID, position: 2, isVisible: true, size: 130 },
    { universalIdentifier: 'e7af9a14-e1e7-49f3-947c-2a93cec59ed7', fieldMetadataUniversalIdentifier: OPPORTUNITY_CURRENT_PHASE_FIELD_UID, position: 3, isVisible: true, size: 160 },
    { universalIdentifier: '444b562b-7f62-4a16-b881-2772b32c70ea', fieldMetadataUniversalIdentifier: OPPORTUNITY_PERCENT_COMPLETE_FIELD_UID, position: 4, isVisible: true, size: 120 },
    { universalIdentifier: '28c53da2-2ea4-455f-a376-807e3d1d7e6f', fieldMetadataUniversalIdentifier: OPPORTUNITY_DAYS_DELAYED_FIELD_UID, position: 5, isVisible: true, size: 120 },
    { universalIdentifier: '4db07d96-518f-4f00-ab78-a6d94950cfc6', fieldMetadataUniversalIdentifier: OPPORTUNITY_PLANNED_HANDOVER_FIELD_UID, position: 6, isVisible: true, size: 160 },
  ],
  sorts: [
    {
      universalIdentifier: '2d19b224-fe15-4f74-9ecb-e41a124850c7',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_DAYS_DELAYED_FIELD_UID,
      direction: ViewSortDirection.DESC,
    },
  ],
});
