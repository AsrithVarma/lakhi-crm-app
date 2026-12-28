import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { TASK_VENDOR_FIELD_UID, VENDOR_TASKS_FIELD_UID } from 'src/constants/m4-identifiers';
import { VENDOR_OBJECT_UID } from 'src/constants/m3-vendor-identifiers';

/** The vendor carrying out this project task (e.g. carpenter for an install). */
export default defineField({
  universalIdentifier: TASK_VENDOR_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  type: FieldType.RELATION,
  name: 'vendor',
  label: 'Vendor',
  icon: 'IconBuildingStore',
  relationTargetObjectMetadataUniversalIdentifier: VENDOR_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: VENDOR_TASKS_FIELD_UID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'vendorId',
  },
});
