import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_VENDOR_BILLS_FIELD_UID,
  VB_OPPORTUNITY_FIELD_UID,
  VENDOR_BILL_OBJECT_UID,
} from 'src/constants/m3-vendor-identifiers';

/** The project this bill is for (optional). */
export default defineField({
  universalIdentifier: VB_OPPORTUNITY_FIELD_UID,
  objectUniversalIdentifier: VENDOR_BILL_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Opportunity',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_VENDOR_BILLS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'opportunityId',
  },
});
