import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  LOCALITY_BUILDER_FIELD_UID,
  LOCALITY_NAME_FIELD_UID,
  LOCALITY_OBJECT_UID,
  LOCALITY_ZONE_FIELD_UID,
} from 'src/constants/locality-identifiers';

/**
 * A locality = an apartment community / gated project Lakhi works in
 * (e.g. "Aparna Zicon", "My Home Sayuk"). People and Properties belong to one.
 * Next milestone: each Locality owns a standard set of Apartment Plans.
 */
export default defineObject({
  universalIdentifier: LOCALITY_OBJECT_UID,
  nameSingular: 'locality',
  namePlural: 'localities',
  labelSingular: 'Locality',
  labelPlural: 'Localities',
  description: 'An apartment community / gated project (e.g. Aparna Zicon, My Home Sayuk)',
  icon: 'IconMapPin',
  labelIdentifierFieldMetadataUniversalIdentifier: LOCALITY_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: LOCALITY_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'Community / project name, e.g. "Aparna Zicon"',
      icon: 'IconBuildingCommunity',
    },
    {
      universalIdentifier: LOCALITY_BUILDER_FIELD_UID,
      type: FieldType.TEXT,
      name: 'builder',
      label: 'Builder / Developer',
      description: 'The developer of the community, e.g. "Aparna Constructions"',
      icon: 'IconBuildingSkyscraper',
      isNullable: true,
    },
    {
      universalIdentifier: LOCALITY_ZONE_FIELD_UID,
      type: FieldType.TEXT,
      name: 'zone',
      label: 'Zone / Area',
      description: 'Part of the city, e.g. "Gachibowli", "Kokapet", "Nizampet"',
      icon: 'IconMap2',
      isNullable: true,
    },
  ],
});
