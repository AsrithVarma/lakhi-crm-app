import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  PROPERTY_ADDRESS_FIELD_UID,
  PROPERTY_CARPET_AREA_FIELD_UID,
  PROPERTY_CONFIGURATION_FIELD_UID,
  PROPERTY_LOCALITY_FIELD_UID,
  PROPERTY_NAME_FIELD_UID,
  PROPERTY_OBJECT_UID,
  PROPERTY_TYPE_FIELD_UID,
  PROPERTY_TYPE_OPTIONS,
  PropertyType,
} from 'src/constants/m1-identifiers';

export default defineObject({
  universalIdentifier: PROPERTY_OBJECT_UID,
  nameSingular: 'property',
  namePlural: 'properties',
  labelSingular: 'Property',
  labelPlural: 'Properties',
  description: 'A client property (flat / home / site) a lead or project is for',
  icon: 'IconHome',
  labelIdentifierFieldMetadataUniversalIdentifier: PROPERTY_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: PROPERTY_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'A short label for the property, e.g. "Prestige Lakeside 3BHK"',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: PROPERTY_TYPE_FIELD_UID,
      type: FieldType.SELECT,
      name: 'propertyType',
      label: 'Property type',
      icon: 'IconBuildingSkyscraper',
      options: PROPERTY_TYPE_OPTIONS,
      defaultValue: `'${PropertyType.APARTMENT}'`,
    },
    {
      universalIdentifier: PROPERTY_CONFIGURATION_FIELD_UID,
      type: FieldType.TEXT,
      name: 'configuration',
      label: 'Configuration',
      description: 'e.g. 2 BHK, 3 BHK, Duplex',
      icon: 'IconRuler2',
    },
    {
      universalIdentifier: PROPERTY_CARPET_AREA_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'carpetAreaSqft',
      label: 'Carpet area (sq ft)',
      icon: 'IconRulerMeasure',
      isNullable: true,
    },
    {
      universalIdentifier: PROPERTY_LOCALITY_FIELD_UID,
      type: FieldType.TEXT,
      name: 'locality',
      label: 'Locality',
      icon: 'IconMapPin',
    },
    {
      universalIdentifier: PROPERTY_ADDRESS_FIELD_UID,
      type: FieldType.ADDRESS,
      name: 'propertyAddress',
      label: 'Address',
      icon: 'IconMapPins',
    },
  ],
});
