# M4 — Default project plan templates (seed data)

These are the working-default project plans from the requirements questionnaire
(#11). They are **data**, not code: records in the **Project Plan Template** and
**Project Plan Phase** objects. Day numbers are offsets from **kick-off = day 0**;
a phase's **Day end** drives the due date of the task created for it on Won.

> **Status:** the auto-create-on-Won automation is deferred to the logic-function
> runtime (same gate as M1–M3 automations). Until then, enter these in the UI
> (Project Plan Templates → New) or they can be loaded by the seed function once
> the runtime is enabled. The machine-readable copy is in
> [`seed/project-plan-templates.json`](../seed/project-plan-templates.json).

All values are editable by Owner/Admin and Project Manager — adjust to match how
Lakhi actually runs a project.

---

## 1. Standard 30-day full home

- **Project type:** Full home
- **Duration:** 30 days
- **Active:** yes

| # | Phase | Day start | Day end | Owner | Checklist |
|---|-------|-----------|---------|-------|-----------|
| 0 | Advance & kick-off | 0 | 0 | Accounts | Booking advance received; project opened; kick-off call done |
| 1 | Final measurements & design sign-off | 1 | 3 | Designer | Site re-measured; final design & materials signed off by client |
| 2 | Material order / factory | 4 | 10 | Project Manager | BOM finalised; modular order placed; PO to factory/vendors |
| 3 | Civil / electrical / false ceiling | 4 | 12 | Project Manager | Civil changes, electrical points, plumbing, false ceiling done |
| 4 | Installation | 11 | 25 | Project Manager | Modular units, wardrobes, kitchen installed on site |
| 5 | Painting & cleaning | 22 | 28 | Project Manager | Painting, polishing, deep clean complete |
| 6 | Snag list & handover | 28 | 30 | Project Manager | Snags closed; client walkthrough; handover & sign-off |

## 2. Kitchen only — 15 days

- **Project type:** Kitchen only
- **Duration:** 15 days
- **Active:** yes

| # | Phase | Day start | Day end | Owner | Checklist |
|---|-------|-----------|---------|-------|-----------|
| 0 | Advance & kick-off | 0 | 0 | Accounts | Advance received; project opened |
| 1 | Final measurements & design sign-off | 1 | 2 | Designer | Kitchen re-measured; layout & finishes signed off |
| 2 | Material order / factory | 3 | 6 | Project Manager | Modular kitchen order placed with factory |
| 3 | Civil / electrical / plumbing | 3 | 7 | Project Manager | Points, plumbing and counter base ready |
| 4 | Installation | 7 | 12 | Project Manager | Cabinets, counter, chimney/hob fitted |
| 5 | Snag & handover | 12 | 15 | Project Manager | Snags closed; handover & sign-off |

---

**Owner roles** map to the CRM roles: Accounts, Designer, Project Manager, Owner.
When auto-plan-on-Won is live, each phase becomes a Task with
`dueAt = Won date + Day end`, `phaseName = Phase`, `taskType` by phase, and the
assignee resolved from **Owner role**.
