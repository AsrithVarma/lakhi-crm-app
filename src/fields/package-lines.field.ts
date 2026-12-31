import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import {
  PACKAGE_LINE_OBJECT_UID,
  PACKAGE_LINES_FIELD_UID,
  PACKAGE_OBJECT_UID,
  PL_PACKAGE_FIELD_UID,
} from 'src/constants/m2-identifiers';

/** Inverse: the scope lines in this package. */
export default defineField({
  universalIdentifier: PACKAGE_LINES_FIELD_UID,
  objectUniversalIdentifier: PACKAGE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'lines',
  label: 'Lines',
  icon: 'IconListDetails',
  relationTargetObjectMetadataUniversalIdentifier: PACKAGE_LINE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PL_PACKAGE_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
