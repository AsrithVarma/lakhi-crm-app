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
