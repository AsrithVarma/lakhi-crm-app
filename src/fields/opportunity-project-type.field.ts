import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  OPPORTUNITY_PROJECT_TYPE_FIELD_UID,
  PROJECT_TYPE_OPTIONS,
} from 'src/constants/m1-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITY_PROJECT_TYPE_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'projectType',
  label: 'Project type',
  icon: 'IconLayoutGrid',
  options: PROJECT_TYPE_OPTIONS,
  isNullable: true,
});
