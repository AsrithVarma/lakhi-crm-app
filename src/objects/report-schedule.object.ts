import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  REPORT_SCHEDULE_KIND_OPTIONS,
  REPORT_SCHEDULE_OBJECT_UID,
  ReportKind,
  RSCH_ENABLED_FIELD_UID,
  RSCH_NAME_FIELD_UID,
  RSCH_NOTES_FIELD_UID,
  RSCH_RECIPIENT_ROLE_FIELD_UID,
  RSCH_REPORT_KIND_FIELD_UID,
} from 'src/constants/m5-report-identifiers';

/**
 * Report Schedule — which scheduled reports run and who they are for. One row
 * per report kind (weekly / monthly owner). Owner/Admin toggles `enabled`;
 * the report crons read it. Business rule = data.
 */
export default defineObject({
  universalIdentifier: REPORT_SCHEDULE_OBJECT_UID,
  nameSingular: 'reportSchedule',
  namePlural: 'reportSchedules',
  labelSingular: 'Report Schedule',
  labelPlural: 'Report Schedules',
  description: 'Which scheduled reports run and who they are for (data, not code)',
  icon: 'IconCalendarCog',
  labelIdentifierFieldMetadataUniversalIdentifier: RSCH_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: RSCH_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', description: 'e.g. "Weekly Owner Report"', icon: 'IconAbc' },
    { universalIdentifier: RSCH_REPORT_KIND_FIELD_UID, type: FieldType.SELECT, name: 'reportKind', label: 'Report kind', icon: 'IconReportAnalytics', options: REPORT_SCHEDULE_KIND_OPTIONS, defaultValue: `'${ReportKind.WEEKLY_OWNER}'` },
    { universalIdentifier: RSCH_ENABLED_FIELD_UID, type: FieldType.BOOLEAN, name: 'enabled', label: 'Enabled', description: 'Turn this report on/off', icon: 'IconToggleRight', defaultValue: true },
    { universalIdentifier: RSCH_RECIPIENT_ROLE_FIELD_UID, type: FieldType.TEXT, name: 'recipientRole', label: 'Recipient role', description: 'Role the report is for (e.g. Owner)', icon: 'IconUserCog', isNullable: true },
    { universalIdentifier: RSCH_NOTES_FIELD_UID, type: FieldType.TEXT, name: 'notes', label: 'Notes', icon: 'IconNote', isNullable: true },
  ],
});
