import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  MILESTONE_PROJECT_TYPE_OPTIONS,
  MILESTONE_TEMPLATE_OBJECT_UID,
  MT_DESCRIPTION_FIELD_UID,
  MT_IS_ACTIVE_FIELD_UID,
  MT_NAME_FIELD_UID,
  MT_PROJECT_TYPE_FIELD_UID,
} from 'src/constants/m2-milestone-identifiers';

/**
 * Payment Milestone Template (Lakhi Settings) — ordered % milestones for a
 * project type. On Won (M4) a project's payment milestones are created from the
 * matching template. Editable by Owner/Admin.
 */
export default defineObject({
  universalIdentifier: MILESTONE_TEMPLATE_OBJECT_UID,
  nameSingular: 'milestoneTemplate',
  namePlural: 'milestoneTemplates',
  labelSingular: 'Milestone Template',
  labelPlural: 'Milestone Templates',
  description: 'Payment milestone template (% splits + triggers) by project type',
  icon: 'IconTemplate',
  labelIdentifierFieldMetadataUniversalIdentifier: MT_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: MT_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'e.g. "Standard project" or "Rental makeover"',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: MT_PROJECT_TYPE_FIELD_UID,
      type: FieldType.SELECT,
      name: 'projectType',
      label: 'Project type',
      icon: 'IconLayoutGrid',
      options: MILESTONE_PROJECT_TYPE_OPTIONS,
      isNullable: true,
    },
    {
      universalIdentifier: MT_DESCRIPTION_FIELD_UID,
      type: FieldType.TEXT,
      name: 'description',
      label: 'Description',
      icon: 'IconFileDescription',
    },
    {
      universalIdentifier: MT_IS_ACTIVE_FIELD_UID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCircleCheck',
      defaultValue: true,
    },
  ],
});
