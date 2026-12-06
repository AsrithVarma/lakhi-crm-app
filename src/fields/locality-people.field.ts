import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  LOCALITY_OBJECT_UID,
  LOCALITY_PEOPLE_FIELD_UID,
  PERSON_LOCALITY_RELATION_FIELD_UID,
} from 'src/constants/locality-identifiers';

/** Inverse: the people (leads / clients) in this locality. */
export default defineField({
  universalIdentifier: LOCALITY_PEOPLE_FIELD_UID,
  objectUniversalIdentifier: LOCALITY_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'people',
  label: 'People',
  icon: 'IconUsers',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: PERSON_LOCALITY_RELATION_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
