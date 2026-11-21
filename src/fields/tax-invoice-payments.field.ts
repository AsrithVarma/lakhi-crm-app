import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  PAYMENT_RECEIVED_OBJECT_UID,
  PR_INVOICE_FIELD_UID,
  TAX_INVOICE_OBJECT_UID,
  TI_PAYMENTS_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** Inverse: payments applied to this invoice. */
export default defineField({
  universalIdentifier: TI_PAYMENTS_FIELD_UID,
  objectUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'paymentsReceived',
  label: 'Payments Received',
  icon: 'IconCash',
  relationTargetObjectMetadataUniversalIdentifier: PAYMENT_RECEIVED_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PR_INVOICE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
