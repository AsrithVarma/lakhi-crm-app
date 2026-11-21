import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  MILESTONE_TEMPLATE_LINE_OBJECT_UID,
  MILESTONE_TRIGGER_OPTIONS,
  MTL_NAME_FIELD_UID,
  MTL_PERCENTAGE_FIELD_UID,
  MTL_SEQUENCE_FIELD_UID,
  MTL_TRIGGER_FIELD_UID,
} from 'src/constants/m2-milestone-identifiers';

/** One ordered milestone line within a Milestone Template (name, %, trigger). */
export default defineObject({
  universalIdentifier: MILESTONE_TEMPLATE_LINE_OBJECT_UID,
  nameSingular: 'milestoneTemplateLine',
  namePlural: 'milestoneTemplateLines',
  labelSingular: 'Milestone Template Line',
  labelPlural: 'Milestone Template Lines',
  description: 'A single milestone (%, trigger) inside a template',
  icon: 'IconListCheck',
  labelIdentifierFieldMetadataUniversalIdentifier: MTL_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: MTL_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'e.g. "Booking advance", "Design sign-off"',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: MTL_PERCENTAGE_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'percentage',
      label: 'Percentage',
      description: 'Share of project value (lines should total 100)',
      icon: 'IconPercentage',
      isNullable: true,
    },
    {
      universalIdentifier: MTL_TRIGGER_FIELD_UID,
      type: FieldType.SELECT,
      name: 'trigger',
      label: 'Trigger',
      icon: 'IconBolt',
      options: MILESTONE_TRIGGER_OPTIONS,
      isNullable: true,
    },
    {
      universalIdentifier: MTL_SEQUENCE_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'sequence',
      label: 'Sequence',
      icon: 'IconSortAscendingNumbers',
      isNullable: true,
    },
  ],
});
