import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  PHP_AT_RISK_WINDOW_DAYS_FIELD_UID,
  PHP_DELAYED_THRESHOLD_DAYS_FIELD_UID,
  PHP_ESCALATE_AFTER_DAYS_FIELD_UID,
  PHP_IS_ACTIVE_FIELD_UID,
  PHP_NAME_FIELD_UID,
  PHP_REMINDER_AFTER_DAYS_FIELD_UID,
  PROJECT_HEALTH_POLICY_OBJECT_UID,
} from 'src/constants/m4-identifiers';

/**
 * Lakhi Settings — Project Health & Escalation Policy. The thresholds that
 * decide project health AND overdue-task escalation live here AS DATA so
 * Owner/Admin can tune them without a developer. The M4 functions
 * (project-health-on-task-change, project-health-daily, overdue-tasks-daily)
 * read the active record at run time. Defaults are the working rules:
 *   - Delayed  : more than `delayedGraceDays` past planned handover (and < 100%).
 *   - At risk  : handover is within `atRiskWindowDays` (and not yet delayed/done).
 *   - On track : otherwise.
 *   - Reminder : an overdue plan task at least `reminderAfterDays` overdue → priority High.
 *   - Escalate : at least `escalateAfterDays` overdue → priority Urgent + escalatedAt + manager task.
 */
export default defineObject({
  universalIdentifier: PROJECT_HEALTH_POLICY_OBJECT_UID,
  nameSingular: 'projectHealthPolicy',
  namePlural: 'projectHealthPolicies',
  labelSingular: 'Project Health & Escalation Policy',
  labelPlural: 'Project Health & Escalation Policies',
  description: 'Thresholds (at-risk window, delayed grace, overdue reminder/escalation) read by the M4 automations at run time',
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
      universalIdentifier: PHP_REMINDER_AFTER_DAYS_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'reminderAfterDays',
      label: 'Reminder after (days overdue)',
      description: 'Raise an overdue plan task to High priority once it is at least this many days past due',
      icon: 'IconBellRinging',
      defaultValue: 0,
    },
    {
      universalIdentifier: PHP_ESCALATE_AFTER_DAYS_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'escalateAfterDays',
      label: 'Escalate after (days overdue)',
      description: 'Escalate an overdue plan task (Urgent + escalated + manager task) once it is at least this many days past due',
      icon: 'IconAlertTriangle',
      defaultValue: 3,
    },
    {
      universalIdentifier: PHP_IS_ACTIVE_FIELD_UID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      description: 'The health roll-up and escalation use the active policy',
      icon: 'IconCircleCheck',
      defaultValue: true,
    },
  ],
});
