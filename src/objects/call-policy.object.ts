import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  CALL_POLICY_ATTEMPT_INTERVALS_FIELD_UID,
  CALL_POLICY_CALLING_DAYS_FIELD_UID,
  CALL_POLICY_CALLING_HOUR_END_FIELD_UID,
  CALL_POLICY_CALLING_HOUR_START_FIELD_UID,
  CALL_POLICY_IS_ACTIVE_FIELD_UID,
  CALL_POLICY_LOST_AFTER_ATTEMPT_FIELD_UID,
  CALL_POLICY_MAX_ATTEMPTS_FIELD_UID,
  CALL_POLICY_NAME_FIELD_UID,
  CALL_POLICY_OBJECT_UID,
  CALL_POLICY_RE_ENGAGE_MONTHS_FIELD_UID,
  CALL_POLICY_SLA_HOURS_FIELD_UID,
  CALL_POLICY_WHATSAPP_AFTER_ATTEMPT_FIELD_UID,
} from 'src/constants/m1-identifiers';

/**
 * Lakhi Settings — Call Policy. The call rules live here AS DATA so Owner/Admin
 * can change "4 attempts" to "5" without a developer; the first-call and
 * call-policy automations read the active record at run time. Defaults below are
 * the questionnaire #3 working defaults.
 */
export default defineObject({
  universalIdentifier: CALL_POLICY_OBJECT_UID,
  nameSingular: 'callPolicy',
  namePlural: 'callPolicies',
  labelSingular: 'Call Policy',
  labelPlural: 'Call Policies',
  description: 'Call rules (SLA, attempts, intervals, calling hours) read by automations at run time',
  icon: 'IconPhoneCog',
  labelIdentifierFieldMetadataUniversalIdentifier: CALL_POLICY_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: CALL_POLICY_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Policy name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: CALL_POLICY_SLA_HOURS_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'slaWorkingHours',
      label: 'First-call SLA (working hours)',
      icon: 'IconClockHour2',
      defaultValue: 2,
    },
    {
      universalIdentifier: CALL_POLICY_CALLING_HOUR_START_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'callingHourStart',
      label: 'Calling hours start (0-23)',
      icon: 'IconSunrise',
      defaultValue: 9,
    },
    {
      universalIdentifier: CALL_POLICY_CALLING_HOUR_END_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'callingHourEnd',
      label: 'Calling hours end (0-23)',
      icon: 'IconSunset',
      defaultValue: 19,
    },
    {
      universalIdentifier: CALL_POLICY_CALLING_DAYS_FIELD_UID,
      type: FieldType.TEXT,
      name: 'callingDays',
      label: 'Calling days',
      description: 'Comma list of weekdays, e.g. Mon,Tue,Wed,Thu,Fri,Sat',
      icon: 'IconCalendarWeek',
    },
    {
      universalIdentifier: CALL_POLICY_MAX_ATTEMPTS_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'maxAttempts',
      label: 'Max attempts',
      icon: 'IconListNumbers',
      defaultValue: 4,
    },
    {
      universalIdentifier: CALL_POLICY_ATTEMPT_INTERVALS_FIELD_UID,
      type: FieldType.TEXT,
      name: 'attemptIntervalDays',
      label: 'Attempt day offsets',
      description: 'Comma list of day offsets from lead creation, e.g. 0,1,3,5',
      icon: 'IconCalendarStats',
    },
    {
      universalIdentifier: CALL_POLICY_WHATSAPP_AFTER_ATTEMPT_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'whatsappAfterAttempt',
      label: 'Send WhatsApp after attempt #',
      icon: 'IconBrandWhatsapp',
      defaultValue: 2,
    },
    {
      universalIdentifier: CALL_POLICY_LOST_AFTER_ATTEMPT_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'lostAfterAttempt',
      label: 'Mark Lost after attempt #',
      icon: 'IconThumbDown',
      defaultValue: 4,
    },
    {
      universalIdentifier: CALL_POLICY_RE_ENGAGE_MONTHS_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'reEngageMonths',
      label: 'Re-engage lost leads after (months)',
      icon: 'IconRefresh',
      defaultValue: 3,
    },
    {
      universalIdentifier: CALL_POLICY_IS_ACTIVE_FIELD_UID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      description: 'The automations use the active policy',
      icon: 'IconCircleCheck',
      defaultValue: true,
    },
  ],
});
