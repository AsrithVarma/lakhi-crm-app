import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  V_PAYMENTS_FIELD_UID,
  VENDOR_OBJECT_UID,
  VENDOR_PAYMENT_OBJECT_UID,
  VP_VENDOR_FIELD_UID,
} from 'src/constants/m3-vendor-identifiers';

/** Inverse: payments made to this vendor. */
export default defineField({
  universalIdentifier: V_PAYMENTS_FIELD_UID,
  objectUniversalIdentifier: VENDOR_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'payments',
  label: 'Payments',
  icon: 'IconCashBanknote',
  relationTargetObjectMetadataUniversalIdentifier: VENDOR_PAYMENT_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: VP_VENDOR_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
