import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_PAYMENTS_FIELD_UID,
  PAYMENT_RECEIVED_OBJECT_UID,
  PR_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** The opportunity/project this payment is against. */
export default defineField({
  universalIdentifier: PR_OPPORTUNITY_FIELD_UID,
  objectUniversalIdentifier: PAYMENT_RECEIVED_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Opportunity',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_PAYMENTS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'opportunityId',
  },
});
