/**
 * Phase 2 · Slice 1 — universal identifiers and option sets for the settings-driven
 * pricing-rules layer: the Quote Pricing Settings object and the Scope Template object.
 *
 * Every universalIdentifier and every select-option `id` is a fresh UUID v4, assigned once
 * and never reused or edited after it is committed (see CLAUDE.md). The Scope Template's
 * projectType reuses the ProjectType VALUES from m1-identifiers but has its OWN option ids
 * (reusing another field's option ids breaks `twenty app apply`).
 *
 * Pricing rules themselves are DATA, not code — only structure lives here. Neutral defaults
 * (percentages 0, multipliers 1) are the seeded working defaults so no existing quote total
 * changes until Owner/Admin enters real figures.
 */

import { ProjectType } from 'src/constants/m1-identifiers';

/** Twenty tag colors (SDK `TAG_COLORS`). Keep in sync with the SDK's union. */
type TagColor =
  | 'red' | 'ruby' | 'crimson' | 'tomato' | 'orange' | 'amber' | 'yellow' | 'lime'
  | 'grass' | 'green' | 'jade' | 'mint' | 'turquoise' | 'cyan' | 'sky' | 'blue'
  | 'iris' | 'violet' | 'purple' | 'plum' | 'pink' | 'bronze' | 'gold' | 'brown' | 'gray';

type SelectOption = {
  id: string;
  value: string;
  label: string;
  position: number;
  color: TagColor;
};

// ── Quote Pricing Settings (Lakhi Settings) ─────────────────────────────────
export const QUOTE_PRICING_SETTINGS_OBJECT_UID = 'f48f791e-4b18-4f00-828b-688d52fa0ff8';
export const QPS_NAME_FIELD_UID = 'a5e9406d-3278-49b7-bf88-0af4fdc22225';
export const QPS_LOADING_PERCENT_FIELD_UID = '32a0f847-25e9-44d9-810e-84dcce414975';
export const QPS_HARDWARE_ALLOWANCE_PERCENT_FIELD_UID = '1175b8be-b7b0-41c5-a5f8-55b0f9abc10e';
export const QPS_FLAT_CHARGE_AMOUNT_FIELD_UID = '43fb1528-fdc6-4d7f-bc89-d64032a13555';
export const QPS_FLAT_CHARGE_LABEL_FIELD_UID = 'e799ae51-0298-4177-8c65-a11f1ffb09f4';
export const QPS_MINIMUM_ORDER_VALUE_FIELD_UID = '1ad69d37-39de-4d1d-a465-b7bdcccfbe78';
export const QPS_ROUND_GRAND_TOTAL_TO_FIELD_UID = 'd313acbc-0197-4e91-ad2f-59fb1bfee37b';
export const QPS_TIER_MULTIPLIER_STANDARD_FIELD_UID = '65053994-758b-4879-85bf-e3a62fdf5026';
export const QPS_TIER_MULTIPLIER_PREMIUM_FIELD_UID = '1bd68d33-88a4-4c68-8a3b-93e75fd36da7';
export const QPS_TIER_MULTIPLIER_LUXURY_FIELD_UID = '69e801cd-886c-4480-a091-1d56ea88579b';
export const QPS_IS_ACTIVE_FIELD_UID = 'bbab6b29-3285-4937-a056-4f668ef28420';

// ── Scope Template ──────────────────────────────────────────────────────────
export const SCOPE_TEMPLATE_OBJECT_UID = 'b1f89bfe-4165-4cb9-89dc-709d07e48c6e';
export const SCOPE_TEMPLATE_NAME_FIELD_UID = '601e4c66-567e-4371-bc9e-e039e388c218';
export const SCOPE_TEMPLATE_PROJECT_TYPE_FIELD_UID = '715a03ee-9166-4f27-b70f-0279763c8206';
export const SCOPE_TEMPLATE_INCLUSIONS_FIELD_UID = 'dde58477-71ce-4d1d-9bcd-66311669d6d0';
export const SCOPE_TEMPLATE_EXCLUSIONS_FIELD_UID = '7a4189b8-83ca-4af4-a721-ed91889113f1';
export const SCOPE_TEMPLATE_IS_ACTIVE_FIELD_UID = 'd6236a87-c0d2-496e-9340-0f58b5572cdf';

/**
 * Scope Template projectType options — SAME ProjectType values as Opportunity.projectType
 * (so a template joins to the opportunity) but with their OWN fresh option ids: reusing
 * another field's option ids breaks `twenty app apply`.
 */
export const SCOPE_TEMPLATE_PROJECT_TYPE_OPTIONS: SelectOption[] = [
  { id: '86454092-b3c9-4fa0-ba0f-cbebfdeee645', value: ProjectType.FULL_HOME_INTERIOR, label: 'Full home interior', position: 0, color: 'blue' },
  { id: 'b4330029-31e4-4aaa-918e-18f627d0ed7a', value: ProjectType.KITCHEN_ONLY, label: 'Kitchen only', position: 1, color: 'orange' },
  { id: '790ee431-1168-4372-98d7-2776c0e827bd', value: ProjectType.RENTAL_MAKEOVER, label: 'Rental makeover', position: 2, color: 'green' },
  { id: 'dc4984b2-044c-4e48-9564-91e2d833d931', value: ProjectType.SINGLE_ROOM, label: 'Single room', position: 3, color: 'purple' },
  { id: '75441e15-fa14-488a-9f12-c43074204881', value: ProjectType.COMMERCIAL, label: 'Commercial', position: 4, color: 'gray' },
];
