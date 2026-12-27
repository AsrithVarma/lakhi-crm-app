# Deferred-work log

Everything built in the schema but **not yet switched on**, with what unblocks
it. Two gates cover almost all of it:

- **Runtime** — ✅ **solved for record-event and HTTP-route functions** (27 Dec
  2026). The LOCAL driver works on the current Docker setup after fixing
  function→API networking: functions couldn't reach `localhost:3000` from the
  worker container, so a `LAKHI_INTERNAL_API_URL` app variable (default
  `http://server:3000`) now points the client at the server over the compose
  network. LAMBDA is no longer required. **Still untested: cron-triggered
  functions** — the daily/weekly/monthly jobs (items 6, 8, 10, 11) need a cron
  smoke test before being relied on.
- **Provider** — a WhatsApp provider + business number (the #13 🔴 decision,
  currently deferred by choice).

Also open: **CA sign-off** on GST codes/rates (and whether IGST is ever used),
production **hosting** (#14 🔴), and the **Quote PDF** inputs (logo/T&C/samples).

| # | Deferred item | Milestone | Gate | Notes |
|---|---|---|---|---|
| 1 | ✅ **DONE** — First-call SLA + auto-Lost after N attempts | M1 | — | Live & verified 27 Dec 2026. Call Policy record drives it; call-policy engine, `lead-created` + `call-log-saved`, website/Calendly intake, IST-correct scheduling. PR #1 (`m1/lead-pipeline-automations`). |
| 2 | Quote → milestones; quote PDF generator | M2 / P2 | Runtime + PDF inputs | Quotes already structured line items. |
| 3 | Milestone invoice auto-draft | M3 | Runtime | Numbering from GST Settings series. |
| 4 | Invoice numbering helper + GST maths | M3 | Runtime + CA | CGST+SGST default; verify by hand until live. |
| 5 | Financial roll-ups (project totals, margin) | M3 | Runtime | Fields exist; blank until computed. |
| 6 | GST register / CA exports (Excel) | M3/M5 | Runtime | Monthly cron. |
| 7 | Auto-plan on Won (tasks from plan template) | M4 | Runtime | Templates in `seed/project-plan-templates.json`. |
| 8 | Overdue-task reminders & escalation | M4 | Runtime | Daily cron. |
| 9 | Health / % complete roll-up | M4 | Runtime | Fields exist on Opportunity. |
| 10 | Daily KPI engine (goal actuals + KPI snapshots) | M5 | Runtime | Dashboards read live records without it. |
| 11 | Weekly (Mon) + monthly (1st/5th) reports | M5 | Runtime | Report recipients/schedule as data. |
| 12 | WhatsApp sends on M1–M5 triggers | M6 | Runtime + Provider | Templates in `seed/m6-message-templates.json`. |
| 13 | Inbound WhatsApp replies logged on lead | M6 | Runtime + Provider | Needs provider webhook. |

## Built and live now (no gate)
- All objects, fields, relations, roles & field-level hiding (M0–M6).
- Views: Leads to call, Pipeline, Project tasks, Project health.
- Four dashboards (Owner/Sales/Projects/Accounts) — live aggregate/bar/pie
  charts over records.
- All Lakhi Settings objects as data, with seed defaults in `seed/` and docs.
- **Logic-function runtime** (record-event + HTTP-route), via the
  `LAKHI_INTERNAL_API_URL` app variable.
- **M1 lead automations** — first-call SLA + task, call-policy outcomes,
  website-lead and Calendly intake endpoints, `seed-call-policy` post-install
  hook. (Go-live still needs the two webhook secrets set and the live form /
  Calendly subscription pointed at the endpoints; WhatsApp ack deferred to M6.)

## Lighting it up (suggested order)
1. ~~Stand up the reliable runtime; smoke-test one logic function.~~ ✅ done
   (record-event + HTTP). **Next: smoke-test a cron-triggered function.**
2. Load the seed data (plan templates, goals, ad channels, message texts).
3. Turn on M3 finance automations (numbering, roll-ups) → CA re-check.
4. M4 auto-plan + reminders. (M1 call automations ✅ already live.)
5. M5 KPI engine + reports (needs the cron smoke test from step 1).
6. Choose WhatsApp provider → approve templates → M6 sends + inbound.
