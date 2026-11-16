# Lakhi CRM — Build plan (v1.0)

_Prepared 15 Nov 2026. Based on: "Lakhi CRM - Twenty repo review" and "Lakhi CRM - Requirements questionnaire". Where the questionnaire is not yet answered, this plan uses its **example answers as working defaults** (marked ⚙️ default); everything marked 🟢 in the questionnaire is built as editable settings, so defaults can be changed in the app without rework._

---

## 1. Scope

| Phase | What's in it |
|---|---|
| **Phase 1 — Core CRM** | Lead capture (all sources), cold-call workflow, sales pipeline, clients & properties, site visits with structured measurements, rate card, manual quotes/BOQ with PDF, payment milestones, accounts & books with GST invoicing, vendors & bills, project execution with 30-day plans, tasks, goals & KPIs, dashboards, WhatsApp, roles & permissions, data migration |
| **Phase 2 — Automated quotation generator** | Auto-priced quotes from requirement + measurements + rate card + rules; AI-assisted scope; quote → milestones → invoices conversion |
| **Out of scope for now** | Payment gateway (Razorpay can be added later), direct Tally sync, client portal, mobile app (Twenty works in the mobile browser) |

---

## 2. Architecture

- **Platform:** stock Twenty CRM (pinned version), **not forked**. All Lakhi logic is a separate **Twenty App** built with `twenty-sdk`, in its own private Git repo (`lakhi-crm-app`). Upgrading Twenty later does not overwrite Lakhi's work.
- **Runtime:** Twenty server + worker + PostgreSQL + Redis (Docker Compose from `packages/twenty-docker`), or Twenty Cloud — ⚙️ default: **self-host on a Mumbai-region cloud server**, domain `crm.lakhiinteriors.com`, HTTPS, daily database backups.
- **App building blocks used:** objects & fields, views, page layouts, navigation menu, roles (object + field permissions), logic functions (HTTP endpoints, record-event triggers, cron), front components (custom widgets), dashboards.
- **Rules as data:** call policy, milestone templates, project plan templates, GST settings, rate card, goals, ad spend are **records** the Owner/Admin edits; logic functions read them at run time.
- **Licence:** Twenty core AGPL with Application Exception; the Lakhi app (SDK, MIT) stays private. Row-level "own records only" security is an **Enterprise** feature — Phase 1 uses filtered "My …" views instead unless you choose to licence it.

**Environments**
| Env | Purpose |
|---|---|
| Local dev | `docker-compose` + `twenty app dev` (live sync while building) |
| Staging workspace | Lakhi team tests each milestone with sample data |
| Production | Live CRM; deploys only after staging sign-off |

CI/CD: lint + type-check + integration tests on every change (based on the SDK example `ci.yml` / `cd.yml`); deploy to staging automatically, to production on approval.

---

## 3. Data model

### Standard Twenty objects — extended
| Object | Lakhi fields added |
|---|---|
| **Person** (client / lead contact) | clientType (Homeowner / Landlord-Investor), leadSource, locality, WhatsApp number, budgetMin, budgetMax, GSTIN (business clients), preferred language |
| **Company** | used for landlord companies, builders, business clients; GSTIN |
| **Opportunity** (= Lead → Project, one record end to end) | lakhiStage, scopeTags (multi-select), projectType, finishTier, propertyId, quotedValue, wonValue, lostReason, callAttempts, firstCallDueAt, plannedHandoverDate, currentPhase, percentComplete, daysDelayed, healthStatus, invoicedTotal, receivedTotal, costTotal, grossMargin (hidden from non-finance roles) |
| **Task** | priority, taskType, phase, linked vendor, escalatedAt |

### New objects
| Group | Objects |
|---|---|
| Sales | **Property**, **Call Log** |
| Design & quoting | **Site Visit**, **Measurement** (per room/item), **Rate Card Item**, **Package**, **Quote** (version, status, totals), **Quote Line Item** |
| Accounts | **Payment Milestone**, **Tax Invoice**, **Invoice Line Item**, **Credit Note**, **Payment Received**, **Vendor**, **Vendor Bill** (materials/labour/subcontract, input GST), **Vendor Payment** |
| Execution | (uses Tasks + project fields above) |
| Goals & KPIs | **Goal**, **KPI Snapshot**, **Ad Spend** |
| Lakhi Settings | **Call Policy**, **Milestone Template** (+ lines), **Project Plan Template** (+ phases), **GST Settings** (GSTIN, legal name/address, invoice series, SAC/HSN + rates), **Message Template**, **Report Schedule** |

Pipeline stages (⚙️ default): New lead → Cold call → Qualified → Consultation booked → Site visit → Design → Quote sent → Negotiation → Won → Execution → Handover; Lost (with reason) from any stage.

---

## 4. Roles & permissions (⚙️ default)
| Role | Summary |
|---|---|
| **Owner / Admin** | Everything, including settings, deletes, margins |
| **Sales Caller** | Leads, call log, clients, properties; pipeline up to Consultation booked; no finance, no cost/margin fields |
| **Designer** | Clients, properties, site visits, measurements, quotes; rate card sell prices only |
| **Project Manager** | Execution stages, tasks (assign to team), vendors, site expenses; no margins |
| **Accounts** | Invoices, payments, bills, vendor payments, GST settings, finance dashboards |

Cost price, margin and profit fields are hidden with field-level permissions. Users and role assignment are managed by Owner/Admin in Settings.

---

## 5. Automations (logic functions + Twenty workflows)

| Trigger | What happens |
|---|---|
| Website form submitted (HTTP) | Create/merge Person + Opportunity (source = Website), dedupe by phone |
| Calendly booking (webhook) | Create/merge lead, stage → Consultation booked, task for designer |
| New lead (any source) | Create "First call" task for caller, due per Call Policy SLA; WhatsApp acknowledgement |
| Call Log saved | Apply Call Policy: Interested → Qualified; Call back → follow-up task; Not reachable → next attempt / WhatsApp nudge / Lost after N; Not interested → Lost |
| Stage → Qualified | Send portfolio + consultation link (WhatsApp/email) |
| Consultation tomorrow | Reminder to client and designer |
| Quote sent, no response N days | Follow-up task |
| Stage → Won | Create payment milestones from template; create 30-day project plan tasks from template; set planned handover date |
| Milestone reached | Draft tax invoice (next number in series), notify Accounts |
| Payment / bill / vendor payment saved | Recalculate project totals and margin |
| Daily cron | Overdue tasks → remind/escalate; overdue invoices → reminder; project health (On track / At risk / Delayed); recalculate KPIs & goal progress |
| Weekly cron (Mon) | Owner summary: goals vs expected vs actual, pipeline, delayed projects, receivables, follow-ups |
| Monthly cron (1st / 5th) | Save KPI snapshot; generate sales & purchase registers + GST summary (Excel) for CA |

Simple reminders are built as Twenty **workflows** so the Owner can tweak them in the UI; anything with business logic is a **logic function** in the app (version-controlled and tested).

---

## 6. Build milestones

_Durations are estimates for one developer working with Claude; they assume questionnaire answers arrive before each milestone starts._

| # | Milestone | Key deliverables | Needs from Lakhi (questionnaire #) | Est. |
|---|---|---|---|---|
| **M0** | Setup & foundations | Hosting decision; server, domain, HTTPS, SMTP email, backups; Twenty installed & pinned; `lakhi-crm-app` repo scaffolded with CI; staging workspace; technical checks (admin editing of app-defined dropdowns, field permissions, PDF generation in logic functions, WhatsApp provider API) | #14 Hosting, #13 WhatsApp provider, #1 Team list | 1 wk |
| **M1** | Leads & sales pipeline | Person/Company/Opportunity fields, Property, Call Log, stages, roles, Lakhi Settings (Call Policy), website form + Calendly intake, first-call and call-policy automations, views (My leads, Follow-ups today, Pipeline kanban) | #1, #2, #3 | 2 wks |
| **M2** | Site visit, design & quotes | Site Visit + Measurements, Rate Card, Packages, Quote + line items + versions, quote PDF (branded), Milestone Templates | #4 (+2–3 past quotes, logo, T&C), #5 | 2 wks |
| **M3** | Accounts, GST & vendors | GST Settings, tax invoices + numbering, credit notes, payments received, vendors, vendor bills, vendor payments, project financial roll-ups, CA exports | #6 (CA confirms codes/rates), #7, #8 | 2 wks |
| **M4** | Project execution | Project Plan Templates, auto-plan on Won, task fields & views, project health, overdue reminders & escalation | #11 | 1 wk |
| **M5** | Goals, KPIs & dashboards | Goal, KPI Snapshot, Ad Spend; daily KPI engine; Owner / Sales / Projects / Accounts dashboards; weekly & monthly reports | #9, #10, #12, #16 | 2 wks |
| **M6** | WhatsApp | Provider integration, Message Templates (Meta-approved), automated messages wired into M1–M5 triggers, inbound replies logged on the lead | #13 (number, templates) | 1 wk (+ Meta approval time) |
| **M7** | Migration, testing & go-live | Clean & import leads/clients/projects from Excel/Drive; full UAT on staging; role-based training (1 session per role + quick guides); production go-live; 2 weeks hyper-care | #15 (files) | 1–2 wks |
| | **Phase 1 total** | | | **≈ 12–13 weeks** |
| **P2** | Automated quotation generator | Pricing rules engine, auto-draft quote from site visit, finish tiers & packages, AI scope assistant (human approval), quote → milestones → invoices | Rate sheet, 5–10 past quotes, pricing rules | ≈ 4–6 weeks |

Each milestone ends with a **staging demo + sign-off** before the next starts. M6 can run in parallel with M3–M5 once the provider is chosen.

---

## 7. Phase 2 readiness (built into Phase 1)
- Quotes stored as structured line items, never only PDFs
- Rate Card with units, tiers, SAC/HSN, GST %
- Room-by-room measurements on Site Visits
- Quote versions and status
- Scope tags and finish tier as dropdowns
- Quote → Payment Milestone → Tax Invoice links
- One reusable PDF generator for quotes and invoices

---

## 8. Testing & quality
- **Automated:** integration tests for every logic function (call policy outcomes, milestone creation, invoice numbering & GST maths, KPI calculations) run in CI.
- **GST check:** sample invoices reviewed and signed off by Lakhi's CA before go-live.
- **UAT checklists per role** on staging (e.g. "caller logs 4 unreachable attempts → lead auto-Lost").
- **Permissions test:** log in as each role and confirm hidden fields/objects.

## 9. Data migration (M7)
1. Collect Excel/Google Sheets (Drive or local).
2. Merge, standardise (phones `+91`, sources, localities, dates), dedupe by phone.
3. Map to CRM fields; produce one import file per object (People → Properties → Opportunities → Payments if needed).
4. Test import into staging, verify, then import into production.

## 10. Go-live checklist
- Production backups verified (restore tested)
- All users invited with correct roles
- Settings filled: Call Policy, Milestone & Plan Templates, GST Settings, Rate Card, Goals, Message Templates
- Website form and Calendly pointed at production
- WhatsApp templates approved
- Old Excel lead sheets frozen (read-only) after import

## 11. Risks & mitigations
| Risk | Mitigation |
|---|---|
| Twenty is fast-moving; upgrades may change SDK behaviour | Pin version; upgrade on staging first; app has its own tests |
| GST/invoice errors | CA sign-off on codes, rates and sample invoices; numbering series locked per FY |
| WhatsApp template approval delays | Choose provider in M0; submit templates early; email fallback |
| Hard "own leads only" security needs Enterprise licence | Use filtered views; decide on licence before M1 if strict privacy needed |
| Poor source data quality | Cleanup step + staging test import before production |
| Team adoption | Role-based training, simple "My day" views, Owner weekly summary to drive usage |
| Single developer dependency | Everything in Git with docs; settings editable by Owner without code |

## 12. Ongoing costs (to confirm in M0)
Server (if self-hosting), domain, email/SMTP, WhatsApp provider fee + per-message charges, optional Twenty Enterprise licence, backups storage.

## 13. Next actions
1. **Lakhi:** answer questionnaire #14 Hosting, #13 WhatsApp, #1 Team & roles → unblocks M0.
2. **Lakhi:** answer #2 Pipeline and #3 Call rules → unblocks M1.
3. **Build:** start M0 setup and scaffold `lakhi-crm-app`.
