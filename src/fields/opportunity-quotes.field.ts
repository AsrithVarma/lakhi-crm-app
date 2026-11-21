import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_QUOTES_FIELD_UID,
  QUOTE_OBJECT_UID,
  QUOTE_OPPORTUNITY_FIELD_UID,
} from 'src/constants/m2-quote-identifiers';

/** Inverse: quotes for this opportunity. */
export default defineField({
  universalIdentifier: OPPORTUNITY_QUOTES_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'quotes',
  label: 'Quotes',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: QUOTE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: QUOTE_OPPORTUNITY_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
