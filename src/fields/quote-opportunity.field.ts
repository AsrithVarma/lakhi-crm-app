import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_QUOTES_FIELD_UID,
  QUOTE_OBJECT_UID,
  QUOTE_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m2-quote-identifiers';

/** The opportunity this quote is for (many quotes/versions -> one opportunity). */
export default defineField({
  universalIdentifier: QUOTE_OPPORTUNITY_FIELD_UID,
  objectUniversalIdentifier: QUOTE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Opportunity',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_QUOTES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'opportunityId',
  },
});
