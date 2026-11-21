import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_PAYMENTS_FIELD_UID,
  PAYMENT_RECEIVED_OBJECT_UID,
  PR_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';

/** Inverse: payments received for this opportunity. */
export default defineField({
  universalIdentifier: OPPORTUNITY_PAYMENTS_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'paymentsReceived',
  label: 'Payments Received',
  icon: 'IconCash',
  relationTargetObjectMetadataUniversalIdentifier: PAYMENT_RECEIVED_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PR_OPPORTUNITY_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
