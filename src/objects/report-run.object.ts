import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  REPORT_RUN_KIND_OPTIONS,
  REPORT_RUN_OBJECT_UID,
  RRUN_BODY_FIELD_UID,
  RRUN_GENERATED_AT_FIELD_UID,
  RRUN_NAME_FIELD_UID,
  RRUN_PERIOD_LABEL_FIELD_UID,
  RRUN_PERIOD_START_FIELD_UID,
  RRUN_REPORT_KIND_FIELD_UID,
  RRUN_SUMMARY_LINE_FIELD_UID,
} from 'src/constants/m5-report-identifiers';

/**
 * Report Run — one dated, composed report (weekly / monthly owner) stored
 * in-CRM. Written by the report crons; the Owner opens them in the Reports
 * view. Upserted per (reportKind, periodLabel), so a re-run updates in place.
 */
export default defineObject({
  universalIdentifier: REPORT_RUN_OBJECT_UID,
  nameSingular: 'reportRun',
  namePlural: 'reportRuns',
  labelSingular: 'Report Run',
  labelPlural: 'Report Runs',
  description: 'One dated, composed report (weekly / monthly) stored in-CRM',
  icon: 'IconReport',
  labelIdentifierFieldMetadataUniversalIdentifier: RRUN_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: RRUN_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', description: 'e.g. "Weekly Owner Report — Week of 28 Dec 2026"', icon: 'IconAbc' },
    { universalIdentifier: RRUN_REPORT_KIND_FIELD_UID, type: FieldType.SELECT, name: 'reportKind', label: 'Report kind', icon: 'IconReportAnalytics', options: REPORT_RUN_KIND_OPTIONS, isNullable: true },
    { universalIdentifier: RRUN_PERIOD_LABEL_FIELD_UID, type: FieldType.TEXT, name: 'periodLabel', label: 'Period', description: 'e.g. "Week of 28 Dec 2026" / "Dec 2026"', icon: 'IconCalendar', isNullable: true },
    { universalIdentifier: RRUN_PERIOD_START_FIELD_UID, type: FieldType.DATE_TIME, name: 'periodStart', label: 'Period start', icon: 'IconCalendarStats', isNullable: true },
    { universalIdentifier: RRUN_GENERATED_AT_FIELD_UID, type: FieldType.DATE_TIME, name: 'generatedAt', label: 'Generated at', icon: 'IconClock', isNullable: true },
    { universalIdentifier: RRUN_SUMMARY_LINE_FIELD_UID, type: FieldType.TEXT, name: 'summaryLine', label: 'Summary', description: 'One-line headline for the list', icon: 'IconFileText', isNullable: true },
    { universalIdentifier: RRUN_BODY_FIELD_UID, type: FieldType.TEXT, name: 'body', label: 'Body', description: 'The composed report (Markdown)', icon: 'IconFileDescription', isNullable: true },
  ],
});
