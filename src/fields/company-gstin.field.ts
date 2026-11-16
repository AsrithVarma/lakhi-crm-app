import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { COMPANY_GSTIN_FIELD_UID } from 'src/constants/m1-identifiers';

/** GSTIN for business clients, landlord companies and builders. */
export default defineField({
  universalIdentifier: COMPANY_GSTIN_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.TEXT,
  name: 'gstin',
  label: 'GSTIN',
  description: '15-character GST identification number',
  icon: 'IconReceiptTax',
});
