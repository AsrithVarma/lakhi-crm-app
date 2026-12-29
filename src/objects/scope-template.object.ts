import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  SCOPE_TEMPLATE_EXCLUSIONS_FIELD_UID,
  SCOPE_TEMPLATE_INCLUSIONS_FIELD_UID,
  SCOPE_TEMPLATE_IS_ACTIVE_FIELD_UID,
  SCOPE_TEMPLATE_NAME_FIELD_UID,
  SCOPE_TEMPLATE_OBJECT_UID,
  SCOPE_TEMPLATE_PROJECT_TYPE_FIELD_UID,
  SCOPE_TEMPLATE_PROJECT_TYPE_OPTIONS,
} from 'src/constants/m2-pricing-identifiers';

/**
 * Lakhi Settings — Scope Template. Standard inclusions/exclusions per project type, kept
 * AS DATA so Owner/Admin edit the scope wording without a developer. The quote document
 * reads the first active template matching the opportunity's project type and renders it
 * as a Scope block. One newline-separated line per inclusion / exclusion.
 */
export default defineObject({
  universalIdentifier: SCOPE_TEMPLATE_OBJECT_UID,
  nameSingular: 'scopeTemplate',
  namePlural: 'scopeTemplates',
  labelSingular: 'Scope Template',
  labelPlural: 'Scope Templates',
  description: 'Standard scope inclusions/exclusions per project type, shown on the quote document',
  icon: 'IconListCheck',
  labelIdentifierFieldMetadataUniversalIdentifier: SCOPE_TEMPLATE_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: SCOPE_TEMPLATE_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Template name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: SCOPE_TEMPLATE_PROJECT_TYPE_FIELD_UID,
      type: FieldType.SELECT,
      name: 'projectType',
      label: 'Project type',
      icon: 'IconLayoutGrid',
      options: SCOPE_TEMPLATE_PROJECT_TYPE_OPTIONS,
      isNullable: true,
    },
    {
      universalIdentifier: SCOPE_TEMPLATE_INCLUSIONS_FIELD_UID,
      type: FieldType.TEXT,
      name: 'inclusions',
      label: 'Inclusions',
      description: 'One inclusion per line',
      icon: 'IconCircleCheck',
    },
    {
      universalIdentifier: SCOPE_TEMPLATE_EXCLUSIONS_FIELD_UID,
      type: FieldType.TEXT,
      name: 'exclusions',
      label: 'Exclusions',
      description: 'One exclusion per line',
      icon: 'IconCircleMinus',
    },
    {
      universalIdentifier: SCOPE_TEMPLATE_IS_ACTIVE_FIELD_UID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      description: 'The quote document uses the active template for the project type',
      icon: 'IconCircleCheck',
      defaultValue: true,
    },
  ],
});
