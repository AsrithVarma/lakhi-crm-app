import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_TAX_INVOICES_FIELD_UID,
  TAX_INVOICE_OBJECT_UID,
  TI_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** The opportunity/project this invoice is for. */
export default defineField({
  universalIdentifier: TI_OPPORTUNITY_FIELD_UID,
  objectUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Opportunity',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_TAX_INVOICES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'opportunityId',
  },
});
