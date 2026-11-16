import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  OPPORTUNITY_SCOPE_TAGS_FIELD_UID,
  SCOPE_TAG_OPTIONS,
} from 'src/constants/m1-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITY_SCOPE_TAGS_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.MULTI_SELECT,
  name: 'scopeTags',
  label: 'Scope',
  description: 'What the project covers (wardrobes, kitchen, false ceiling, …)',
  icon: 'IconTags',
  options: SCOPE_TAG_OPTIONS,
  isNullable: true,
});
