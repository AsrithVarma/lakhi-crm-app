# Phase 2 — Requirements to gather (automated quotation generator)

Phase 2 auto-drafts a priced quote from the requirement + site-visit
measurements + rate card + pricing rules, with an AI scope assistant (human
approval), and converts quote → milestones → invoices. Phase 1 already stores
quotes as structured line items, with a rate card, room-by-room measurements,
finish tiers, packages, and quote→milestone→invoice links — so Phase 2 is
mainly **pricing logic + real data + the PDF**, not new plumbing.

Gather the following before we start. Items marked 🔴 block the build.

## 1. Complete rate card / rate sheet 🔴
The real, current list of everything Lakhi quotes, each with:
- Item name and category (modular kitchen, wardrobe, TV unit, false ceiling,
  painting, electrical, civil, loose furniture, …)
- **Unit** (per sqft / per running foot / per unit / lump sum)
- **Sell rate** per unit, and **cost rate** per unit (for margin)
- **GST %** and **SAC/HSN** code (CA-confirmed)
- Any **finish-tier** variation (Essential / Premium / Luxury rates)

## 2. 5–10 real past quotes 🔴
Actual quotes (PDF/Excel), ideally spanning **full home, kitchen-only, and
wardrobe/other** jobs. Used to reverse-engineer the pricing rules and to
validate that the generator reproduces them within tolerance.

## 3. Pricing rules 🔴
How a price is actually computed — the logic in someone's head today:
- Per-category basis (sqft vs running-foot vs unit) and **how a measurement
  becomes a quantity** (e.g. wardrobe = running ft × height; kitchen = base +
  wall units; false ceiling = room sqft).
- **Finish-tier multipliers** (Essential/Premium/Luxury) or separate rates.
- **Package definitions** — what each package bundles and its price.
- Wastage / loading %, hardware allowances, minimum order values, rounding.
- **Discounts** — who can give how much, and approval limits.
- Taxes — GST % per item; when (if ever) IGST applies.

## 4. Measurement → quantity mapping
For each rate-card item, which site-visit measurement field drives its
quantity, and the formula. (Measurements are already structured per room.)

## 5. Quote PDF 🔴
- **Logo** (vector/PNG), brand colours and fonts.
- **Terms & conditions** text, **payment terms**, **quote validity** period.
- Section layout (cover, scope, line items, totals, T&C) — or a past PDF to
  match. One reusable generator serves quotes and invoices.

## 6. Scope templates per project type
Standard **inclusions/exclusions** for full home, kitchen-only, wardrobe,
commercial — the baseline the AI scope assistant starts from.

## 7. AI scope assistant policy
- What the assistant may **suggest** (scope items, quantities from
  measurements) vs what **always needs human approval**.
- Tone / wording constraints; anything it must never do (e.g. commit prices
  without review).

## 8. Approval & versioning workflow
- Who reviews an auto-generated quote before it reaches the client.
- Discount approval chain.
- How revisions are versioned (quote versions/status already supported).

## 9. Quote → milestone → invoice confirmation
- Which **milestone template** applies per project type / value (templates
  exist from M2) — confirm the mapping and the conversion rules.

---

### Already in place (Phase 2 builds on this)
Structured quote line items · Rate Card (units, tiers, SAC/HSN, GST %) ·
room-by-room Measurements · scope tags & finish tier dropdowns · Packages ·
Milestone Templates · quote → milestone → invoice links · one reusable
PDF-generator design.

### Dependencies on Phase 1 deferrals
The quote→milestones→invoices **automation** and the PDF generator run as
logic functions, so they also need the **reliable runtime** (see
`deferred-work-log.md`). Pricing rules + rate card + PDF inputs are the
business inputs; the runtime is the technical gate.
