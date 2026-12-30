# M5 Report Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a scheduled, in-CRM report engine — a weekly Owner digest and a monthly completed-month summary, stored as dated Report Run records from live data + the KPI engine.

**Architecture:** Two cron logic functions (weekly Mon, monthly 1st) read live records via a scalars-only client, hand them to pure composition functions that render a Markdown body, and upsert one Report Run per period (idempotent). A Report Schedule settings object toggles each report. Composition reuses the KPI engine's `computeKpis` and period helpers; finance sections render a "Pending M3" stub.

**Tech Stack:** TypeScript, twenty-sdk; vitest (`vitest.unit.config.ts`), tsgo (`tsconfig.spec.json`); `twenty app apply --remote local`. Node v24.5.0 on PATH.

**Spec:** `docs/superpowers/specs/2026-12-30-m5-report-engine-design.md`

## Global Constraints

- Logic functions run `runAs: 'application'` (`src/default-role.ts`); reads are scalars-only, cursor-paginated (reuse `pageAll`).
- Money in INR; Indian FY Apr–Mar; quarters Q1 Apr–Jun…Q4 Jan–Mar; dates DD/MM/YYYY in user-facing text.
- IST day math via `IST_OFFSET_MS` convention in `src/logic-functions/lib/kpi-engine.ts`.
- Every `universalIdentifier` and select-option `id` is a fresh UUID v4, never reused.
- Every view gets a navigation menu item.
- No hard-coded business numbers (targets, thresholds, pacing) — read from records.
- Finance content (weekly receivables; monthly registers/GST) renders an explicit "Pending M3" line, never fabricated numbers.
- No attribution lines in commits or the PR.

## Review Focus

- **Monthly on a quarter boundary** (run 1 Jan reports Dec, which is Q3 while `now` is Q4): goal/KPI lookups must key off the *reported* month's quarter/FY, not `now`. → Task 4.
- **Monthly on an FY boundary** (run 1 Apr reports Mar, the prior FY). → Task 4.
- **Rate/percent goal in the weekly pacing table** (on-time handover %, unit PERCENT): show target + actual, no pro-rated "expected". → Task 3.
- **Empty states** (no wins, no delayed projects, no follow-ups, no matching goals): each section renders "none"/0, never crashes. → Tasks 3 & 4.
- **Report Schedule disabled vs missing**: a disabled record skips generation (logged); a missing record still generates (default-on). → Task 3 (`reportEnabled`), used in Task 6.

---

### Task 1: Report identifiers + `weekPeriod` helper

**Files:**
- Create: `src/constants/m5-report-identifiers.ts`
- Modify: `src/constants/m5-automation-identifiers.ts`
- Modify: `src/logic-functions/lib/kpi-engine.ts`
- Test: `src/logic-functions/lib/kpi-engine.test.ts`

**Interfaces:**
- Produces: `ReportKind` enum (`WEEKLY_OWNER = 'WEEKLY_OWNER'`, `MONTHLY_OWNER = 'MONTHLY_OWNER'`); `REPORT_KIND_OPTIONS` (SELECT options array, `{ value, label, color, position }`, fresh UUID `id`s); `REPORT_SCHEDULE_OBJECT_UID`, `REPORT_RUN_OBJECT_UID`; field UIDs `RSCH_*` (name, reportKind, enabled, recipientRole, notes) and `RRUN_*` (name, reportKind, periodLabel, periodStart, generatedAt, summaryLine, body); `REPORT_WEEKLY_LOGIC_FUNCTION_UID`, `REPORT_MONTHLY_LOGIC_FUNCTION_UID` (in `m5-automation-identifiers.ts`). `weekPeriod(iso: string): Period` from kpi-engine — Mon–Sun IST week containing `iso`, half-open UTC-Z bounds, label `"Week of DD Mon YYYY"` (the Monday).

- [ ] **Step 1: Write failing tests for `weekPeriod`** in `kpi-engine.test.ts` (new describe block):

```ts
it('weekPeriod spans Mon 00:00 IST to next Mon 00:00 IST', () => {
  // 2026-12-30 is a Wednesday; its IST week starts Mon 2026-12-28.
  const p = weekPeriod('2026-12-30T12:00:00.000Z');
  expect(p.start).toBe('2026-12-27T18:30:00.000Z'); // Mon 28 Dec 00:00 IST
  expect(p.end).toBe('2027-01-03T18:30:00.000Z');   // Mon 04 Jan 00:00 IST
  expect(p.label).toBe('Week of 28 Dec 2026');
});
it('weekPeriod on a Monday returns that Monday as the start', () => {
  const p = weekPeriod('2026-12-28T06:00:00.000Z'); // Mon 28 Dec 11:30 IST
  expect(p.start).toBe('2026-12-27T18:30:00.000Z');
  expect(p.label).toBe('Week of 28 Dec 2026');
});
```

- [ ] **Step 2: Run to verify they fail** — `npx vitest run --config vitest.unit.config.ts src/logic-functions/lib/kpi-engine.test.ts`. Expected: FAIL (`weekPeriod` is not exported).

- [ ] **Step 3: Implement `weekPeriod(iso): Period`** in `kpi-engine.ts`, beside the other period helpers. Use `istParts`/`istMidnightIso` already in the file: find the IST weekday of `iso` (Mon=0…Sun=6), subtract that many days from the IST calendar day to get the Monday, start = `istMidnightIso(y, m0, mondayDay)`, end = start + 7 days (via `istMidnightIso(y, m0, mondayDay + 7)`). Label from the Monday's IST date as `"Week of D Mon YYYY"` (e.g. `28 Dec 2026`).

- [ ] **Step 4: Run to verify they pass** — same command. Expected: PASS.

- [ ] **Step 5: Create `m5-report-identifiers.ts`** with the enum, options, and all object/field UIDs above (fresh UUID v4 each); add the two logic-function UIDs to `m5-automation-identifiers.ts`.

- [ ] **Step 6: Typecheck + full suite** — `npx tsgo --noEmit -p tsconfig.spec.json` (exit 0) and `npx vitest run --config vitest.unit.config.ts` (all pass).

- [ ] **Step 7: Commit** — `git add src/constants/m5-report-identifiers.ts src/constants/m5-automation-identifiers.ts src/logic-functions/lib/kpi-engine.ts src/logic-functions/lib/kpi-engine.test.ts && git commit -m "M5 report engine: identifiers + weekPeriod helper"`

---

### Task 2: Report Schedule + Report Run objects, app-role grants

**Files:**
- Create: `src/objects/report-schedule.object.ts`, `src/objects/report-run.object.ts`
- Modify: `src/default-role.ts`

**Interfaces:**
- Consumes: Task 1 UIDs and `ReportKind`/`REPORT_KIND_OPTIONS`.
- Produces: two objects. **Report Schedule** fields — `name` (TEXT, label id), `reportKind` (SELECT `REPORT_KIND_OPTIONS`), `enabled` (BOOLEAN, default `true`), `recipientRole` (TEXT, nullable), `notes` (TEXT, nullable). **Report Run** fields — `name` (TEXT, label id), `reportKind` (SELECT), `periodLabel` (TEXT), `periodStart` (DATE_TIME, nullable), `generatedAt` (DATE_TIME, nullable), `summaryLine` (TEXT, nullable), `body` (TEXT, nullable). Object `namePlural` **`reportSchedules`** / **`reportRuns`** (the genql query roots later tasks use).

- [ ] **Step 1: Create both object files** following `src/objects/kpi-snapshot.object.ts` style (`defineObject`, `labelIdentifierFieldMetadataUniversalIdentifier` = the name field UID, icons). `BOOLEAN` default via `defaultValue: true`; SELECT default `` `'${ReportKind.WEEKLY_OWNER}'` `` on Report Schedule only if a sensible default is wanted (else nullable).

- [ ] **Step 2: Grant the app role** in `src/default-role.ts`: add `objectPermissions` entries for `REPORT_SCHEDULE_OBJECT_UID` (`canReadObjectRecords: true`) and `REPORT_RUN_OBJECT_UID` (`canReadObjectRecords: true, canUpdateObjectRecords: true`) — mirror the Goal/KPI-Snapshot entries (update covers create in this SDK).

- [ ] **Step 3: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json`. Expected: exit 0.

- [ ] **Step 4: Full suite still green** — `npx vitest run --config vitest.unit.config.ts`. Expected: all pass (no behavior change).

- [ ] **Step 5: Commit** — `git add src/objects/report-schedule.object.ts src/objects/report-run.object.ts src/default-role.ts && git commit -m "M5 report engine: Report Schedule + Report Run objects, app-role grants"`

---

### Task 3: Composition — shared helpers + `composeWeekly`

**Files:**
- Create: `src/logic-functions/lib/report-compose.ts`
- Test: `src/logic-functions/lib/report-compose.test.ts`

**Interfaces:**
- Consumes: `computeKpis`, `Period`, `OppRow`, `QuoteRow`, `monthPeriod`, `quarterPeriod`, `fyPeriod`, `weekPeriod`, `quarterKeyOf`, `financialYearOf`, `inPeriod` from `kpi-engine`; `KpiMetric`, `GoalMetric`, `MetricUnit`, `GoalPeriod`, `KPI_METRIC_OPTIONS`, `LakhiStage` from constants.
- Produces:
  - `ReportGoal = { metric: string|null; period: string|null; financialYear: string|null; unit: string|null; targetValue: number|null; actualValue: number|null }`
  - `ReportOpp = OppRow & { name: string|null; healthStatus: string|null; callAttempts: number|null; firstCallDueAt: string|null }`
  - `FollowUpTask = { id: string; title: string|null; dueAt: string|null }`
  - `ComposedReport = { periodLabel: string; periodStart: string; summaryLine: string; body: string }`
  - `reportEnabled(schedule: { enabled: boolean|null } | null): boolean` — `true` when schedule is null (default-on) or `enabled !== false`.
  - `elapsedFraction(p: Period, now: string): number` — clamp `(now-start)/(end-start)` to `[0,1]`.
  - `composeWeekly(input: { goals: ReportGoal[]; opps: ReportOpp[]; quotes: QuoteRow[]; tasks: FollowUpTask[] }, now: string): ComposedReport`

- [ ] **Step 1: Write failing tests** in `report-compose.test.ts` covering:

```ts
// reportEnabled
expect(reportEnabled(null)).toBe(true);
expect(reportEnabled({ enabled: false })).toBe(false);
expect(reportEnabled({ enabled: true })).toBe(true);

// elapsedFraction — half-way through a period ≈ 0.5, clamps outside
// (use fyPeriod('2026-..') with a now near its midpoint; assert ~0.5 within 0.02)

// composeWeekly headline + sections, with a fixture:
//   now = 2026-12-30 (Q3 FY2026-27), goals: annual REVENUE_BOOKED target 12000000 actual 3000000 (INR),
//     quarter(Q3) PROJECTS_WON target 20 actual 8 (COUNT), quarter ON_TIME_HANDOVERS target 90 actual 75 (PERCENT),
//   opps: 2 open (QUOTE_SENT, quotedValueInr 300000 & 500000), 1 NEW_LEAD callAttempts 0 firstCallDueAt past,
//     1 delayed (EXECUTION, healthStatus 'AT_RISK', daysDelayed 5, name 'Flat 4B'),
//   tasks: 1 overdue 'Call client', 1 due-in-3-days 'Site visit'
const r = composeWeekly(input, '2026-12-30T06:00:00.000Z');
expect(r.periodLabel).toBe('Week of 28 Dec 2026');
expect(r.body).toContain('Pipeline');            // value 800000 and count 2
expect(r.body).toContain('₹8,00,000');           // INR formatting, pipeline total
expect(r.body).toContain('Flat 4B');             // delayed project listed
expect(r.body).toContain('Pending M3');          // receivables stub
expect(r.body).toMatch(/On-time handover.*90.*75/); // percent goal: target+actual, NO 'expected' column
expect(r.body).not.toMatch(/expected.*22\.5/i);  // no pro-rated % for the rate goal
// cumulative goal shows an expected-to-date figure:
expect(r.body).toMatch(/Revenue booked/);
```

Plus an **empty-state** test: all arrays empty → `composeWeekly` returns a body with "None" under each list section and no throw.

- [ ] **Step 2: Run to verify they fail** — `npx vitest run --config vitest.unit.config.ts src/logic-functions/lib/report-compose.test.ts`. Expected: FAIL (module/exports missing).

- [ ] **Step 3: Implement the helpers + `composeWeekly`.** `composeWeekly` builds a Markdown body with sections: **Goals** (current FY annual + current quarter via `quarterKeyOf(now)`/`financialYearOf(now)`: each row target + actual from `ReportGoal.actualValue`; for non-PERCENT units add expected = `round(target * elapsedFraction(quarterPeriod|fyPeriod, now))`; PERCENT units omit expected); **Pipeline** (open opps — `lakhiStage` not in {WON,EXECUTION,HANDOVER,LOST} — total `quotedValueInr` + count, broken down by stage); **Delayed / at-risk projects** (opps with `healthStatus` not on-track or `daysDelayed > 0`: name + days late); **Follow-ups** (tasks overdue or `dueAt` ≤ now+7d, listed; plus leads = opps in `NEW_LEAD`/`COLD_CALL` with `callAttempts === 0` and `firstCallDueAt` past); **Receivables** → the shared `PENDING_M3` line. Add an INR formatter (Indian grouping, `₹`) and a `periodStart`/`summaryLine` (one-line headline, e.g. revenue booked + leads this quarter). Keep money via the engine's INR numbers (no currency composite).

- [ ] **Step 4: Run to verify they pass** — same command. Expected: PASS.

- [ ] **Step 5: Typecheck + full suite** — tsgo exit 0; full vitest green.

- [ ] **Step 6: Commit** — `git add src/logic-functions/lib/report-compose.ts src/logic-functions/lib/report-compose.test.ts && git commit -m "M5 report engine: weekly composition + shared helpers"`

---

### Task 4: Composition — `composeMonthly`

**Files:**
- Modify: `src/logic-functions/lib/report-compose.ts`
- Test: `src/logic-functions/lib/report-compose.test.ts`

**Interfaces:**
- Consumes: everything from Task 3 plus `computeKpis`, `monthPeriod`, `quarterPeriod`, `quarterKeyOf`, `financialYearOf`, `inPeriod`.
- Produces: `composeMonthly(input: { goals: ReportGoal[]; opps: ReportOpp[]; quotes: QuoteRow[] }, now: string): ComposedReport`. Reports the **completed** month = `monthPeriod` of one day before the IST start of `now`'s month (helper `previousMonthAnchor(now): string`, also exported + tested).

- [ ] **Step 1: Write failing tests** covering the boundary cases:

```ts
// quarter boundary: run 2027-01-01 reports Dec 2026 (Q3), not Q4
const jan = composeMonthly(input, '2027-01-01T03:00:00.000Z');
expect(jan.periodLabel).toBe('Dec 2026');
// KPIs recomputed live over Dec: a win dated 2026-12-31 (after the daily snapshot) IS counted
expect(jan.body).toMatch(/Revenue booked/);
expect(jan.body).toContain('₹');                 // the Dec win amount
// goal progress uses the reported month's quarter (Q3) goal rows
expect(jan.body).toMatch(/Q3/);
// FY boundary: run 2027-04-01 reports Mar 2027 in FY 2026-27
const apr = composeMonthly(input2, '2027-04-01T03:00:00.000Z');
expect(apr.periodLabel).toBe('Mar 2027');
// registers/GST stub
expect(jan.body).toContain('Pending M3');
// empty month: no wins → 'None'/0, no throw
```

Plus a `previousMonthAnchor` unit test (1 Jan → a timestamp inside Dec; 1 Apr → inside Mar).

- [ ] **Step 2: Run to verify they fail** — same test file command. Expected: FAIL.

- [ ] **Step 3: Implement `composeMonthly` + `previousMonthAnchor`.** `anchor = previousMonthAnchor(now)`; `period = monthPeriod(anchor)`; `kpis = computeKpis({ opps, quotes, now }, period)` — render revenue booked, projects won, avg deal size, leads, lead→won %, on-time handover % from the results (labels via `KPI_METRIC_OPTIONS`/known labels; null → "–"). **Goal progress**: select goals whose `financialYear === financialYearOf(anchor)` and `period === 'ANNUAL'` or `period === quarterKeyOf(anchor)`; show target + actual (`ReportGoal.actualValue`, frozen & correct for a completed period). **Wins**: `opps.filter(inPeriod(wonAt, period))` listed name + `wonValueInr`. **Registers/GST** → `PENDING_M3`. `periodLabel` = `period.label` (`"Dec 2026"`), `summaryLine` = headline.

- [ ] **Step 4: Run to verify they pass** — same command. Expected: PASS.

- [ ] **Step 5: Typecheck + full suite** — tsgo exit 0; full vitest green.

- [ ] **Step 6: Commit** — `git add src/logic-functions/lib/report-compose.ts src/logic-functions/lib/report-compose.test.ts && git commit -m "M5 report engine: monthly composition (completed-month, recomputed live)"`

---

### Task 5: Report I/O client

**Files:**
- Modify: `src/logic-functions/lib/kpi-client.ts` (export `pageAll`, widen `root` to `string`)
- Create: `src/logic-functions/lib/report-client.ts`

**Interfaces:**
- Consumes: `pageAll`, `getQuotesForKpis` from kpi-client; `moneyToInr` from quote-client; the Task 3 types; Task 1 UIDs; `appClient` from twenty-client.
- Produces (all scalars-only, paginated):
  - `getOpportunitiesForReport(client): Promise<ReportOpp[]>` — reads the KPI opp fields plus `name`, `healthStatus`, `callAttempts`, `firstCallDueAt`.
  - `getGoalsForReport(client): Promise<ReportGoal[]>` — reads `metric, financialYear, period, unit, targetValue, actualValue`.
  - `getFollowUpTasks(client, now: string): Promise<FollowUpTask[]>` — open standard Tasks with `dueAt` ≤ now+7d (status not done); builder sets the exact Task status/field filter against the standard Task object.
  - `getReportSchedule(client, kind: ReportKind): Promise<{ enabled: boolean|null } | null>` — first `reportSchedules` row with `reportKind === kind`.
  - `upsertReportRun(client, r: { reportKind: string; periodLabel: string; periodStart: string; generatedAt: string; summaryLine: string; body: string; name: string }): Promise<'created'|'updated'>` — query `reportRuns` filter `{ reportKind: { eq }, periodLabel: { eq } } first:1`; update in place else create.

- [ ] **Step 1: Export `pageAll` from kpi-client** and change its `root` parameter type from the three-literal union to `string` (callers unaffected).

- [ ] **Step 2: Implement `report-client.ts`** reusing `pageAll` for reads and `moneyToInr` for `wonValue`/`quotedValue`. Mutations via `client.mutation` mirroring `upsertKpiSnapshot`/`updateGoalActual` in kpi-client (createReportRun input `ReportRunCreateInput!`).

- [ ] **Step 3: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json`. Expected: exit 0.

- [ ] **Step 4: Full suite still green** — `npx vitest run --config vitest.unit.config.ts`. Expected: all pass.

- [ ] **Step 5: Commit** — `git add src/logic-functions/lib/kpi-client.ts src/logic-functions/lib/report-client.ts && git commit -m "M5 report engine: scalar-only report I/O client"`

---

### Task 6: Weekly + monthly cron handlers

**Files:**
- Create: `src/logic-functions/report-weekly.ts`, `src/logic-functions/report-monthly.ts`

**Interfaces:**
- Consumes: `report-client` readers + `upsertReportRun`; `composeWeekly`/`composeMonthly`/`reportEnabled` from report-compose; the two logic-function UIDs; `appClient`.
- Produces: two `defineLogicFunction` cron handlers.

- [ ] **Step 1: Implement `report-weekly.ts`** — `cronTriggerSettings: { pattern: '0 3 * * 1' }` (Mon 03:00), `timeoutSeconds: 120`. Handler: `now = new Date().toISOString()`; read schedule(`WEEKLY_OWNER`) → if `!reportEnabled(schedule)` return `{ skipped: 'disabled' }`; read goals/opps/quotes/tasks in parallel; `composeWeekly({...}, now)`; `upsertReportRun({ reportKind: WEEKLY_OWNER, ...composed, name: \`Weekly Owner Report — ${composed.periodLabel}\` })`; return counts. Per-write try/catch with `console.error`/`console.warn`, matching `kpi-daily.ts`.

- [ ] **Step 2: Implement `report-monthly.ts`** — `pattern: '0 3 1 * *'` (1st 03:00); same shape with `MONTHLY_OWNER`, `composeMonthly` (no tasks input), name `` `Monthly Owner Report — ${composed.periodLabel}` ``.

- [ ] **Step 3: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json`. Expected: exit 0.

- [ ] **Step 4: Full suite still green** — `npx vitest run --config vitest.unit.config.ts`. Expected: all pass.

- [ ] **Step 5: Commit** — `git add src/logic-functions/report-weekly.ts src/logic-functions/report-monthly.ts && git commit -m "M5 report engine: weekly + monthly cron handlers"`

---

### Task 7: Reports view, nav item, seed

**Files:**
- Create: `src/views/report-runs.view.ts`, `src/navigation-menu-items/reports.navigation-menu-item.ts`
- Create: `seed/m5-report-schedules.json`, `docs/m5-default-report-schedules.md`

**Interfaces:**
- Consumes: Task 1/2 UIDs.

- [ ] **Step 1: Create the Reports view** — `defineView`, `ViewType.TABLE` on `REPORT_RUN_OBJECT_UID`, fresh UID, fields `name`, `reportKind`, `periodLabel`, `generatedAt`, `summaryLine` visible; sort `generatedAt` descending. Follow `src/views/opportunity-pipeline.view.ts` style (fresh field-row UIDs).

- [ ] **Step 2: Create the nav menu item** for the Reports view, following `src/navigation-menu-items/owner-dashboard.navigation-menu-item.ts`.

- [ ] **Step 3: Create seed + doc** — `seed/m5-report-schedules.json` with two records (`WEEKLY_OWNER` + `MONTHLY_OWNER`, `enabled: true`, recipientRole "Owner"); a short `docs/m5-default-report-schedules.md` describing them as data (mirror `docs/m5-default-goals-and-adspend.md`).

- [ ] **Step 4: Typecheck + full suite** — tsgo exit 0; full vitest green.

- [ ] **Step 5: Commit** — `git add src/views/report-runs.view.ts src/navigation-menu-items/reports.navigation-menu-item.ts seed/m5-report-schedules.json docs/m5-default-report-schedules.md && git commit -m "M5 report engine: Reports view, nav item, seed"`

---

## Verification (whole branch, after Task 7)

- [ ] **Full suite + typecheck** — `npx vitest run --config vitest.unit.config.ts` (all pass) and `npx tsgo --noEmit -p tsconfig.spec.json` (exit 0).
- [ ] **Apply to local** — `twenty app apply --remote local --no-prune --no-input`. Expected: the two objects, two cron functions, Reports view + nav item, and the two app-role grants are added; client regenerated.
- [ ] **Live weekly run** — temporarily set `report-weekly` to `* * * * *`, apply, create a throwaway Won opp (recent `wonAt`) + an open quoted opp; after a tick confirm one Report Run `WEEKLY_OWNER` with a body showing pipeline + goals + the "Pending M3" receivables line; run again and confirm the same period's Run is updated in place (not duplicated). Revert the pattern, re-apply.
- [ ] **Live monthly run** — temporarily set `report-monthly` to `* * * * *`, confirm a `MONTHLY_OWNER` Run whose `periodLabel` is the previous month and whose KPIs reflect the completed month; revert + re-apply.
- [ ] **Cleanup** — delete throwaway opps/quotes and test Report Runs; confirm the tree is clean and only seed/default records remain.

## Self-review notes

- `composeWeekly`/`composeMonthly` are pure and carry all presentation logic → fully unit-tested (Tasks 3–4), including both boundary cases, the rate-goal pacing exclusion, and empty states (Review Focus items 1–4). `reportEnabled` pins Review Focus item 5.
- I/O (`report-client`) and crons are verified live in the Verification section, matching the KPI engine's test posture.
- Report-specific rich rows (`ReportOpp`, `ReportGoal`) live in `report-compose`, so the KPI engine's `OppRow`/`getOpportunitiesForKpis` stay unchanged; `ReportOpp extends OppRow` keeps it assignable to `computeKpis`.
