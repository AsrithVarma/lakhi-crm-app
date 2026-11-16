import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  CALL_LOG_OBJECT_UID,
  CALL_LOG_OPPORTUNITY_FIELD_UID,
  OPPORTUNITY_CALL_LOGS_FIELD_UID,
} from 'src/constants/m1-identifiers';

/** The opportunity (lead) this call was about (many call logs → one opportunity). */
export default defineField({
  universalIdentifier: CALL_LOG_OPPORTUNITY_FIELD_UID,
  objectUniversalIdentifier: CALL_LOG_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Opportunity',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_CALL_LOGS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'opportunityId',
  },
});
