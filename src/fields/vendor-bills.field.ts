import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  V_BILLS_FIELD_UID,
  VB_VENDOR_FIELD_UID,
  VENDOR_BILL_OBJECT_UID,
  VENDOR_OBJECT_UID,
} from 'src/constants/m3-vendor-identifiers';

/** Inverse: bills from this vendor. */
export default defineField({
  universalIdentifier: V_BILLS_FIELD_UID,
  objectUniversalIdentifier: VENDOR_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'bills',
  label: 'Bills',
  icon: 'IconReceipt2',
  relationTargetObjectMetadataUniversalIdentifier: VENDOR_BILL_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: VB_VENDOR_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
