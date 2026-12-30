# Payment Milestones on Won — Design

**Status:** builder check folded in — pending owner approval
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
- **No UI/view changes.** The Payment Milestone OBJECT nav item
  (`PAYMENT_MILESTONE_NAV_UID`) already renders Twenty's default index table;
  no new view is required (confirmed by the builder check).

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

> **Seed note:** the tables below name project types by their label; the
> seed JSON must store the enum **value** — `FULL_HOME_INTERIOR` for
> Standard, `RENTAL_MAKEOVER` for Rental.

**Standard project** (`projectType` = Full home interior / `FULL_HOME_INTERIOR`):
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
  3. skip unless `lakhiStage ∈ {WON, EXECUTION}` — **matches
     `auto-plan-on-won`'s `PLAN_STAGES`** so the two Won handlers stay in
     lock-step (a deal dragged straight to EXECUTION, skipping a WON event,
     still gets both its task plan and its milestones).
  4. **wonValue guard:** skip (do **not** create) when `wonValue` is
     null/≤0. A manually-won deal has no `wonValue` at the Won event
     (`stamp-won-at` stamps only `wonAt`; only `quote-accepted` sets
     `wonValue`+WON together), so creating now would freeze every milestone
     at ₹0 and the idempotency guard would then block recomputation forever.
     Skipping lets the later "updated" event that fills `wonValue` re-fire
     and create correct amounts.
  5. **idempotency:** skip if the Opportunity already has ≥1 Payment
     Milestone.
  6. resolve the active template by project type → default; if none, log a
     warning and skip (never invent milestones).
  7. compute lines, create each Payment Milestone linked to the Opportunity.
- Per-write try/catch with a clear `[create-milestones-on-won]` log; rethrow
  to let Twenty retry (same pattern as `auto-plan-on-won`).
- New UID `CREATE_MILESTONES_ON_WON_LOGIC_FUNCTION_UID` in
  `m4-automation-identifiers.ts` (fresh UUID v4).

### Won value (basis for amounts)
Use the Opportunity's **`wonValue`** (CURRENCY composite —
`opportunity-won-value.field.ts`), read as a scalar composite under the app
role exactly as `kpi-client` does. **Not** the standard `amount` field. See
the wonValue guard above for the null case.

### Pure composition — `src/logic-functions/lib/milestone-compose.ts`
Testable, no I/O:
- `type MilestoneTemplateLineInput = { name: string; percentage: number | null; trigger: string | null; sequence: number | null }`
- `type ComposedMilestone = { name: string; percentage: number; amountInr: number; trigger: string | null; sequence: number; status: 'PENDING' }`
- `composeMilestones(lines, projectValueInr): ComposedMilestone[]`
  - sort by `sequence` (nulls last, stable);
  - `amountInr = round(percentage/100 × projectValueInr)` per line;
  - **penny-reconciliation:** the **last** line absorbs the rounding
    remainder so the amounts sum exactly to `projectValueInr` (anti-goal:
    lines must reconcile). This matches the existing
    `paymentMilestones(grandTotal, split)` in
    `src/logic-functions/lib/quote-pricing.ts` (last-stage-absorbs), whose
    `DEFAULT_PAYMENT_SPLIT` 10/50/35/5 is already rendered on the quote PDF
    the customer sees — so the milestone amounts match the figures they were
    shown. **Reuse / align with that function** rather than writing a second
    reconciliation; `composeMilestones` adds only template-line metadata
    (name, trigger, sequence, status) on top of its split amounts. The
    seeded Standard template uses the same 10/50/35/5 with owner-approved
    milestone labels/triggers (Booking advance / Design sign-off / After
    installation / At handover), which differ from the PDF's wording but
    reconcile to identical amounts.
  - lines with null/0 percentage are kept (amount 0) — the template is the
    source of truth; `status` always `PENDING`.
- `shouldCreateMilestones({ stage, existingCount, wonValueInr }): boolean` —
  the guard decision, pure and unit-tested: true only when
  `stage ∈ {WON, EXECUTION}` AND `existingCount === 0` AND `wonValueInr > 0`.

### I/O client — `src/logic-functions/lib/milestone-client.ts`
- `getOpportunityForMilestones(client, id)` — scalars `name`, `lakhiStage`,
  `projectType`, + `wonValue` as a scalar composite (per `kpi-client`).
- `countPaymentMilestones(client, opportunityId)` — idempotency; filter
  `paymentMilestones` by `{ opportunityId: { eq } }`.
- `resolveMilestoneTemplate(client, { projectType })` — active template by
  `{ projectType: { eq } }` → any active default (active template with
  `projectType = FULL_HOME_INTERIOR`, mirroring `findAnyActivePlanTemplate`'s
  "prefer full-home else first active"), then read its lines by
  `{ milestoneTemplateId: { eq: templateId } }` (scalar-FK, no relation
  traversal — same pattern as `getPhasesForTemplate`). **No
  `mapToPlanProjectType`-style mapping:** Opportunity `ProjectType` and
  `MILESTONE_PROJECT_TYPE_OPTIONS` (`PackageProjectType`) share identical
  string values, so `eq` matches directly.
- `createPaymentMilestone(client, opportunityId, m: ComposedMilestone)` —
  `createPaymentMilestone` mutation passing **`opportunityId` inside the
  create `data`** (direct MANY_TO_ONE FK scalar — exactly how
  `quote-draft-on-visit.ts` calls `createQuote`; do **not** copy
  `createProjectPlanTask`'s two-step `linkTask`, which is Task-specific via
  taskTarget). `amount: inrToMoney(m.amountInr)`, `status: 'PENDING'`,
  `dueDate` omitted.

### Roles — `src/default-role.ts`
This SDK has **no separate create grant** — create is covered by
`canUpdateObjectRecords` (documented in `default-role.ts`). The seed
*creates* template records, so all three objects need **read + update**:
`Milestone Template`, `Milestone Template Line`, and `Payment Milestone`
(each `canReadObjectRecords: true` + `canUpdateObjectRecords: true`). Read of
the Opportunity is already granted by M4.

### Seed — `seed/m3-milestone-templates.json` + `docs/m3-default-milestone-templates.md`
The two confirmed templates and their lines. **The SDK allows only one
post-install function per app** (`seed-call-policy.ts` says so — all seeders
live in that one handler). So **do not add a new post-install file**; fold a
`countMilestoneTemplates === 0 → create templates + lines` block into the
existing post-install seeder in `src/logic-functions/seed-call-policy.ts`,
using the same idempotent countX→create pattern as the Rate Card / Scope
Template seeders. The seed JSON must store project type as the **enum value**
(`FULL_HOME_INTERIOR`, `RENTAL_MAKEOVER`), not the label, or the `eq` match
never hits and everything falls to default. Doc records the schedules as
working defaults pending owner input on the other project types.

## What's left to the builder

All of the original open items were resolved by the builder check (below)
and folded into the design above. Resolved: stage gate = WON+EXECUTION;
Won-value field = `wonValue`; no Opportunity→template override link exists
(projectType→default only); link via `opportunityId` FK in create `data`;
no new view needed (the OBJECT nav item renders the default index); default
template = active `FULL_HOME_INTERIOR`.

Remaining builder judgement (none change behaviour, settle idiomatically):

1. Exact genql query/mutation shapes for the new client reads and the create
   (follow `project-client` / `kpi-client` / `quote-draft-on-visit`).
2. Whether to literally call `quote-pricing.ts`'s `paymentMilestones()` or
   lift its last-absorbs reconciliation into `milestone-compose` — reuse is
   preferred; either way the amounts must match it.

## Review focus (inputs the tests must pin)

1. **Idempotency on Won's self-triggered "updated" events** — Won emits
   multiple updates; the second must find existing milestones and no-op.
2. **Rounding reconciliation** — 10/50/35/5 of an odd value (e.g.
   ₹12,34,567) must sum back to exactly the Won value.
3. **No matching template** — unmapped/blank project type falls back to the
   active default; no template at all → skip + warn, never partial/empty
   creation.
4. **Non-Won stages** — an Opportunity edited while in NEW_LEAD / LOST /
   etc. does not get milestones (stage gate is WON or EXECUTION only).
5. **Zero / null Won value** — the function **skips** (creates nothing) when
   `wonValue` is null/≤0, so a later update that fills it re-fires and
   creates correct amounts; it must never write ₹0 or NaN milestones that
   the idempotency guard would then freeze.

## Test plan (TDD, unit)

`src/logic-functions/lib/milestone-compose.test.ts`:
- composeMilestones: Standard template on ₹10,00,000 → 1,00,000 / 5,00,000 /
  3,50,000 / 50,000; sums to value.
- composeMilestones: odd value ₹12,34,567 → amounts sum exactly to
  12,34,567 (remainder absorbed).
- composeMilestones: sorts by sequence; null-% line → amount 0, status
  PENDING.
- composeMilestones: Rental 50/50 on ₹4,00,000 → 2,00,000 / 2,00,000.
- shouldCreateMilestones: WON + 0 existing + wonValue>0 → true;
  EXECUTION + 0 + wonValue>0 → true; WON + 2 existing → false;
  WON + 0 + wonValue null/0 → false; NEW_LEAD/LOST + 0 → false.

Live verification (after apply, like the report engine): a temporary Won on
a test Opportunity creates the expected milestones; a second Won edit does
not duplicate; cleanup.

## Files

- Create: `src/logic-functions/create-milestones-on-won.ts`
- Create: `src/logic-functions/lib/milestone-compose.ts`
- Create: `src/logic-functions/lib/milestone-compose.test.ts`
- Create: `src/logic-functions/lib/milestone-client.ts`
- Create: `seed/m3-milestone-templates.json`
- Create: `docs/m3-default-milestone-templates.md`
- Modify: `src/logic-functions/seed-call-policy.ts` (add the milestone-template
  seed block to the single post-install handler — no new post-install file)
- Modify: `src/constants/m4-automation-identifiers.ts` (new fn UID)
- Modify: `src/default-role.ts` (read+update grants ×3)

(No new view: the Payment Milestone OBJECT nav item already renders Twenty's
default index table.)
