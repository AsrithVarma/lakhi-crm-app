import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  KPI_CAPTURED_AT_FIELD_UID,
  KPI_METRIC_OPTIONS,
  KPI_METRIC_FIELD_UID,
  KPI_NAME_FIELD_UID,
  KPI_PERIOD_LABEL_FIELD_UID,
  KPI_PERIOD_START_FIELD_UID,
  KPI_SNAPSHOT_OBJECT_UID,
  KPI_UNIT_OPTIONS,
  KPI_UNIT_FIELD_UID,
  KPI_VALUE_FIELD_UID,
} from 'src/constants/m5-identifiers';

/**
 * KPI Snapshot — a dated capture of one KPI value so dashboards can show trends
 * over time. Written by the daily/monthly KPI engine (deferred to the
 * logic-function runtime); can also be entered manually.
 */
export default defineObject({
  universalIdentifier: KPI_SNAPSHOT_OBJECT_UID,
  nameSingular: 'kpiSnapshot',
  namePlural: 'kpiSnapshots',
  labelSingular: 'KPI Snapshot',
  labelPlural: 'KPI Snapshots',
  description: 'A dated capture of a KPI value (for trends)',
  icon: 'IconChartLine',
  labelIdentifierFieldMetadataUniversalIdentifier: KPI_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: KPI_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', description: 'e.g. "Pipeline value - Nov 2026"', icon: 'IconAbc' },
    { universalIdentifier: KPI_METRIC_FIELD_UID, type: FieldType.SELECT, name: 'kpiMetric', label: 'KPI', icon: 'IconChartBar', options: KPI_METRIC_OPTIONS, isNullable: true },
    { universalIdentifier: KPI_PERIOD_LABEL_FIELD_UID, type: FieldType.TEXT, name: 'periodLabel', label: 'Period', description: 'e.g. "Nov 2026", "FY26-27 Q3"', icon: 'IconCalendar', isNullable: true },
    { universalIdentifier: KPI_PERIOD_START_FIELD_UID, type: FieldType.DATE_TIME, name: 'periodStart', label: 'Period start', icon: 'IconCalendarStats', isNullable: true },
    { universalIdentifier: KPI_VALUE_FIELD_UID, type: FieldType.NUMBER, name: 'value', label: 'Value', icon: 'IconNumbers', isNullable: true },
    { universalIdentifier: KPI_UNIT_FIELD_UID, type: FieldType.SELECT, name: 'unit', label: 'Unit', icon: 'IconRuler2', options: KPI_UNIT_OPTIONS, isNullable: true },
    { universalIdentifier: KPI_CAPTURED_AT_FIELD_UID, type: FieldType.DATE_TIME, name: 'capturedAt', label: 'Captured at', icon: 'IconClock', isNullable: true },
  ],
});
