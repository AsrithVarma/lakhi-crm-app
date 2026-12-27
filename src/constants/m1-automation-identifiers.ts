/**
 * M1 — Lead & sales-pipeline AUTOMATIONS: universal identifiers for logic functions
 * and the names of the application variables / request headers they read.
 *
 * Every universalIdentifier is a fresh UUID v4, assigned once and never reused or
 * edited after commit (see CLAUDE.md). Business rules themselves are DATA (the
 * active Call Policy record) — these constants are only wiring, never policy numbers.
 */

/* Application variable: internal API base URL the logic functions call. */
export const INTERNAL_API_URL_VARIABLE_UID = 'd5fb0d7d-971f-4598-a293-ffe1933ef601';
export const INTERNAL_API_URL_ENV = 'LAKHI_INTERNAL_API_URL';

/* Logic function universal identifiers */
export const LEAD_CREATED_LOGIC_FUNCTION_UID = '5853d584-004c-43de-b954-4013c12f74cf';
export const CALL_LOG_SAVED_LOGIC_FUNCTION_UID = '259ea030-edbe-47b7-bf9f-180df4383c09';
export const WEBSITE_LEAD_INTAKE_LOGIC_FUNCTION_UID = 'ce0a98ff-058f-4390-b3c8-986c9c5bcd76';
export const CALENDLY_WEBHOOK_LOGIC_FUNCTION_UID = '440cb2b9-4529-48ea-94ae-288e0144b609';
export const SEED_CALL_POLICY_LOGIC_FUNCTION_UID = 'fcd595cd-9420-4eb2-bb90-ce0d122c26e9';

/* HTTP route paths (relative to the app's functions base URL) */
export const WEBSITE_LEAD_INTAKE_ROUTE = '/website-lead';
export const CALENDLY_WEBHOOK_ROUTE = '/calendly';

/**
 * Application-variable / environment names the intake endpoints read for secrets.
 * These are NOT committed values — they must be set as app variables before the
 * endpoints are wired to the live website form / Calendly (flagged for go-live).
 */
export const CALENDLY_SIGNING_KEY_ENV = 'LAKHI_CALENDLY_SIGNING_KEY';
export const WEBSITE_FORM_TOKEN_ENV = 'LAKHI_WEBSITE_FORM_TOKEN';

/* Forwarded request headers (lowercased; only forwarded headers reach the handler) */
export const CALENDLY_SIGNATURE_HEADER = 'calendly-webhook-signature';
export const WEBSITE_FORM_TOKEN_HEADER = 'x-lakhi-form-token';

/** Title prefixes used to make the automation's tasks idempotent / recognisable. */
export const FIRST_CALL_TASK_TITLE = 'First call';
export const FOLLOW_UP_TASK_TITLE = 'Follow-up call';
export const NEXT_ATTEMPT_TASK_TITLE = 'Call attempt';
export const CONSULTATION_TASK_TITLE = 'Consultation — prepare & meet';
