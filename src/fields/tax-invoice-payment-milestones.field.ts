import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { TAX_INVOICE_OBJECT_UID } from 'src/constants/m3-invoice-identifiers';
import {
  PAYMENT_MILESTONE_OBJECT_UID,
  PM_INVOICE_FIELD_UID,
  TAX_INVOICE_PAYMENT_MILESTONES_FIELD_UID,
} from 'src/constants/m3-payment-milestone-identifiers';

/** Inverse: payment milestones invoiced by this invoice. */
export default defineField({
  universalIdentifier: TAX_INVOICE_PAYMENT_MILESTONES_FIELD_UID,
  objectUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'paymentMilestones',
  label: 'Payment Milestones',
  icon: 'IconFlag',
  relationTargetObjectMetadataUniversalIdentifier: PAYMENT_MILESTONE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PM_INVOICE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
