import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { PERSON_LOCALITY_FIELD_UID } from 'src/constants/m1-identifiers';

export default defineField({
  universalIdentifier: PERSON_LOCALITY_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.TEXT,
  name: 'locality',
  label: 'Locality (legacy text)',
  description: 'Legacy free-text locality kept during migration to the Locality object. Use the Locality relation instead.',
  icon: 'IconMapPin',
});
