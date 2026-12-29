import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  ELEC_AREA_FIELD_UID,
  ELEC_BRAND_FIELD_UID,
  ELEC_FIXTURE_TYPE_FIELD_UID,
  ELEC_NAME_FIELD_UID,
  ELEC_NOTES_FIELD_UID,
  ELEC_QUANTITY_FIELD_UID,
  ELEC_SPEC_FIELD_UID,
  ELECTRICAL_SELECTION_OBJECT_UID,
} from 'src/constants/m2-selection-identifiers';

/**
 * Electrical Selection — one per-area lighting / electrical fixture choice on a
 * quote's selection sheet (design deliverable, not part of the quote total).
 * Mirrors the real "Electrical list" tab: fixtures & quantities per area.
 */
export default defineObject({
  universalIdentifier: ELECTRICAL_SELECTION_OBJECT_UID,
  nameSingular: 'electricalSelection',
  namePlural: 'electricalSelections',
  labelSingular: 'Electrical Selection',
  labelPlural: 'Electrical Selections',
  description: 'A per-area lighting / electrical fixture choice on a quote selection sheet',
  icon: 'IconBulb',
  labelIdentifierFieldMetadataUniversalIdentifier: ELEC_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: ELEC_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Fixture',
      description: 'e.g. 15 W panel light, Profile light',
      icon: 'IconTag',
    },
    {
      universalIdentifier: ELEC_AREA_FIELD_UID,
      type: FieldType.TEXT,
      name: 'area',
      label: 'Area / room',
      icon: 'IconHome',
    },
    {
      universalIdentifier: ELEC_FIXTURE_TYPE_FIELD_UID,
      type: FieldType.TEXT,
      name: 'fixtureType',
      label: 'Fixture type',
      description: 'e.g. Panel, Profile, Spot, Pendant',
      icon: 'IconBulb',
    },
    {
      universalIdentifier: ELEC_BRAND_FIELD_UID,
      type: FieldType.TEXT,
      name: 'brand',
      label: 'Brand',
      description: 'e.g. Wipro, Havells, Philips, Crompton',
      icon: 'IconBuildingStore',
    },
    {
      universalIdentifier: ELEC_SPEC_FIELD_UID,
      type: FieldType.TEXT,
      name: 'specification',
      label: 'Specification',
      description: 'e.g. 15 W, 3000K warm white',
      icon: 'IconBolt',
    },
    {
      universalIdentifier: ELEC_QUANTITY_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'quantity',
      label: 'Quantity',
      icon: 'IconNumbers',
      defaultValue: 1,
    },
    {
      universalIdentifier: ELEC_NOTES_FIELD_UID,
      type: FieldType.TEXT,
      name: 'notes',
      label: 'Notes',
      icon: 'IconNotes',
    },
  ],
});
