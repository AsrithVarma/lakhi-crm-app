import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  CALL_LOG_ATTEMPT_NUMBER_FIELD_UID,
  CALL_LOG_CALLED_AT_FIELD_UID,
  CALL_LOG_NEXT_ACTION_AT_FIELD_UID,
  CALL_LOG_NOTES_FIELD_UID,
  CALL_LOG_OBJECT_UID,
  CALL_LOG_OUTCOME_FIELD_UID,
  CALL_LOG_SUBJECT_FIELD_UID,
  CALL_OUTCOME_OPTIONS,
} from 'src/constants/m1-identifiers';

export default defineObject({
  universalIdentifier: CALL_LOG_OBJECT_UID,
  nameSingular: 'callLog',
  namePlural: 'callLogs',
  labelSingular: 'Call Log',
  labelPlural: 'Call Logs',
  description: 'One row per outbound call attempt on a lead',
  icon: 'IconPhone',
  labelIdentifierFieldMetadataUniversalIdentifier: CALL_LOG_SUBJECT_FIELD_UID,
  fields: [
    {
      universalIdentifier: CALL_LOG_SUBJECT_FIELD_UID,
      type: FieldType.TEXT,
      name: 'subject',
      label: 'Subject',
      description: 'Short label, e.g. "Attempt 1 — Not reachable"',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: CALL_LOG_OUTCOME_FIELD_UID,
      type: FieldType.SELECT,
      name: 'outcome',
      label: 'Outcome',
      icon: 'IconPhoneCheck',
      options: CALL_OUTCOME_OPTIONS,
      isNullable: true,
    },
    {
      universalIdentifier: CALL_LOG_ATTEMPT_NUMBER_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'attemptNumber',
      label: 'Attempt #',
      icon: 'IconListNumbers',
      isNullable: true,
    },
    {
      universalIdentifier: CALL_LOG_CALLED_AT_FIELD_UID,
      type: FieldType.DATE_TIME,
      name: 'calledAt',
      label: 'Called at',
      icon: 'IconClock',
      isNullable: true,
    },
    {
      universalIdentifier: CALL_LOG_NEXT_ACTION_AT_FIELD_UID,
      type: FieldType.DATE_TIME,
      name: 'nextActionAt',
      label: 'Next action at',
      icon: 'IconClockHour4',
      isNullable: true,
    },
    {
      universalIdentifier: CALL_LOG_NOTES_FIELD_UID,
      type: FieldType.TEXT,
      name: 'notes',
      label: 'Notes',
      icon: 'IconNotes',
    },
  ],
});
