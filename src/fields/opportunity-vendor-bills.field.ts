import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_VENDOR_BILLS_FIELD_UID,
  VB_OPPORTUNITY_FIELD_UID,
  VENDOR_BILL_OBJECT_UID,
} from 'src/constants/m3-vendor-identifiers';

/** Inverse: vendor bills booked against this project. */
export default defineField({
  universalIdentifier: OPPORTUNITY_VENDOR_BILLS_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'vendorBills',
  label: 'Vendor Bills',
  icon: 'IconReceipt2',
  relationTargetObjectMetadataUniversalIdentifier: VENDOR_BILL_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: VB_OPPORTUNITY_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
