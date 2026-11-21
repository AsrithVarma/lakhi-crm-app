import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_PAYMENT_MILESTONES_FIELD_UID,
  PAYMENT_MILESTONE_OBJECT_UID,
  PM_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m3-payment-milestone-identifiers';

/** Inverse: payment milestones for this project. */
export default defineField({
  universalIdentifier: OPPORTUNITY_PAYMENT_MILESTONES_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'paymentMilestones',
  label: 'Payment Milestones',
  icon: 'IconFlag',
  relationTargetObjectMetadataUniversalIdentifier: PAYMENT_MILESTONE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PM_OPPORTUNITY_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
