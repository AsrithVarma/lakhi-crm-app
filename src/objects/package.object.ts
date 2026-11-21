import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  PACKAGE_DESCRIPTION_FIELD_UID,
  PACKAGE_FIXED_PRICE_FIELD_UID,
  PACKAGE_IS_ACTIVE_FIELD_UID,
  PACKAGE_NAME_FIELD_UID,
  PACKAGE_OBJECT_UID,
  PACKAGE_PROJECT_TYPE_FIELD_UID,
  PACKAGE_PROJECT_TYPE_OPTIONS,
  PACKAGE_SCOPE_SUMMARY_FIELD_UID,
} from 'src/constants/m2-identifiers';

/**
 * Package — a fixed-price bundle (e.g. "2BHK rental makeover ₹3.5 L"). Used as a
 * quick starting point for a Quote. Owner/Admin edits packages in-app.
 */
export default defineObject({
  universalIdentifier: PACKAGE_OBJECT_UID,
  nameSingular: 'package',
  namePlural: 'packages',
  labelSingular: 'Package',
  labelPlural: 'Packages',
  description: 'A fixed-price project bundle',
  icon: 'IconGift',
  labelIdentifierFieldMetadataUniversalIdentifier: PACKAGE_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: PACKAGE_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: PACKAGE_DESCRIPTION_FIELD_UID,
      type: FieldType.TEXT,
      name: 'description',
      label: 'Description',
      icon: 'IconFileDescription',
    },
    {
      universalIdentifier: PACKAGE_PROJECT_TYPE_FIELD_UID,
      type: FieldType.SELECT,
      name: 'projectType',
      label: 'Project type',
      icon: 'IconLayoutGrid',
      options: PACKAGE_PROJECT_TYPE_OPTIONS,
      isNullable: true,
    },
    {
      universalIdentifier: PACKAGE_FIXED_PRICE_FIELD_UID,
      type: FieldType.CURRENCY,
      name: 'fixedPrice',
      label: 'Fixed price',
      description: 'All-in package price, INR',
      icon: 'IconCurrencyRupee',
      isNullable: true,
    },
    {
      universalIdentifier: PACKAGE_SCOPE_SUMMARY_FIELD_UID,
      type: FieldType.TEXT,
      name: 'scopeSummary',
      label: 'Scope summary',
      description: 'What the package covers',
      icon: 'IconListCheck',
    },
    {
      universalIdentifier: PACKAGE_IS_ACTIVE_FIELD_UID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCircleCheck',
      defaultValue: true,
    },
  ],
});
