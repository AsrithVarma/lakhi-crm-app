/**
 * M6 — WhatsApp Message Template identifiers.
 *
 * Message Template is a Lakhi Settings record: the Owner/Admin edits the text,
 * and (once a provider is chosen and the runtime is enabled) logic functions
 * read it to send WhatsApp/SMS/email on M1-M5 triggers. Provider integration and
 * automated sends are deferred; the template text and Meta-approval tracking are
 * built now. Fresh UUID v4 per id/option.
 */

type TagColor =
  | 'red' | 'ruby' | 'crimson' | 'tomato' | 'orange' | 'amber' | 'yellow' | 'lime'
  | 'grass' | 'green' | 'jade' | 'mint' | 'turquoise' | 'cyan' | 'sky' | 'blue'
  | 'iris' | 'violet' | 'purple' | 'plum' | 'pink' | 'bronze' | 'gold' | 'brown' | 'gray';

type SelectOption = {
  id: string;
  value: string;
  label: string;
  position: number;
  color: TagColor;
};

/* ----------------------------------------------------------------------------
 * Message Template (new object)
 * -------------------------------------------------------------------------- */
export const MESSAGE_TEMPLATE_OBJECT_UID = '7455292d-f169-4413-8b7d-687ad8d96e74';
export const MSG_NAME_FIELD_UID = '8770ac52-bed1-40c5-926e-45997a1082d1';
export const MSG_TRIGGER_FIELD_UID = '34f4969f-f32f-43d1-8c83-6ef72afb951a';
export const MSG_CHANNEL_FIELD_UID = '75fb6085-622c-45f7-b097-e53403088bfd';
export const MSG_LANGUAGE_FIELD_UID = '893906d2-1666-41ac-8337-e41ef44e4d79';
export const MSG_BODY_FIELD_UID = 'f4b6b610-352e-4b91-ba27-349383e3b287';
export const MSG_PLACEHOLDERS_FIELD_UID = '8372e121-5eef-4453-b0e5-0cd4cc9d69e2';
export const MSG_META_NAME_FIELD_UID = '6195f4f7-96bd-4c2d-aeb7-af234913d732';
export const MSG_META_STATUS_FIELD_UID = 'fa095962-4eb6-4954-b010-deb8539b2666';
export const MSG_IS_ACTIVE_FIELD_UID = '0d8309a8-bfb7-4b6d-b134-575a310e9724';

export enum MessageTrigger {
  LEAD_ACKNOWLEDGEMENT = 'LEAD_ACKNOWLEDGEMENT',
  CONSULTATION_REMINDER = 'CONSULTATION_REMINDER',
  QUOTE_SENT = 'QUOTE_SENT',
  PAYMENT_REMINDER = 'PAYMENT_REMINDER',
  PAYMENT_RECEIPT = 'PAYMENT_RECEIPT',
  PROJECT_UPDATE = 'PROJECT_UPDATE',
  HANDOVER = 'HANDOVER',
  GENERAL = 'GENERAL',
}

export const MESSAGE_TRIGGER_OPTIONS: SelectOption[] = [
  { id: 'f409a698-96b4-43f4-8aeb-0d1f21ee7cfb', value: MessageTrigger.LEAD_ACKNOWLEDGEMENT, label: 'Lead acknowledgement', position: 0, color: 'blue' },
  { id: '515221a0-26ee-4b28-8915-ad5a6fd688e7', value: MessageTrigger.CONSULTATION_REMINDER, label: 'Consultation reminder', position: 1, color: 'sky' },
  { id: 'fa162ae7-4a4e-43c0-be05-d26ea7469399', value: MessageTrigger.QUOTE_SENT, label: 'Quote sent', position: 2, color: 'violet' },
  { id: '6e1f7730-2d91-46fc-ad91-acb5f74a91f4', value: MessageTrigger.PAYMENT_REMINDER, label: 'Payment reminder', position: 3, color: 'amber' },
  { id: 'dc682a8c-e942-4822-8185-441aac27670e', value: MessageTrigger.PAYMENT_RECEIPT, label: 'Payment receipt', position: 4, color: 'green' },
  { id: '4cbc92f1-c721-4b65-bf72-23b2481c1992', value: MessageTrigger.PROJECT_UPDATE, label: 'Project update', position: 5, color: 'orange' },
  { id: '132f0a9e-ac78-449c-9952-008e4e432906', value: MessageTrigger.HANDOVER, label: 'Handover', position: 6, color: 'purple' },
  { id: '6daf2128-dd2e-417a-99cb-749c89176f51', value: MessageTrigger.GENERAL, label: 'General', position: 7, color: 'gray' },
];

export enum MessageChannel {
  WHATSAPP = 'WHATSAPP',
  SMS = 'SMS',
  EMAIL = 'EMAIL',
}

export const MESSAGE_CHANNEL_OPTIONS: SelectOption[] = [
  { id: '0f508c21-471d-4a59-b3ca-b4b02adc0cb6', value: MessageChannel.WHATSAPP, label: 'WhatsApp', position: 0, color: 'green' },
  { id: '220d897b-97be-4039-aa03-43bb33933be4', value: MessageChannel.SMS, label: 'SMS', position: 1, color: 'blue' },
  { id: '9c84a097-0958-47fd-9720-5eadfce2a4bd', value: MessageChannel.EMAIL, label: 'Email', position: 2, color: 'orange' },
];

export enum MessageLanguage {
  EN = 'EN',
  HI = 'HI',
  TE = 'TE',
}

export const MESSAGE_LANGUAGE_OPTIONS: SelectOption[] = [
  { id: '04da9e2f-9bd6-4d34-a1cf-21d4d2e16053', value: MessageLanguage.EN, label: 'English', position: 0, color: 'blue' },
  { id: '71ab4ead-1c3a-45e4-9d9d-59bb67ffabc0', value: MessageLanguage.HI, label: 'Hindi', position: 1, color: 'orange' },
  { id: 'a435d32d-e0dc-4ab0-aae0-03aac091b51c', value: MessageLanguage.TE, label: 'Telugu', position: 2, color: 'violet' },
];

export enum MetaApprovalStatus {
  NOT_SUBMITTED = 'NOT_SUBMITTED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export const META_APPROVAL_STATUS_OPTIONS: SelectOption[] = [
  { id: '4fea45c5-101a-42a1-bbdc-bfde88c39028', value: MetaApprovalStatus.NOT_SUBMITTED, label: 'Not submitted', position: 0, color: 'gray' },
  { id: '198d546b-ba3f-4478-b285-aee59cdda0f6', value: MetaApprovalStatus.PENDING, label: 'Pending', position: 1, color: 'amber' },
  { id: '652e7c85-78bd-4f5a-84d2-14d1062d3e90', value: MetaApprovalStatus.APPROVED, label: 'Approved', position: 2, color: 'green' },
  { id: '3452e1f2-825e-4d4e-8bb5-3e7522626087', value: MetaApprovalStatus.REJECTED, label: 'Rejected', position: 3, color: 'red' },
];

/* Nav item */
export const MESSAGE_TEMPLATE_NAV_UID = 'bdb04c4b-bf7d-4127-b3a2-8b8cf656745e';

/* ----------------------------------------------------------------------------
 * Message Log (new object) — one row per outbound send / inbound reply.
 *
 * Written by the messaging dispatch (outbound) and the inbound webhook. Gives
 * "inbound replies logged on the lead" a home and makes sends auditable. The
 * provider itself is pluggable (see messaging-provider.ts); with the default
 * log-only provider, outbound rows are recorded with status SKIPPED (nothing is
 * actually sent) until a concrete provider adapter is configured.
 * -------------------------------------------------------------------------- */
export const MESSAGE_LOG_OBJECT_UID = '20287899-8e0c-4d08-a23b-7f7cc88b2248';
export const MLOG_NAME_FIELD_UID = 'a871991e-3d06-4705-89a2-248da9434b72';
export const MLOG_DIRECTION_FIELD_UID = '47416fb6-51d4-48c4-9f8a-51ddd6374be5';
export const MLOG_CHANNEL_FIELD_UID = 'dfeb3a23-c3dc-4b7a-999f-9278ee6241a2';
export const MLOG_TRIGGER_FIELD_UID = '07f19224-c57c-49e2-91c7-faf6b5f9959c';
export const MLOG_STATUS_FIELD_UID = '6a9d82f3-7474-41f4-9f51-78da27d3bb8d';
export const MLOG_TO_NUMBER_FIELD_UID = 'a584861f-b8f6-437a-a7ec-e1455058ee04';
export const MLOG_FROM_NUMBER_FIELD_UID = 'e4cf8dec-6140-45cb-b987-2e3862e3d7bf';
export const MLOG_BODY_FIELD_UID = '21228a22-301b-467d-a9ca-b8afbf378c4f';
export const MLOG_TEMPLATE_NAME_FIELD_UID = '51c4ae6f-75e2-4f0e-aa2a-c762ca2a0d4d';
export const MLOG_PROVIDER_MSG_ID_FIELD_UID = '9192c633-d425-4d85-9688-a5740abbce8e';
export const MLOG_ERROR_FIELD_UID = 'd38e56b6-6314-448b-affe-55bc15ab9ee4';
export const MLOG_SENT_AT_FIELD_UID = 'e7ee3dc8-da23-404e-8074-a9bbb7fa0f7a';
export const MLOG_DEDUPE_KEY_FIELD_UID = '0a9e5975-dbc7-4518-b3ab-eb8c8350c3ff';

/* Message Log <-> Person relation (many logs -> one person) */
export const MESSAGE_LOG_PERSON_FIELD_UID = '3331b548-9d3a-4a10-a717-44ebe3031bd2';
export const PERSON_MESSAGE_LOGS_FIELD_UID = '06a16570-0600-4b35-88bf-6e55b35c7a8a';

/* Nav item */
export const MESSAGE_LOG_NAV_UID = 'e57d0495-3838-495f-890e-b9a4dbdf0470';

export enum MessageDirection {
  OUTBOUND = 'OUTBOUND',
  INBOUND = 'INBOUND',
}

export const MESSAGE_DIRECTION_OPTIONS: SelectOption[] = [
  { id: '7713a848-5f91-499b-88d2-9a8211c22e15', value: MessageDirection.OUTBOUND, label: 'Outbound', position: 0, color: 'blue' },
  { id: 'b0612602-d892-465b-a703-b0f40094e930', value: MessageDirection.INBOUND, label: 'Inbound', position: 1, color: 'green' },
];

export enum MessageLogStatus {
  QUEUED = 'QUEUED',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  RECEIVED = 'RECEIVED',
  SKIPPED = 'SKIPPED',
}

export const MESSAGE_LOG_STATUS_OPTIONS: SelectOption[] = [
  { id: 'edc31763-2b6e-42bc-8a01-ff4caf586588', value: MessageLogStatus.QUEUED, label: 'Queued', position: 0, color: 'gray' },
  { id: '7cf22e1d-065a-4056-bd58-597d1e5f6cbd', value: MessageLogStatus.SENT, label: 'Sent', position: 1, color: 'sky' },
  { id: 'a2888658-f3a8-414a-9f3d-af495bcaaea5', value: MessageLogStatus.DELIVERED, label: 'Delivered', position: 2, color: 'green' },
  { id: 'cc639abe-5794-4b97-8bc7-1f79fd345e50', value: MessageLogStatus.FAILED, label: 'Failed', position: 3, color: 'red' },
  { id: '69387456-41e6-4569-823e-1754d4f1fb43', value: MessageLogStatus.RECEIVED, label: 'Received', position: 4, color: 'turquoise' },
  { id: '19e593c7-6033-41fd-b554-1c4b484e470b', value: MessageLogStatus.SKIPPED, label: 'Skipped (no provider)', position: 5, color: 'amber' },
];

/**
 * Message Log reuses the MessageChannel / MessageTrigger VALUES, but a SELECT
 * option id must be unique per field — Message Template already owns the ids in
 * MESSAGE_CHANNEL_OPTIONS / MESSAGE_TRIGGER_OPTIONS — so Message Log's channel
 * and trigger fields get their own fresh option ids here.
 */
export const MLOG_CHANNEL_OPTIONS: SelectOption[] = [
  { id: 'f687c7e4-b921-43dc-b650-d137dd22ee32', value: MessageChannel.WHATSAPP, label: 'WhatsApp', position: 0, color: 'green' },
  { id: '0e7021dd-ad15-4d63-adfd-1c684d7ff922', value: MessageChannel.SMS, label: 'SMS', position: 1, color: 'blue' },
  { id: 'eecad257-a442-48a1-be7d-4e4b164c8077', value: MessageChannel.EMAIL, label: 'Email', position: 2, color: 'orange' },
];

export const MLOG_TRIGGER_OPTIONS: SelectOption[] = [
  { id: '602f864b-5c11-412d-94f9-80215be43913', value: MessageTrigger.LEAD_ACKNOWLEDGEMENT, label: 'Lead acknowledgement', position: 0, color: 'blue' },
  { id: '63895a75-52de-4fec-9622-f5305a724b63', value: MessageTrigger.CONSULTATION_REMINDER, label: 'Consultation reminder', position: 1, color: 'sky' },
  { id: '007885ba-0f93-4558-9c67-d32c0c23e57e', value: MessageTrigger.QUOTE_SENT, label: 'Quote sent', position: 2, color: 'violet' },
  { id: 'ba450515-160d-41da-98e5-f607a82a4785', value: MessageTrigger.PAYMENT_REMINDER, label: 'Payment reminder', position: 3, color: 'amber' },
  { id: '56202048-7efb-40df-9b79-41baf8ee9d8a', value: MessageTrigger.PAYMENT_RECEIPT, label: 'Payment receipt', position: 4, color: 'green' },
  { id: 'd967c154-d63b-4554-a022-29fc430e2258', value: MessageTrigger.PROJECT_UPDATE, label: 'Project update', position: 5, color: 'orange' },
  { id: '435cf54f-fc02-4b11-9874-dede2f784727', value: MessageTrigger.HANDOVER, label: 'Handover', position: 6, color: 'purple' },
  { id: '8c987278-85fe-49a7-9edc-1ed850b77112', value: MessageTrigger.GENERAL, label: 'General', position: 7, color: 'gray' },
];
