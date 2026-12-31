import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import {
  PACKAGE_LINE_OBJECT_UID,
  PACKAGE_LINES_FIELD_UID,
  PACKAGE_OBJECT_UID,
  PL_PACKAGE_FIELD_UID,
} from 'src/constants/m2-identifiers';

/** The package this line belongs to (many lines -> one package). */
export default defineField({
  universalIdentifier: PL_PACKAGE_FIELD_UID,
  objectUniversalIdentifier: PACKAGE_LINE_OBJECT_UID,
  type: FieldType.RELATION,
  name: 'package',
  label: 'Package',
  icon: 'IconGift',
  relationTargetObjectMetadataUniversalIdentifier: PACKAGE_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: PACKAGE_LINES_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'packageId',
  },
});
