import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  PHP_AT_RISK_WINDOW_DAYS_FIELD_UID,
  PHP_DELAYED_THRESHOLD_DAYS_FIELD_UID,
  PHP_IS_ACTIVE_FIELD_UID,
  PHP_NAME_FIELD_UID,
  PROJECT_HEALTH_POLICY_OBJECT_UID,
} from 'src/constants/m4-identifiers';

/**
 * Lakhi Settings — Project Health Policy. The thresholds that decide project
 * health (On track / At risk / Delayed) live here AS DATA so Owner/Admin can
 * tune them without a developer. The M4 health roll-up functions
 * (project-health-on-task-change, project-health-daily) read the active record
 * at run time. Defaults are the date-based working rule:
 *   - Delayed  : more than `delayedGraceDays` past planned handover (and < 100%).
 *   - At risk  : handover is within `atRiskWindowDays` (and not yet delayed/done).
 *   - On track : otherwise.
 */
export default defineObject({
  universalIdentifier: PROJECT_HEALTH_POLICY_OBJECT_UID,
  nameSingular: 'projectHealthPolicy',
  namePlural: 'projectHealthPolicies',
  labelSingular: 'Project Health Policy',
  labelPlural: 'Project Health Policies',
  description: 'Thresholds (at-risk window, delayed grace) read by the project health roll-up at run time',
  icon: 'IconHeartbeat',
  labelIdentifierFieldMetadataUniversalIdentifier: PHP_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: PHP_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Policy name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: PHP_AT_RISK_WINDOW_DAYS_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'atRiskWindowDays',
      label: 'At-risk window (days before handover)',
      description: 'Flag At risk when planned handover is within this many days and work is not finished',
      icon: 'IconAlertTriangle',
      defaultValue: 5,
    },
    {
      universalIdentifier: PHP_DELAYED_THRESHOLD_DAYS_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'delayedGraceDays',
      label: 'Delayed grace (days past handover)',
      description: 'Flag Delayed only once the project is more than this many days past planned handover (0 = the day after)',
      icon: 'IconClockExclamation',
      defaultValue: 0,
    },
    {
      universalIdentifier: PHP_IS_ACTIVE_FIELD_UID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      description: 'The health roll-up uses the active policy',
      icon: 'IconCircleCheck',
      defaultValue: true,
    },
  ],
});
