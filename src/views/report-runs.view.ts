import { defineView, ViewSortDirection, ViewType } from 'twenty-sdk/define';

import {
  REPORT_RUN_OBJECT_UID,
  REPORT_RUN_VIEW_UID,
  RRUN_GENERATED_AT_FIELD_UID,
  RRUN_NAME_FIELD_UID,
  RRUN_PERIOD_LABEL_FIELD_UID,
  RRUN_REPORT_KIND_FIELD_UID,
  RRUN_SUMMARY_LINE_FIELD_UID,
} from 'src/constants/m5-report-identifiers';

/** Generated reports (weekly / monthly), newest first. Open a row for the body. */
export default defineView({
  universalIdentifier: REPORT_RUN_VIEW_UID,
  name: 'Reports',
  objectUniversalIdentifier: REPORT_RUN_OBJECT_UID,
  type: ViewType.TABLE,
  icon: 'IconReport',
  position: 0,
  fields: [
    { universalIdentifier: 'e68d67a7-274b-4cd4-9a24-4db2a4482f45', fieldMetadataUniversalIdentifier: RRUN_NAME_FIELD_UID, position: 0, isVisible: true, size: 280 },
    { universalIdentifier: '454c20b3-9a25-4455-8d1f-ba2d8a30973d', fieldMetadataUniversalIdentifier: RRUN_REPORT_KIND_FIELD_UID, position: 1, isVisible: true, size: 140 },
    { universalIdentifier: 'a9191bf9-6c65-41ac-a24c-94a50c4c7117', fieldMetadataUniversalIdentifier: RRUN_PERIOD_LABEL_FIELD_UID, position: 2, isVisible: true, size: 170 },
    { universalIdentifier: 'fa3ddc6f-d397-404f-aacd-84429efd6be2', fieldMetadataUniversalIdentifier: RRUN_GENERATED_AT_FIELD_UID, position: 3, isVisible: true, size: 170 },
    { universalIdentifier: 'ae96d6e0-cefb-4e2b-a252-2a020d59fcca', fieldMetadataUniversalIdentifier: RRUN_SUMMARY_LINE_FIELD_UID, position: 4, isVisible: true, size: 300 },
  ],
  sorts: [
    {
      universalIdentifier: '1377cb24-3749-492d-839d-41b579e207b9',
      fieldMetadataUniversalIdentifier: RRUN_GENERATED_AT_FIELD_UID,
      direction: ViewSortDirection.DESC,
    },
  ],
});
