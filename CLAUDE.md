# CLAUDE.md — Lakhi CRM app

This repo is the **Lakhi Interiors CRM**, built as a **Twenty App** with `twenty-sdk` on top of a stock Twenty instance. Never fork or modify Twenty itself; everything Lakhi-specific lives in this app.

## Source of truth
- `docs/Lakhi CRM - Build plan.md` — scope, data model, roles, automations, milestones (M0–M7, Phase 2). Follow it.
- `docs/Lakhi CRM - Twenty repo review.md` — pipeline, accounts/GST, project management & KPI detail.
- `docs/Lakhi CRM - Requirements questionnaire.md` — business answers. Items still showing an **Example answer** are working defaults; flag them, don't treat them as confirmed.
- Reference app in the Twenty repo: `packages/twenty-apps/internal/real-estate` (objects, fields on standard objects, views, page layouts, roles, dashboard).

## How to work
- Build **one milestone at a time** (M0, M1, …). At the start of a milestone, list the files you will create and any questionnaire answers it depends on; stop and ask if a 🔴 "decide before build" item is unanswered.
- End each milestone with: `twenty app apply` to the dev/staging remote, integration tests passing, and a short summary of what to demo.
- Use the Twenty agent skills: `create-app` (scaffold), `develop-app` (objects, fields, views, logic functions, front components), `manage-app` (remotes, sync, deploy, logs).

## Rules
- **Business rules are data, not code.** Call policy, milestone templates, project plan templates, GST settings, rate card, goals, message templates, report schedules are records in "Lakhi Settings" objects; logic functions read them at run time. Never hard-code numbers like attempts, %, SLA hours, GST rates.
- Every `universalIdentifier` and select-option `id` is a freshly generated, valid **UUID v4**, never reused or edited once committed.
- One Opportunity record carries a lead all the way to project handover (stages in the build plan).
- Money in INR; Indian financial year (Apr–Mar); dates DD/MM/YYYY in UI and exports; phones stored as `+91XXXXXXXXXX`.
- GST: CGST+SGST within Telangana; IGST only if confirmed. Invoice numbers sequential per FY from GST Settings; never reuse a number.
- Cost price, margin and profit fields are hidden from non-finance roles via field permissions.
- Every view gets a navigation menu item; front components fit their widget size (no internal scroll).
- Phase 2 (automated quotation generator) is not built yet, but keep quotes as structured line items, measurements structured per room, and the PDF generator reusable.
- Logic functions: idempotent (safe to re-run), dedupe leads by phone, log errors clearly.
- Write integration tests for every logic function with business logic (call policy, milestones, invoice numbering & GST maths, KPI calculations).
- Never commit secrets; API keys (WhatsApp, Calendly, SMTP) come from app variables / environment.
