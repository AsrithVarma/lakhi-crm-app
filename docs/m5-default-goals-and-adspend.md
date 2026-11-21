# M5 — Default goals & ad-spend channels (seed data)

Working defaults from the requirements questionnaire (#9 targets, #12 ad spend).
These are **data** — records in the **Goal** and **Ad Spend** objects. Owner/Admin
edits Goals; Accounts/Owner enter Ad Spend. All amounts in **INR (₹)**; the Goal
`unit` tells each row how to read (INR / count / %). Indian FY = Apr–Mar.

> **Status:** the daily KPI engine that fills each Goal's `actual` and writes KPI
> Snapshots is deferred to the logic-function runtime. Dashboards already read
> live records. Enter these in the UI (Goals / Ad Spend → New), or load from
> [`seed/m5-goals-adspend.json`](../seed/m5-goals-adspend.json) when the runtime
> is enabled.

## Goals — FY 2026-27

| Metric | Unit | Annual | Q1 | Q2 | Q3 (festive) | Q4 | Owner |
|---|---|---|---|---|---|---|---|
| Revenue booked | ₹ | 1,20,00,000 | 25,00,000 | 25,00,000 | 40,00,000 | 30,00,000 | Owner |
| Revenue collected | ₹ | 1,00,00,000 | 20,00,000 | 22,00,000 | 33,00,000 | 25,00,000 | Accounts |
| Projects won | count | 60 | 12 | 12 | 20 | 16 | Owner |
| Leads | count | 900 | 200 | 200 | 280 | 220 | Sales Caller |
| On-time handovers | % | 90 | 90 | 90 | 90 | 90 | Project Manager |

Quarters: Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec (festive), Q4 Jan–Mar.

## Ad spend — sample month (per channel)

| Channel | Monthly ₹ | Entered by |
|---|---|---|
| Instagram / Facebook | 40,000 | Accounts |
| Google Ads | 25,000 | Accounts |
| NoBroker / Housing | 8,000 | Accounts |
| Flyers / gated communities | 5,000 | Accounts |

New channels can be added any time. Dashboards compare spend against leads and
revenue for cost-per-lead and ROI.
