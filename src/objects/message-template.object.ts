import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  MESSAGE_CHANNEL_OPTIONS,
  MESSAGE_LANGUAGE_OPTIONS,
  MESSAGE_TEMPLATE_OBJECT_UID,
  MESSAGE_TRIGGER_OPTIONS,
  META_APPROVAL_STATUS_OPTIONS,
  MessageChannel,
  MessageLanguage,
  MetaApprovalStatus,
  MSG_BODY_FIELD_UID,
  MSG_CHANNEL_FIELD_UID,
  MSG_IS_ACTIVE_FIELD_UID,
  MSG_LANGUAGE_FIELD_UID,
  MSG_META_NAME_FIELD_UID,
  MSG_META_STATUS_FIELD_UID,
  MSG_NAME_FIELD_UID,
  MSG_PLACEHOLDERS_FIELD_UID,
  MSG_TRIGGER_FIELD_UID,
} from 'src/constants/m6-identifiers';

/**
 * Message Template — the text sent on a trigger (lead acknowledgement, quote
 * sent, payment reminder…). Owner/Admin edits the body; placeholders like
 * {{clientName}} are filled at send time by the messaging logic function
 * (provider + sends deferred). WhatsApp templates must be Meta-approved.
 */
export default defineObject({
  universalIdentifier: MESSAGE_TEMPLATE_OBJECT_UID,
  nameSingular: 'messageTemplate',
  namePlural: 'messageTemplates',
  labelSingular: 'Message Template',
  labelPlural: 'Message Templates',
  description: 'A message body + trigger for WhatsApp/SMS/email (Meta-approved)',
  icon: 'IconMessage2',
  labelIdentifierFieldMetadataUniversalIdentifier: MSG_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: MSG_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', description: 'e.g. "Lead acknowledgement (WhatsApp, EN)"', icon: 'IconAbc' },
    { universalIdentifier: MSG_TRIGGER_FIELD_UID, type: FieldType.SELECT, name: 'trigger', label: 'Trigger', icon: 'IconBolt', options: MESSAGE_TRIGGER_OPTIONS, isNullable: true },
    { universalIdentifier: MSG_CHANNEL_FIELD_UID, type: FieldType.SELECT, name: 'channel', label: 'Channel', icon: 'IconDeviceMobileMessage', options: MESSAGE_CHANNEL_OPTIONS, defaultValue: `'${MessageChannel.WHATSAPP}'` },
    { universalIdentifier: MSG_LANGUAGE_FIELD_UID, type: FieldType.SELECT, name: 'language', label: 'Language', icon: 'IconLanguage', options: MESSAGE_LANGUAGE_OPTIONS, defaultValue: `'${MessageLanguage.EN}'` },
    { universalIdentifier: MSG_BODY_FIELD_UID, type: FieldType.TEXT, name: 'body', label: 'Body', description: 'Message text; use {{placeholders}}', icon: 'IconFileText', isNullable: true },
    { universalIdentifier: MSG_PLACEHOLDERS_FIELD_UID, type: FieldType.TEXT, name: 'placeholders', label: 'Placeholders', description: 'Available merge fields, e.g. {{clientName}}, {{amount}}', icon: 'IconBraces', isNullable: true },
    { universalIdentifier: MSG_META_NAME_FIELD_UID, type: FieldType.TEXT, name: 'metaTemplateName', label: 'Meta template name', description: 'Approved template name at the WhatsApp provider', icon: 'IconBrandMeta', isNullable: true },
    { universalIdentifier: MSG_META_STATUS_FIELD_UID, type: FieldType.SELECT, name: 'metaApprovalStatus', label: 'Meta approval', icon: 'IconCircleCheck', options: META_APPROVAL_STATUS_OPTIONS, defaultValue: `'${MetaApprovalStatus.NOT_SUBMITTED}'` },
    { universalIdentifier: MSG_IS_ACTIVE_FIELD_UID, type: FieldType.BOOLEAN, name: 'isActive', label: 'Active', icon: 'IconToggleRight', defaultValue: true },
  ],
});
