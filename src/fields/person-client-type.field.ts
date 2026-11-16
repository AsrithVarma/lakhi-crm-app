import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  CLIENT_TYPE_OPTIONS,
  ClientType,
  PERSON_CLIENT_TYPE_FIELD_UID,
} from 'src/constants/m1-identifiers';

export default defineField({
  universalIdentifier: PERSON_CLIENT_TYPE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.SELECT,
  name: 'clientType',
  label: 'Client type',
  icon: 'IconUserCog',
  options: CLIENT_TYPE_OPTIONS,
  defaultValue: `'${ClientType.HOMEOWNER}'`,
});
