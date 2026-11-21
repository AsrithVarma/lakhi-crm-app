import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  GOAL_ACTUAL_FIELD_UID,
  GOAL_FY_FIELD_UID,
  GOAL_METRIC_OPTIONS,
  GOAL_METRIC_FIELD_UID,
  GOAL_NAME_FIELD_UID,
  GOAL_NOTES_FIELD_UID,
  GOAL_OBJECT_UID,
  GOAL_OWNER_ROLE_OPTIONS,
  GOAL_OWNER_ROLE_FIELD_UID,
  GOAL_PERIOD_OPTIONS,
  GOAL_PERIOD_FIELD_UID,
  GOAL_TARGET_FIELD_UID,
  GOAL_UNIT_OPTIONS,
  GOAL_UNIT_FIELD_UID,
  GoalPeriod,
  MetricUnit,
} from 'src/constants/m5-identifiers';

/**
 * Goal — a target by metric, financial year and period (annual or quarter).
 * Owner/Admin edits these any time; actuals are rolled up by the daily KPI
 * engine (deferred to the logic-function runtime). Business rule = data.
 */
export default defineObject({
  universalIdentifier: GOAL_OBJECT_UID,
  nameSingular: 'goal',
  namePlural: 'goals',
  labelSingular: 'Goal',
  labelPlural: 'Goals',
  description: 'A target by metric, FY and period (annual / quarter)',
  icon: 'IconTargetArrow',
  labelIdentifierFieldMetadataUniversalIdentifier: GOAL_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: GOAL_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', description: 'e.g. "Revenue booked FY26-27 Q3"', icon: 'IconAbc' },
    { universalIdentifier: GOAL_METRIC_FIELD_UID, type: FieldType.SELECT, name: 'metric', label: 'Metric', icon: 'IconChartBar', options: GOAL_METRIC_OPTIONS, isNullable: true },
    { universalIdentifier: GOAL_FY_FIELD_UID, type: FieldType.TEXT, name: 'financialYear', label: 'Financial year', description: 'Indian FY, e.g. "2026-27"', icon: 'IconCalendar', isNullable: true },
    { universalIdentifier: GOAL_PERIOD_FIELD_UID, type: FieldType.SELECT, name: 'period', label: 'Period', icon: 'IconCalendarStats', options: GOAL_PERIOD_OPTIONS, defaultValue: `'${GoalPeriod.ANNUAL}'` },
    { universalIdentifier: GOAL_UNIT_FIELD_UID, type: FieldType.SELECT, name: 'unit', label: 'Unit', icon: 'IconRuler2', options: GOAL_UNIT_OPTIONS, defaultValue: `'${MetricUnit.INR}'` },
    { universalIdentifier: GOAL_TARGET_FIELD_UID, type: FieldType.NUMBER, name: 'targetValue', label: 'Target', description: '₹ amount, count or % per the unit', icon: 'IconTarget', isNullable: true },
    { universalIdentifier: GOAL_ACTUAL_FIELD_UID, type: FieldType.NUMBER, name: 'actualValue', label: 'Actual', description: 'Rolled up by the KPI engine (deferred)', icon: 'IconProgressCheck', isNullable: true },
    { universalIdentifier: GOAL_OWNER_ROLE_FIELD_UID, type: FieldType.SELECT, name: 'ownerRole', label: 'Owner role', icon: 'IconUserCog', options: GOAL_OWNER_ROLE_OPTIONS, isNullable: true },
    { universalIdentifier: GOAL_NOTES_FIELD_UID, type: FieldType.TEXT, name: 'notes', label: 'Notes', icon: 'IconNote', isNullable: true },
  ],
});
