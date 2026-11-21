import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  V_PAYMENTS_FIELD_UID,
  VENDOR_OBJECT_UID,
  VENDOR_PAYMENT_OBJECT_UID,
  VP_VENDOR_FIELD_UID,
} from 'src/constants/m3-vendor-identifiers';

/** The vendor this payment is to (many payments -> one vendor). */
export default defineField({
  universalIdentifier: VP_VENDOR_FIELD_UID,
  objectUniversalIdentifier: VENDOR_PAYMENT_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'vendor',
  label: 'Vendor',
  icon: 'IconTruck',
  relationTargetObjectMetadataUniversalIdentifier: VENDOR_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: V_PAYMENTS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'vendorId',
  },
});
