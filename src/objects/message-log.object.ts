import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  MESSAGE_DIRECTION_OPTIONS,
  MESSAGE_LOG_OBJECT_UID,
  MESSAGE_LOG_STATUS_OPTIONS,
  MLOG_CHANNEL_OPTIONS,
  MLOG_TRIGGER_OPTIONS,
  MessageChannel,
  MessageDirection,
  MessageLogStatus,
  MLOG_BODY_FIELD_UID,
  MLOG_CHANNEL_FIELD_UID,
  MLOG_DEDUPE_KEY_FIELD_UID,
  MLOG_DIRECTION_FIELD_UID,
  MLOG_ERROR_FIELD_UID,
  MLOG_FROM_NUMBER_FIELD_UID,
  MLOG_NAME_FIELD_UID,
  MLOG_PROVIDER_MSG_ID_FIELD_UID,
  MLOG_SENT_AT_FIELD_UID,
  MLOG_STATUS_FIELD_UID,
  MLOG_TEMPLATE_NAME_FIELD_UID,
  MLOG_TO_NUMBER_FIELD_UID,
  MLOG_TRIGGER_FIELD_UID,
} from 'src/constants/m6-identifiers';

/**
 * Message Log — one row per outbound send or inbound reply, linked to the
 * Person. Written by the messaging dispatch (outbound) and the inbound webhook.
 * With the default log-only provider, outbound rows are recorded with status
 * SKIPPED (nothing is actually sent) until a real provider is configured.
 * The person relation is defined in message-log-person.field.ts.
 */
export default defineObject({
  universalIdentifier: MESSAGE_LOG_OBJECT_UID,
  nameSingular: 'messageLog',
  namePlural: 'messageLogs',
  labelSingular: 'Message Log',
  labelPlural: 'Message Log',
  description: 'One row per WhatsApp/SMS/email message sent or received',
  icon: 'IconMessageDots',
  labelIdentifierFieldMetadataUniversalIdentifier: MLOG_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: MLOG_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', description: 'e.g. "Lead acknowledgement → +9198…"', icon: 'IconAbc' },
    { universalIdentifier: MLOG_DIRECTION_FIELD_UID, type: FieldType.SELECT, name: 'direction', label: 'Direction', icon: 'IconArrowsExchange', options: MESSAGE_DIRECTION_OPTIONS, defaultValue: `'${MessageDirection.OUTBOUND}'` },
    { universalIdentifier: MLOG_CHANNEL_FIELD_UID, type: FieldType.SELECT, name: 'channel', label: 'Channel', icon: 'IconDeviceMobileMessage', options: MLOG_CHANNEL_OPTIONS, defaultValue: `'${MessageChannel.WHATSAPP}'` },
    { universalIdentifier: MLOG_TRIGGER_FIELD_UID, type: FieldType.SELECT, name: 'trigger', label: 'Trigger', icon: 'IconBolt', options: MLOG_TRIGGER_OPTIONS, isNullable: true },
    { universalIdentifier: MLOG_STATUS_FIELD_UID, type: FieldType.SELECT, name: 'status', label: 'Status', icon: 'IconCircleDot', options: MESSAGE_LOG_STATUS_OPTIONS, defaultValue: `'${MessageLogStatus.QUEUED}'` },
    { universalIdentifier: MLOG_TO_NUMBER_FIELD_UID, type: FieldType.TEXT, name: 'toNumber', label: 'To', description: 'Recipient number (+91XXXXXXXXXX)', icon: 'IconUser', isNullable: true },
    { universalIdentifier: MLOG_FROM_NUMBER_FIELD_UID, type: FieldType.TEXT, name: 'fromNumber', label: 'From', description: 'Sender number', icon: 'IconUserUp', isNullable: true },
    { universalIdentifier: MLOG_BODY_FIELD_UID, type: FieldType.TEXT, name: 'body', label: 'Body', description: 'Rendered message text', icon: 'IconFileText', isNullable: true },
    { universalIdentifier: MLOG_TEMPLATE_NAME_FIELD_UID, type: FieldType.TEXT, name: 'templateName', label: 'Template', description: 'Message Template used (outbound)', icon: 'IconMessage2', isNullable: true },
    { universalIdentifier: MLOG_PROVIDER_MSG_ID_FIELD_UID, type: FieldType.TEXT, name: 'providerMessageId', label: 'Provider message id', icon: 'IconHash', isNullable: true },
    { universalIdentifier: MLOG_ERROR_FIELD_UID, type: FieldType.TEXT, name: 'errorText', label: 'Error', description: 'Provider error, if the send failed', icon: 'IconAlertTriangle', isNullable: true },
    { universalIdentifier: MLOG_SENT_AT_FIELD_UID, type: FieldType.DATE_TIME, name: 'sentAt', label: 'Sent / received at', icon: 'IconClock', isNullable: true },
    { universalIdentifier: MLOG_DEDUPE_KEY_FIELD_UID, type: FieldType.TEXT, name: 'dedupeKey', label: 'Dedupe key', description: 'Idempotency key, e.g. "LEAD_ACKNOWLEDGEMENT:<personId>"', icon: 'IconFingerprint', isNullable: true },
  ],
});
