import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  MESSAGE_LOG_OBJECT_UID,
  MESSAGE_LOG_PERSON_FIELD_UID,
  PERSON_MESSAGE_LOGS_FIELD_UID,
} from 'src/constants/m6-identifiers';

/** The contact this message was sent to / received from (many logs → one person). */
export default defineField({
  universalIdentifier: MESSAGE_LOG_PERSON_FIELD_UID,
  objectUniversalIdentifier: MESSAGE_LOG_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'person',
  label: 'Contact',
  icon: 'IconUser',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: PERSON_MESSAGE_LOGS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'personId',
  },
});
