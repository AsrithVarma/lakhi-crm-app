import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  LAM_BRAND_ALBUM_FIELD_UID,
  LAM_CODE_FIELD_UID,
  LAM_COLOUR_FIELD_UID,
  LAM_NAME_FIELD_UID,
  LAM_NOTES_FIELD_UID,
  LAM_PAGE_FIELD_UID,
  LAM_ROOM_FIELD_UID,
  LAMINATE_SELECTION_OBJECT_UID,
} from 'src/constants/m2-selection-identifiers';

/**
 * Laminate Selection — one per-room laminate / finish choice on a quote's
 * selection sheet (design deliverable, not part of the quote total). Mirrors the
 * real "Laminate list" tab: Room | Album/Brand | Code | Page no | Colour.
 */
export default defineObject({
  universalIdentifier: LAMINATE_SELECTION_OBJECT_UID,
  nameSingular: 'laminateSelection',
  namePlural: 'laminateSelections',
  labelSingular: 'Laminate Selection',
  labelPlural: 'Laminate Selections',
  description: 'A per-room laminate / finish choice on a quote selection sheet',
  icon: 'IconColorSwatch',
  labelIdentifierFieldMetadataUniversalIdentifier: LAM_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: LAM_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Item',
      description: 'e.g. TV unit, Wardrobe shutters',
      icon: 'IconTag',
    },
    {
      universalIdentifier: LAM_ROOM_FIELD_UID,
      type: FieldType.TEXT,
      name: 'room',
      label: 'Room',
      icon: 'IconHome',
    },
    {
      universalIdentifier: LAM_BRAND_ALBUM_FIELD_UID,
      type: FieldType.TEXT,
      name: 'brandAlbum',
      label: 'Album / brand',
      description: 'e.g. Welmica 5G, Virgo, Merino',
      icon: 'IconBook',
    },
    {
      universalIdentifier: LAM_CODE_FIELD_UID,
      type: FieldType.TEXT,
      name: 'code',
      label: 'Code',
      description: 'Laminate code, e.g. PL-174-856',
      icon: 'IconHash',
    },
    {
      universalIdentifier: LAM_PAGE_FIELD_UID,
      type: FieldType.TEXT,
      name: 'pageNo',
      label: 'Page no',
      icon: 'IconBookmark',
    },
    {
      universalIdentifier: LAM_COLOUR_FIELD_UID,
      type: FieldType.TEXT,
      name: 'colour',
      label: 'Colour',
      icon: 'IconPalette',
    },
    {
      universalIdentifier: LAM_NOTES_FIELD_UID,
      type: FieldType.TEXT,
      name: 'notes',
      label: 'Notes',
      icon: 'IconNotes',
    },
  ],
});
