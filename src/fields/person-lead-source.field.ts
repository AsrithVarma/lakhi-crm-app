import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  LEAD_SOURCE_OPTIONS,
  PERSON_LEAD_SOURCE_FIELD_UID,
} from 'src/constants/m1-identifiers';

export default defineField({
  universalIdentifier: PERSON_LEAD_SOURCE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.SELECT,
  name: 'leadSource',
  label: 'Lead source',
  description: 'How this lead reached Lakhi',
  icon: 'IconFunnel',
  options: LEAD_SOURCE_OPTIONS,
  isNullable: true,
});
