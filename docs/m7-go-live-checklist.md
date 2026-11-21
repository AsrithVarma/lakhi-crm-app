# M7 — Go-live & hyper-care checklist

Final cutover from staging to production, then two weeks of hyper-care.

## 0. Decide before go-live (open items)
- [ ] **Hosting (#14 🔴):** production environment confirmed. Working default
      = self-host on a Mumbai-region server, domain `crm.lakhiinteriors.com`,
      HTTPS, daily DB backups. Confirm or change.
- [ ] **GST (🔴):** CA has confirmed SAC/HSN codes, GST rates, and whether
      **IGST** is ever needed (default: CGST+SGST within Telangana only).
- [ ] **WhatsApp (#13 🔴):** provider + business number — only needed when you
      turn on messaging; templates are ready to submit for Meta approval.
- [ ] **Quote PDF layout (🔴):** logo, T&C and sample layout — needed for the
      PDF generator (Phase 2 / deferred), not for core go-live.

## 1. Production environment
- [ ] Production Twenty instance running (pinned version), HTTPS on the domain.
- [ ] Lakhi app applied to production (`twenty app apply` to the prod remote).
- [ ] **Backups verified** — take a backup and test a **restore** before data
      import.

## 2. Settings filled (business rules as data)
- [ ] Call Policy (SLA, attempts, intervals)
- [ ] Rate Card + Packages + discount limits
- [ ] Milestone Templates and Project Plan Templates
- [ ] GST Settings (GSTIN, legal name/address, invoice series, SAC/HSN + rates)
- [ ] Goals (FY 2026-27 targets)
- [ ] Message Templates (text entered; Meta approval pending provider)

## 3. Data import (see the migration guide)
- [ ] Cleaned CSVs imported on **staging**, verified.
- [ ] Same CSVs imported on **production**; counts and spot-checks pass.
- [ ] Dashboards show sensible numbers after import.

## 4. Users & access
- [ ] All users invited with the correct role.
- [ ] Permissions test passed on production (hidden fields/objects per role).
- [ ] Owner/Admin credentials secured.

## 5. Intake channels
- [ ] Website enquiry form points at production (lead capture).
- [ ] Calendly / consultation booking points at production.
- [ ] (When live) WhatsApp number connected and templates approved.

## 6. Training
- [ ] One session per role delivered; quick-guides shared
      (`docs/m7-role-quick-guides.md`).
- [ ] Each role has a named point person for questions.

## 7. Hyper-care (first 2 weeks)
- [ ] Daily check-in with each team for the first week.
- [ ] Log issues and quick fixes; adjust settings (not code) where possible.
- [ ] Watch that phones/dates/money formats stay consistent.
- [ ] Confirm backups are running daily.

## Deferred — switch on after go-live
These wait on the **logic-function runtime** (and, for messaging, the WhatsApp
provider). Track them in the deferred-work log:
- Call automations (first-call SLA, auto-Lost after N attempts)
- Milestone invoice auto-draft, invoice numbering helper, financial roll-ups,
  GST register exports
- Auto-plan on Won, overdue-task reminders & escalation
- Daily KPI engine (goal actuals + KPI snapshots), weekly/monthly reports
- WhatsApp sends on triggers + inbound-reply logging
- Quote/invoice PDF generator (Phase 2)
