import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  VB_PAYMENTS_FIELD_UID,
  VENDOR_BILL_OBJECT_UID,
  VENDOR_PAYMENT_OBJECT_UID,
  VP_BILL_FIELD_UID,
} from 'src/constants/m3-vendor-identifiers';

/** The bill this payment is applied to (optional). */
export default defineField({
  universalIdentifier: VP_BILL_FIELD_UID,
  objectUniversalIdentifier: VENDOR_PAYMENT_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'vendorBill',
  label: 'Vendor Bill',
  icon: 'IconReceipt2',
  relationTargetObjectMetadataUniversalIdentifier: VENDOR_BILL_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: VB_PAYMENTS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'vendorBillId',
  },
});
