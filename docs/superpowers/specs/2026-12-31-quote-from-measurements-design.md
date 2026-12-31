# Manual "Generate quote from measurements" — Design

**Date:** 2026-12-31 · **Size:** small change (reuses the existing engine) ·
**Branch:** `phase2/quote-from-measurements`

## Intent & why
A measured draft quote is already produced **automatically** when a Site Visit is
marked *Completed* (`quote-draft-on-visit` + the pure engine `lib/quote-draft.ts`).
What's missing is a **deliberate, on-demand** way to (re)generate that measured
draft from the **Opportunity** — e.g. after the designer edits measurements or the
rate card, or when they never marked the visit *Completed*. This adds a manual
**"Generate from site visit"** action on the Opportunity, beside the existing
**package** generator, reusing the same pricing engine. Same outcome the demo
showed: priced woodwork + services, unpriced stubs, finish-tier rates.

## Goals
- A permitted user (Designer / Sales Caller / Owner-Admin) clicks **Generate from
  measurements** on an Opportunity and gets a **DRAFT** quote built from that
  opportunity's **most recent completed Site Visit**'s measurements.
- **Identical pricing to the auto-draft** — the same `buildQuoteDraft` /
  `buildRateSet` engine: one priced line per measurement, false-ceiling in the
  services "K" bucket, unpriced "as-per-design" stubs, rate-card rates at the
  opportunity's finish tier, 10/50/35/5 split. No pricing logic is duplicated.
- Each click creates a **new DRAFT version**; it never sends and never overwrites
  an existing quote.
- Clear, friendly errors: no completed site visit, no measurements, no active rate
  card, not permitted.

## Non-goals (this slice)
- **No change** to the automatic draft-on-Site-Visit-Completed behavior.
- **No AI scope assistant** (separate later slice).
- **No scope-template attachment** — deferred to the PDF-generator slice: the Quote
  has no scope field today (only `termsAndConditions` / `notes`), and scope text has
  no display target until the PDF defines a scope section.
- **No GST** on the quote (handled at invoicing, M3 — on hold).

## Constraints
- Business rules stay **data** (rate card, pricing settings, payment split);
  nothing hard-coded.
- **Reuse** `lib/quote-draft.ts` and `lib/quote-client.ts`; no second pricing path.
- **Same role gate** as the package generator (`getCallerRoles` + a
  `canGenerate…` predicate over the Designer / Sales / Owner-Admin / built-in-Admin
  UID set).
- **Idempotency differs by design:** the auto-draft no-ops if a real quote exists;
  the manual action is a deliberate click, so — like `quote-from-package` — it
  **always creates a new DRAFT version** and does not supersede or mutate existing
  quotes.

## Approach (one sensible way — mirror the package generator)
Considered and rejected: a record-trigger (that's the auto-draft we already have);
overloading `quote-from-package` (two very different inputs in one function). The
clean path mirrors the on-demand **package** generator:

- **New HTTP-route logic function** `quote-from-measurements` (`POST
  { opportunityId }`), modeled on `quote-from-package-route.ts`: gate → `appClient()`
  → pick the opportunity's most recent **COMPLETED** Site Visit →
  `getMeasurementsForVisit` → `buildRateSet` + `buildQuoteDraft` (existing engine) →
  `createQuote` (next version) + `createQuoteLineItem` loop → return
  `{ quoteId, linesCreated, unpricedCount }`, or a 4xx with a clear message.
- **Front:** add a **second action** to the Opportunity "Generate quote" panel
  (`front-components/quote-from-package.tsx` generalized, or a sibling component):
  a **"Generate from site visit measurements"** button that POSTs the
  `opportunityId` and links to the new quote.
- **Versioning:** next version = (max existing quote version for the opportunity) + 1.
- **Gate:** reuse the existing predicate / role-UID set (extend or add
  `canGenerateMeasuredQuote` with the same set).

## What's left to the builder
- Exact "most recent completed Site Visit" query + sort field (visit date, else
  `createdAt`).
- Extend the existing front component vs. add a sibling; panel copy/labels.
- Next-version computation helper (reuse `countQuotesForOpportunity` or a
  max-version read).
- **Tests:** unit-test the new pure bits (input parsing, latest-visit selection,
  next-version) — the pricing engine is already covered by `quote-draft.test.ts`.
  Local verify: clicking **Generate from measurements** on an opportunity that has a
  completed site visit produces a new DRAFT version with the expected priced lines +
  stub, exactly as the live demo showed.
