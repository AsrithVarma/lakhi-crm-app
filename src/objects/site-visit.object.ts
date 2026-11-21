import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  SITE_VISIT_DATE_FIELD_UID,
  SITE_VISIT_NAME_FIELD_UID,
  SITE_VISIT_NOTES_FIELD_UID,
  SITE_VISIT_OBJECT_UID,
  SITE_VISIT_STATUS_FIELD_UID,
  SITE_VISIT_STATUS_OPTIONS,
  SITE_VISIT_SUMMARY_FIELD_UID,
  SiteVisitStatus,
} from 'src/constants/m2-identifiers';

/** A design / measurement visit for an opportunity; holds the room measurements. */
export default defineObject({
  universalIdentifier: SITE_VISIT_OBJECT_UID,
  nameSingular: 'siteVisit',
  namePlural: 'siteVisits',
  labelSingular: 'Site Visit',
  labelPlural: 'Site Visits',
  description: 'A design / measurement visit for an opportunity',
  icon: 'IconHomeSearch',
  labelIdentifierFieldMetadataUniversalIdentifier: SITE_VISIT_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: SITE_VISIT_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'e.g. "Site visit - Prestige Lakeside 3BHK"',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: SITE_VISIT_DATE_FIELD_UID,
      type: FieldType.DATE_TIME,
      name: 'visitDate',
      label: 'Visit date',
      icon: 'IconCalendarEvent',
      isNullable: true,
    },
    {
      universalIdentifier: SITE_VISIT_STATUS_FIELD_UID,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      icon: 'IconProgress',
      options: SITE_VISIT_STATUS_OPTIONS,
      defaultValue: `'${SiteVisitStatus.SCHEDULED}'`,
    },
    {
      universalIdentifier: SITE_VISIT_SUMMARY_FIELD_UID,
      type: FieldType.TEXT,
      name: 'summary',
      label: 'Summary',
      description: 'Design brief / client requirements captured on the visit',
      icon: 'IconFileDescription',
    },
    {
      universalIdentifier: SITE_VISIT_NOTES_FIELD_UID,
      type: FieldType.TEXT,
      name: 'notes',
      label: 'Notes',
      icon: 'IconNotes',
    },
  ],
});
