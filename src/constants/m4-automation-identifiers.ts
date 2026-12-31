/**
 * M4 — Project execution automation identifiers.
 *
 * Logic-function UIDs for the M4 runtime. Fresh UUID v4 per id, never reused.
 * The plan content itself (templates, phases, durations) is DATA, held in the
 * Project Plan Template / Project Plan Phase objects (seed: project-plan-templates.json).
 */

/** Auto-plan on Won — builds the project task plan when an Opportunity is Won. */
export const AUTO_PLAN_ON_WON_LOGIC_FUNCTION_UID = '7c3e9a16-2d4b-4f81-9a27-5e8c1b0d6f34';

/** Project health roll-up — recompute % complete / days delayed / health status
 *  when a project task changes (instant refresh on status flip). */
export const PROJECT_HEALTH_ON_TASK_CHANGE_LOGIC_FUNCTION_UID = '814c223c-2720-4553-bfaa-1ea820fc946e';

/** Project health roll-up — daily cron re-checks dates so projects move to
 *  At risk / Delayed on time even when no task changed that day. */
export const PROJECT_HEALTH_DAILY_LOGIC_FUNCTION_UID = 'dd691765-5843-47b9-a38a-953bc3a7b4e1';

/** Overdue tasks — daily cron: reminder (raise priority) then escalate
 *  (Urgent + escalatedAt + a manager escalation task) past the thresholds. */
export const OVERDUE_TASKS_DAILY_LOGIC_FUNCTION_UID = '46bbd80e-d9c3-49f6-ad37-993b43dce10d';

// Default plan templates are seeded on install by the single post-install
// function (seed-call-policy -> seedDefaultProjectPlans), so no separate
// seeder UID is needed here. The plan content itself stays editable in-app.

/** Payment milestones on Won — materialises the payment schedule from the Milestone Template. */
export const CREATE_MILESTONES_ON_WON_LOGIC_FUNCTION_UID = '0707c2ef-45cb-4a89-a0ab-b5bc4b570e23';

/* -------------------------------------------------------------------------- */
/* Won-automation concurrency locks (M3/M4)                                   */
/* -------------------------------------------------------------------------- */

/**
 * Opportunity DATE_TIME claim fields used as ATOMIC LOCKS by the Won automations
 * to prevent duplicate child creation under rapid/concurrent Won events. Each is
 * set (compare-and-set) while its handler creates, then cleared. Internal
 * plumbing — not business data; see lib/won-idempotency.ts. Fresh UUID v4 each.
 */
export const MILESTONES_CLAIMED_AT_FIELD_UID = 'a72299c3-f0b9-4fef-8801-a0314a9a41a0';
export const MILESTONES_CLAIMED_AT_FIELD_NAME = 'milestonesClaimedAt';

export const PLAN_CLAIMED_AT_FIELD_UID = '9a10cbc7-5c2b-43a9-b50a-6b8ded9b03b7';
export const PLAN_CLAIMED_AT_FIELD_NAME = 'planClaimedAt';
