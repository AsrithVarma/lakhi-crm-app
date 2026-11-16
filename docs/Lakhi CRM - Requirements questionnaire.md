# Lakhi CRM — Requirements questionnaire (Phase 1)

_How to use: under each question, replace the **Example answer** with your own (rough answers are fine). The **In-app?** line says whether it can be changed later inside the app (and by which role) or must be decided before we build._

**Legend**
- 🟢 **Configurable in app** — stored as editable settings/records; the listed role can change it any time, no developer needed.
- 🟡 **Partly configurable** — day-to-day values editable in app; structural changes need a developer.
- 🔴 **Decide before build** — baked into code, integrations or hosting; changing later needs a developer.

---

## Design principle: keep business rules as data, not code
Everything that changes often (call rules, payment %, project plan, rates, GST codes, targets, ad spend, lead sources, lost reasons) will live in **"Lakhi Settings"** records that the Owner/Admin edits from a Settings menu inside the CRM. Automations read these settings, so when you change "3 call attempts" to "5", the automation follows immediately.

---

## 1. Team & roles
**What to give:** each person's name, job, and what they should see/do. Who makes cold calls? Who handles accounts?

**Example answer:**
| Person | Job | CRM role |
|---|---|---|
| Lakshmi | Owner | Owner / Admin |
| Ravi | Tele-caller | Sales Caller |
| Priya | Senior designer + client meetings | Designer |
| Suresh | Site supervisor | Project Manager |
| Anil (part-time) | Accounts | Accounts |

**Suggested roles and permissions:**
| Area | Owner / Admin | Sales Caller | Designer | Project Manager | Accounts |
|---|---|---|---|---|---|
| Leads, Call Log | Full | Create / edit | View | View | — |
| Clients, Properties | Full | Create / edit | Edit | View | View |
| Projects / pipeline | Full | Edit up to *Consultation booked* | Edit | Edit (execution stages) | View |
| Site visits, measurements | Full | View | Edit | Edit | — |
| Quotes / BOQ | Full | View (sell price only) | Create / edit | View | View |
| Rate card (cost & sell) | Full | — | View sell price | View | View |
| Tasks | Full | Own + create | Own + create | Own + assign to team | Own |
| Invoices, payments, expenses | Full | — | — | Log site expenses | Full |
| Margins, cost price, profit fields | Full | Hidden | Hidden | Hidden | View |
| Goals & KPI dashboards | Full | Own targets | Own targets | Project KPIs | Finance KPIs |
| Lakhi Settings | Full | — | — | — | GST / invoice settings only |
| Delete records | Owner only | — | — | — | — |

**In-app?** 🟢 Adding/removing users and assigning a role: Owner/Admin, any time (Twenty Settings → Members/Roles). Hiding fields like margin/cost from a role: 🟢 (field-level permissions). New roles or major permission changes: 🟡.
⚠️ "Each caller sees only their own leads" (row-level security) is an **Enterprise (paid) feature** in Twenty. Without it, we give each person filtered "My leads" views — convenient, but not a hard restriction. Tell us if hard restriction is required.

---

## 2. Pipeline stages
**What to give:** confirm, rename, add or remove stages from the draft: New lead → Cold call → Qualified → Consultation booked → Site visit → Design → Quote sent → Negotiation → Won → Execution → Handover / Lost.

**Example answer:** "Merge Site visit into Consultation (we measure during consultation). Add *Design revision* after Design. Lost reasons: Not reachable, Budget too low, Chose competitor, Postponed, Not interested, Outside service area."

**In-app?** 🟡 Renaming stages, changing colours, adding lost reasons, localities, lead sources and scope items: 🟢 Owner/Admin. Adding a stage that should **trigger automation** (e.g. send a message on entry): needs a developer.

---

## 3. Call rules
**What to give:** first-call deadline (SLA), number of attempts before Lost, gap between attempts, what happens after last attempt, calling hours.

**Example answer:** "Call within 2 working hours (9 AM–7 PM, Mon–Sat). 4 attempts: same day, next day, day 3, day 5. After attempt 2 send WhatsApp. After attempt 4 → Lost (Not reachable). Re-engage lost leads after 3 months."

**In-app?** 🟢 Owner/Admin edits the **Call Policy** setting (SLA hours, attempts, intervals, calling hours, re-engage months).

---

## 4. Quote / BOQ format and pricing model
**What to give:** how you price (per sq ft, per running ft, per item, packages), finish tiers, discount limits, validity, terms. Attach 2–3 past quotes.

**Example answer:**
- Wardrobes: per sq ft of shutter area — Standard ₹1,400 / Premium ₹1,900 / Luxury ₹2,600
- Kitchen: per running ft — base + wall units
- TV unit, pooja mandir: per item (fixed design) or per sq ft (custom)
- False ceiling: per sq ft; painting: per sq ft
- Package: "2BHK rental makeover" ₹3.5 L fixed
- Designer can give up to 5% discount; above that Owner approval
- Quote valid 15 days

**In-app?** 🟢 Rate card (items, units, rates, tiers), packages, discount limit, validity, T&C text: Owner/Admin (rates also editable by Designer if you allow). 🔴 Quote PDF layout and branding: decided at build. (Full auto-generation is Phase 2.)

---

## 5. Payment milestones
**What to give:** % split and when each milestone is due; whether it differs by project type.

**Example answer:**
- Standard project: 10% booking → 50% at design sign-off / material order → 35% after installation → 5% at handover
- Rental makeover package: 50% start → 50% handover

**In-app?** 🟢 Owner/Admin edits **Payment Milestone Templates** (name, %, trigger stage). Accounts can adjust milestones on an individual project.

---

## 6. GST — SAC/HSN codes, rates, inter-state work
**What to give:** your GSTIN, legal name & address for invoices, SAC/HSN codes and GST % per service/item (from your CA), whether you ever bill clients outside Telangana, invoice number format.

**Example answer:** "GSTIN 36XXXXX…; all work within Telangana (CGST + SGST only). CA to confirm codes/rates for design services, works contract and supply items. Invoice number format LAI/26-27/0001, resets every April."

**In-app?** 🟢 Accounts / Owner edits **GST Settings** (GSTIN, codes, rates, invoice series). Rate changes apply to new invoices only. 🔴 Inter-state (IGST) logic is built once — tell us if you need it.

---

## 7. Accountant / Tally
**What to give:** what software your CA uses, how often they need data, what format.

**Example answer:** "CA uses Tally Prime. Needs monthly sales register, purchase register and payment receipts in Excel by the 5th of each month."

**In-app?** 🟡 Monthly export reports (Excel/CSV) built once; Accounts runs them any time. 🔴 Direct Tally sync (XML import) would be extra development — say if wanted.

---

## 8. Vendor tracking
**What to give:** do you need vendors in the CRM? Which types? What to track?

**Example answer:** "Yes — carpenters, modular factory, electrician, painter, false-ceiling contractor, hardware/laminate suppliers. Track: contact, trade, rates, which projects, bills, payments, rating."

**In-app?** 🟢 Adding vendors, trades and ratings: Project Manager / Accounts / Owner. 🔴 Whether vendor bills & purchase orders are needed at all: decide now.

---

## 9. Yearly / quarterly targets (FY 2026-27)
**What to give:** yearly targets, quarter split, owner of each.

**Example answer:**
| Goal | FY 2026-27 | Q1 | Q2 | Q3 (festive) | Q4 | Owner |
|---|---|---|---|---|---|---|
| Revenue booked | ₹1.2 Cr | ₹25 L | ₹25 L | ₹40 L | ₹30 L | Owner |
| Revenue collected | ₹1.0 Cr | ₹20 L | ₹22 L | ₹33 L | ₹25 L | Accounts |
| Projects won | 60 | 12 | 12 | 20 | 16 | Owner |
| Leads | 900 | 200 | 200 | 280 | 220 | Sales Caller |
| On-time handovers | 90% | 90% | 90% | 90% | 90% | Project Manager |

**In-app?** 🟢 Owner/Admin creates and edits **Goals** any time (new FY, mid-year revision, per-person targets). Team members see their own targets.

---

## 10. Top KPIs for the owner dashboard
**What to give:** pick 8–10 from the list in the review doc (section 8).

**Example answer:** Revenue booked vs target · Revenue collected vs target · Pipeline value · Leads this month by source · Lead → Won conversion % · Quote-to-win % · Average deal size · On-time handover % · Overdue receivables · Gross margin %.

**In-app?** 🟢 Dashboards and widgets can be rearranged/added by Owner/Admin; each user can make personal views. 🟡 A brand-new KPI calculation (not already in the list) needs a developer.

---

## 11. 30-day project plan
**What to give:** confirm phases, day ranges, and which role owns each phase; whether different project types need different plans.

**Example answer:**
| Phase | Days | Owner role |
|---|---|---|
| Advance & kick-off | 0 | Accounts |
| Final measurements & design sign-off | 1–3 | Designer |
| Material order / factory production | 4–10 | Project Manager |
| Civil, electrical, false ceiling | 4–12 | Project Manager |
| Installation | 11–25 | Project Manager |
| Painting & cleaning | 22–28 | Project Manager |
| Snag list & handover | 28–30 | Project Manager + Designer |
Separate plan for "Kitchen only" (15 days).

**In-app?** 🟢 Owner/Admin edits **Project Plan Templates** (phases, day offsets, owner role, checklist items). Project Manager can shift dates on an individual project.

---

## 12. Monthly ad spend by channel
**What to give:** channels you pay for and roughly how much per month; who will enter it.

**Example answer:** "Instagram/Facebook ads ₹40,000; Google Ads ₹25,000; NoBroker / Housing listing ₹8,000; flyers in gated communities ₹5,000. Accounts enters monthly."

**In-app?** 🟢 Accounts / Owner adds a monthly **Ad Spend** entry per channel; new channels added any time.

---

## 13. WhatsApp provider
**What to give:** your current WhatsApp setup (personal app / WhatsApp Business app / Business API provider), number to use, messages you want automated.

**Options:** Meta WhatsApp Cloud API directly (cheapest, more setup) or an Indian BSP such as Interakt, AiSensy, Wati, Gupshup (easier setup, monthly fee).
**Example answer:** "Using WhatsApp Business app on 98XXXXXXXX today. Open to Interakt. Automate: lead acknowledgement, consultation reminder, quote sent, payment reminder."

**In-app?** 🔴 Provider and number: decide before build. 🟢 Message templates text: Owner/Admin (note: Meta must approve templates).

---

## 14. Hosting
**What to give:** your preference and budget.

**Options:**
- **Twenty Cloud** — no server work, monthly per-user fee, updates handled by Twenty.
- **Self-host** (e.g. a small cloud server in Mumbai region) — you control data, lower per-user cost, but someone maintains backups and updates.

**Example answer:** "Self-host on a Mumbai server, budget around ₹3,000–5,000/month, daily backups. Domain crm.lakhiinteriors.com."

**In-app?** 🔴 Decide before build.

---

## 15. Data to migrate
**What to give:** what exists today and where.

**Example answer:** "Leads in Google Sheet (~600 rows); client contacts on phone; past quotes as PDFs in Google Drive; payments in Excel for FY 2025-26; vendor numbers on phone."

**In-app?** 🟢 Twenty has CSV import for any object (Owner/Admin). 🟡 One-time cleanup/mapping of old sheets done by us during setup.

---

## 16. Reports wanted
**What to give:** reports, who receives them, how often.

**Example answer:**
- Daily (Sales Caller, 9 AM): follow-ups due today, new leads
- Weekly (Owner, Monday): goals vs actual, pipeline, delayed projects, overdue payments
- Monthly (Owner + CA, 5th): revenue, collections, expenses, GST summary, sales & purchase registers
- Per project on handover: quoted vs actual cost, margin

**In-app?** 🟢 Recipients and schedule editable by Owner/Admin; saved filtered views/dashboards by anyone. 🟡 A new report type needs a developer.

---

## Summary — what can change later vs decide now
| Item | Who can change it in the app | Decide before build? |
|---|---|---|
| Users & role assignment | Owner/Admin | — |
| Field visibility per role (e.g. hide margins) | Owner/Admin | — |
| Lead sources, localities, scope items, lost reasons | Owner/Admin | — |
| Stage names / colours | Owner/Admin | New automated stages 🔴 |
| Call policy (SLA, attempts, intervals) | Owner/Admin | — |
| Rate card, packages, discount limits, T&C | Owner/Admin (+Designer if allowed) | Quote PDF layout 🔴 |
| Payment milestone templates | Owner/Admin; Accounts per project | — |
| GST settings, invoice series | Accounts / Owner | IGST needed? 🔴 |
| Project plan templates | Owner/Admin; PM per project | — |
| Goals & targets | Owner/Admin | — |
| Dashboards & views | Owner/Admin; personal views by anyone | New KPI formulas 🟡 |
| Ad spend | Accounts / Owner | — |
| WhatsApp message text | Owner/Admin | Provider & number 🔴 |
| Report recipients & schedule | Owner/Admin | New report types 🟡 |
| Row-level "own leads only" security | — | Enterprise licence 🔴 |
| Hosting, Tally sync, vendor bills/POs | — | 🔴 |
