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
