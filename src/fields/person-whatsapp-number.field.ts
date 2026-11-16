import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { PERSON_WHATSAPP_FIELD_UID } from 'src/constants/m1-identifiers';

/** WhatsApp number (may differ from the primary phone). Stored as +91XXXXXXXXXX. */
export default defineField({
  universalIdentifier: PERSON_WHATSAPP_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.PHONES,
  name: 'whatsappNumber',
  label: 'WhatsApp number',
  icon: 'IconBrandWhatsapp',
  isNullable: true,
});
