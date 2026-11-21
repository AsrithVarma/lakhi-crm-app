# M7 — UAT checklists (per role)

Run on **staging** before go-live. Log in as each role (a test user assigned
that role) and confirm each item. Items marked **⏸ runtime** depend on the
deferred logic-function automations — verify the manual equivalent now and
re-test the automation once the runtime is enabled.

## Permissions test (all roles)
- [ ] Log in as each role; the nav shows only the objects that role may see.
- [ ] Cost rate, cost total and gross margin are **hidden** from Sales Caller,
      Designer and Project Manager; visible to Accounts and Owner/Admin.
- [ ] Non-admin roles cannot open Settings / data model.
- [ ] Owner/Admin can assign users to roles.

## Owner / Admin
- [ ] Can see all objects and all dashboards (Owner/Sales/Projects/Accounts).
- [ ] Can edit every Lakhi Settings object (Call Policy, Rate Card, Packages,
      Milestone & Plan Templates, GST Settings, Goals, Message Templates).
- [ ] Can create/edit Goals; dashboard tiles reflect records.
- [ ] Can delete/restore records.

## Sales Caller
- [ ] Create a lead (Person) + its Opportunity; phone saved as `+91…`.
- [ ] Log a call on the Opportunity (Call Log) with an outcome.
- [ ] Move the Opportunity through Lakhi stages on the pipeline.
- [ ] "Leads to call" view lists new/cold leads by first-call-due.
- [ ] Cannot see cost/margin; can see sell prices on the rate card.
- [ ] ⏸ runtime: logging 4 unreachable attempts auto-sets the lead to Lost
      (per Call Policy). For now, confirm the policy record and stages exist.

## Designer
- [ ] Open a client, property and Opportunity; create a Site Visit.
- [ ] Add room-by-room Measurements on the Site Visit.
- [ ] Build a Quote with line items at sell price; set status.
- [ ] Cannot see cost rate or margin.

## Project Manager
- [ ] On a Won Opportunity, see execution fields (current phase, % complete,
      health, planned handover).
- [ ] Create/assign Tasks with priority, type and phase; "Project tasks" view
      sorts by due date.
- [ ] Read Project Plan Templates & Phases; shift a task's due date.
- [ ] Record a Vendor and a Vendor Bill (site expense); no invoices/margins.
- [ ] ⏸ runtime: Won auto-creates the plan's tasks; overdue tasks escalate.
      For now, confirm the plan template + phases are correct.

## Accounts
- [ ] Open GST Settings; confirm GSTIN, legal name/address, invoice series.
- [ ] Create a Tax Invoice; number comes from the series; CGST+SGST maths.
- [ ] Record a Payment Received against an Opportunity.
- [ ] Enter Vendor Bills and Vendor Payments; enter monthly Ad Spend.
- [ ] Accounts dashboard shows invoiced / collected / bills / ad spend.
- [ ] ⏸ runtime: invoice auto-draft on milestone, financial roll-ups,
      GST register exports. For now, verify numbering + GST maths by hand.

## Sign-off
- [ ] CA has reviewed sample invoices and GST (CGST+SGST, codes, rates).
- [ ] Each role owner has signed off their checklist on staging.
- [ ] Known deferred items are listed and accepted (see the deferred-work log).
