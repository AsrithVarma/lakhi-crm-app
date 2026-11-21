import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  VB_PAYMENTS_FIELD_UID,
  VENDOR_BILL_OBJECT_UID,
  VENDOR_PAYMENT_OBJECT_UID,
  VP_BILL_FIELD_UID,
} from 'src/constants/m3-vendor-identifiers';

/** Inverse: payments applied to this bill. */
export default defineField({
  universalIdentifier: VB_PAYMENTS_FIELD_UID,
  objectUniversalIdentifier: VENDOR_BILL_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'payments',
  label: 'Payments',
  icon: 'IconCashBanknote',
  relationTargetObjectMetadataUniversalIdentifier: VENDOR_PAYMENT_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: VP_BILL_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
