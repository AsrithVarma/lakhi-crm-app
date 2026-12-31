# Manual "Generate quote from measurements" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an on-demand "Generate from site visit measurements" action on the Opportunity (beside the package generator) that builds a DRAFT quote from the opportunity's most recent completed Site Visit, reusing the existing pricing engine.

**Architecture:** A new HTTP-route logic function `quote-from-measurements`, mirroring `quote-from-package-route.ts`, that gates the caller, picks the latest completed Site Visit, and calls the existing pure engine (`lib/quote-draft.ts`) — no pricing logic is duplicated. A second button on the Opportunity "Generate quote" front panel POSTs to it.

**Tech Stack:** twenty-sdk logic functions (HTTP route) + front component (.tsx); genql data client; vitest unit tests; tsgo typecheck; `twenty app apply --remote local`.

**Spec:** `docs/superpowers/specs/2026-12-31-quote-from-measurements-design.md`

## Global Constraints
- Business rules are **data** — rates, pricing settings and payment split come from records; nothing numeric is hard-coded.
- **Reuse** `src/logic-functions/lib/quote-draft.ts` (`buildQuoteDraft`, `buildRateSet`) and `lib/quote-client.ts`; do not write a second pricing path.
- New logic-function UID = **`096fa469-5b2f-4aab-a12c-1df83063e6ec`** (fresh UUID v4; never reuse or edit once committed).
- The generated quote is always `status = DRAFT`, `source = SITE_VISIT`, a **new version** (max existing version for the opportunity + 1); it never sends and never overwrites or supersedes an existing quote.
- Caller gate = the **same** role-UID set as the package generator (`QUOTE_FROM_PACKAGE_ROLE_UIDS`: Designer, Sales Caller, Owner/Admin, built-in Admin).
- Money is INR; **no GST** is applied on the quote (invoicing/M3 handles GST).
- `npx tsgo --noEmit -p tsconfig.spec.json` reports 0 errors; `npx vitest run --config vitest.unit.config.ts` is green.

## Review Focus
- **No completed Site Visit** on the opportunity → a clear 4xx with a message, never a 500 or an empty quote. *(Test: route returns 404/400; selection helper returns null — Task 1 + Task 2.)*
- **Multiple Site Visits** → the most recent **COMPLETED** one is chosen; SCHEDULED / CANCELLED / NO_SHOW are ignored. *(Test: `selectLatestCompletedVisit` — Task 1.)*
- **Latest completed visit has no measurements** → a clear 4xx, not an empty-quote. *(Test: route branch — Task 2 local verify.)*
- **Caller with no `workspaceMemberId`** (API key / no person) → 403. *(Test: gate predicate + route branch — Task 1 + Task 2.)*
- **Existing quotes present** → new version = max + 1; existing quotes are untouched. *(Test: `nextQuoteVersion` — Task 1.)*

---

### Task 1: Pure helpers + tests (`lib/measured-quote.ts`)

**Files:**
- Create: `src/logic-functions/lib/measured-quote.ts`
- Test: `src/logic-functions/lib/measured-quote.test.ts`
- Read (for the role-UID set + status enum): `src/constants/m2-quote-identifiers.ts`, `src/constants/m2-identifiers.ts`

**Interfaces:**
- Produces: `parseMeasuredGenerateBody(body: unknown): { opportunityId: string } | null`; `canGenerateMeasuredQuote(roles: { universalIdentifier?: string | null }[]): boolean`; `selectLatestCompletedVisit(visits: VisitRow[]): VisitRow | null` where `VisitRow = { id: string; status?: string | null; visitDate?: string | null; createdAt?: string | null }`; `nextQuoteVersion(existing: { version?: number | null }[]): number`; and `export const NO_COMPLETED_VISIT_ERROR`, `NO_MEASUREMENTS_ERROR`, `MISSING_OPPORTUNITY_ERROR` strings.

- [ ] **Step 1: Write the failing tests** in `measured-quote.test.ts`:
  - `parseMeasuredGenerateBody`: `{opportunityId:'o1'}` → `{opportunityId:'o1'}`; `{}` / `{opportunityId:''}` / `null` / `'x'` → `null`.
  - `canGenerateMeasuredQuote`: a list containing the Designer UID → `true`; the built-in Admin UID → `true`; `[{universalIdentifier: '20202020-a8a6-47ae-be79-e3601fa46a8e'}]` (Member) → `false`; `[]` → `false`.
  - `selectLatestCompletedVisit`: given SCHEDULED + two COMPLETED with `visitDate` `2026-12-01` and `2026-12-20` → returns the `2026-12-20` one; a list with no COMPLETED → `null`; falls back to `createdAt` when `visitDate` is null.
  - `nextQuoteVersion`: `[]` → `1`; `[{version:1},{version:2}]` → `3`; `[{version:null}]` → `1`.
- [ ] **Step 2: Run the tests, verify they fail** — `npx vitest run --config vitest.unit.config.ts src/logic-functions/lib/measured-quote.test.ts` → FAIL (module not found).
- [ ] **Step 3: Implement `measured-quote.ts`** with the four pure functions + error-string constants. `canGenerateMeasuredQuote` checks membership in `QUOTE_FROM_PACKAGE_ROLE_UIDS`. `selectLatestCompletedVisit` filters `status === SiteVisitStatus.COMPLETED`, sorts by `(visitDate ?? createdAt ?? '')` descending, returns the first or null. `nextQuoteVersion` = `Math.max(0, ...versions) + 1` treating null as 0.
- [ ] **Step 4: Run the tests, verify they pass.**
- [ ] **Step 5: Commit** — `git add src/logic-functions/lib/measured-quote.ts src/logic-functions/lib/measured-quote.test.ts && git commit -m "Measured-quote pure helpers: parse, gate, latest-visit, next-version"`.

### Task 2: Route + constants + data helpers (`quote-from-measurements-route.ts`)

**Files:**
- Create: `src/logic-functions/quote-from-measurements-route.ts`
- Modify: `src/constants/m2-quote-identifiers.ts` (add `QUOTE_FROM_MEASUREMENTS_ROUTE = 'quote-from-measurements'` and `QUOTE_FROM_MEASUREMENTS_ROUTE_LOGIC_FUNCTION_UID = '096fa469-5b2f-4aab-a12c-1df83063e6ec'`)
- Modify: `src/logic-functions/lib/quote-client.ts` (add `getSiteVisitsForOpportunity(client, opportunityId): Promise<VisitRow[]>` returning id/status/visitDate/createdAt; and ensure a way to read existing quote versions for the opportunity — reuse `listQuotesForOpportunity` if it returns `version`, else add `getQuoteVersionsForOpportunity`)
- Read (to mirror exactly): `src/logic-functions/quote-from-package-route.ts`, `src/logic-functions/quote-draft-on-visit.ts`

**Interfaces:**
- Consumes: Task 1's `parseMeasuredGenerateBody`, `canGenerateMeasuredQuote`, `selectLatestCompletedVisit`, `nextQuoteVersion`, error strings; existing `getCallerRoles`, `appClient`, `getMeasurementsForVisit`, `getOpportunityForQuote`, `getActiveRateCardItems`, `getActivePricingRules`, `buildRateSet`, `buildQuoteDraft`, `createQuote`, `createQuoteLineItem`, `inrToMoney`.
- Produces: an HTTP route at `QUOTE_FROM_MEASUREMENTS_ROUTE`, POST, auth required.

- [ ] **Step 1: Add the constants** to `m2-quote-identifiers.ts` (route path + the fixed UID above).
- [ ] **Step 2: Add `getSiteVisitsForOpportunity`** to `quote-client.ts` (query `siteVisits` filtered by `opportunityId`, selecting `id, status, visitDate, createdAt`), and confirm/extend the quote-version read. (These are thin query wrappers; the selection/version logic is Task 1's tested pure functions.)
- [ ] **Step 3: Implement the route handler** mirroring `quote-from-package-route.ts`:
  - 403 if no `workspaceMemberId` or `!canGenerateMeasuredQuote(await getCallerRoles(workspaceMemberId))`.
  - 400 if `parseMeasuredGenerateBody(event.body)` is null (`MISSING_OPPORTUNITY_ERROR`).
  - `appClient()`; `selectLatestCompletedVisit(await getSiteVisitsForOpportunity(...))`; if null → 404 `NO_COMPLETED_VISIT_ERROR`.
  - `getMeasurementsForVisit(visit.id)`; if empty → 400 `NO_MEASUREMENTS_ERROR`.
  - `getActiveRateCardItems`; if empty → 400 (no active rate card).
  - `getOpportunityForQuote` (finishTier) + `getActivePricingRules`; `buildRateSet` + `buildQuoteDraft`.
  - `createQuote({ name: '<opp> — draft quote', version: nextQuoteVersion(existing), status: DRAFT, source: SITE_VISIT, opportunityId, subtotal, taxTotal: 0, grandTotal, notes })` then the `createQuoteLineItem` loop (identical mapping to `quote-draft-on-visit`).
  - Return `json(201, { quoteId, linesCreated, unpricedCount })`.
- [ ] **Step 4: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json` → 0 errors; run the full unit suite → green.
- [ ] **Step 5: Apply to local** — `twenty app apply --remote local --no-prune --no-input` → succeeds; the new function registers.
- [ ] **Step 6: Commit** — `git add -A && git commit -m "quote-from-measurements HTTP route + constants + site-visit query"`.

### Task 3: Opportunity panel action + local verify

**Files:**
- Modify: `src/front-components/quote-from-package.tsx` (add a second action) **or** create `src/front-components/quote-from-measurements.tsx` + wire into `src/page-layouts/opportunity-generate-quote-widget.page-layout.ts`
- Read (to mirror the fetch/auth/success pattern): the existing `quote-from-package.tsx`

**Interfaces:**
- Consumes: the Task 2 route at `QUOTE_FROM_MEASUREMENTS_ROUTE`.

- [ ] **Step 1: Add the "Generate from site visit measurements" button** mirroring the existing package button: POST `{ opportunityId }` to the route, same auth/headers, same loading + success + error handling; on success surface the new quote (link/toast) exactly as the package action does. Keep the widget within its size (no internal scroll), per CLAUDE.md.
- [ ] **Step 2: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json` → 0.
- [ ] **Step 3: Apply to local** — `twenty app apply --remote local --no-prune --no-input`.
- [ ] **Step 4: Local functional verify** — on an opportunity that has a completed Site Visit with measurements, click **Generate from measurements**: a new **DRAFT** quote (version = previous + 1) is created with the expected priced lines + the unpriced stub, matching the live demo. Trying it on an opportunity with no completed visit shows the clear error, not a crash.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "Opportunity panel: Generate quote from site-visit measurements"`.

---

## Self-review
- **Spec coverage:** manual trigger on the Opportunity (Task 2+3), reuse of the engine (Task 2), new-version-never-overwrite (Task 1 `nextQuoteVersion` + Task 2), same gate (Task 1 `canGenerateMeasuredQuote`), clear errors (Task 1 strings + Task 2 branches), stubs/pricing identical (reused engine). Non-goals (scope attach, AI, GST, auto-draft change) are untouched. ✓
- **Review Focus:** each line is pinned — selection/version/gate/parse to Task 1 unit tests; the route-response codes to Task 2 (and the Task 3 local verify exercises the no-visit path). ✓
- **Type consistency:** `VisitRow` shape is shared between `getSiteVisitsForOpportunity` (Task 2) and `selectLatestCompletedVisit` (Task 1); the quote/line-item create payloads match `quote-draft-on-visit`'s proven mapping. ✓
- **Proportion:** three tasks; the only genuinely new logic (parse, gate, latest-visit, next-version) is small and fully unit-tested; everything else reuses proven code. ✓
