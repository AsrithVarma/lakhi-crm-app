import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { PERSON_GSTIN_FIELD_UID } from 'src/constants/m1-identifiers';

/** GSTIN for business clients billed as individuals. */
export default defineField({
  universalIdentifier: PERSON_GSTIN_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.TEXT,
  name: 'gstin',
  label: 'GSTIN',
  description: '15-character GST identification number (business clients)',
  icon: 'IconReceiptTax',
});
