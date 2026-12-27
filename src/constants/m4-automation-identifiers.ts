/**
 * M4 — Project execution automation identifiers.
 *
 * Logic-function UIDs for the M4 runtime. Fresh UUID v4 per id, never reused.
 * The plan content itself (templates, phases, durations) is DATA, held in the
 * Project Plan Template / Project Plan Phase objects (seed: project-plan-templates.json).
 */

/** Auto-plan on Won — builds the project task plan when an Opportunity is Won. */
export const AUTO_PLAN_ON_WON_LOGIC_FUNCTION_UID = '7c3e9a16-2d4b-4f81-9a27-5e8c1b0d6f34';

// Default plan templates are seeded on install by the single post-install
// function (seed-call-policy -> seedDefaultProjectPlans), so no separate
// seeder UID is needed here. The plan content itself stays editable in-app.
