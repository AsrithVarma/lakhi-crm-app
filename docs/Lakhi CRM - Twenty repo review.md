# Lakhi CRM — Twenty repo review (Nov 2026)

_Last updated: 15 Nov 2026 — added cold-calling stage + next steps after a lead, accounts & books module, GST registered, Phase 2 automated quotation generator (section 11), project management + goals & KPIs module in Phase 1 (section 8)._

## 1. Approach
Build Lakhi's CRM as a **Twenty App** (`packages/twenty-apps` pattern, `twenty-sdk`) installed on a stock Twenty instance. Do **not** fork twenty-server / twenty-front.
Closest reference in the repo: `packages/twenty-apps/internal/real-estate` (custom objects, fields on standard objects, pipeline views, page layouts, dashboard, roles).

## 2. Stack
- Twenty monorepo: NestJS + PostgreSQL + Redis (server), React (front), worker process. Node ^26, Yarn 4, Nx.
- Deploy: `packages/twenty-docker/docker-compose.yml` (server, worker, db, redis) or Twenty Cloud.
- License: core AGPLv3 with an Application Exception; SDK/CLI and apps are MIT → Lakhi's app code can stay private.

## 3. Out of the box
- People, Companies, Opportunities (kanban pipeline), Tasks, Notes, Attachments, timeline
- Gmail/Outlook + calendar sync, roles/permissions, REST + GraphQL APIs, webhooks, dashboards, AI agents
- Workflows — triggers: record events, cron, webhook, manual. Actions: create/update records, send email, HTTP request, code, if/else, delay, form, AI agent, iterator.

## 4. App building blocks (`twenty-sdk/define`)
objects, fields, views, page-layouts, navigation-menu-items, roles, logic-functions (HTTP route / cron / database-event triggers), front-components (React widgets), skills/agents.
CLI: `twenty auth login`, `twenty app dev`, `twenty app add`, `twenty app logs`.

## 5. Sales pipeline (draft, to confirm)

| # | Stage | What happens | Next step / exit |
|---|-------|--------------|------------------|
| 1 | **New lead** | Lead captured from any source: website form, Calendly, phone, WhatsApp, Instagram/Facebook, YouTube, referral. Name, phone, source, locality recorded. | Auto-create a "First call" task for the caller, due within X hours. |
| 2 | **Cold call / First call** | Caller phones the lead. Each attempt logged in Call Log. | Outcome decides the next step (see below). |
| 3 | **Qualified lead** | Requirement confirmed: scope (wardrobes, kitchen, turnkey rental…), property (apartment/villa, BHK, locality), budget range, timeline / vacancy date. | Send intro WhatsApp/email with portfolio + consultation link. |
| 4 | **Consultation booked** | Free consultation scheduled (Calendly or manual). | Reminder to client 1 day before; consultation notes logged. |
| 5 | **Site visit** | Measurements, photos, site conditions. | Brief handed to designer. |
| 6 | **Design** | 2D/3D design, revisions. | Design approved by client. |
| 7 | **Quote / BOQ sent** | Quote PDF generated from BOQ line items. | Follow-up call after N days if no response. |
| 8 | **Negotiation** | Scope/price changes, revised quote. | Client accepts or drops. |
| 9 | **Won** | Booking advance received (logged in Accounts). | Project moves to Execution. |
| 10 | **Execution** | Work in progress against 30-day timeline; execution tasks, vendor work. | Snag list cleared. |
| 11 | **Handover** | Final walkthrough, final payment. | Ask for review / referral. |
| — | **Lost** (any stage) | Mandatory lost reason: not reachable, budget, chose competitor, postponed, not interested. | Optional re-engagement after X months. |

**Cold-call outcomes (stage 2):**
- **Interested** → move to *Qualified lead*.
- **Call back later** → caller sets a follow-up date; task auto-created for that date.
- **Not reachable** → auto-retry (e.g. next day, then 2 days later); after N attempts send a WhatsApp/SMS nudge; still no response → *Lost* (reason: not reachable).
- **Not interested** → *Lost* with reason.

Scope tags on every lead/project: wardrobes, TV unit, pooja mandir, kitchen, ceiling, balcony, turnkey rental.

## 6. Data model (draft, to confirm)
- **Person / Client** (+ clientType: homeowner / landlord-investor, leadSource, locality, budget, GSTIN for business clients)
- **Property** (address, locality, apartment/villa, BHK, sq ft, rental flag, vacancy date)
- **Opportunity / Project** (pipeline stage above, scope tags, quoted value, lost reason)
- **Call Log** (lead, date/time, caller, outcome, next follow-up date, notes) — supports repeated attempts
- **Site Visit** (+ structured room-by-room measurements, not just free-text notes — needed for Phase 2)
- **Quote/BOQ** (+ line items), with **version number** and status (draft / sent / revised / accepted) so revisions are kept
- **Rate Card / Item Catalog** (item, category, unit — sq ft / running ft / unit / lump sum, material/finish, base rate, SAC/HSN, GST %) — line items pick from this instead of being typed manually
- **Payment Milestone**, **Vendor/Contractor**, **Execution Task** (30-day timeline)

## 7. Accounts & books (in-app, no payment gateway)
Lakhi is **GST registered**, so the module is built around GST-compliant tax invoices.
- **Tax Invoice** — per project / milestone; Lakhi's GSTIN, client name & GSTIN (if any), sequential invoice number per financial year, place of supply, SAC/HSN code per line, taxable value, CGST + SGST (within Telangana) or IGST (inter-state), total.
- **Credit Note** — for cancellations / reductions against an invoice.
- **Payment Received** — manual entry: date, amount, mode (cash / UPI / bank transfer / cheque), reference no., linked invoice.
- **Expense / Vendor Bill** — materials, labour, subcontractors; vendor GSTIN, input GST amount (to track input tax credit); linked to project + vendor.
- **Vendor Payment** — date, amount, mode, linked bill.
- **Reports** — per-project profit (quoted vs invoiced vs received vs spent); receivables, payables; monthly income/expense; cash/bank balance; GST summary (output GST on sales, input GST on purchases) and sales/purchase registers exportable to CSV/Excel for the CA.

Note: Twenty handles day-to-day bookkeeping and GST-ready records; actual GST return filing stays with the CA. SAC/HSN codes and GST rates per service to be confirmed with the CA.

## 8. Project management, goals & KPIs (Phase 1)

### Task & project management
- **Tasks** (Twenty built-in, extended): assignee, due date, priority (High / Medium / Low), task type (call, site visit, design, procurement, installation, accounts, admin), linked to lead / project / vendor. Views: My tasks, Team tasks by person, Overdue, Kanban by status, calendar.
- **Project plan template (30-day rental / standard project):** when a project is marked *Won*, a logic function auto-creates the phase tasks with owners and due dates, e.g. (to confirm):
  - Day 0 — advance received, kick-off
  - Day 1–3 — final measurements, design sign-off
  - Day 4–10 — material order / modular factory production; civil, electrical, plumbing, false ceiling
  - Day 11–25 — installation (wardrobes, kitchen, TV unit, pooja mandir), painting
  - Day 26–28 — deep cleaning, snag list
  - Day 29–30 — handover, final payment, review request
- **Project health fields:** planned handover date, current phase, % complete (from tasks done), days delayed, status (On track / At risk / Delayed), budget vs actual cost.
- **Team workload:** active projects and open tasks per designer / site supervisor / caller.

### Goals (yearly / quarterly / monthly — Indian FY)
- **Goal** object: name, metric (linked KPI), period type (Yearly / Quarterly / Monthly), financial year (Apr–Mar, e.g. FY 2026-27), quarter (Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec, Q4 Jan–Mar), owner (company or team member), **target**, **expected-to-date** (target pro-rated for days elapsed), **current/actual** (auto-calculated), gap, % achieved, status (On track / At risk / Behind).
- Yearly goals break down into quarterly and monthly goals; targets can be weighted by season (e.g. higher in the Dussehra–Diwali festive quarter and around housewarming / griha pravesh muhurat periods).
- **KPI Snapshot** object: monthly record of each KPI's value, so trends and expected vs actual can be charted over time.
- A daily cron logic function recalculates all current values from CRM, project and accounts data — no manual updating.

### KPIs for an Indian home-interiors business (draft, to confirm)
**Sales & marketing**
- Leads per month, by source and locality
- Cost per lead and per won project by source (ad spend entered monthly)
- First-call response time (% called within X hours)
- Conversion at each stage: lead → qualified → consultation → site visit → quote → won
- Quote-to-win ratio; average deal size (₹); sales cycle (days, lead to advance)
- Pipeline value (₹) by stage; lost reasons breakdown
- Calls per caller per day; connect rate

**Projects & delivery**
- Projects won / in execution / handed over
- On-time handover % against the 30-day promise; average delay (days)
- Average project duration by type (rental makeover, kitchen, full home)
- Snags per project; rework cost
- Client rating / Google reviews collected; referral leads generated

**Finance (from Accounts module)**
- Revenue: booked (won value) vs invoiced vs collected (₹)
- Gross margin per project and overall (%); material and labour cost as % of project value
- Collection efficiency (%); receivables ageing (0–30 / 31–60 / 60+ days)
- Advance collected at booking (%)
- GST: output vs input for the month
- Cash/bank balance; monthly expenses vs budget

**Team**
- Tasks completed on time (%) per person
- Projects per designer / site supervisor
- Individual targets (e.g. calls, consultations, closures per month)

### Dashboards
- **Owner dashboard:** yearly & current-quarter goals (target vs expected-to-date vs actual), revenue booked vs collected, pipeline value, projects at risk, receivables.
- **Sales dashboard:** leads by source, funnel conversion, caller performance, follow-ups due today.
- **Projects dashboard:** active projects by phase, delayed projects, upcoming handovers, team workload.
- **Accounts dashboard:** invoices due, overdue receivables, payables, GST summary, margin by project.

## 9. Integrations to build
- Website inquiry form → HTTP logic function → New lead
- Calendly webhook → create lead + consultation booking
- WhatsApp Business API (not built into Twenty)
- Quote / tax invoice PDF (see `examples/document-generator`)
- INR currency
- No payment gateway for now — payments entered manually (Razorpay can be added later)
- Instagram/Facebook lead ads (optional)

## 10. Automations
- New lead (any source) → auto "First call" task, due within X hours
- Call outcome "Call back later" / "Not reachable" → schedule next attempt; after N attempts → WhatsApp nudge → Lost
- Qualified → send intro message with portfolio + booking link
- Consultation reminder 1 day before
- Quote sent with no response after N days → follow-up task
- Payment milestone reached → auto-create tax invoice
- Overdue invoice → payment reminder
- Payment / expense logged → update project balance
- Rental project falling behind 30-day schedule → alert
- Project marked Won → auto-create 30-day project plan tasks with owners and due dates
- Task overdue → reminder to assignee; escalate to owner after X days
- Daily → recalculate KPIs and goal progress; goal moves to "At risk" when actual falls behind expected-to-date by more than X%
- Weekly → summary to owner (goals vs actual, delayed projects, overdue receivables, follow-ups due)
- Month end → save KPI snapshot

## 11. Phase 2 — Automated quotation generator

**Goal:** generate a priced, GST-ready quotation automatically from the lead's requirement and site-visit measurements, instead of building it by hand.

**How it would work:**
1. Inputs: property (BHK, sq ft), scope tags, room-by-room measurements from the Site Visit, chosen material/finish tier (e.g. Standard / Premium / Luxury), any package selected.
2. Logic function maps each scope item + measurement to Rate Card items and calculates quantity × rate, plus rules (e.g. wardrobe area = width × height, kitchen by running ft, package pricing for turnkey rentals).
3. Applies discounts, GST per line, payment-milestone split.
4. Creates a draft Quote/BOQ record with line items → designer reviews/edits → generates branded PDF → sent to client (email / WhatsApp).
5. Optional: AI agent drafts the scope description and suggests items from call/consultation notes; a human always approves before sending.
6. On acceptance, quote converts into project value, payment milestones and (later) tax invoices automatically.

**What Phase 1 must lay down so Phase 2 plugs in without rework:**
- Quote/BOQ stored as structured line items (never just an uploaded PDF)
- Rate Card / Item Catalog object, maintained by Lakhi, with units, tiers and GST %
- Structured site-visit measurements per room/item
- Quote versioning and status
- Scope tags and finish tier as select fields (not free text)
- Quote → Payment Milestone → Tax Invoice linkage already in place
- PDF generation built as a reusable logic function (same one used for invoices)

**Needed from Lakhi for Phase 2:** current rate sheet or past quotes (5–10 samples), pricing rules per item type, finish tiers, standard packages (e.g. 2BHK rental makeover), standard terms & conditions, quote PDF branding.

## 12. Open questions for Lakhi
- Team & roles: who makes the cold calls? who handles accounts?
- Confirm pipeline stages above (add/remove any?)
- Call attempts before marking a lead Lost (N), and first-call SLA (X hours)
- Quote/BOQ format and pricing model (per sq ft / per item / packages)
- Payment milestone % (e.g. 10 / 50 / 40)
- SAC/HSN codes and GST rates (confirm with CA); do you also work outside Telangana (IGST)?
- Does the CA use Tally / another tool — which export format?
- Vendor tracking needed?
- Yearly / quarterly targets for FY 2026-27 (revenue, projects, leads) and who owns each
- Which KPIs above matter most (top 8–10 for the owner dashboard)
- Confirm the 30-day project plan phases and who owns each phase
- Monthly ad spend by channel (for cost-per-lead KPIs)
- WhatsApp provider
- Hosting (self-host vs Twenty Cloud)
- Data to migrate
- Reports wanted
