import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  V_BILLS_FIELD_UID,
  VB_VENDOR_FIELD_UID,
  VENDOR_BILL_OBJECT_UID,
  VENDOR_OBJECT_UID,
} from 'src/constants/m3-vendor-identifiers';

/** The vendor this bill is from (many bills -> one vendor). */
export default defineField({
  universalIdentifier: VB_VENDOR_FIELD_UID,
  objectUniversalIdentifier: VENDOR_BILL_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'vendor',
  label: 'Vendor',
  icon: 'IconTruck',
  relationTargetObjectMetadataUniversalIdentifier: VENDOR_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: V_BILLS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'vendorId',
  },
});
