import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  LOCALITY_OBJECT_UID,
  LOCALITY_PEOPLE_FIELD_UID,
  PERSON_LOCALITY_RELATION_FIELD_UID,
} from 'src/constants/locality-identifiers';

/**
 * The locality (community) this person belongs to — many people → one locality.
 * This is the structured replacement for the legacy free-text `locality` field,
 * which is kept during migration and retired later.
 */
export default defineField({
  universalIdentifier: PERSON_LOCALITY_RELATION_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.RELATION,
  name: 'localityRef',
  label: 'Locality',
  icon: 'IconMapPin',
  relationTargetObjectMetadataUniversalIdentifier: LOCALITY_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: LOCALITY_PEOPLE_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'localityRefId',
  },
});
