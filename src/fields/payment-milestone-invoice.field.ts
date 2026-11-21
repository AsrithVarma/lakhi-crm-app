import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import { TAX_INVOICE_OBJECT_UID } from 'src/constants/m3-invoice-identifiers';
import {
  PAYMENT_MILESTONE_OBJECT_UID,
  PM_INVOICE_FIELD_UID,
  TAX_INVOICE_PAYMENT_MILESTONES_FIELD_UID,
} from 'src/constants/m3-payment-milestone-identifiers';

/** The tax invoice raised for this milestone (optional, once invoiced). */
export default defineField({
  universalIdentifier: PM_INVOICE_FIELD_UID,
  objectUniversalIdentifier: PAYMENT_MILESTONE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'taxInvoice',
  label: 'Tax Invoice',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: TAX_INVOICE_PAYMENT_MILESTONES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'taxInvoiceId',
  },
});
