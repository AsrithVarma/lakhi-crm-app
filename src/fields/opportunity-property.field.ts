import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_PROPERTY_FIELD_UID,
  PROPERTY_OBJECT_UID,
  PROPERTY_OPPORTUNITIES_FIELD_UID,
} from 'src/constants/m1-identifiers';

/** The property this opportunity/project is for (many opportunities → one property). */
export default defineField({
  universalIdentifier: OPPORTUNITY_PROPERTY_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'property',
  label: 'Property',
  icon: 'IconHome',
  relationTargetObjectMetadataUniversalIdentifier: PROPERTY_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PROPERTY_OPPORTUNITIES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'propertyId',
  },
});
