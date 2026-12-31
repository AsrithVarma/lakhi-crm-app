# Payment Milestones on Won — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On Opportunity Won/Execution, create the project's Payment Milestones from the matching Milestone Template, data-driven and idempotent.

**Architecture:** A pure composition module (`milestone-compose`) reuses the existing `paymentMilestones()` reconciliation from `quote-pricing`, a thin I/O client (`milestone-client`) reads the opportunity/template and creates milestones, and a Won-triggered logic function (`create-milestones-on-won`) wires them together alongside M4's `auto-plan-on-won`. The two confirmed schedules are seeded via the single existing post-install handler.

**Tech Stack:** twenty-sdk, TypeScript, genql (app role); node v24.5.0; tsgo (`tsconfig.spec.json`); vitest (`vitest.unit.config.ts`); `twenty app apply --remote local`.

**Spec:** `docs/superpowers/specs/2026-12-30-payment-milestones-on-won-design.md`

**Branch:** work on a new branch off `main` (e.g. `m3/milestones-on-won`); do not commit to `main`.

## Global Constraints

- Business rules are DATA, never code: percentages/triggers come from Milestone Template Line records; never hard-code 10/50/35/5 or 50/50 in a logic function.
- Money in INR; write via `inrToMoney(inr)` → `{ amountMicros, currencyCode: 'INR' }` (`quote-client.ts`).
- Every new `universalIdentifier` / option id is a freshly generated valid UUID v4, never reused.
- Logic functions idempotent (safe to re-run); log errors clearly; run as `application` role.
- App role: scalars-only reads (no relation sub-selects); read money as the composite.
- This SDK has no separate create grant — create is covered by `canUpdateObjectRecords`.
- The SDK allows only ONE post-install function per app; all seeders live in `seed-call-policy.ts`.
- No attribution lines in commits/PR.

## Review Focus

1. **Idempotency on Won's self-triggered "updated" events** — Won emits multiple updates; the second must find existing milestones and no-op. → Task 1 `shouldCreateMilestones` (existingCount>0 → false) + Task 3 live re-fire.
2. **Rounding reconciliation** — 10/50/35/5 of an odd value must sum to exactly the Won value. → Task 1 odd-value test.
3. **Null/≤0 Won value** — skip (create nothing), so a later update that fills `wonValue` re-fires; never write ₹0/NaN milestones the guard then freezes. → Task 1 `shouldCreateMilestones` (wonValue 0/null → false).
4. **Non-Won stages** — an Opportunity edited in NEW_LEAD/LOST/etc. gets no milestones. → Task 1 `shouldCreateMilestones` (stage gate = {WON, EXECUTION}).
5. **No matching template** — unmapped project type falls back to active default; no template at all → skip + warn, never partial creation. → Task 3 client fallback, live-verified.

---

### Task 1: Pure composition (`milestone-compose`)

**Files:**
- Create: `src/logic-functions/lib/milestone-compose.ts`
- Test: `src/logic-functions/lib/milestone-compose.test.ts`

**Interfaces:**
- Consumes: `paymentMilestones(grandTotal: number, split: PaymentSplit): PaymentStage[]` and `PaymentSplit` (`= { label: string; percent: number }[]`) from `src/logic-functions/lib/quote-pricing.ts` (last stage absorbs the rounding remainder).
- Produces:
  - `type MilestoneTemplateLineInput = { name: string; percentage: number | null; trigger: string | null; sequence: number | null }`
  - `type ComposedMilestone = { name: string; percentage: number; amountInr: number; trigger: string | null; sequence: number; status: 'PENDING' }`
  - `composeMilestones(lines: MilestoneTemplateLineInput[], projectValueInr: number): ComposedMilestone[]`
  - `shouldCreateMilestones(input: { stage: string | null; existingCount: number; wonValueInr: number | null }): boolean`

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { composeMilestones, shouldCreateMilestones, type MilestoneTemplateLineInput } from 'src/logic-functions/lib/milestone-compose';
import { LakhiStage } from 'src/constants/m1-identifiers';

const STANDARD: MilestoneTemplateLineInput[] = [
  { name: 'Booking advance', percentage: 10, trigger: 'ON_BOOKING', sequence: 0 },
  { name: 'Design sign-off / material order', percentage: 50, trigger: 'ON_DESIGN_SIGNOFF', sequence: 1 },
  { name: 'After installation', percentage: 35, trigger: 'ON_INSTALLATION', sequence: 2 },
  { name: 'At handover', percentage: 5, trigger: 'ON_HANDOVER', sequence: 3 },
];
const RENTAL: MilestoneTemplateLineInput[] = [
  { name: 'Start', percentage: 50, trigger: 'ON_BOOKING', sequence: 0 },
  { name: 'Handover', percentage: 50, trigger: 'ON_HANDOVER', sequence: 1 },
];

describe('composeMilestones', () => {
  it('splits the Standard schedule and reconciles to the project value', () => {
    const r = composeMilestones(STANDARD, 1_000_000);
    expect(r.map((m) => m.amountInr)).toEqual([100_000, 500_000, 350_000, 50_000]);
    expect(r.reduce((s, m) => s + m.amountInr, 0)).toBe(1_000_000);
    expect(r[0]).toMatchObject({ name: 'Booking advance', trigger: 'ON_BOOKING', sequence: 0, status: 'PENDING' });
  });

  it('absorbs the rounding remainder in the last line for an odd value', () => {
    const r = composeMilestones(STANDARD, 1_234_567);
    expect(r.reduce((s, m) => s + m.amountInr, 0)).toBe(1_234_567);
  });

  it('handles the Rental 50/50 schedule', () => {
    const r = composeMilestones(RENTAL, 400_000);
    expect(r.map((m) => m.amountInr)).toEqual([200_000, 200_000]);
  });

  it('sorts by sequence (nulls last) and treats a null percentage as 0', () => {
    const lines: MilestoneTemplateLineInput[] = [
      { name: 'B', percentage: 60, trigger: null, sequence: 1 },
      { name: 'A', percentage: 40, trigger: null, sequence: 0 },
      { name: 'Z', percentage: null, trigger: null, sequence: null },
    ];
    const r = composeMilestones(lines, 100_000);
    expect(r.map((m) => m.name)).toEqual(['A', 'B', 'Z']);
    expect(r[2]).toMatchObject({ percentage: 0, status: 'PENDING' });
  });
});

describe('shouldCreateMilestones', () => {
  it('is true only for WON/EXECUTION with no existing milestones and a positive won value', () => {
    expect(shouldCreateMilestones({ stage: LakhiStage.WON, existingCount: 0, wonValueInr: 500_000 })).toBe(true);
    expect(shouldCreateMilestones({ stage: LakhiStage.EXECUTION, existingCount: 0, wonValueInr: 500_000 })).toBe(true);
    expect(shouldCreateMilestones({ stage: LakhiStage.WON, existingCount: 2, wonValueInr: 500_000 })).toBe(false);
    expect(shouldCreateMilestones({ stage: LakhiStage.WON, existingCount: 0, wonValueInr: null })).toBe(false);
    expect(shouldCreateMilestones({ stage: LakhiStage.WON, existingCount: 0, wonValueInr: 0 })).toBe(false);
    expect(shouldCreateMilestones({ stage: LakhiStage.NEW_LEAD, existingCount: 0, wonValueInr: 500_000 })).toBe(false);
  });
});
```

- [ ] **Step 2: Run the tests, verify they fail** — Run: `npx vitest run --config vitest.unit.config.ts src/logic-functions/lib/milestone-compose.test.ts`. Expected: FAIL (module not found).

- [ ] **Step 3: Implement `milestone-compose.ts`.** `composeMilestones` sorts a copy of `lines` by `sequence` (nulls last, stable), builds a `PaymentSplit` of `{ label: line.name, percent: line.percentage ?? 0 }`, calls `paymentMilestones(projectValueInr, split)`, then zips: for each index, `{ name: line.name, percentage: line.percentage ?? 0, amountInr: stages[i].amount, trigger: line.trigger, sequence: line.sequence ?? i, status: 'PENDING' }`. `shouldCreateMilestones` returns `stage ∈ {WON, EXECUTION} && existingCount === 0 && (wonValueInr ?? 0) > 0` (import `LakhiStage` from `src/constants/m1-identifiers`).

- [ ] **Step 4: Run the tests, verify they pass.** Same command. Expected: PASS.

- [ ] **Step 5: Commit** — `git add src/logic-functions/lib/milestone-compose.ts src/logic-functions/lib/milestone-compose.test.ts && git commit -m "milestone-compose: pure split + guard for payment milestones"`

---

### Task 2: Seed templates + role grants

**Files:**
- Create: `seed/m3-milestone-templates.json`
- Create: `docs/m3-default-milestone-templates.md`
- Modify: `src/logic-functions/seed-call-policy.ts` (add seed block to the single post-install handler)
- Modify: `src/default-role.ts` (grants)

**Interfaces:**
- Consumes: the existing `countX === 0 → createX` idempotent seed pattern in `seed-call-policy.ts` (Rate Card / Scope Template seeders); object + field UIDs from `src/constants/m2-milestone-identifiers.ts` (`MILESTONE_TEMPLATE_OBJECT_UID`, `MILESTONE_TEMPLATE_LINE_OBJECT_UID`, `MT_*`, `MTL_*`, `MilestoneTrigger`) and `PackageProjectType` from `src/constants/m2-identifiers.ts`.
- Produces: two active Milestone Templates (`FULL_HOME_INTERIOR`, `RENTAL_MAKEOVER`) with their lines; app-role read+update on Milestone Template, Milestone Template Line, Payment Milestone.

- [ ] **Step 1: Write `seed/m3-milestone-templates.json`** — two templates, each `{ name, projectType, description, isActive: true, lines: [{ name, percentage, trigger, sequence }] }`. `projectType` is the enum VALUE (`FULL_HOME_INTERIOR`, `RENTAL_MAKEOVER`), not the label. Lines = the confirmed schedules (Standard 10/50/35/5 ON_BOOKING/ON_DESIGN_SIGNOFF/ON_INSTALLATION/ON_HANDOVER; Rental 50/50 ON_BOOKING/ON_HANDOVER), from the design's "Confirmed schedules" tables.

- [ ] **Step 2: Add the seed block to `seed-call-policy.ts`.** In the single post-install handler, after the existing seeders, add: if `countMilestoneTemplates() === 0`, create each template (then its lines, linking via `milestoneTemplateId`), reading the data from the JSON (mirror how the Rate Card / Scope Template seeders load and create). Idempotent: skip entirely when a milestone template already exists. Clear `[seed]` logging on create.

- [ ] **Step 3: Add role grants in `src/default-role.ts`** — three `objectPermissions` entries, each `canReadObjectRecords: true` + `canUpdateObjectRecords: true`, for Milestone Template, Milestone Template Line, Payment Milestone (object UIDs from the identifier constants). Follow the exact grant shape already used in the file.

- [ ] **Step 4: Write `docs/m3-default-milestone-templates.md`** — record the two schedules as working defaults pending owner input on the other project types (Kitchen/Single-room/Commercial fall back to the Standard default).

- [ ] **Step 5: Typecheck** — Run: `npx tsgo --noEmit -p tsconfig.spec.json 2>&1 | grep -c "error TS"`. Expected: `0`.

- [ ] **Step 6: Apply and verify the seed** — Run: `twenty app apply --remote local --no-prune --no-input`. Expected: applies the new grants + post-install change. Then query the GraphQL API (Bearer apiKey): `milestoneTemplates` returns 2 active templates and `milestoneTemplateLines` returns 6 lines with the right percentages. Re-run apply (or re-trigger the post-install) and confirm the counts stay 2 / 6 (idempotent — no duplicates).

- [ ] **Step 7: Commit** — `git add seed/m3-milestone-templates.json docs/m3-default-milestone-templates.md src/logic-functions/seed-call-policy.ts src/default-role.ts && git commit -m "seed M3 milestone templates + app-role grants"`

---

### Task 3: I/O client + Won-triggered logic function

**Files:**
- Create: `src/logic-functions/lib/milestone-client.ts`
- Create: `src/logic-functions/create-milestones-on-won.ts`
- Modify: `src/constants/m4-automation-identifiers.ts` (new fn UID)

**Interfaces:**
- Consumes: `composeMilestones`, `shouldCreateMilestones`, `MilestoneTemplateLineInput`, `ComposedMilestone` (Task 1); `inrToMoney`, `moneyToInr` (`quote-client.ts`); genql read/create patterns from `project-client.ts` (`resolvePlanTemplate`, `getPhasesForTemplate`) and `quote-draft-on-visit.ts` (`createQuote` with FK in `data`); `kpi-client.ts` for reading `wonValue` as a scalar composite; UIDs from `m2-milestone-identifiers.ts` / `m3-payment-milestone-identifiers.ts`.
- Produces (in `milestone-client.ts`):
  - `getOpportunityForMilestones(client, id): Promise<{ id; name; lakhiStage; projectType; wonValueInr } | null>`
  - `countPaymentMilestones(client, opportunityId): Promise<number>` (filter `{ opportunityId: { eq } }`)
  - `resolveMilestoneTemplate(client, { projectType }): Promise<{ id; lines: MilestoneTemplateLineInput[] } | null>`
  - `createPaymentMilestone(client, opportunityId, m: ComposedMilestone): Promise<string | null>`

- [ ] **Step 1: Add the UID** — in `src/constants/m4-automation-identifiers.ts`, `export const CREATE_MILESTONES_ON_WON_LOGIC_FUNCTION_UID = '<fresh uuid v4>';` (generate with `uuidgen`).

- [ ] **Step 2: Implement `milestone-client.ts`.** `getOpportunityForMilestones` reads scalars `name`, `lakhiStage`, `projectType` and `wonValue` as `{ amountMicros, currencyCode }`, returning `wonValueInr` via `moneyToInr`. `countPaymentMilestones` queries `paymentMilestones(filter: { opportunityId: { eq } })` and returns the count. `resolveMilestoneTemplate` finds an active template by `{ projectType: { eq } }`, else the active `FULL_HOME_INTERIOR` default (mirror `findAnyActivePlanTemplate`'s prefer-full-home-else-first), then reads its lines by `{ milestoneTemplateId: { eq: templateId } }` into `MilestoneTemplateLineInput[]`; returns `null` when none. `createPaymentMilestone` calls the `createPaymentMilestone` mutation with `data: { name, percentage, amount: inrToMoney(m.amountInr), trigger: m.trigger, status: m.status, sequence: m.sequence, opportunityId }`.

- [ ] **Step 3: Implement `create-milestones-on-won.ts`.** `defineLogicFunction`, recordEvent trigger on Opportunity `updated` (copy the `eventTriggerSettings` shape from `auto-plan-on-won.ts`), `universalIdentifier` = the new UID, `runAs application`. Handler: resolve `opportunityId` from `event.recordId ?? after?.id` (skip if none); `getOpportunityForMilestones` (skip if not found); `countPaymentMilestones`; if `!shouldCreateMilestones({ stage, existingCount, wonValueInr })` return a `{ skipped }` reason; `resolveMilestoneTemplate` (warn + skip if none); `composeMilestones(template.lines, wonValueInr)`; create each milestone in order. Per-write `try/catch` with `[create-milestones-on-won]` logging; rethrow to let Twenty retry (mirror `auto-plan-on-won`).

- [ ] **Step 4: Typecheck + full unit suite** — Run: `npx tsgo --noEmit -p tsconfig.spec.json 2>&1 | grep -c "error TS"` (Expected `0`), then `npx vitest run --config vitest.unit.config.ts` (Expected: all green, Task 1 tests included).

- [ ] **Step 5: Apply + live-verify.** `twenty app apply --remote local --no-prune --no-input`. Then, against the local API: create/update a test Opportunity to WON with a `wonValue` and a `projectType` — confirm the expected Payment Milestones are created, linked to the opportunity, amounts reconcile to the won value. Re-send a WON `updated` event — confirm no duplicates (count unchanged). Set a test opp to WON with null `wonValue` — confirm no milestones created. Clean up the test records.

- [ ] **Step 6: Commit** — `git add src/logic-functions/lib/milestone-client.ts src/logic-functions/create-milestones-on-won.ts src/constants/m4-automation-identifiers.ts && git commit -m "create-milestones-on-won: materialise payment schedule from template"`

---

## Final verification

- `npx tsgo --noEmit -p tsconfig.spec.json 2>&1 | grep -c "error TS"` → `0`.
- `npx vitest run --config vitest.unit.config.ts` → all green.
- `twenty app apply --remote local --no-prune --no-input` → clean apply; seed + automation live.
- Live end-to-end (Task 3 Step 5) passed and test records cleaned up.
