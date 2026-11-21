import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import { PROPERTY_OBJECT_UID } from 'src/constants/m1-identifiers';
import {
  PROPERTY_SITE_VISITS_FIELD_UID,
  SITE_VISIT_OBJECT_UID,
  SITE_VISIT_PROPERTY_FIELD_UID,
} from 'src/constants/m2-identifiers';

/** The property this visit is at (many visits -> one property). */
export default defineField({
  universalIdentifier: SITE_VISIT_PROPERTY_FIELD_UID,
  objectUniversalIdentifier: SITE_VISIT_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'property',
  label: 'Property',
  icon: 'IconHome',
  relationTargetObjectMetadataUniversalIdentifier: PROPERTY_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PROPERTY_SITE_VISITS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'propertyId',
  },
});
