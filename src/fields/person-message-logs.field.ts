import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  MESSAGE_LOG_OBJECT_UID,
  MESSAGE_LOG_PERSON_FIELD_UID,
  PERSON_MESSAGE_LOGS_FIELD_UID,
} from 'src/constants/m6-identifiers';

/** Inverse: WhatsApp/SMS/email messages for this contact. */
export default defineField({
  universalIdentifier: PERSON_MESSAGE_LOGS_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.RELATION,
  name: 'messageLogs',
  label: 'Message Log',
  icon: 'IconMessageDots',
  relationTargetObjectMetadataUniversalIdentifier: MESSAGE_LOG_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: MESSAGE_LOG_PERSON_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
