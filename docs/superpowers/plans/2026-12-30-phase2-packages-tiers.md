# Phase 2 — Packages & Tiers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a designer or sales caller generate a DRAFT quote from a reusable Package (fixed-price or scope-based, at a finish tier) on demand, without a site visit.

**Architecture:** Extend the existing `Package` object (fixed-price bundle) with a tier, a fixed/scope kind, an optional payment split, and child `Package Line` rows. A pure builder turns a package + tier into the same priced draft the site-visit path produces (reusing `quote-pricing`'s `SectionInput[]` engine). An authenticated HTTP route (role-gated to Designer + Sales Caller) runs the builder and writes the DRAFT; an Opportunity record-page front component is the on-demand button that calls it. Package-generated drafts are tagged `source = PACKAGE` (provisional) so a later completed site visit supersedes them. Generation writes the chosen tier onto the Opportunity's `finishTier` (which the quote document already prints) — no new Quote tier field.

**Tech Stack:** twenty-sdk 2.58 (`defineObject`/`defineField`/`defineLogicFunction`/`defineRole`), genql app client (`appClient()`, scalar-only reads), `RestApiClient` (`twenty-client-sdk/rest`) for the front component, vitest (unit), tsgo (typecheck).

**Spec:** `docs/superpowers/specs/2026-12-30-phase2-packages-tiers-design.md`

## Global Constraints

- Every `universalIdentifier` and every select-option `id` is a fresh UUID v4, never reused; a SELECT that reuses enum VALUES from another field must still have its OWN fresh option ids (reusing option ids breaks `twenty app apply`).
- Business rules are DATA: packages, lines, tiers, prices, payment splits are records; nothing numeric is hard-coded in code.
- Money is the CURRENCY composite `{ amountMicros, currencyCode:'INR' }` via `inrToMoney` / `moneyToInr`.
- The app role reads scalars only (no relation sub-selects); child rows are read by scalar FK filter.
- A record-creating HTTP route must be authenticated and role-gated — never `isAuthRequired:false` (that is only for the read-only document route).
- Generated quotes are always DRAFT and never sent.
- No attribution lines in commits.
- Each task ends green: `npx tsgo --noEmit -p tsconfig.spec.json` prints 0 `error TS`, and `npx vitest run --config vitest.unit.config.ts` passes.

## Review Focus

- **Payment split that doesn't sum to 100** (e.g. `"10/50/35"`, `"abc"`, empty): `parsePaymentSplit` must fall back to `DEFAULT_PAYMENT_SPLIT`, never emit stages that don't foot. — tested in Task 2.
- **Scope line with no rate** (category absent from the rate card AND no explicit `unitRate`/`amount`): priced as AS_PER_DESIGN (carried, unpriced), never a crash or NaN. — tested in Task 2.
- **Generation by a role other than Designer/Sales Caller**: route refuses (403), creates no record. — tested in Task 4.
- **Fixed package with a non-zero active flat charge**: the document shows the exact fixed total with no spurious flat/adjustment rows. — tested in Task 6.
- **Re-run generate, then complete a site visit**: each generate makes a new provisional DRAFT; the completed visit supersedes the provisional draft(s) and the measured draft is created; an Accepted/Sent/MANUAL quote instead blocks the auto-draft. — tested in Task 3.

---

### Task 1: Schema — Package extensions, Package Line, Quote source + payment split, grants

**Files:**
- Modify: `src/constants/m2-identifiers.ts` (Package tier/kind/paymentSplit field UIDs; `PackageKind` enum + `PACKAGE_KIND_OPTIONS`; `PACKAGE_TIER_OPTIONS` reusing `RateTier` values with fresh ids; the Package Line object + field UIDs; `PACKAGE_LINE_CATEGORY_OPTIONS` reusing `RateCategory` values, `PACKAGE_LINE_PRICING_MODE_OPTIONS` reusing `QuotePricingMode` values — all fresh ids; the two relation field UIDs)
- Modify: `src/constants/m2-quote-identifiers.ts` (`QUOTE_SOURCE_FIELD_UID` + `QuoteSource` enum + `QUOTE_SOURCE_OPTIONS`; `QUOTE_PAYMENT_SPLIT_FIELD_UID`)
- Modify: `src/objects/package.object.ts` (add `tier`, `kind`, `paymentSplit` fields)
- Create: `src/objects/package-line.object.ts` (mirror `src/objects/milestone-template-line.object.ts`)
- Create: `src/fields/package-lines.field.ts` (ONE_TO_MANY inverse on Package; mirror `src/fields/milestone-template-lines.field.ts`)
- Create: `src/fields/package-line-package.field.ts` (MANY_TO_ONE on Package Line, `joinColumnName:'packageId'`, `onDelete: CASCADE`; mirror `src/fields/milestone-template-line-template.field.ts`)
- Modify: `src/objects/quote.object.ts` (add `source` SELECT default `'MANUAL'`, and `paymentSplit` TEXT)
- Modify: `src/default-role.ts` (add `PACKAGE_OBJECT_UID` read + `PACKAGE_LINE_OBJECT_UID` read to the app role — needed by the generate function)
- Modify: `src/roles/sales-caller.role.ts` and `src/roles/designer.role.ts` (add `PACKAGE_LINE_OBJECT_UID` read; Package read already present on Sales Caller — confirm/add on Designer)

**Interfaces (Produces):**
- `PackageKind { FIXED='FIXED', SCOPE='SCOPE' }`; `QuoteSource { SITE_VISIT, PACKAGE, MANUAL }`.
- Package fields: `tier` (SELECT RateTier values), `kind` (SELECT PackageKind), `paymentSplit` (TEXT, nullable).
- `Package Line` object `packageLine`/`packageLines` with fields: `name` (TEXT), `category` (SELECT RateCategory values), `pricingMode` (SELECT QuotePricingMode values), `defaultAreaSqft` (NUMBER, nullable), `defaultQty` (NUMBER, nullable), `unitRate` (CURRENCY, nullable), `amount` (CURRENCY, nullable), `room` (TEXT, nullable), `sequence` (NUMBER, nullable), `package` (RELATION MANY_TO_ONE). `Package.lines` ONE_TO_MANY inverse.
- Quote fields: `source` (SELECT, default `'MANUAL'`), `paymentSplit` (TEXT, nullable).

- [ ] **Step 1: Add the identifiers** (fresh UUID v4 for every UID and option id) to `m2-identifiers.ts` and `m2-quote-identifiers.ts`, following the existing option-array shape (`{id,value,label,position,color}`).
- [ ] **Step 2: Add the three Package fields** in `package.object.ts` (tier, kind, paymentSplit) using the existing field style.
- [ ] **Step 3: Create `package-line.object.ts` + the two relation field files**, mirroring the milestone-template-line trio exactly (names, CASCADE, joinColumnName `packageId`).
- [ ] **Step 4: Add `source` + `paymentSplit` to `quote.object.ts`.**
- [ ] **Step 5: Add the grants** (app role: Package + Package Line read; Sales Caller + Designer: Package Line read, using the `ro` helper).
- [ ] **Step 6: Typecheck.** Run `npx tsgo --noEmit -p tsconfig.spec.json 2>&1 | grep -c "error TS"`. Expected: `0`.
- [ ] **Step 7: Apply to local** `twenty app apply --remote local --no-prune --no-input`. Expected: completes with the new object + fields added, no errors.
- [ ] **Step 8: Commit** (`git add` the changed/created files; message "Add Package tier/kind/lines + Quote source/paymentSplit schema").

---

### Task 2: Pure package → priced draft builder

**Files:**
- Modify: `src/logic-functions/lib/quote-draft.ts` (extract a shared `buildDraftFromSections` from the back half of `buildQuoteDraft`; `buildQuoteDraft` keeps building measurement sections then delegates — behavior unchanged)
- Create: `src/logic-functions/lib/package-quote.ts` (`PackageLike`, `PackageLineLike`, `parsePaymentSplit`, `packageLinesToSections`, `buildPackageQuoteDraft`)
- Create: `src/logic-functions/lib/package-quote.test.ts`

**Interfaces:**
- Consumes: from `quote-pricing` — `SectionInput`, `LineItemInput`, `computeQuote`, `applyGrandTotalRules`, `paymentMilestones`, `DEFAULT_PAYMENT_SPLIT`, `PaymentSplit`, `round2`, `NEUTRAL_PRICING_RULES`, `PricingRules`; from `quote-draft` — `ResolvedRateCard`, `QuoteDraft`, `LineDraft`, `buildDraftFromSections`.
- Produces:
  - `buildDraftFromSections(opts: { sections: SectionInput[]; rateCard: ResolvedRateCard; rules?: PricingRules; split?: PaymentSplit }): QuoteDraft` — the existing section→LineDraft+totals+stages logic, extracted verbatim.
  - `parsePaymentSplit(text: string | null | undefined, fallback?: PaymentSplit): PaymentSplit` — parse `"50/50"`/`"10/50/35/5"` into equal-labelled stages summing to 100; invalid/empty/≠100 → `fallback ?? DEFAULT_PAYMENT_SPLIT`.
  - `packageLinesToSections(lines: PackageLineLike[]): SectionInput[]` — one WOODWORK section grouped by room (service categories → the `K` SERVICES section, reusing `SERVICE_CATEGORIES`), each line mapped to `LineItemInput`: `itemType=category`, `pricingMode`, `area=defaultAreaSqft`, `quantity=defaultQty`, explicit `rate=unitRate`/`amount` when set.
  - `buildPackageQuoteDraft(opts: { pkg: PackageLike; lines: PackageLineLike[]; rateCard: ResolvedRateCard; rules?: PricingRules }): QuoteDraft` — SCOPE: `buildDraftFromSections(packageLinesToSections(lines), …, split=parsePaymentSplit(pkg.paymentSplit))`; FIXED: one LUMP_SUM LineDraft named `pkg.name` with `amount=pkg.fixedPriceInr`, `woodworkTotal=servicesTotal=0`, `lineSum=grandTotal=fixedPriceInr` (no `applyGrandTotalRules`), `paymentStages=paymentMilestones(fixedPriceInr, parsePaymentSplit(pkg.paymentSplit))`.
  - `PackageLike = { name: string; kind: 'FIXED'|'SCOPE'; fixedPriceInr: number|null; paymentSplit: string|null }`; `PackageLineLike = { name?; category?; pricingMode?; defaultAreaSqft?; defaultQty?; unitRateInr?; amountInr?; room?; sequence? }`.

- [ ] **Step 1: Write failing tests** in `package-quote.test.ts`:
  - `parsePaymentSplit('50/50')` → two stages 50/50 summing to 100; `parsePaymentSplit('10/50/35')` → `DEFAULT_PAYMENT_SPLIT`; `parsePaymentSplit('')`/`null` → `DEFAULT_PAYMENT_SPLIT`.
  - `buildPackageQuoteDraft` FIXED: `{kind:'FIXED', fixedPriceInr:350000, paymentSplit:'50/50'}` → `grandTotal===350000`, one lineDraft amount 350000, two payment stages 175000/175000.
  - `buildPackageQuoteDraft` SCOPE: 2 lines (wardrobe AREA 120 @ rate-set 1650; false-ceiling AREA 100 → K bucket) with a rate set → woodwork + services totals match `computeQuote`; a PER_UNIT line with `unitRateInr:5000, defaultQty:7` → amount 35000 (explicit rate wins); a line whose category has no rate and no explicit rate → unpriced (counted).
  - A `buildDraftFromSections` test asserting the measurement path (`buildQuoteDraft`) still returns identical totals for a known fixture (guards the refactor).
- [ ] **Step 2: Run the tests, verify they fail** (`npx vitest run --config vitest.unit.config.ts src/logic-functions/lib/package-quote.test.ts`). Expected: FAIL (functions not defined).
- [ ] **Step 3: Extract `buildDraftFromSections`** from `buildQuoteDraft` (move the section→LineDraft+totals+stages body; `buildQuoteDraft` builds measurement sections then calls it). Keep `quote-draft.ts` exports stable.
- [ ] **Step 4: Implement `package-quote.ts`.**
- [ ] **Step 5: Run the new tests + the existing `quote-draft.test.ts` + `quote-pricing.test.ts`.** Expected: PASS.
- [ ] **Step 6: Typecheck** (`… grep -c "error TS"` → 0) and **run the full unit suite** (`npx vitest run --config vitest.unit.config.ts`). Expected: all pass.
- [ ] **Step 7: Commit** ("Add pure package→priced-draft builder + shared section core").

---

### Task 3: Provisional package drafts vs the site-visit auto-draft

**Files:**
- Create: `src/logic-functions/lib/quote-source.ts` (pure decision) + `src/logic-functions/lib/quote-source.test.ts`
- Modify: `src/logic-functions/lib/quote-client.ts` (add `listQuotesForOpportunity`, `updateQuoteStatus`)
- Modify: `src/logic-functions/quote-draft-on-visit.ts` (use the decision; set `source: SITE_VISIT` on the measured draft)

**Interfaces:**
- Produces:
  - `QuoteRow = { id: string; status: string | null; source: string | null }`.
  - `classifyAutoDraft(existing: QuoteRow[]): { action: 'skip' | 'proceed'; supersede: string[] }` — `skip` if any row is non-provisional (status not DRAFT, OR source ∈ {SITE_VISIT, MANUAL, null}); else `proceed` and `supersede` = ids of provisional rows (DRAFT + source PACKAGE).
  - `listQuotesForOpportunity(client, opportunityId): Promise<QuoteRow[]>` (scalar id/status/source).
  - `updateQuoteStatus(client, quoteId, status): Promise<void>` (mutation `updateQuote` with `{ status }`; mirror `setQuoteSendOnWhatsapp`).

- [ ] **Step 1: Write failing tests** in `quote-source.test.ts`: all-provisional → `{action:'proceed', supersede:[ids]}`; a `MANUAL` DRAFT present → `skip`; a `SENT`/`ACCEPTED` quote present → `skip`; empty → `proceed, supersede:[]`.
- [ ] **Step 2: Run, verify fail.**
- [ ] **Step 3: Implement `classifyAutoDraft`.**
- [ ] **Step 4: Add the two client helpers.**
- [ ] **Step 5: Rewire `quote-draft-on-visit`** — replace the `countQuotesForOpportunity > 0` guard with `listQuotesForOpportunity` + `classifyAutoDraft`; on `skip` return as today; on `proceed` set each `supersede` id to `QuoteStatus.REVISED` (superseded marker) before creating the measured draft; add `source: QuoteSource.SITE_VISIT` to the `createQuote` data.
- [ ] **Step 6: Run `quote-source.test.ts` + full unit suite + typecheck.** Expected: PASS, 0 errors.
- [ ] **Step 7: Commit** ("Supersede provisional package drafts on site-visit auto-draft").

---

### Task 4: Generate function + authenticated route + role gate

**Files:**
- Modify: `src/constants/m2-quote-identifiers.ts` (add `QUOTE_FROM_PACKAGE_ROUTE_LOGIC_FUNCTION_UID`, `QUOTE_FROM_PACKAGE_ROUTE = '/quote-from-package'`)
- Modify: `src/logic-functions/lib/quote-client.ts` (add `getPackage`, `getPackageLines`, `getActivePackages`, and `getCallerRole(client, userWorkspaceId)` or equivalent role lookup; `updateOpportunityFinishTier`)
- Create: `src/logic-functions/lib/package-generate.ts` (pure `resolveGenerateInputs` — validate ids/tier, decide fixed vs scope) + `.test.ts`
- Create: `src/logic-functions/quote-from-package-route.ts` (authed POST route)

**Interfaces:**
- Consumes: Task 2 `buildPackageQuoteDraft`, Task 1 `QuoteSource`, `buildRateSet`, `getActiveRateCardItems`, `getActivePricingRules`, `getOpportunityForQuote`, `createQuote`, `createQuoteLineItem`, `inrToMoney`.
- Produces: route `POST /s/quote-from-package` body `{ opportunityId, packageId, tier? }` →
  1. Resolve caller role; if not Designer or Sales Caller → `Response(403)`, no writes.
  2. Load opportunity (404 if missing), package + lines, rate card; `tier = body.tier ?? pkg.tier`.
  3. `buildPackageQuoteDraft(...)`; write a DRAFT `Quote` (`source: PACKAGE`, `paymentSplit: pkg.paymentSplit ?? null`, `notes` carrying `pkg.scopeSummary`) + its line items; set the opportunity's `finishTier = tier` when different.
  4. Return `{ quoteId }` JSON (200).
  - Role lookup: confirm how `RoutePayload` exposes the caller (`userWorkspaceId`/`workspaceMemberId`) and how to resolve its role via the app client; if the SDK gives no role on the payload, gate by reading the caller's role records. (Builder confirms the exact field; this is the one route-auth detail to verify first — see note.)

- [ ] **Step 1: Write failing tests** for `resolveGenerateInputs` (missing opportunityId/packageId → error; tier defaulting; fixed vs scope selection from `pkg.kind`).
- [ ] **Step 2: Run, verify fail.**
- [ ] **Step 3: Implement `resolveGenerateInputs` + the client helpers** (scalar reads; `getPackageLines` by `packageId` FK, sorted by `sequence`).
- [ ] **Step 4: Implement the route** (authed; role gate; wire the pure builder; create records; set finishTier).
- [ ] **Step 5: Run unit tests + typecheck.** Expected: PASS, 0.
- [ ] **Step 6: Apply + live smoke** `twenty app apply --remote local --no-prune --no-input`, then POST the route (authed, as Designer) for a seeded scope package and a fixed package → a DRAFT quote with priced lines / the fixed total; POST as a role outside {Designer, Sales Caller} → 403. Record results.
- [ ] **Step 7: Commit** ("Add authed generate-quote-from-package route, role-gated").

---

### Task 5: Opportunity front-component "Generate quote from package" button

**Files:**
- Create: the front component (first in this app — follow the twenty-sdk front-component API; a record-page widget on Opportunity) + its identifier in `m2-quote-identifiers.ts`.

**Interfaces:**
- Consumes: Task 4 route. The widget reads the Opportunity's project type (via the selected record), lists active packages for it (`getActivePackages` through `RestApiClient`), offers a tier select (RateTier), and on submit POSTs `{ opportunityId, packageId, tier }` to `/s/quote-from-package` with `RestApiClient` (carries the staff session), then links to the returned quote.

- [ ] **Step 1:** Spike the minimal widget first (per the design's flagged risk): confirm a sandboxed front component can (a) read the selected Opportunity id and (b) call the authed route via `RestApiClient` and get the `quoteId` back. If the sandbox cannot drive the authed call, STOP and report — the route (Task 4) already delivers the capability; the button becomes a follow-up and this task is parked.
- [ ] **Step 2:** Build the picker UI (active packages + tier), wire submit → route, show the new quote link/toast.
- [ ] **Step 3: Apply + manual verify** on local: the button appears on an Opportunity, generates a draft, links to it.
- [ ] **Step 4: Commit** ("Add Opportunity front-component button to generate a quote from a package").

---

### Task 6: Quote document — payment split + fixed-total (no spurious charge rows)

**Files:**
- Modify: `src/logic-functions/lib/quote-document.ts` (`buildPaymentStages` reads a split arg)
- Modify: `src/logic-functions/lib/quote-client.ts` (`getQuoteForDocument` also returns `paymentSplit`)
- Modify: `src/logic-functions/quote-document-route.ts` (parse the quote's `paymentSplit`; suppress the charges block when the stored grand total already equals the line sum)
- Modify/extend: `src/logic-functions/lib/quote-document.test.ts`

**Interfaces:**
- Consumes: Task 2 `parsePaymentSplit`.
- Change: `buildPaymentStages(grandTotal, split?)` → uses `split ?? DEFAULT_PAYMENT_SPLIT`. Route: `paymentStages: buildPaymentStages(grandTotal, parsePaymentSplit(quote.paymentSplit))`. Charges block: compute `gap = round2(grandTotal - woodworkTotal - servicesTotal)`; when `gap === 0` → `charges = null` (fixed packages and any footed quote show no extra rows); else keep today's flat + adjustment logic.

- [ ] **Step 1: Write failing tests**: `buildPaymentStages(100000, parsePaymentSplit('50/50'))` → 50000/50000; a document built from a fixed-package-shaped quote (one line == grandTotal) with a non-zero active flat charge → no charges rows and stages reflect the quote split.
- [ ] **Step 2: Run, verify fail.**
- [ ] **Step 3: Implement** the `buildPaymentStages` arg, the `getQuoteForDocument` field, and the route `gap === 0 → null` charges rule.
- [ ] **Step 4: Run `quote-document.test.ts` + full suite + typecheck.** Expected: PASS, 0.
- [ ] **Step 5: Commit** ("Quote document: per-quote payment split; suppress charge rows on footed/fixed quotes").

---

### Task 7: Seed starter packages

**Files:**
- Create: `src/logic-functions/lib/package-defaults.ts` (`buildDefaultPackages(): { pkg, lines }[]`) + `.test.ts`
- Modify: `src/logic-functions/lib/quote-client.ts` (`countPackages`, `createPackage`, `createPackageLine`)
- Modify: `src/logic-functions/seed-call-policy.ts` (seed packages if-empty, in the single post-install handler)

**Interfaces:**
- Produces: `buildDefaultPackages()` → one SCOPE full-home package per tier (typical rooms/areas drawn from `docs/pricing/rate-card-and-rules-from-drive.md`) + one FIXED rental-makeover package (`paymentSplit:'50/50'`), each flagged "working default — confirm with owner" in `scopeSummary`/`notes`. Lines reference `RateCategory` values + typical `defaultAreaSqft`.

- [ ] **Step 1: Write failing tests**: `buildDefaultPackages()` returns ≥1 FIXED + ≥1 SCOPE; every SCOPE line's `category` is a `RateCategory` value; the fixed package has `fixedPriceInr > 0` and `paymentSplit '50/50'`; percentages/areas are plain data (no NaN).
- [ ] **Step 2: Run, verify fail.**
- [ ] **Step 3: Implement** `package-defaults.ts` + the three client helpers.
- [ ] **Step 4: Wire the seed** into `seed-call-policy.ts` (count-then-create-if-empty block, mirroring the Rate Card / Scope Template blocks; create each package then its lines).
- [ ] **Step 5: Run tests + full suite + typecheck.** Expected: PASS, 0.
- [ ] **Step 6: Re-seed on local** (apply does not re-run the post-install seed on an already-installed instance; seed the packages via the admin REST API, or verify on a fresh install) and confirm a seeded package generates a priced draft via Task 4.
- [ ] **Step 7: Commit** ("Seed starter packages (working defaults)").

---

## Final verification (whole branch)

- `npx tsgo --noEmit -p tsconfig.spec.json 2>&1 | grep -c "error TS"` → `0`.
- `npx vitest run --config vitest.unit.config.ts` → all pass.
- `twenty app apply --remote local --no-prune --no-input` → clean.
- Live smoke on local: generate a scope draft and a fixed draft from seeded packages; complete a site visit on the same opportunity and confirm the provisional package draft is superseded (REVISED) and a measured draft is created; open the quote document for the fixed package and confirm the exact fixed total with the package's payment split.
