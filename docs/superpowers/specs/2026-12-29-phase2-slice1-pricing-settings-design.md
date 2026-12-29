# Phase 2 · Slice 1 — Settings-driven pricing rules + scope templates (design)

Status: **draft for sign-off** · 2026-12-29 · author: this session

## Intent & why

Phase 2 is the automated quote generator. Most of it already exists from Phase 1:
the rate-card schema, structured per-room measurements, the branded PDF, milestone
templates, quote→milestone→invoice links, and a working **auto-draft engine**
(`quote-draft.ts` / `quote-pricing.ts`) that turns measurements × rate card into a
sectioned, priced quote.

What's missing for real quotes is **pricing intelligence**: today the engine prices
each line as `area × rate` and sums woodwork + services. Real Lakhi quotes also apply
a loading/wastage %, a hardware allowance, a minimum order value, a rounding rule, and
finish-tier handling — and carry standard scope inclusions/exclusions per project type.

The real **numbers** for those rules are a 🔴 business-data blocker (rate card, past
quotes, confirmed rules are not finalized — memory: rates "pending a confirmed sheet").
So this slice builds the **mechanism as data**, not the numbers: the engine reads the
rule parameters from a settings record and applies them. The day the owner enters their
real values, the generator produces accurate quotes **with no code change** — and we
validate against past quotes then (a later step).

CLAUDE.md rule honored throughout: **business rules are data, not code** — no rate,
percentage, floor or multiplier is hard-coded; all live in editable records read at run
time. Seeded defaults are **neutral** (see below), so behavior is unchanged until tuned.

## Goals

- A **Quote Pricing Settings** record (Lakhi Settings) holding the pricing-rule knobs,
  read by the auto-draft at run time.
- Extend the pure pricing engine to apply those knobs **after** base pricing, as
  transparent totals adjustments (line math stays exact).
- A **Scope Template** object: standard inclusions/exclusions per project type, as
  editable data with flagged working defaults; surfaced on the quote document.
- Seed neutral/working defaults idempotently; unit tests for all new math.

## Non-goals (later slices)

- Loading the **real** rate card / encoding the **real** pricing rules / validating
  against past quotes — blocked on business data.
- **AI scope assistant** (suggesting scope from measurements) — separate slice.
- **Quote → milestone → invoice conversion** automation — separate slice (invoices are
  M3, on hold).
- **Discount approval limits / approval workflow** — belongs with the approval slice;
  not in the pricing math here.

## Anti-goals

- Changing any existing quote's totals on deploy. Neutral defaults guarantee the auto
  draft prices **identically** to today until the owner enters non-neutral values.
- Hard-coding any business number anywhere in code.

## Constraints

- Twenty App; settings objects follow `call-policy.object.ts`; all seeds go in the one
  post-install `seed-lakhi-defaults` (`seed-call-policy.ts`), idempotent (seed only when
  empty, never clobber edited values).
- Engine stays **pure** (`quote-pricing.ts` has no I/O); the handler reads records and
  passes plain params in. Fresh UUID v4 for every new object/field identifier.
- Money INR; pre-GST (GST is M3). Length/area semantics unchanged.

## Approaches considered

1. **Hard-code sensible rule numbers now, swap later.** Rejected — violates "rules are
   data," and "later" edits mean a code change + redeploy for every tuning.
2. **Wait for the real rate card + rules before building anything.** Rejected — the
   mechanism (how a loading/floor/rounding/tier rule is applied) is independent of the
   numbers; building it now unblocks instant real quotes once data lands, and is
   testable today with representative values.
3. **Settings-driven rule layer + scope templates (chosen).** Build the knobs as a
   record and the engine layer that applies them; seed neutral defaults. Numbers are
   pure data the owner supplies. Best fit for "rules are data" and for momentum without
   the 🔴 data.

Chosen: **3**.

## Design

### New object — Quote Pricing Settings (Lakhi Settings)

One active record the auto-draft reads (like Call Policy). Fields (all data; **neutral
defaults in parentheses** so nothing changes until edited):

| Field (name) | Type | Default | Meaning |
|---|---|---|---|
| `name` | TEXT | — | e.g. "Default pricing settings" |
| `loadingPercent` | NUMBER | 0 | wastage/loading uplift on the priced subtotal |
| `hardwareAllowancePercent` | NUMBER | 0 | hardware/handles allowance as % of woodwork value (T&C says ~1%) |
| `flatChargeAmount` | CURRENCY | 0 | a flat fee added to every quote's total (0 = none) |
| `flatChargeLabel` | TEXT | "Site & installation" | label for the flat fee (editable working default) |
| `minimumOrderValue` | CURRENCY | 0 | pre-GST grand-total floor (0 = no floor) |
| `roundGrandTotalTo` | NUMBER | 0 | round pre-GST grand total to nearest ₹X (0 = no rounding) |
| `tierMultiplierStandard` | NUMBER | 1 | multiplier on a **base (tier-less)** rate for a STANDARD-tier opportunity |
| `tierMultiplierPremium` | NUMBER | 1 | same, PREMIUM |
| `tierMultiplierLuxury` | NUMBER | 1 | same, LUXURY |
| `isActive` | BOOLEAN | true | the auto-draft reads the active record |

> Tier names match the existing `RateTier`/`FinishTier` enum (**STANDARD / PREMIUM /
> LUXURY**) — there is no "Essential" tier.

### New object — Scope Template (Lakhi Settings)

| Field (name) | Type | Notes |
|---|---|---|
| `name` | TEXT | e.g. "Full home — standard scope" |
| `projectType` | SELECT | **reuse the existing `ProjectType` enum** (FULL_HOME_INTERIOR / KITCHEN_ONLY / RENTAL_MAKEOVER / SINGLE_ROOM / COMMERCIAL) so it joins to Opportunity.projectType |
| `inclusions` | TEXT (multiline) | what's included (baseline for the AI assistant later) |
| `exclusions` | TEXT (multiline) | what's excluded |
| `isActive` | BOOLEAN | |

Seeded with flagged **working-default** inclusions/exclusions per project type (clearly
marked as drafts the owner edits). Surfaced on the quote document (a "Scope" block) when
a template matches the opportunity's project type; absent → nothing shown (no behavior
change for existing docs beyond an optional block). Matching joins on the shared
`ProjectType` enum; if more than one active template exists for a type, the **first
active** one wins (deterministic tie-break).

### Engine change (`quote-pricing.ts`, pure)

Add a `PricingRules` type and a pure `applyPricingRules(totals, rules)` that runs **after**
`computeQuote`:

```
base subtotal = woodworkTotal + servicesTotal        (unchanged line math)
+ loading       = subtotal × loadingPercent/100
+ hardware      = woodworkTotal × hardwareAllowancePercent/100
+ flatCharge    = flatChargeAmount                    (fixed fee, if any)
= adjusted
rounded         = roundGrandTotalTo>0 ? round(adjusted to nearest step) : adjusted
grandTotal      = max(rounded, minimumOrderValue)     (floor applied LAST, so rounding
                                                       can never push below the floor)
```

Order matters: the min-order floor is applied **after** rounding so round-to-nearest can
never yield a quote below the stated minimum. Discount is **out of scope** for this
slice's auto-draft math (see Decisions).

**Display = baked-in (owner's choice).** No separate adjustment rows on the client PDF.
Loading, hardware and the tier multiplier fold into the line/section figures (effective
line rates), so the sum of lines already includes them. The flat charge, min-order floor
and rounding apply at the grand-total level — they adjust the Quote's existing
`grandTotal` with **no new fields and no extra rows** (the client sees final figures
only). `subtotal` holds the sum of lines; `grandTotal` the final adjusted total (they
differ only by the flat fee / floor / rounding).

Returns the new grand total **plus an `adjustments` breakdown** (loading, hardware,
min-order bump, rounding delta) so the quote document/PDF can show each **non-zero**
adjustment as its own row in the totals block — line items stay exact; the client sees
how the total was reached. With neutral defaults every adjustment is 0 and the total
equals today's.

Finish-tier multiplier plugs into rate resolution (`buildRateSet`), with a precise rule
so it never double-counts a rate that is already tiered:

1. **Exact tier match** — the category has a rate-card entry whose tier equals the
   opportunity's tier → use that rate **as-is** (no multiplier).
2. **Base rate** — else the category has a **tier-less** entry (`tier` null/empty, the
   designated base) → use `baseRate × tierMultiplier[opportunityTier]`.
3. **Neither** — else fall back to the first active entry for the category and use it
   **as-is, with no multiplier** (its tier relationship is unknown, so scaling it could
   mis-price; today's behavior).

So the multiplier applies **only** to an explicit base (tier-less) rate. (A category with
no base entry and no matching tier prices exactly as it does today.)

Pricing rules are applied **before** the payment split: `buildQuoteDraft` computes the
adjusted grand total, then `paymentMilestones` splits that final total (a reorder inside
the existing pure builder; the split already absorbs rounding in its last stage).

### Wiring

- `quote-draft-on-visit.ts` (auto-draft handler): read the active Quote Pricing Settings
  (new reader in `quote-client.ts`), pass the rule params into the draft build, persist
  the adjusted grand total + the adjustments onto the quote.
- Quote document (`quote-document.ts` + PDF): render the adjustments rows in totals and
  an optional Scope block from the matching Scope Template.

### Seed (`seed-lakhi-defaults`, idempotent)

- Create one **Quote Pricing Settings** (neutral defaults) only if none exists.
- Create the default **Scope Templates** only if none exists.
Never clobber edited records.

### Tests

Unit (pure, vitest): `applyPricingRules` — loading, hardware, min-order floor, rounding
step, combined; neutral rules = identity; tier-multiplier fallback in `buildRateSet`;
scope-template selection by project type.

## Files (new / changed)

- NEW `src/objects/quote-pricing-settings.object.ts`, `src/objects/scope-template.object.ts`
- NEW `src/fields/` — (none extra; fields are inline on the objects, matching call-policy)
- NEW identifiers in `src/constants/` (new UUIDs for both objects + their fields + the
  projectType options)
- CHANGED `src/logic-functions/lib/quote-pricing.ts` (+ `applyPricingRules`, `PricingRules`)
- CHANGED `src/logic-functions/lib/quote-draft.ts` (thread rules through the draft)
- CHANGED `src/logic-functions/lib/quote-client.ts` (reader for active pricing settings;
  scope-template reader)
- CHANGED `src/logic-functions/quote-draft-on-visit.ts` (read settings, apply, persist)
- CHANGED `src/logic-functions/lib/quote-document.ts` (optional Scope block from the
  matching Scope Template; **no** adjustment rows — baked-in display)
- CHANGED `src/logic-functions/seed-call-policy.ts` (seed the two new defaults)
- NEW tests `src/logic-functions/lib/quote-pricing.test.ts` additions (or a new test file)
- CHANGED docs: a short note in `docs/phase2-requirements-to-gather.md` marking slice 1 done

## Decisions made here (builder/my calls — correct me if wrong)

- **Neutral seeded defaults** (loading 0, hardware 0, min-order 0, rounding 0, multipliers
  1): deploy changes no existing total. (Safe default.)
- **Tier names = STANDARD / PREMIUM / LUXURY** (the real enum; no "Essential"). The
  multiplier applies **only to an explicit base (tier-less) rate**; an exact-tier rate is
  used as-is, and an unknown fallback rate is used as-is — never scaled. (Avoids
  double-count; see the rate-resolution rule above.)
- **Rounding before the min-order floor; the floor is applied last**, so round-to-nearest
  can never push a quote below the minimum.
- **Scope Template reuses the existing `ProjectType` enum** (so matching joins to
  Opportunity.projectType); **first active** template wins per type.
- **Discount stays OUT of the slice-1 auto-draft math.** The Quote's existing
  `discountPercent` / `discountAmount` are untouched here — the auto-draft produces the
  **list price**; a later slice formalizes discount placement + approval limits. (Keeps
  this slice's math unambiguous; flag if you want discount folded in now.)
- **minimumOrderValue is a per-quote grand-total floor** (not per section/line).
- **loadingPercent** applies to the whole priced subtotal; **hardwareAllowancePercent**
  to the woodwork value only (matches the T&C "~1% of project value" wording).
- Pricing rules run **before** the payment split (split is on the final grand total).

## Resolved with the owner (2026-12-29)

1. **Display = baked-in.** Adjustments fold into the line/total figures — no separate
   rows and **no new Quote fields** (see the engine section). `subtotal` = sum of lines;
   `grandTotal` = final adjusted total.
2. **One more charge = a flat fee.** Added as `flatChargeAmount` + an editable
   `flatChargeLabel` in the pricing settings (neutral default 0), applied at the
   grand-total level. No other extra rules in slice 1.

## What's left to the builder

Identifier UUIDs, exact field icons/labels, the default scope-template wording (flagged
drafts), and the precise totals-row layout in the PDF — all within the shape above.
