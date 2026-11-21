import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_TAX_INVOICES_FIELD_UID,
  TAX_INVOICE_OBJECT_UID,
  TI_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** Inverse: tax invoices for this opportunity. */
export default defineField({
  universalIdentifier: OPPORTUNITY_TAX_INVOICES_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'taxInvoices',
  label: 'Tax Invoices',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: TI_OPPORTUNITY_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
