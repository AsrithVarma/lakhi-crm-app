# Phase 2 — Packages & Tiers (design)

**Status:** draft for approval · **Date:** 2026-12-30 · **Slice:** Phase 2, "finish tiers & packages"

## Intent & why

Lakhi's designers today get a priced draft quote only from a completed **Site Visit** with structured measurements (`quote-draft-on-visit`). Early in a deal — a phone enquiry, a walk-in, a "roughly what would a 2BHK full-home cost?" — there is no measurement yet, so there is no fast way to produce a credible ballpark.

A **Package** is a reusable, Owner/Admin-editable offering that a designer or sales caller applies **on demand** to an Opportunity to generate a **DRAFT** quote without a site visit: either a **fixed lump sum** ("2BHK rental makeover — ₹3.5 L") or a **scope-based** itemized draft priced from the rate card at a chosen **tier** (Standard / Premium / Luxury). The draft is then edited like any other quote.

This is the "finish tiers & packages" piece of Phase 2 (automated quotation generator). It reuses the existing pricing engine and rate card; it extends the existing (scaffolded, unused) `Package` object and adds a generate action.

## Goals

- Owner/Admin define packages as **data** (no code): name, project type, tier, kind (fixed/scope), fixed price, scope summary, and for scope packages a list of default scope lines with typical areas/quantities.
- A designer or sales caller can, **on demand**, pick a package + tier for an Opportunity and get a DRAFT quote generated for it.
- Scope packages price **exactly** like a site-visit draft (same `quote-pricing` engine, same rate card, at the package's tier), so a package draft and a later measured draft are consistent.
- Fixed packages produce a quote whose grand total is the fixed amount, with the package's scope summary visible.
- Output is always a **DRAFT** quote attached to the Opportunity, tagged as package-sourced (provisional); it is never sent, and existing quote behaviour (document/PDF export, accept→Won→milestones) works on it unchanged.

## Non-goals

- No change to the pricing engine's pricing math or to the rate card.
- No AI/LLM scope assistant (the other Phase-2 slice).
- No quote → invoice (M3 finance is on hold).
- No automatic generation on a field change — generation is an explicit on-demand action (user's choice).

## Anti-goals (failure even if it "works")

- A package draft that prices **differently** from a measured draft for the same scope/tier — the engine must be shared, not reimplemented.
- **Silently losing a site-visit's real measurements** because a ballpark package draft was generated first (see the provisional-draft rule below).
- A generate action reachable by **anyone** (unauthenticated public URL that writes records) — generation creates records and must be limited to the allowed roles.
- Hard-coded package contents, rates, or payment splits in code — packages, lines, and splits are records; rates come from the rate card.

## Constraints (from the codebase / CLAUDE.md)

- Business rules are **data**: packages, lines, tiers, prices, and payment splits are records; the generate function reads them at run time. Nothing numeric is hard-coded.
- Every `universalIdentifier` and select-option `id` is a fresh UUID v4, never reused (a select reusing another field's option ids breaks `twenty app apply`).
- Money in INR as the CURRENCY composite (`inrToMoney` / `moneyToInr`); the app role reads scalars only (no relation sub-selects); child rows read by FK scalar.
- Front components run in a sandboxed Web Worker (no `window.print`, etc.) but can call app HTTP routes (served under `/s<path>`) with the signed-in user's session via the SDK **`RestApiClient`** (`twenty-client-sdk/rest`), which attaches the app token and refreshes on 401. An `isAuthRequired:false` route is publicly reachable; an authed route rejects a plain browser navigation (no token) — so a record-creating action must be driven from the front component, not a bare link.
- Logic functions are idempotent and auto-discovered from `src/logic-functions/*.ts`.

## Current state this reuses / changes (on main)

- `quote-pricing.ts` — pure engine (5 pricing modes, woodwork + services split, `buildRateSet(tier)`, `applyGrandTotalRules`). **Reused unchanged.**
- `quote-draft-on-visit.ts` + its `buildQuoteDraft` — the measurement→draft path. Today `buildQuoteDraft` takes measurements keyed by `MeasurementItemType` and infers pricing mode from which dimensions are filled; it also **skips** any opportunity that already has a quote. **Changed** (see below): its grouping/totals are refactored to accept a neutral `SectionInput[]`, and the skip guard learns about provisional drafts.
- Rate Card (3-tier per-sqft, seeded) + `quote-client.ts`. `category` keys on the engine's `RateCategory` values.
- `Quote` / `Quote Line Item` schema; `quote-document-route.ts` (the HTTP-route + served-HTML pattern); the client document prints `opp.finishTier` as "Finish" and applies a hard-coded 10/50/35/5 payment split via `buildPaymentStages`, and adds the active flat charge to every quote. **Changed:** document reads the quote's own tier and payment split; flat charge suppressed on fixed packages.
- **`Package` object already exists** (`src/objects/package.object.ts`): `name`, `description`, `projectType` (own option ids), `fixedPrice` ("All-in package price, INR"), `scopeSummary`, `isActive` — a fixed-price bundle, scaffolded but wired to nothing. **Extended**, not recreated.
- `Scope Template` (Phase-2 slice 1) holds projectType + inclusions/exclusions **text** and stays as a human reference; packages carry the structured, priced lines that generation consumes.

## Approaches

**A. Pricing model (decided: Both).** Fixed-only is too thin (none of the 18 historical quotes are fixed); scope-only can't express a genuine fixed bundle; **both** — one `Package` with a `kind` switch — covers both questionnaire styles. The existing object already is the fixed half.

**B. Generation trigger (decided: on-demand action).** An Opportunity-field trigger couples generation to a field write and makes re-running awkward; a blank-Quote field is awkward in the pipeline; an **on-demand action** is explicit and re-runnable. Chosen by the owner.

**On-demand surface:** a **record-page front-component button** on the Opportunity ("Generate quote from package") that opens a picker (active packages for this project type + a tier select) and calls an **authenticated** logic-function route via `RestApiClient` (carries the user's session). The route runs the pricing and creates the DRAFT quote server-side, then returns the new quote's id to link to. Keeps generation role-gated and server-side.

## Design

### `Package` object — extend the existing one

Keep all existing fields (`name`, `description`, `projectType`, `fixedPrice`, `scopeSummary`, `isActive`). Add:
- `tier` (SELECT: STANDARD / PREMIUM / LUXURY, fresh option ids) — the rate band scope pricing uses; also the default tier offered at generation.
- `kind` (SELECT: FIXED / SCOPE, fresh option ids) — FIXED uses `fixedPrice`; SCOPE uses Package Lines.
- `paymentSplit` (TEXT, optional) — the quote's payment schedule as slash-separated percentages, e.g. `"10/50/35/5"` or `"50/50"`. Null → default 10/50/35/5. Seed rental packages with `"50/50"`. Builder parses/validates (must sum to 100).

`scopeSummary` is carried onto the generated quote's notes (it is the "inclusions" text the client sees).

### `Package Line` child object (for `kind = SCOPE`)

- `packageId` (MANY_TO_ONE → Package, `onDelete: CASCADE`); Package has the ONE_TO_MANY inverse.
- `name` / `label` (text) — the line as it reads on the quote.
- `category` (SELECT of the engine's `RateCategory` values, fresh option ids) — how the engine looks up a rate.
- `pricingMode` (SELECT reusing the quote `PricingMode` values, fresh option ids).
- `defaultAreaSqft` (number) — typical area for PER_SQFT/AREA lines (packages carry typical, **editable** areas so the draft is a real ballpark).
- `defaultQty` (number) — for PER_UNIT lines.
- `unitRate` (CURRENCY, optional) / `amount` (CURRENCY, optional) — explicit values for items the rate card can't price (drawers, pullouts, loose furniture, lump sums). When present they win; when absent the engine looks the rate up from the rate card by `category` at the package tier. (Resolves the "rate card has no per-unit/lump-sum rate" gap.)
- `room` / `zone` (text, optional); `sequence` (number).

### Tiers

Tiers already exist as the rate card's three bands + pricing-settings multipliers. This slice adds no new tier concept — it makes tier a pickable input on the package and at generation, and the generate function calls `buildRateSet(tier)`. **Quote gains a `tier` field** (SELECT, fresh option ids) recording the tier the quote was priced at; the client document prints `quote.tier`, falling back to `opp.finishTier` when null. (Revises the earlier "no new Quote fields" non-goal.)

### Generation (on-demand)

New logic function + authed route, driven by the Opportunity front-component button:
1. Input: `opportunityId`, `packageId`, `tier` (defaults to the package's tier; designer may override).
2. **Role gate:** the route resolves the caller's role from `userWorkspaceId` and allows **Designer** and **Sales Caller** only; others are refused.
3. Load the Opportunity (must exist), the Package, and (for SCOPE) its Package Lines; load the active Rate Card; `buildRateSet(tier)`.
4. **SCOPE:** map each Package Line to a `SectionInput` (category → rate or explicit unitRate/amount, pricingMode, defaultArea/defaultQty) and run the refactored engine path exactly as the site-visit draft does → priced Quote Line Items + grand total.
   **FIXED:** one LUMP_SUM Quote Line Item named after the package with `amount = fixedPrice`; grand total = fixedPrice; the active **flat charge + rounding-adjustment line is suppressed** so the fixed total shows exactly.
5. Write a **DRAFT** `Quote` linked to the Opportunity, `tier` set, `source = PACKAGE` (provisional), `scopeSummary` into notes, payment schedule from the package's `paymentSplit` (or 10/50/35/5). Never send. Fixed = before GST, consistent with every existing quote; GST added at invoicing.
6. Return the new quote's id/link.

Re-running creates a **new** provisional DRAFT each time (explicit action); the designer discards extras.

### Provisional package drafts vs the site-visit auto-draft

**Quote gains a `source` field** (SELECT: SITE_VISIT / PACKAGE / MANUAL, fresh option ids; existing quotes default to MANUAL). A `PACKAGE`-source DRAFT is **provisional**.

`quote-draft-on-visit` changes: instead of skipping when *any* quote exists, it skips only when a **non-provisional** quote exists (a SITE_VISIT/MANUAL quote, or any non-DRAFT quote). When the opportunity's only quotes are provisional package DRAFTs, the completed site visit **supersedes** them — the builder marks the provisional draft superseded (preferred: a status/flag; a provisional auto-draft may be removed if no superseded status exists) and creates the measured draft. Net: a real site visit always wins; a measured or manual quote still blocks a re-draft.

### Payment split on the document

`quote-document-route.ts` / `buildPaymentStages` read the quote's stored payment split instead of the hard-coded 10/50/35/5. Stored on the quote at generation from the package (default 10/50/35/5; rental 50/50).

### Seeding

Seed a few **starter packages** (data, if-empty, in the single post-install seed handler): one SCOPE full-home package per tier with typical rooms/areas, and one FIXED rental-makeover package (`paymentSplit "50/50"`) — all flagged "working default — confirm with owner", matching how the rate card was seeded. Starter contents drafted from `docs/pricing/rate-card-and-rules-from-drive.md`; owner confirms later.

### Roles / grants

- App role (`src/default-role.ts`): read Package, Package Line, Rate Card Item, Opportunity; read + create Quote, Quote Line Item (already granted).
- **Sales Caller** + **Designer** roles: read Package + Package Line (to populate the picker). Sales Caller gains quote-create via the gated generate action (the route creates under the app role); no blanket quote-write grant.

## What's left to the builder

- Exact field types/UIDs/options for the Package additions, the new Package Line object, and the Quote `tier` + `source` fields (fresh UUIDs), in the m2-identifiers / m2-pricing-identifiers style.
- The front-component picker + authed route wiring via `RestApiClient`, and the role gate.
- Refactoring `buildQuoteDraft`'s grouping/totals to accept `SectionInput[]`, shared by both the site-visit and package paths.
- The provisional-supersede mechanism (status/flag vs removal) and the `quote-draft-on-visit` guard change.
- Seed contents, grants, nav, and the `paymentSplit` parse/validate helper.
- Unit tests: package→SectionInput mapping and pricing (fixed and scope, incl. explicit unitRate/amount and the flat-charge suppression); payment-split parsing; the provisional-draft guard logic. Integration smoke on local: generate scope + fixed from seeded packages → priced DRAFT; then a site visit supersedes a provisional draft.
