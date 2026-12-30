# Payment Milestones on Won — Design

**Status:** approved pending builder check
**Date:** 2026-12-30
**Milestone:** deferred-work-log item 2 (quote → milestones), the M2 → M3 bridge
**Author:** this session, with owner sign-off on the schedules

## Intent & why

When a deal is Won, Lakhi's accounts team needs the project's **payment
schedule** to exist as records so each stage can be invoiced and tracked to
Paid. Today the schema is ready — `Payment Milestone` links to the
Opportunity and to an invoice, and the `Milestone Template` → `Milestone
Template Line` settings objects describe the ordered % splits per project
type — but **nothing creates the milestones**. M4's `auto-plan-on-won`
builds the task plan on Won; it does not touch payment milestones. This
design fills that gap: a Won-triggered logic function that materialises a
project's payment milestones from the matching template.

The quote supplies the **value** (the Won amount); **Won** is the trigger.
Both object descriptions already say "created from the Milestone Template on
Won", and the questionnaire collects the booking advance at Won — so Won is
the correct event, not quote-acceptance.

## Goals

- On Opportunity → Won, create one `Payment Milestone` per line of the
  matching, active `Milestone Template`, linked to the Opportunity.
- Each milestone: `name`, `percentage`, `amount` (= percentage × Won value,
  INR), `trigger` (copied from the template line), `sequence`, `status =
  PENDING`, `dueDate` left null.
- Template selection is **data-driven** (no hard-coded schedule in code):
  match by the Opportunity's project type, falling back to an active
  default, mirroring `resolvePlanTemplate`.
- **Idempotent**: re-running (or the extra "updated" events Won emits) never
  duplicates milestones.
- Seed the two confirmed templates so the automation has something to match,
  and so the feature is verifiable end-to-end.
- Unit tests for the pure composition (% → amount, rounding, template
  matching, idempotency decision).

## Non-goals

- **No invoicing / GST / numbering.** Creating a `Tax Invoice` from a
  milestone, GST maths, and invoice numbering stay in M3 (blocked on CA
  sign-off). This design stops at creating the Payment Milestone records.
- **No due-date scheduling.** Milestones are *trigger*-based
  (ON_BOOKING … ON_HANDOVER), not dated; `dueDate` stays null. A later M3
  slice can set/advance `status` and `dueDate` as triggers fire.
- **No status progression.** All milestones start `PENDING`; advancing to
  DUE/INVOICED/PAID is out of scope here.
- **No UI/view changes beyond what exists.** Payment Milestones already have
  a nav item (`PAYMENT_MILESTONE_NAV_UID`); no new view is required (confirm
  during build — add only if one is missing).

## Anti-goals (would make this a failure even if it "works")

- Creating milestones for a deal that is **not** Won (e.g. on every
  Opportunity edit), or **duplicating** them on re-fire.
- Hard-coding the 10/50/35/5 or 50/50 numbers anywhere in a logic function —
  they must live in template records (CLAUDE.md: business rules are data).
- Milestone amounts that don't reconcile to the project value (rounding that
  loses or invents rupees so the lines don't sum to the Won amount).

## Constraints

- **Business rules are data** (CLAUDE.md). Percentages and triggers come
  from `Milestone Template Line` records, never from code.
- **Money in INR**; write via `inrToMoney(inr)` →
  `{ amountMicros, currencyCode: 'INR' }` ([quote-client.ts:18](../../../src/logic-functions/lib/quote-client.ts)).
- **App role, scalars-only reads** (no relation sub-selects); money read via
  the composite. Run as `application` (see `src/default-role.ts`).
- Fresh **UUID v4** per new `universalIdentifier` / option id, never reused.
- **Idempotent logic functions**; dedupe; log errors clearly (CLAUDE.md).
- Tooling: node v24.5.0, tsgo (`tsconfig.spec.json`), vitest
  (`vitest.unit.config.ts`), `twenty app apply --remote local`. No
  attribution lines in commits/PR.

## Confirmed schedules (owner-signed-off 2026-12-30)

Seeded as `Milestone Template` + `Milestone Template Line` records:

**Standard project** (`projectType` = Full home interior; see template-match
note below):
| seq | line name | % | trigger |
|-----|-----------|---|---------|
| 0 | Booking advance | 10 | ON_BOOKING |
| 1 | Design sign-off / material order | 50 | ON_DESIGN_SIGNOFF |
| 2 | After installation | 35 | ON_INSTALLATION |
| 3 | At handover | 5 | ON_HANDOVER |

**Rental makeover** (`projectType` = Rental makeover):
| seq | line name | % | trigger |
|-----|-----------|---|---------|
| 0 | Start | 50 | ON_BOOKING |
| 1 | Handover | 50 | ON_HANDOVER |

The Standard template is also the **active default** (used when an
Opportunity's project type doesn't match a more specific template).
`MILESTONE_PROJECT_TYPE_OPTIONS` also defines Kitchen only, Single room and
Commercial; those fall back to the Standard default until the owner supplies
their own splits (flagged, working default).

## Approaches considered

**A — Extend `auto-plan-on-won`.** Fold milestone creation into the existing
Won handler so one function does all project setup.
*Rejected:* couples two concerns with different idempotency guards
(auto-plan guards on `plannedHandoverDate`; milestones need their own
"already has milestones" guard), so a milestone failure would roll back or
block the task plan and vice versa. Also muddies a merged, tested M4
function.

**B — Separate `create-milestones-on-won` logic function (CHOSEN).** A new
Won-triggered function with its own idempotency guard, failure isolation,
and tests. Mirrors the codebase's one-function-per-concern style
(`stamp-won-at` is already its own Won handler alongside `auto-plan-on-won`).
*Trade-off:* a second recordEvent listener on Opportunity `updated` (cheap;
both no-op fast on non-Won / already-done).

**C — HTTP/manual "generate milestones" action.** A button/route instead of
an automatic trigger.
*Rejected:* the schedule should appear automatically on Won like the task
plan; a manual step invites deals with no payment schedule. (A manual
"regenerate" could be a later add if needed.)

## Chosen design

### New logic function — `src/logic-functions/create-milestones-on-won.ts`
- `eventTriggerSettings`: recordEvent, Opportunity, `updated` (same as
  `auto-plan-on-won`).
- Guard order (fast no-ops first):
  1. resolve `opportunityId` from `event.recordId ?? after?.id`; skip if none.
  2. load the Opportunity (scalars: `name`, `lakhiStage`, `projectType`,
     Won value); skip if not found.
  3. skip unless `lakhiStage === WON` (mirror M4's stage check; **decision
     for builder:** include EXECUTION like auto-plan's `PLAN_STAGES`? — lean
     **WON only**, since milestones are booked once at Won; confirm).
  4. **idempotency:** skip if the Opportunity already has ≥1 Payment
     Milestone.
  5. resolve the active template by project type → default; if none, log a
     warning and skip (never invent milestones).
  6. compute lines, create each Payment Milestone linked to the Opportunity.
- Per-write try/catch with a clear `[create-milestones-on-won]` log; rethrow
  to let Twenty retry (same pattern as `auto-plan-on-won`).
- New UID `CREATE_MILESTONES_ON_WON_LOGIC_FUNCTION_UID` in
  `m4-automation-identifiers.ts` (fresh UUID v4).

### Won value (basis for amounts)
Use the Opportunity's Won amount. **Decision for builder:** confirm the
field — Opportunity standard `amount` (CURRENCY) vs a Lakhi `wonValue`
field. Use whichever M4/KPI code treats as the booked value
(`kpi-client`/`project-client` read it); fall back to `amount` if there is
no distinct Won field. Read via the money composite.

### Pure composition — `src/logic-functions/lib/milestone-compose.ts`
Testable, no I/O:
- `type MilestoneTemplateLineInput = { name: string; percentage: number | null; trigger: string | null; sequence: number | null }`
- `type ComposedMilestone = { name: string; percentage: number; amountInr: number; trigger: string | null; sequence: number; status: 'PENDING' }`
- `composeMilestones(lines, projectValueInr): ComposedMilestone[]`
  - sort by `sequence` (nulls last, stable);
  - `amountInr = round(percentage/100 × projectValueInr)` per line;
  - **penny-reconciliation:** the largest-% line (or the last) absorbs the
    rounding remainder so the amounts sum exactly to `projectValueInr`
    (anti-goal: lines must reconcile);
  - lines with null/0 percentage are kept (amount 0) — the template is the
    source of truth; `status` always `PENDING`.
- `shouldCreateMilestones({ stage, existingCount }): boolean` — the guard
  decision, pure and unit-tested (WON + existingCount 0 → true).

### I/O client — `src/logic-functions/lib/milestone-client.ts`
- `getOpportunityForMilestones(client, id)` — scalars + Won value.
- `countPaymentMilestones(client, opportunityId)` — idempotency (filter on
  the opportunity relation; return count or first-id presence).
- `resolveMilestoneTemplate(client, { projectType })` — active template by
  type → any active default, returning its lines (two queries:
  template, then its lines; or lines-by-template-id). Mirrors
  `resolvePlanTemplate`.
- `createPaymentMilestone(client, opportunityId, m: ComposedMilestone)` —
  `createPaymentMilestone` mutation; `amount: inrToMoney(m.amountInr)`,
  link via the opportunity relation (field name from
  `payment-milestone-opportunity.field.ts`; `PM_OPPORTUNITY_FIELD_UID`).
  Mirrors `createProjectPlanTask`.

### Roles — `src/default-role.ts`
Add app-role grants: **read** `Milestone Template` + `Milestone Template
Line`; **read + create** `Payment Milestone`. (Read of the Opportunity
already granted by M4.)

### Seed — `seed/m3-milestone-templates.json` + `docs/m3-default-milestone-templates.md`
The two confirmed templates and their lines. Loaded by a **post-install
seed hook** `src/logic-functions/seed-milestone-templates.ts` (mirror
`seed-call-policy`): idempotent — create each template + lines only if a
template of that name/type doesn't already exist. Doc records the schedules
as working defaults pending further owner input on the other project types.

## What's left to the builder

1. **Stage gate** — WON only vs WON+EXECUTION (lean WON only).
2. **Won-value field** — confirm the exact Opportunity field M4/KPI treats
   as booked value; read via money composite.
3. **Opportunity→template link** — `auto-plan` supports an explicit
   `planTemplateId`; there is no explicit milestone-template link field on
   Opportunity, so selection is by project type → default only (no explicit
   override). Confirm no such field exists; if one is wanted later it's a
   separate add.
4. **Relation field name** for linking Payment Milestone → Opportunity on
   create (read `payment-milestone-opportunity.field.ts`).
5. **Existing Payment Milestone view** — confirm the nav item renders a
   usable list; add a simple TABLE view only if none exists.
6. Idiomatic genql query shapes for the new client reads (follow
   `project-client` / `kpi-client`).

## Review focus (inputs the tests must pin)

1. **Idempotency on Won's self-triggered "updated" events** — Won emits
   multiple updates; the second must find existing milestones and no-op.
2. **Rounding reconciliation** — 10/50/35/5 of an odd value (e.g.
   ₹12,34,567) must sum back to exactly the Won value.
3. **No matching template** — unmapped/blank project type falls back to the
   active default; no template at all → skip + warn, never partial/empty
   creation.
4. **Non-Won stages** — an Opportunity edited while in NEW_LEAD/EXECUTION/
   LOST does not get milestones (stage gate).
5. **Zero / null Won value** — compose produces 0-amount milestones (or the
   function skips with a warning); it must not throw or write NaN amounts.

## Test plan (TDD, unit)

`src/logic-functions/lib/milestone-compose.test.ts`:
- composeMilestones: Standard template on ₹10,00,000 → 1,00,000 / 5,00,000 /
  3,50,000 / 50,000; sums to value.
- composeMilestones: odd value ₹12,34,567 → amounts sum exactly to
  12,34,567 (remainder absorbed).
- composeMilestones: sorts by sequence; null-% line → amount 0, status
  PENDING.
- composeMilestones: Rental 50/50 on ₹4,00,000 → 2,00,000 / 2,00,000.
- shouldCreateMilestones: WON+0 → true; WON+2 → false; EXECUTION+0 → false;
  NEW_LEAD+0 → false.

Live verification (after apply, like the report engine): a temporary Won on
a test Opportunity creates the expected milestones; a second Won edit does
not duplicate; cleanup.

## Files

- Create: `src/logic-functions/create-milestones-on-won.ts`
- Create: `src/logic-functions/lib/milestone-compose.ts`
- Create: `src/logic-functions/lib/milestone-compose.test.ts`
- Create: `src/logic-functions/lib/milestone-client.ts`
- Create: `src/logic-functions/seed-milestone-templates.ts`
- Create: `seed/m3-milestone-templates.json`
- Create: `docs/m3-default-milestone-templates.md`
- Modify: `src/constants/m4-automation-identifiers.ts` (new fn UID)
- Modify: `src/default-role.ts` (grants)
- (Maybe) Create: `src/views/payment-milestones.view.ts` if no list view exists
