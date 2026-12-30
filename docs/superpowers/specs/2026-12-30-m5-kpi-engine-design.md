# M5 KPI engine — design

**Date:** 2026-12-30
**Milestone:** M5 (Goals, KPIs & dashboards) — the deferred daily KPI engine.
**Status:** approved (approach + Option A snapshot granularity), 2026-12-30.

## Intent / why

M5 shipped dashboards that read live records, but `Goal.actualValue` is entered
by hand and `KPI Snapshot` is empty, so there are no progress-vs-target numbers
and no trend history. This builds the deferred daily engine: a cron that turns
live Opportunity/Quote records into computed KPIs — filling each Goal's actual
and writing a monthly KPI Snapshot per metric — so the Owner/Sales/Projects
dashboards show progress and trends without manual entry.

## Goals

- A daily cron computes every **currently-computable** KPI for the current month,
  current FY-quarter, and current FY (Indian FY, Apr–Mar).
- Writes **one KPI Snapshot row per (metric, month)**, upserted each run (Option A:
  bounded rows, idempotent, ~12 points/metric/year for trend charts).
- Updates `Goal.actualValue` for every Goal matching (metric, financialYear, period).
- Pure, unit-tested computation; I/O isolated; re-runnable with no duplication.

## Non-goals / anti-goals

- **No M3 finance KPIs computed.** Revenue collected, Overdue receivables, Gross
  margin % return `null` and are left untouched (no fake zeros) until M3 lands.
- No new dashboards, objects, nav, or seed data — this feeds existing M5 objects.
- No weekly/monthly report delivery (that's the M5/M6 reporting piece, still
  deferred — needs a channel).
- No backfill of historical pre-engine wins (see Constraints); the engine is
  forward-looking from first run.

## Constraints

- **Business rules are data / no hard-coded numbers** (CLAUDE.md): the engine
  computes from records; goal *targets* stay owner-entered data.
- **App-role, no relation sub-selects** (verified gotcha): read scalars only,
  resolve relations by FK filter. Runs `runAs: 'application'`.
- Money INR; Indian FY Apr–Mar; quarters Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec,
  Q4 Jan–Mar.
- `twenty app apply` typechecks via `tsconfig.json`; unit tests via
  `vitest.unit.config.ts`; keep `e2e/` excluded (CI gotcha already fixed).

## The one schema addition: `wonAt`

There is **no won/close timestamp** on Opportunity today (`quote-accepted` stamps
`wonValue` + stage only). Period-attributing "revenue booked this quarter"
requires knowing *when* a deal was won. So add:

- New field **`Opportunity.wonAt`** (DATE_TIME, nullable), new UID in
  `m5-automation-identifiers.ts`, field file `src/fields/opportunity-won-at.field.ts`.
- `quote-accepted.ts` stamps `wonAt = now` in the same update that sets WON +
  `wonValue`, **only when it isn't already set** (idempotent; a re-accept or a
  later edit never moves the won date).
- Pre-engine won opps have no `wonAt`; their revenue/wins are not period-attributed
  (acceptable — forward-looking). Backfill is an explicit non-goal.

## Metric definitions (period = [start, end) half-open)

Computable now:

| Metric (KpiMetric/GoalMetric) | Unit | Definition |
|---|---|---|
| REVENUE_BOOKED | INR | Σ `wonValue` of opps with `wonAt` in period |
| PROJECTS_WON | COUNT | count of opps with `wonAt` in period |
| AVG_DEAL_SIZE | INR | REVENUE_BOOKED ÷ PROJECTS_WON (0 when none) |
| LEADS | COUNT | count of opps with `createdAt` in period |
| LEAD_TO_WON_PCT | PERCENT | PROJECTS_WON(period) ÷ LEADS(period) × 100 (0 when no leads) |
| QUOTE_TO_WIN_PCT | PERCENT | PROJECTS_WON(period) ÷ (distinct opps with a Quote `createdAt` in period) × 100 (null when denom 0) |
| PIPELINE_VALUE | INR | Σ `quotedValue` of **open** opps now (stage ∉ {WON, EXECUTION, HANDOVER, LOST}); point-in-time, not period-windowed |
| ON_TIME_HANDOVER_PCT | PERCENT | of opps whose `plannedHandoverDate` ∈ period and that reached handover (stage HANDOVER or `percentComplete` = 100): % with `daysDelayed` ≤ 0 (null when denom 0) |

Deferred (return `null`, skip snapshot + goal update): REVENUE_COLLECTED,
OVERDUE_RECEIVABLES, GROSS_MARGIN_PCT.

Percent/ratio and point-in-time metrics (PIPELINE_VALUE) get a **monthly snapshot**
(value as of run time); goal actuals only update for the goal's own period.

## Approaches considered

1. **Pure engine + I/O client + daily cron (chosen).** Mirrors the M4
   project-health shape already in the repo (`lib/project-health.ts` pure +
   `lib/project-health-client.ts` I/O + `project-health-daily.ts` cron). Pure
   computation is fully unit-testable against fixtures; the cron is thin.
2. Compute inline inside the cron (no pure engine). Rejected — untestable
   without a live instance; violates the repo's pure-engine pattern.
3. Event-triggered (recompute on every opp/quote change). Rejected — KPIs are
   period aggregates with date-based rollover (a quarter ends with no record
   change), so a daily cron is required anyway; events would be redundant churn.

## How it's built (decided)

- **`src/logic-functions/lib/kpi-engine.ts`** (PURE, no I/O):
  - FY/period helpers: `financialYearOf(date) -> "2026-27"`, `fyBounds`,
    `quarterOf`, `quarterBounds`, `monthBounds`, `monthLabel("Dec 2026")`.
    Reuse IST day-math conventions from `lib/project-health.ts`.
  - `computeKpis(input, periodWindow) -> { metric, unit, value|null }[]` over the
    table above, given plain arrays of opp/quote rows + "now".
  - Returns `null` for the 3 deferred metrics.
- **`src/logic-functions/lib/kpi-client.ts`** (I/O, scalar-only reads):
  - `getOpportunitiesForKpis(client)` — id, lakhiStage, wonValue, wonAt,
    quotedValue, createdAt, plannedHandoverDate, daysDelayed, percentComplete.
  - `getQuotesForKpis(client)` — id, opportunityId, createdAt.
  - `getGoals(client)` — id, metric, financialYear, period.
  - `upsertKpiSnapshot(client, {metric, periodLabel, periodStart, value, unit})` —
    find existing by (metric, periodLabel); update else create. `capturedAt = now`.
  - `updateGoalActual(client, goalId, value)`.
- **`src/logic-functions/kpi-daily.ts`** — cron `0 2 * * *` (after project-health
  at 02:00 is fine; independent). Reads records once, computes current month
  (snapshots) + current quarter + current FY (goal actuals), writes. One bad
  write never aborts the sweep (try/catch per write, like project-health-daily).
- **`src/default-role.ts`** grants: Goal read+update; KPI Snapshot read+create+update.
  (Opportunity/Quote read already granted.)
- **`src/constants/m5-automation-identifiers.ts`** — new: KPI_DAILY logic-function
  UID + OPPORTUNITY_WON_AT_FIELD_UID (fresh UUID v4 each).
- **Tests** `lib/kpi-engine.test.ts`: FY/quarter/month boundary math (incl.
  Jan→previous-FY-Q4, Mar/Apr rollover), each computable metric against fixtures,
  ratio zero-denominator handling, and the 3 deferred metrics → `null`.

## What's left to the builder

- Exact genql field names for the reads (follow `quote-client.ts` plural+edges
  patterns; `quotedValue`/`wonValue` are currency composites via `moneyToInr`).
- Snapshot `name` text format (e.g. `"<KPI label> — <periodLabel>"`).
- Whether to also snapshot quarter/FY period rows (default: month only per
  Option A; goal actuals cover quarter/FY).
- Verification on local: run the cron (temporarily `* * * * *`), confirm snapshots
  upsert and a matching Goal's actual updates; revert to `0 2 * * *`.
