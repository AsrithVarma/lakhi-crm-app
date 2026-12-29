/**
 * M2 / Slice 5 — Selection-sheet identifiers.
 *
 * Laminate & electrical selection sheets are the design deliverable that rides
 * alongside a quote (see docs/m2-quote-format.md §1 companion tabs): per-room
 * laminate choices and per-area lighting fixtures. They are structured child
 * records of a Quote (like Quote Line Items), shown on the Quote record page.
 * Not part of the quote total. Fresh UUID v4 per identifier.
 */

/* ----------------------------------------------------------------------------
 * Laminate Selection — per-room laminate / finish choice.
 *   Room | Album/Brand | Code | Page no | Colour
 * -------------------------------------------------------------------------- */
export const LAMINATE_SELECTION_OBJECT_UID = 'a1e2c3d4-5b6f-4a7c-8d9e-0f1a2b3c4d5e';
export const LAM_NAME_FIELD_UID = 'b2f3d4e5-6c7a-4b8d-9e0f-1a2b3c4d5e6f';
export const LAM_ROOM_FIELD_UID = 'c3a4e5f6-7d8b-4c9e-8f1a-2b3c4d5e6f70';
export const LAM_BRAND_ALBUM_FIELD_UID = 'd4b5f6a7-8e9c-4d0f-9a2b-3c4d5e6f7081';
export const LAM_CODE_FIELD_UID = 'e5c6a7b8-9f0d-4e1a-8b3c-4d5e6f708192';
export const LAM_PAGE_FIELD_UID = 'f6d7b8c9-0a1e-4f2b-9c4d-5e6f708192a3';
export const LAM_COLOUR_FIELD_UID = '07e8c9da-1b2f-4a3c-8d5e-6f708192a3b4';
export const LAM_NOTES_FIELD_UID = '18f9dae0-2c3a-4b4d-9e6f-708192a3b4c5';
export const LAM_QUOTE_FIELD_UID = '290adbf1-3d4b-4c5e-8f70-8192a3b4c5d6';
export const QUOTE_LAMINATE_SELECTIONS_FIELD_UID = '3a1bec02-4e5c-4d6f-9081-92a3b4c5d6e7';

/* ----------------------------------------------------------------------------
 * Electrical Selection — per-area lighting / electrical fixture & quantity.
 * -------------------------------------------------------------------------- */
export const ELECTRICAL_SELECTION_OBJECT_UID = '4b2cfd13-5f6d-4e7a-8192-a3b4c5d6e7f8';
export const ELEC_NAME_FIELD_UID = '5c3dfe24-6a7e-4f8b-92a3-b4c5d6e7f809';
export const ELEC_AREA_FIELD_UID = '6d4eff35-7b8f-4a9c-83b4-c5d6e7f8091a';
export const ELEC_FIXTURE_TYPE_FIELD_UID = '7e5f0046-8c9a-4b0d-94c5-d6e7f8091a2b';
export const ELEC_BRAND_FIELD_UID = '8f601157-9d0b-4c1e-85d6-e7f8091a2b3c';
export const ELEC_SPEC_FIELD_UID = '90712268-ae1c-4d2f-96e7-f8091a2b3c4d';
export const ELEC_QUANTITY_FIELD_UID = 'a1823379-bf2d-4e3a-87f8-091a2b3c4d5e';
export const ELEC_NOTES_FIELD_UID = 'b293448a-c03e-4f4b-9809-1a2b3c4d5e6f';
export const ELEC_QUOTE_FIELD_UID = 'c3a4559b-d14f-4a5c-881a-2b3c4d5e6f70';
export const QUOTE_ELECTRICAL_SELECTIONS_FIELD_UID = 'd4b5660c-e25a-4b6d-992b-3c4d5e6f7081';
