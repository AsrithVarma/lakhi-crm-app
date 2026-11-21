import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  OPPORTUNITY_HEALTH_STATUS_FIELD_UID,
  PROJECT_HEALTH_STATUS_OPTIONS,
  ProjectHealthStatus,
} from 'src/constants/m4-identifiers';

/** Project health: On track / At risk / Delayed. Set by automation (deferred). */
export default defineField({
  universalIdentifier: OPPORTUNITY_HEALTH_STATUS_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'healthStatus',
  label: 'Health status',
  description: 'Project health (On track / At risk / Delayed)',
  icon: 'IconHeartbeat',
  options: PROJECT_HEALTH_STATUS_OPTIONS,
  defaultValue: `'${ProjectHealthStatus.ON_TRACK}'`,
});
