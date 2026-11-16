import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  PERSON_PREFERRED_LANGUAGE_FIELD_UID,
  PREFERRED_LANGUAGE_OPTIONS,
} from 'src/constants/m1-identifiers';

/** Preferred language for calls / WhatsApp messages. */
export default defineField({
  universalIdentifier: PERSON_PREFERRED_LANGUAGE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.SELECT,
  name: 'preferredLanguage',
  label: 'Preferred language',
  icon: 'IconLanguage',
  options: PREFERRED_LANGUAGE_OPTIONS,
  isNullable: true,
});
