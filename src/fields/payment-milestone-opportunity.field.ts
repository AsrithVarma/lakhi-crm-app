import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_PAYMENT_MILESTONES_FIELD_UID,
  PAYMENT_MILESTONE_OBJECT_UID,
  PM_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m3-payment-milestone-identifiers';

/** The project this payment milestone belongs to. */
export default defineField({
  universalIdentifier: PM_OPPORTUNITY_FIELD_UID,
  objectUniversalIdentifier: PAYMENT_MILESTONE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Opportunity',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_PAYMENT_MILESTONES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'opportunityId',
  },
});
