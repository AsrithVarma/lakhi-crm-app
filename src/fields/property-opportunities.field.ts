import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_PROPERTY_FIELD_UID,
  PROPERTY_OBJECT_UID,
  PROPERTY_OPPORTUNITIES_FIELD_UID,
} from 'src/constants/m1-identifiers';

/** Inverse: opportunities for this property. */
export default defineField({
  universalIdentifier: PROPERTY_OPPORTUNITIES_FIELD_UID,
  objectUniversalIdentifier: PROPERTY_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'opportunities',
  label: 'Opportunities',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_PROPERTY_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
