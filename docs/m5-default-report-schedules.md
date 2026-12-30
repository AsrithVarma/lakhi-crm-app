# M5 — Default report schedules (seed data)

The weekly/monthly report engine (deferred-work **#11**) is driven by **data** —
rows in the **Report Schedule** object. Each row says which report runs and who
it is for; the report crons read it at run time. Business rule = data, not code.

> **Delivery is in-CRM.** There is no unblocked outbound channel yet (no SMTP;
> M6 WhatsApp is log-only/gated), so each run stores a **Report Run** record,
> read in the **Reports** view. Email/WhatsApp delivery is a later add-on that
> reuses the composed body.

## Schedules

| Name | Kind | Enabled | Recipient role | Cadence (server TZ) |
|---|---|---|---|---|
| Weekly Owner Report | `WEEKLY_OWNER` | ✅ | Owner | Monday 03:00 (`0 3 * * 1`) |
| Monthly Owner Report | `MONTHLY_OWNER` | ✅ | Owner | 1st of month 03:00 (`0 3 1 * *`) |

- **`enabled`** — turn a report on/off without touching code. A disabled (or
  missing-then-false) row makes that cron a no-op; a missing row defaults **on**.
- **Weekly** — Monday digest: goals vs expected pace vs actual, open pipeline by
  stage, delayed/at-risk projects, follow-ups due (overdue + next 7 days, plus
  leads awaiting first call).
- **Monthly** — summary of the **month just ended**: KPIs recomputed live over
  that month (not a frozen snapshot), goal progress for that month's FY/quarter,
  and the month's wins.

## Finance sections (pending M3)

Receivables (weekly) and sales/purchase registers + GST summary (monthly) render
an explicit **"Pending M3"** stub — never fabricated zeros — until the M3 finance
automations land.

## Loading

Enter in the UI (**Reports → Report Schedules → New**) or load from
[`seed/m5-report-schedules.json`](../seed/m5-report-schedules.json) when the
runtime is enabled. Owner/Admin edit these any time as data.
