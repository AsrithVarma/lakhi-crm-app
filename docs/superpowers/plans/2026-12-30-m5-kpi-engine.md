# M5 KPI Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A daily cron that computes M5 KPIs from live Opportunity/Quote records, filling each Goal's actual and writing a monthly KPI Snapshot per metric.

**Architecture:** Mirror the M4 project-health shape — a PURE engine (`lib/kpi-engine.ts`, unit-tested), a scalar-only I/O layer (`lib/kpi-client.ts`), and a thin cron (`kpi-daily.ts`). Add one `Opportunity.wonAt` timestamp so period revenue/wins can be windowed.

**Tech Stack:** twenty-sdk 2.58, TypeScript, genql CoreApiClient (app role), vitest. WSL, node v24.5.0 on PATH.

**Spec:** docs/superpowers/specs/2026-12-30-m5-kpi-engine-design.md

## Global Constraints

- Business rules are data; no hard-coded business numbers (goal targets stay owner-entered).
- App role: scalar reads only, resolve relations by FK filter — never relation sub-selects.
- Money INR via `moneyToInr` (currency composite `{amountMicros,currencyCode}`); `wonValue`/`quotedValue` are CURRENCY.
- Indian FY Apr–Mar; Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec, Q4 Jan–Mar. FY label `"2026-27"`.
- Deferred metrics (REVENUE_COLLECTED, OVERDUE_RECEIVABLES, GROSS_MARGIN_PCT) return `null` — no snapshot, no goal update, no zero.
- Fresh UUID v4 per new identifier. No attribution lines in commits/PR.
- Typecheck `npx tsgo --noEmit -p tsconfig.spec.json`; unit `npx vitest run --config vitest.unit.config.ts`.

## Review Focus

- A date in Jan–Mar resolves to the PRIOR year's FY and Q4 (2027-02-15 → FY "2026-27", Q4) — Task 1 tests.
- Quarter/month boundaries are half-open [start,end): Apr-1 00:00 is in Q1, Jul-1 00:00 is in Q2 — Task 1 tests.
- Zero denominators: no leads → LEAD_TO_WON_PCT = 0 (not NaN); no quotes in period → QUOTE_TO_WIN_PCT = null; no handovers due → ON_TIME_HANDOVER_PCT = null — Task 2 tests.
- A Won opp with `wonAt = null` (pre-engine) is excluded from REVENUE_BOOKED/PROJECTS_WON — Task 2 tests.
- Deferred metrics yield `{value: null}` so the writer skips them — Task 2 tests (and Task 4 skips null on write).

---

## Task 1: FY / period date helpers (pure)

**Files:**
- Create: `src/logic-functions/lib/kpi-engine.ts`
- Test: `src/logic-functions/lib/kpi-engine.test.ts`

**Interfaces:**
- Produces:
  - `type Period = { label: string; start: string; end: string }` (ISO strings, half-open)
  - `financialYearOf(iso: string): string` → `"2026-27"`
  - `fyPeriod(iso: string): Period` (label = FY string, Apr-1→next Apr-1)
  - `quarterPeriod(iso: string): Period` (label e.g. `"FY26-27 Q3"`)
  - `monthPeriod(iso: string): Period` (label e.g. `"Dec 2026"`)
  - `inPeriod(iso: string | null, p: Period): boolean` (null → false; half-open)

- [ ] **Step 1: Write failing tests**

```ts
// kpi-engine.test.ts
it('FY: Jan–Mar belongs to prior-year FY', () => {
  expect(financialYearOf('2027-02-15T00:00:00.000Z')).toBe('2026-27');
  expect(financialYearOf('2026-04-01T00:00:00.000Z')).toBe('2026-27');
  expect(financialYearOf('2026-03-31T18:30:00.000Z')).toBe('2025-26'); // IST still Mar
});
it('quarter label + bounds, festive Q3', () => {
  const p = quarterPeriod('2026-11-10T00:00:00.000Z');
  expect(p.label).toBe('FY26-27 Q3');
  expect(p.start).toBe('2026-10-01T00:00:00.000+05:30');
  expect(p.end).toBe('2027-01-01T00:00:00.000+05:30');
});
it('month label + half-open bounds', () => {
  const p = monthPeriod('2026-12-30T00:00:00.000Z');
  expect(p.label).toBe('Dec 2026');
  expect(inPeriod('2026-12-01T00:00:00.000+05:30', p)).toBe(true);
  expect(inPeriod('2027-01-01T00:00:00.000+05:30', p)).toBe(false);
  expect(inPeriod(null, p)).toBe(false);
});
```

- [ ] **Step 2: Run tests, verify they fail** — `npx vitest run --config vitest.unit.config.ts src/logic-functions/lib/kpi-engine.test.ts` → FAIL (functions not defined).
- [ ] **Step 3: Implement the helpers** in `kpi-engine.ts`. Compute period boundaries on the IST calendar (+05:30), matching the day-math convention in `lib/project-health.ts`; FY starts April. Quarter label format `FY{YY}-{YY} Q{n}`.
- [ ] **Step 4: Run tests, verify pass.**
- [ ] **Step 5: Commit** — `git add src/logic-functions/lib/kpi-engine.ts src/logic-functions/lib/kpi-engine.test.ts && git commit -m "M5 KPI engine: FY/period date helpers"`

## Task 2: computeKpis (pure)

**Files:**
- Modify: `src/logic-functions/lib/kpi-engine.ts`
- Test: `src/logic-functions/lib/kpi-engine.test.ts`

**Interfaces:**
- Consumes: Task 1 period helpers; `MetricUnit`, `KpiMetric` from `src/constants/m5-identifiers`.
- Produces:
  - `type OppRow = { id: string; lakhiStage: string | null; wonValueInr: number | null; quotedValueInr: number | null; createdAt: string | null; wonAt: string | null; plannedHandoverDate: string | null; daysDelayed: number | null; percentComplete: number | null }`
  - `type QuoteRow = { id: string; opportunityId: string | null; createdAt: string | null }`
  - `type KpiResult = { metric: KpiMetric; unit: MetricUnit; value: number | null }`
  - `computeKpis(input: { opps: OppRow[]; quotes: QuoteRow[]; now: string }, period: Period): KpiResult[]`

- [ ] **Step 1: Write failing tests** (fixtures: a few opps with wonAt in/out of period, one Won without wonAt, open opps with quotedValue, quotes in/out of period).

```ts
it('revenue booked + projects won window by wonAt; wonAt=null excluded', () => {
  const r = computeKpis({ opps: FIX_OPPS, quotes: FIX_QUOTES, now: NOW }, DEC_2026);
  expect(val(r, KpiMetric.REVENUE_BOOKED)).toBe(500000);   // only wonAt-in-Dec opps
  expect(val(r, KpiMetric.PROJECTS_WON)).toBe(2);
  expect(val(r, KpiMetric.AVG_DEAL_SIZE)).toBe(250000);
});
it('pipeline value = open opps quotedValue at now (not windowed)', () => {
  expect(val(r, KpiMetric.PIPELINE_VALUE)).toBe(800000);
});
it('lead→won % and zero-denominator handling', () => {
  expect(val(r, KpiMetric.LEAD_TO_WON_PCT)).toBeCloseTo(40);           // 2 won / 5 leads
  expect(val(emptyLeads, KpiMetric.LEAD_TO_WON_PCT)).toBe(0);
});
it('quote-to-win % null when no quotes in period', () => {
  expect(val(noQuotes, KpiMetric.QUOTE_TO_WIN_PCT)).toBeNull();
});
it('on-time handover % over opps due in period; null when none due', () => {
  expect(val(r, KpiMetric.ON_TIME_HANDOVER_PCT)).toBeCloseTo(50);
  expect(val(noHandovers, KpiMetric.ON_TIME_HANDOVER_PCT)).toBeNull();
});
it('deferred finance metrics return value null', () => {
  for (const m of [KpiMetric.REVENUE_COLLECTED, KpiMetric.OVERDUE_RECEIVABLES, KpiMetric.GROSS_MARGIN_PCT])
    expect(val(r, m)).toBeNull();
});
```

- [ ] **Step 2: Run, verify fail.**
- [ ] **Step 3: Implement `computeKpis`** per the spec's metric table. Open stage set = not in {WON, EXECUTION, HANDOVER, LOST}. ON_TIME_HANDOVER denominator = opps with `plannedHandoverDate` in period AND (stage HANDOVER or `percentComplete` === 100); numerator = those with `daysDelayed` ≤ 0. Ratios ×100; return `null` for the 3 deferred metrics; `unit` per `KPI_UNIT_OPTIONS` mapping.
- [ ] **Step 4: Run, verify pass.**
- [ ] **Step 5: Commit** — `git commit -m "M5 KPI engine: computeKpis metric computation"`

## Task 3: Opportunity `wonAt` field + stamp on win

**Files:**
- Create: `src/constants/m5-automation-identifiers.ts` (OPPORTUNITY_WON_AT_FIELD_UID, KPI_DAILY_LOGIC_FUNCTION_UID — fresh UUID v4 each)
- Create: `src/fields/opportunity-won-at.field.ts`
- Modify: `src/logic-functions/quote-accepted.ts`

**Interfaces:**
- Produces: `Opportunity.wonAt` (DATE_TIME, nullable, name `wonAt`) on the standard opportunity object (pattern = `opportunity-won-value.field.ts`).

- [ ] **Step 1: Add the identifiers** in `m5-automation-identifiers.ts`.
- [ ] **Step 2: Create the field file** `opportunity-won-at.field.ts` — `FieldType.DATE_TIME`, `name: 'wonAt'`, label "Won at", `isNullable: true`, on `STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity`.
- [ ] **Step 3: Stamp it in `quote-accepted.ts`** — in the promote branch, add `data.wonAt = new Date().toISOString();` (promote only fires when the opp was not already decided, so this never overwrites an earlier win).
- [ ] **Step 4: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json` → exit 0.
- [ ] **Step 5: Commit** — `git commit -m "M5 KPI engine: Opportunity wonAt field, stamped on win"`

## Task 4: KPI I/O client

**Files:**
- Create: `src/logic-functions/lib/kpi-client.ts`

**Interfaces:**
- Consumes: `appClient` type; `moneyToInr` from `lib/quote-client`; Task 2 `OppRow`/`QuoteRow`.
- Produces:
  - `getOpportunitiesForKpis(client): Promise<OppRow[]>` (reads id, lakhiStage, wonValue, quotedValue, createdAt, wonAt, plannedHandoverDate, daysDelayed, percentComplete; money via moneyToInr; paginate first:200+ like `getActiveRateCardItems`)
  - `getQuotesForKpis(client): Promise<QuoteRow[]>`
  - `getGoals(client): Promise<{ id: string; metric: string | null; financialYear: string | null; period: string | null }[]>`
  - `upsertKpiSnapshot(client, s: { metric: string; unit: string; periodLabel: string; periodStart: string; value: number; name: string }): Promise<void>` (query kpiSnapshots filter metric+periodLabel first:1; update if found else create; set capturedAt = now)
  - `updateGoalActual(client, goalId: string, value: number): Promise<void>`

- [ ] **Step 1: Implement** the reads with the plural `edges[0]`/pagination patterns from `quote-client.ts` (scalar-only). GraphQL roots: `opportunities`, `quotes`, `goals`, `kpiSnapshots`; mutations `createKpiSnapshot`/`updateKpiSnapshot`/`updateGoal`. Map `GoalPeriod`/`MetricUnit` values as strings.
- [ ] **Step 2: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json` → exit 0.
- [ ] **Step 3: Commit** — `git commit -m "M5 KPI engine: scalar-only KPI I/O client"`

## Task 5: Daily cron + app-role grants

**Files:**
- Create: `src/logic-functions/kpi-daily.ts`
- Modify: `src/default-role.ts`

**Interfaces:**
- Consumes: Task 1/2 engine, Task 4 client, `KPI_DAILY_LOGIC_FUNCTION_UID`, `GOAL_OBJECT_UID`/`KPI_SNAPSHOT_OBJECT_UID`.

- [ ] **Step 1: Implement `kpi-daily.ts`** — `defineLogicFunction`, `cronTriggerSettings: { pattern: '0 2 * * *' }`, `runAs` application (pattern = `project-health-daily.ts`). Read opps+quotes+goals once; `now = new Date().toISOString()`. Compute `monthPeriod(now)` → upsert a snapshot for each non-null KPI; compute `quarterPeriod(now)` and `fyPeriod(now)` → for each Goal whose metric matches and `financialYear`+`period` map to that window, `updateGoalActual`. Per-write try/catch so one failure doesn't abort the sweep; return counts.
- [ ] **Step 2: Grant app-role access** in `default-role.ts` — add objectPermissions entries: `GOAL_OBJECT_UID` (read+update), `KPI_SNAPSHOT_OBJECT_UID` (read+create+update). Import the UIDs from `m5-identifiers`.
- [ ] **Step 3: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json` → exit 0.
- [ ] **Step 4: Commit** — `git commit -m "M5 KPI engine: daily cron + app-role grants"`

---

## Verification (run after Task 5, before final review)

- [ ] Full unit suite green — `npx vitest run --config vitest.unit.config.ts` (all pass incl. new kpi-engine tests).
- [ ] Typecheck green — `npx tsgo --noEmit -p tsconfig.spec.json` → exit 0.
- [ ] Apply to local — `twenty app apply --remote local --no-prune --no-input` (expect the wonAt field + kpi-daily fn + role grants added).
- [ ] If the server/worker SDK cache goes stale after the new field (genql "Query does not have a field …"), clear it per docs note and re-trigger (see the twenty-logic-fn-sdk-cache-staleness memory).
- [ ] Runtime check: temporarily set `kpi-daily` cron to `* * * * *`, apply, create a throwaway Won opp with `wonAt` now + a matching FY Goal, wait one tick, confirm a KPI Snapshot upserts and the Goal's `actualValue` updates; re-run to confirm idempotent upsert (no duplicate snapshot). Revert to `0 2 * * *`, apply, clean up throwaway records.
- [ ] Commit any revert; open PR `m5/kpi-engine → main` (no attribution lines).

## Execution notes (not steps)
- Self-review done: every spec metric maps to a Task 2 test; the 5 Review-Focus cases each have a pinned test; signatures are consistent across tasks (`OppRow`/`QuoteRow`/`Period` defined in Task 1–2, consumed in Task 4–5).
