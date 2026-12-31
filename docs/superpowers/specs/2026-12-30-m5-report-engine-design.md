# M5 Report Engine — Design

**Status:** proposed (awaiting owner approval)
**Date:** 2026-12-30
**Milestone:** M5 (deferred-work-log item 11)
**Depends on:** M5 KPI engine (PR #15) — the data source for report numbers.

## Intent / why

M5's dashboards already show live aggregates, but the build plan also calls for
**scheduled, point-in-time reports** (`docs/Lakhi CRM - Build plan.md`, lines
88–89): a **weekly Monday** owner summary and a **monthly** owner/CA report.
Unlike a dashboard (always "now"), a report is a dated snapshot the owner can
open later and compare week over week — a record of where the business stood on
that Monday. This milestone builds that engine.

## Goals

- A **weekly Owner digest**, generated every Monday, covering: goals vs
  expected-to-date vs actual, pipeline by stage, delayed/at-risk projects, and
  follow-ups due.
- A **monthly Owner summary**, generated on the 1st for the **month that just
  ended** (not the new month that just started), covering that completed month's
  KPIs, goal progress, and the month's wins.
- Each report is stored **in-CRM** as a dated **Report Run** record the owner
  opens in a **Reports** view. Composition is channel-agnostic, so a later
  WhatsApp/email push is an add-on, not a rewrite.
- Which reports run and who they're for is **data** (a **Report Schedule**
  settings object), per the build plan and the "business rules are data" rule.
- Idempotent: re-running a period updates that period's Report Run in place.

## Non-goals

- **Delivery.** The report is stored in-CRM only. No email/WhatsApp send in this
  milestone (there is no SMTP infra, and the M6 WhatsApp provider is still the
  log-only default). The design keeps composition separate from delivery so a
  channel can be added later.
- **Finance content.** Receivables (weekly) and the sales/purchase registers +
  GST summary (monthly) all need M3 finance data, which is on hold for CA
  sign-off. These sections render an explicit **"Pending M3"** line — never fake
  numbers — exactly as the KPI engine leaves the finance KPIs null.
- The build plan's monthly **"5th" CA-register run** (Excel export for the CA) is
  M3 work and is deferred with the rest of finance.
- No new dashboards or changes to existing ones.

## Anti-goals (would make this a failure even if it "works")

- Fabricated or zero-filled finance figures instead of an honest "pending" note.
- A report that silently generates nothing (no record, no log) when data or a
  schedule is missing.
- Hard-coded business numbers (goal targets, pacing, thresholds) in report code.

## Constraints

- Twenty App + twenty-sdk; logic functions run `runAs: 'application'`
  (`src/default-role.ts`), scalars-only reads under the app role, cursor
  pagination (as proven by the KPI engine).
- Money INR; Indian FY (Apr–Mar); dates DD/MM/YYYY in any user-facing text;
  IST day math via the `IST_OFFSET_MS` convention already in
  `src/logic-functions/lib/kpi-engine.ts` / `project-health.ts`.
- Every `universalIdentifier` / option id a fresh UUID v4.
- Every view gets a navigation menu item (CLAUDE.md).
- Integration/unit tests for all business logic (the composition is pure and
  fully tested; I/O verified live via `twenty app apply` + cron, like the KPI
  engine).

## Approaches considered

- **A — Report Run object + Report Schedule settings (chosen).** A report is a
  periodic, historical document, so it gets its own data object with a composed
  body + a one-line summary, plus a settings object that toggles each report and
  names its recipient role. Matches the build plan's named "Report Schedule"
  object; gives a clean Reports view with history; composition is
  channel-agnostic for later delivery.
- **B — Reuse the Message Log object (rejected).** No new object, but Message Log
  is per-person and number-scoped (built for WhatsApp/SMS). A report is not a
  message to one person; the semantics are wrong, there's no clean Reports view,
  and the single body field is cramped.
- **C — Dashboard-only widget, no stored record (rejected).** Dashboards already
  exist and are always "now"; item 11 is specifically the *scheduled, historical*
  report, which needs a stored snapshot and a schedule.

## The design

### New objects (`src/objects/`)

**Report Schedule** (Lakhi Settings; recipients/schedule as data):
- `name` (TEXT, label identifier) — e.g. "Weekly Owner Report".
- `reportKind` (SELECT: `WEEKLY_OWNER`, `MONTHLY_OWNER`).
- `enabled` (BOOLEAN, default `true`).
- `recipientRole` (SELECT or TEXT) — the role the report is for (display now;
  used by a future delivery channel).
- `notes` (TEXT, nullable).

**Report Run** (data; one record per generated report):
- `name` (TEXT, label identifier) — e.g. "Weekly Owner Report — Week of 29 Dec 2026".
- `reportKind` (SELECT, same options).
- `periodLabel` (TEXT) — "Week of 29 Dec 2026" / "Dec 2026".
- `periodStart` (DATE_TIME).
- `generatedAt` (DATE_TIME).
- `summaryLine` (TEXT) — one-line headline, for the Reports table.
- `body` (TEXT, long) — the composed report as Markdown.

Idempotency: upsert a Report Run keyed on `(reportKind, periodLabel)` — re-run
updates in place (same pattern as the KPI engine's snapshot upsert).

Enums/UIDs in a new `src/constants/m5-report-identifiers.ts`
(`ReportKind`, object UIDs, field UIDs) and the two cron function UIDs in
`src/constants/m5-automation-identifiers.ts`. All fresh UUID v4.

### Composition (pure lib, fully tested) — `src/logic-functions/lib/report-compose.ts`

- `composeWeekly(input, now) → { periodLabel, periodStart, summaryLine, body }`
- `composeMonthly(input, now) → { …same shape }`

Weekly body sections:
1. **Goals vs expected vs actual** — for the current FY's annual goal and the
   current quarter's goals: target, actual (from the KPI engine), and
   **expected-to-date** = target pro-rated by elapsed fraction of the period
   (pace). Pacing is computed, not hard-coded. **Rate/percentage-unit goals**
   (e.g. `ON_TIME_HANDOVERS`, unit PERCENT) show target + actual only, with **no
   expected-pace figure** — pro-rating a 90% target by elapsed time is
   meaningless. Pacing applies only to cumulative metrics (revenue, counts).
2. **Pipeline** — total value and count of open opps, broken down by stage.
3. **Delayed / at-risk projects** — opps with `healthStatus != ON_TRACK` or
   `daysDelayed > 0` (M4 health fields), with how late.
4. **Follow-ups due** — open project Tasks overdue or due in the next 7 days,
   plus **leads awaiting first call** = open opportunities in a lead stage
   (`NEW_LEAD` / `COLD_CALL`) with `callAttempts == 0` and `firstCallDueAt` in the
   past (matching the M1 first-call SLA model).
5. **Receivables** — **"Pending M3 (finance)"** stub.

Monthly body sections (all for the **completed month**, i.e. `monthPeriod` of a
day inside the just-ended month — not `monthPeriod(now)`, which on the 1st is the
near-empty new month):
1. **Last month's KPIs** — revenue booked, projects won, leads, lead→won %, avg
   deal size, on-time handover % — **recomputed live** over the completed month
   via the KPI engine's `computeKpis` (NOT read from the frozen KPI Snapshot: the
   daily engine's last write for a month happens at ~02:00 on its final day, so
   the snapshot omits the last day's activity). This also means the monthly report
   does not depend on a snapshot existing.
2. **Goal progress** — the goals for the **reported month's** quarter + FY (their
   frozen `actualValue` is correct for a just-ended period), not `now`'s quarter.
3. **Wins last month** — opportunities won in the completed month (name + value).
4. **Sales/Purchase registers + GST summary** — **"Pending M3 (finance)"** stub.

Period math reuses `kpi-engine` helpers (`monthPeriod`, `fyPeriod`,
`quarterPeriod`, `inPeriod`, `financialYearOf`) plus a new **`weekPeriod(iso)`**
(Mon–Sun, IST, half-open UTC-Z bounds) added to `kpi-engine.ts` beside the other
period helpers.

### I/O (lib) — `src/logic-functions/lib/report-client.ts`

Scalars-only, cursor-paginated (reuses `pageAll`). Reuses the KPI engine's
`getGoals`, `getOpportunitiesForKpis`, and `getQuotesForKpis` (the monthly report
recomputes the completed month with `computeKpis`, so it needs the same opp/quote
inputs the daily engine uses — no snapshot read). `getGoals`/`getOpportunitiesForKpis`
are extended to also return `actualValue` and the M4 `healthStatus` field. Adds:
- `getFollowUpTasks(client, now)` — open Tasks overdue / due ≤7 days.
- `getReportSchedule(client, kind)` — the schedule record (or null).
- `upsertReportRun(client, {...})` — create/update by `(reportKind, periodLabel)`.

### Cron handlers (`src/logic-functions/`)

- `report-weekly.ts` — pattern `0 3 * * 1` (Monday 03:00, after the 02:00 daily
  KPI engine so actuals/snapshots are fresh). If a `WEEKLY_OWNER` schedule record
  exists and is disabled, skip; otherwise compose + upsert.
- `report-monthly.ts` — pattern `0 3 1 * *` (1st at 03:00). Same enable check for
  `MONTHLY_OWNER`.

Both read inputs in parallel, call the pure composer, upsert one Report Run, and
return counts. Per-write try/catch with clear logs (KPI-engine pattern).

**Schedule-missing behavior (my call):** if no schedule record exists, the cron
**still generates** (safe default-on) and logs a note; a record with
`enabled=false` turns it off. This keeps reports working before anyone seeds the
settings, while honoring an explicit off switch.

### View, nav, roles, seed

- **Reports view** — a TABLE view on Report Run sorted `generatedAt` desc
  (`src/views/`), plus a **navigation menu item** (`src/navigation-menu-items/`).
- **App-role grants** (`src/default-role.ts`): Report Run read+create+update;
  Report Schedule read.
- **Seed** — `seed/m5-report-schedules.json` with the two default schedule
  records (weekly + monthly owner, enabled), plus a short
  `docs/m5-default-report-schedules.md`. (Consistent with how M5 goals/ad-spend
  are seeded; no new post-install hook unless we decide to auto-seed.)

### Testing

- Pure composition fully unit-tested: weekly + monthly, the expected-pace math,
  pipeline-by-stage, delayed-projects selection, follow-up windowing, empty
  states, and the "Pending M3" stubs. Plus `weekPeriod` boundary tests
  (Mon/Sun, month and FY rollovers).
- I/O (`report-client`) and the crons verified live: `twenty app apply`, seed a
  throwaway period, run the cron, confirm one Report Run with the expected body,
  re-run to confirm idempotency, then clean up — same protocol as the KPI engine.

## What's left to the builder

- Exact fresh UUIDs, field icons, and the precise Markdown layout of each body.
- The `getFollowUpTasks` filter details against the standard Task object.
- Whether `recipientRole` is a SELECT (role enum) or free TEXT.
- Whether to add a post-install auto-seed hook or leave seeding manual.

## Calls I made (flag for review)

- **Delivery = in-CRM only** (you chose this); finance + monthly CA export
  deferred to M3; monthly runs the **1st only** (the "5th" CA run is M3).
- Report run **times**: Mon 03:00 and 1st 03:00, right after the 02:00 daily KPI
  cron, so numbers are fresh.
- **"Follow-ups"** = overdue + due-in-7-days project tasks, plus leads awaiting
  first call.
- Crons **default-on** when no schedule record exists; a record can switch them
  off.
- A plain `summaryLine` text field (not currency fields) for the table headline,
  to avoid M3-style money composites in a snapshot record.

Settled after the builder check (flag these):
- **Monthly reports the month that just ended**, not the new month — otherwise
  the 1st-of-month run reports a near-empty month.
- **Monthly KPIs are recomputed live** over the completed month (via
  `computeKpis`), not read from the frozen snapshot, so the month's final day
  isn't dropped. Monthly goal/FY lookups key off the **reported** month's
  quarter/FY, not the run instant.
- **Rate/percent goals** (on-time handover %) show target + actual with **no
  pace** figure; pacing applies only to cumulative metrics.
- **"Leads awaiting first call"** = open opp in `NEW_LEAD`/`COLD_CALL` with
  `callAttempts == 0` and `firstCallDueAt` past (M1 SLA model).
