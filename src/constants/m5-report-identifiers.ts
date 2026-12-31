/**
 * M5 report engine — stable identifiers (fresh UUID v4, never reused).
 *
 * Two objects: Report Schedule (settings: which reports run + recipient role)
 * and Report Run (one dated record per generated report). The `reportKind`
 * SELECT appears on both objects; select-option ids are per-field, so each
 * object gets its own option array (same values/labels, distinct ids).
 */

import type { SelectOption } from 'src/constants/m5-identifiers';

export enum ReportKind {
  WEEKLY_OWNER = 'WEEKLY_OWNER',
  MONTHLY_OWNER = 'MONTHLY_OWNER',
}

/* Objects */
export const REPORT_SCHEDULE_OBJECT_UID = '5b1c26e3-4a0d-4a25-9bb2-8824b4413765';
export const REPORT_RUN_OBJECT_UID = 'cc300929-ed55-43cb-bb09-495e51dddbc8';

/* Report Schedule fields */
export const RSCH_NAME_FIELD_UID = '42bd064d-565d-48eb-afb5-dada36680b04';
export const RSCH_REPORT_KIND_FIELD_UID = '6cdfd090-0b1b-463e-baae-e111cc668b72';
export const RSCH_ENABLED_FIELD_UID = '03616064-1757-4e51-ba58-ccff090e519f';
export const RSCH_RECIPIENT_ROLE_FIELD_UID = 'b3e6fe00-e9a9-4410-9978-956796f215ab';
export const RSCH_NOTES_FIELD_UID = '81f53afc-9e0a-457d-9194-86c0b648c5a7';

/* Report Run fields */
export const RRUN_NAME_FIELD_UID = '8ca32f52-585c-4eb0-b87d-8f8ed2d4fc11';
export const RRUN_REPORT_KIND_FIELD_UID = 'ec78a08c-a829-4f63-81f8-407f45d846aa';
export const RRUN_PERIOD_LABEL_FIELD_UID = 'a49e8d80-359f-4140-abd3-be546d1b1b32';
export const RRUN_PERIOD_START_FIELD_UID = '31a96c5d-d27b-4a01-a8e2-0c138b514f85';
export const RRUN_GENERATED_AT_FIELD_UID = '0ed058d9-259f-4a9f-b446-ae18934b480e';
export const RRUN_SUMMARY_LINE_FIELD_UID = 'f61427f3-be05-49fc-a8a3-67431c78eec4';
export const RRUN_BODY_FIELD_UID = '7dc396b0-1383-427b-bd4b-2d934d6fc8da';

/* View + navigation */
export const REPORT_RUN_VIEW_UID = 'd48d37fc-ed06-42ed-9582-3d8822881d2c';
export const REPORT_RUN_NAV_UID = '94d5dd51-a319-4eac-8457-d9f9dfe0bbbc';

/* reportKind SELECT options — one array per field (distinct option ids) */
export const REPORT_SCHEDULE_KIND_OPTIONS: SelectOption[] = [
  { id: 'd7ca82fe-eec3-4bbd-a812-b6ae2545ba1e', value: ReportKind.WEEKLY_OWNER, label: 'Weekly Owner', position: 0, color: 'blue' },
  { id: '4440da6a-4406-4386-bcf4-cb12019bf771', value: ReportKind.MONTHLY_OWNER, label: 'Monthly Owner', position: 1, color: 'purple' },
];
export const REPORT_RUN_KIND_OPTIONS: SelectOption[] = [
  { id: '20927eeb-3ed0-456d-ba81-c6a0069025f2', value: ReportKind.WEEKLY_OWNER, label: 'Weekly Owner', position: 0, color: 'blue' },
  { id: 'e8419399-5b5f-401b-b815-862b9eea5025', value: ReportKind.MONTHLY_OWNER, label: 'Monthly Owner', position: 1, color: 'purple' },
];
