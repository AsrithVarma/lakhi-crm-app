import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  CALL_LOG_OBJECT_UID,
  CALL_LOG_PERSON_FIELD_UID,
  PERSON_CALL_LOGS_FIELD_UID,
} from 'src/constants/m1-identifiers';

/** The contact who was called (many call logs → one person). */
export default defineField({
  universalIdentifier: CALL_LOG_PERSON_FIELD_UID,
  objectUniversalIdentifier: CALL_LOG_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'person',
  label: 'Contact',
  icon: 'IconUser',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: PERSON_CALL_LOGS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'personId',
  },
});
