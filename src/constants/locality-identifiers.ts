/**
 * Locality — apartment community / gated project (e.g. "Aparna Zicon", "My Home Sayuk").
 *
 * Localities are the primary way Lakhi groups its work: a lead's community, not its
 * company, is what matters. Each Locality will (next milestone) own a standard set of
 * Apartment Plans. This replaces the free-text `locality` field on Person with a managed
 * list of records so grouping, filtering and dashboards are reliable.
 *
 * Every universalIdentifier here is a fresh UUID v4, assigned once and never reused
 * or edited after commit (see CLAUDE.md / AGENTS.md).
 */

/* ----------------------------------------------------------------------------
 * Locality (new object — managed list)
 * -------------------------------------------------------------------------- */
export const LOCALITY_OBJECT_UID = 'dfeed221-55ff-43a3-ba1a-7b359e1de611';
export const LOCALITY_NAME_FIELD_UID = '5b26f658-5f13-4701-81ca-9c97dc897fd9';
export const LOCALITY_BUILDER_FIELD_UID = 'e5b813d1-bd0d-487f-a631-be7afb8e720a';
export const LOCALITY_ZONE_FIELD_UID = '91783d73-0356-4302-89d1-4fe950b2a929';

/* ----------------------------------------------------------------------------
 * Relation: Person → Locality (many people in one locality).
 * The owning (many-to-one) side lives on Person and carries the join column.
 * The legacy free-text `locality` field on Person is kept during migration.
 * -------------------------------------------------------------------------- */
export const PERSON_LOCALITY_RELATION_FIELD_UID = '59561d5f-60fe-4a2b-8be9-542f64ba8abb';
export const LOCALITY_PEOPLE_FIELD_UID = 'a73da42c-7537-4fa1-94d7-b8a7921319e1';

/* ----------------------------------------------------------------------------
 * Layout
 * -------------------------------------------------------------------------- */
export const LOCALITY_NAV_ITEM_UID = 'da6b242c-c25d-40b1-911b-926f11801e95';
export const PERSON_BY_LOCALITY_VIEW_UID = '590148e2-cc95-4caa-9e4b-8a0352c3e296';
