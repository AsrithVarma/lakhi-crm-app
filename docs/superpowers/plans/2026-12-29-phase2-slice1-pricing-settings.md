# Phase 2 · Slice 1 — Settings-driven pricing rules + scope templates — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the existing quote auto-draft apply Lakhi's pricing rules (loading, hardware allowance, flat fee, minimum order, rounding, finish-tier multipliers) and standard scope text — all read from editable settings records, with no business number in code.

**Architecture:** A new Lakhi Settings object (**Quote Pricing Settings**) holds the rule knobs; the **pure** pricing engine gains rule helpers that bake loading/hardware/tier into line figures and apply flat/round/floor at the grand-total level; the auto-draft handler reads the active settings and threads them through. A second object (**Scope Template**) holds inclusions/exclusions per project type, surfaced on the quote document. Neutral seeded defaults ⇒ no existing quote total changes.

**Tech Stack:** Twenty App (`twenty-sdk`), TypeScript, vitest (unit), WSL tooling (`wsl -d Ubuntu bash -lc`, yarn 4, node v24.5.0 on PATH).

**Spec:** `docs/superpowers/specs/2026-12-29-phase2-slice1-pricing-settings-design.md`

## Global Constraints

- **Business rules are DATA, not code** — no rate/percent/floor/multiplier literal in engine code; all come from records. Seeded defaults are **neutral** (loading 0, hardware 0, flat 0, round 0, min 0, multipliers 1).
- **Fresh UUID v4** for every new `universalIdentifier` and every new SELECT option `id`; never reuse an existing option id (reusing breaks `twenty app apply`).
- **Pure engine stays I/O-free** (`quote-pricing.ts`, `quote-draft.ts` have no network/db).
- Money INR; pre-GST (GST is M3). Length/area semantics unchanged.
- **No new fields on the Quote object; no adjustment rows** (baked-in display). `subtotal` = sum of lines (loading/hardware/tier baked in); `grandTotal` = final (+ flat, round, floor).
- Verify each task: `npx tsgo --noEmit -p tsconfig.spec.json` and `npx vitest run --config vitest.unit.config.ts <file>`. Final integration: `npx twenty app apply --remote local`.
- Commit frequently (one per task). Branch off `main`: `phase2/slice1-pricing-settings`. No attribution lines in commits/PR.

## Review Focus

- **Neutral rules = identity.** With default (neutral) settings, a quote's line amounts and grand total are **byte-for-byte** what they are today. → Task 5 test `neutral rules leave totals unchanged`.
- **Rounding never breaches the floor.** `roundGrandTotalTo` round-to-nearest must not drop the total below `minimumOrderValue` (floor applied last). → Task 3 test `round then floor keeps >= min`.
- **Tier multiplier not double-applied.** When an exact finish-tier rate exists in the rate card, the multiplier must NOT scale it. → Task 4 test `exact-tier rate ignores multiplier`.
- **Unpriceable lines stay unpriced under rules.** A line with `amount: null` (AS_PER_DESIGN / missing rate) stays `null` — never becomes 0 or NaN after a factor is applied. → Task 5 test `null line amount survives rules`.
- **No active settings ⇒ neutral.** If no active Quote Pricing Settings record exists, the handler uses `NEUTRAL_PRICING_RULES` and never throws. → Task 7 test / handler guard.
- **No matching scope template ⇒ no block.** An opportunity whose project type has no active template renders no Scope block and does not crash. → Task 8 test `absent template → no scope block`.

---

### Task 1: Quote Pricing Settings object

**Files:**
- Create: `src/objects/quote-pricing-settings.object.ts`
- Create/Modify: `src/constants/m2-pricing-identifiers.ts` (new constants file for this slice)

**Interfaces:**
- Produces: `QUOTE_PRICING_SETTINGS_OBJECT_UID` and one `*_FIELD_UID` per field; object `nameSingular: 'quotePricingSettings'`, `namePlural: 'quotePricingSettingsItems'` (plural must differ and be valid), fields exactly: `name` TEXT, `loadingPercent` NUMBER (default 0), `hardwareAllowancePercent` NUMBER (0), `flatChargeAmount` CURRENCY (nullable), `flatChargeLabel` TEXT, `minimumOrderValue` CURRENCY (nullable), `roundGrandTotalTo` NUMBER (0), `tierMultiplierStandard` NUMBER (1), `tierMultiplierPremium` NUMBER (1), `tierMultiplierLuxury` NUMBER (1), `isActive` BOOLEAN (default true).

- [ ] **Step 1: Add identifiers** — in `src/constants/m2-pricing-identifiers.ts`, export the object UID + each field UID as fresh UUID v4 (generate with `node -e 'console.log(require("crypto").randomUUID())'`).
- [ ] **Step 2: Define the object** following `src/objects/call-policy.object.ts` exactly (same import shape, `labelIdentifierFieldMetadataUniversalIdentifier` = the name field UID, inline fields with icons). CURRENCY fields: `isNullable: true`.
- [ ] **Step 3: Typecheck** — Run `npx tsgo --noEmit -p tsconfig.spec.json`. Expected: PASS.
- [ ] **Step 4: Commit** — `git add src/objects/quote-pricing-settings.object.ts src/constants/m2-pricing-identifiers.ts && git commit -m "add Quote Pricing Settings object"`.

### Task 2: Scope Template object

**Files:**
- Create: `src/objects/scope-template.object.ts`
- Modify: `src/constants/m2-pricing-identifiers.ts`

**Interfaces:**
- Consumes: `ProjectType` from `src/constants/m1-identifiers` (values only).
- Produces: `SCOPE_TEMPLATE_OBJECT_UID`, field UIDs, and `SCOPE_TEMPLATE_PROJECT_TYPE_OPTIONS` — a `SelectOption[]` with the **same `ProjectType` values** (FULL_HOME_INTERIOR/KITCHEN_ONLY/RENTAL_MAKEOVER/SINGLE_ROOM/COMMERCIAL) but **freshly generated option `id`s** (do NOT reuse `PROJECT_TYPE_OPTIONS` ids). Object `nameSingular: 'scopeTemplate'`, `namePlural: 'scopeTemplates'`; fields: `name` TEXT, `projectType` SELECT (options = `SCOPE_TEMPLATE_PROJECT_TYPE_OPTIONS`, `isNullable: true`), `inclusions` TEXT, `exclusions` TEXT, `isActive` BOOLEAN (default true).

- [ ] **Step 1: Add identifiers + options** (fresh UUIDs for object, fields, and every option id).
- [ ] **Step 2: Define the object** following the call-policy/select-field pattern.
- [ ] **Step 3: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json`. Expected: PASS.
- [ ] **Step 4: Commit** — `git commit -am "add Scope Template object"`.

### Task 3: Pure pricing-rule helpers

**Files:**
- Modify: `src/logic-functions/lib/quote-pricing.ts`
- Test: `src/logic-functions/lib/quote-pricing.test.ts` (add to existing, or create)

**Interfaces:**
- Produces (exact):
  - `type PricingRules = { loadingPercent: number; hardwareAllowancePercent: number; flatChargeAmount: number; roundGrandTotalTo: number; minimumOrderValue: number; tierMultipliers: Record<'STANDARD' | 'PREMIUM' | 'LUXURY', number> }`
  - `const NEUTRAL_PRICING_RULES: PricingRules` (all 0 / multipliers 1)
  - `const lineAdjustmentFactor = (rules: PricingRules, kind: SectionKind): number` → `(1+loading/100) * (kind==='WOODWORK' ? 1+hardware/100 : 1)`
  - `const roundToStep = (n: number, step: number): number` → `step>0 ? Math.round(n/step)*step : n`
  - `const applyGrandTotalRules = (lineSum: number, rules: PricingRules): number` → `Math.max(roundToStep(lineSum + flatChargeAmount, roundGrandTotalTo), minimumOrderValue)`

- [ ] **Step 1: Write failing tests** in `quote-pricing.test.ts`:
  - `lineAdjustmentFactor` woodwork applies loading×hardware; services applies loading only; neutral ⇒ 1.
  - `roundToStep(1740.0, 100) === 1700`; `roundToStep(n, 0) === n`.
  - `applyGrandTotalRules`: flat added; rounds; **`round then floor keeps >= min`** — e.g. `applyGrandTotalRules(950, {min:1000, round:100,...}) === 1000` (950→round 1000? pick values so rounding would drop below min and assert the result is ≥ min).
  - `NEUTRAL_PRICING_RULES` ⇒ `applyGrandTotalRules(x, neutral) === x`.
- [ ] **Step 2: Run tests, verify FAIL** — `npx vitest run --config vitest.unit.config.ts src/logic-functions/lib/quote-pricing.test.ts`. Expected: FAIL (undefined exports).
- [ ] **Step 3: Implement** the five exports in `quote-pricing.ts` (signatures above). `SectionKind` already exists in this file.
- [ ] **Step 4: Run tests, verify PASS.**
- [ ] **Step 5: Commit** — `git commit -am "pricing-rule engine helpers (loading/hardware/flat/round/floor)"`.

### Task 4: Finish-tier multiplier in buildRateSet

**Files:**
- Modify: `src/logic-functions/lib/quote-draft.ts`
- Test: `src/logic-functions/lib/quote-draft.test.ts` (add to existing, or create)

**Interfaces:**
- Consumes: `PricingRules['tierMultipliers']` (Task 3).
- Produces: `buildRateSet(entries: RateCardLike[], tier?: string | null, tierMultipliers?: Record<string, number>): ResolvedRateCard` (added optional 3rd param; signature stays back-compatible — omitting it = today's behavior).

- [ ] **Step 1: Write failing tests**:
  - **`exact-tier rate ignores multiplier`**: category has a PREMIUM entry; `tier='PREMIUM'`, multipliers `{PREMIUM:2}` ⇒ rate == the PREMIUM sellRate (not ×2).
  - **base-rate fallback**: category has only a tier-less entry (`tier: null`), `tier='LUXURY'`, multipliers `{LUXURY:1.5}` ⇒ rate == base × 1.5.
  - **unknown fallback as-is**: category has only a LUXURY entry, `tier='STANDARD'` (no base, no exact) ⇒ rate == the LUXURY sellRate unchanged (no scaling).
  - back-compat: omitting `tierMultipliers` ⇒ identical to current behavior.
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement** the new resolution in `buildRateSet`: per category, `exact = tier ? list.find(e=>e.tier===tier) : undefined`; `base = list.find(e=> !e.tier)`; rate = exact?.sellRate ?? (base ? base.sellRate × (tierMultipliers?.[tier ?? '']  ?? 1) : list[0].sellRate). Keep `idByCategory`/`gstByCategory`/`sacByCategory` sourced from the chosen entry.
- [ ] **Step 4: Run, verify PASS.**
- [ ] **Step 5: Commit** — `git commit -am "finish-tier multiplier fallback in buildRateSet"`.

### Task 5: Apply rules in buildQuoteDraft

**Files:**
- Modify: `src/logic-functions/lib/quote-draft.ts`
- Test: `src/logic-functions/lib/quote-draft.test.ts`

**Interfaces:**
- Consumes: Task 3 helpers; `buildRateSet` (Task 4).
- Produces: `buildQuoteDraft(opts: { measurements; rateCard; rules?: PricingRules; split? }): QuoteDraft` where `QuoteDraft` gains `lineSum: number` (sum of adjusted lines = woodworkTotal+servicesTotal) and keeps `grandTotal: number` (= `applyGrandTotalRules(lineSum, rules)`). Each `lineDrafts[i].rate` and `.amount` already include the loading/hardware factor (baked); `null` amounts stay `null`.

- [ ] **Step 1: Write failing tests**:
  - **`neutral rules leave totals unchanged`**: build a draft with `rules` omitted vs `NEUTRAL_PRICING_RULES` — line amounts and `grandTotal` identical to the no-rules result.
  - loading 10% woodwork+services: each line amount ×1.1 (services) / ×1.1×(1+hardware) (woodwork); `lineSum` reflects it.
  - flat fee adds to `grandTotal` but not to any line amount.
  - rounding + min-order applied to `grandTotal` only (via `applyGrandTotalRules`).
  - **`null line amount survives rules`**: an AS_PER_DESIGN / unrated measurement ⇒ its lineDraft `amount` stays `null`, contributes 0, still counted in `unpricedCount`.
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement**: after the existing base pricing, map each `lineDraft` to apply `lineAdjustmentFactor(rules, sectionKind)` to its non-null `rate` and `amount`; recompute `woodworkTotal`/`servicesTotal` from adjusted amounts; set `lineSum = woodworkTotal + servicesTotal`; set `grandTotal = applyGrandTotalRules(lineSum, rules)`; compute `paymentMilestones` on the final `grandTotal` (rules applied **before** the split). Default `rules = NEUTRAL_PRICING_RULES`.
- [ ] **Step 4: Run, verify PASS.**
- [ ] **Step 5: Commit** — `git commit -am "apply pricing rules in buildQuoteDraft (baked-in)"`.

### Task 6: Settings + scope-template readers (I/O)

**Files:**
- Modify: `src/logic-functions/lib/quote-client.ts`

**Interfaces:**
- Produces:
  - `getActivePricingRules(client): Promise<PricingRules>` — reads the active Quote Pricing Settings (first `isActive:true`); maps CURRENCY via `moneyToInr`; returns `NEUTRAL_PRICING_RULES` when none.
  - `countQuotePricingSettings(client): Promise<number>`, `createQuotePricingSettings(client, data): Promise<string|null>`.
  - `getScopeTemplateForProjectType(client, projectType: string | null): Promise<{ inclusions: string|null; exclusions: string|null } | null>` — first active template for that type; `null` when no type or no match.
  - `countScopeTemplates(client): Promise<number>`, `createScopeTemplate(client, data): Promise<string|null>`.

- [ ] **Step 1: Implement** the readers/creators using the existing genql query/mutation pattern in this file (scalar filters; `first: 1`/`first: 50`). CURRENCY read via `moneyToInr`.
- [ ] **Step 2: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json`. Expected: PASS.
- [ ] **Step 3: Commit** — `git commit -am "quote-client readers for pricing settings + scope templates"`.

### Task 7: Wire the auto-draft handler

**Files:**
- Modify: `src/logic-functions/quote-draft-on-visit.ts`

**Interfaces:**
- Consumes: `getActivePricingRules` (Task 6), `buildRateSet`/`buildQuoteDraft` (Tasks 4–5).

- [ ] **Step 1: Implement**: before building, `const rules = await getActivePricingRules(client)`; `buildRateSet(rateEntries, opp?.finishTier ?? null, rules.tierMultipliers)`; `buildQuoteDraft({ measurements, rateCard, rules })`. Persist `subtotal: inrToMoney(draft.lineSum)`, `grandTotal: inrToMoney(draft.grandTotal)` (today both were `draft.grandTotal`; with neutral rules `lineSum === grandTotal`, so unchanged). Line-item persistence already uses `l.rate`/`l.amount` (now baked) — no change needed there.
- [ ] **Step 2: Typecheck** — Expected: PASS.
- [ ] **Step 3: Commit** — `git commit -am "auto-draft reads active pricing settings"`.

### Task 8: Scope block on the quote document

**Files:**
- Modify: `src/logic-functions/lib/quote-document.ts` (type + HTML), `src/logic-functions/lib/quote-pdf.ts` (PDF block), `src/logic-functions/quote-document-route.ts` (populate)
- Test: `src/logic-functions/lib/quote-document.test.ts`

**Interfaces:**
- Produces: `QuoteDocument` gains `scope?: { inclusions: string[]; exclusions: string[] } | null`. `buildQuoteHtml` renders a "Scope" block (two bulleted lists) only when `scope` is present and non-empty. `buildQuotePdf` renders the same, mirroring the existing terms/warranty block. The route sets `doc.scope` from `getScopeTemplateForProjectType(client, opp.projectType)`, splitting `inclusions`/`exclusions` text on newlines into trimmed non-empty lines; omit when null/empty.

- [ ] **Step 1: Write failing tests** in `quote-document.test.ts`:
  - `buildQuoteHtml` with `scope: { inclusions:['a'], exclusions:['b'] }` ⇒ output contains both, under a Scope heading.
  - **`absent template → no scope block`**: `scope` omitted/null ⇒ no Scope heading, no crash.
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement** the type + HTML block (mirror the `terms`/`warranty` rendering already in the file), the PDF block (mirror the terms block in `quote-pdf.ts`), and the route population (read opp projectType — the route already loads the opportunity for the doc header; reuse it).
- [ ] **Step 4: Run, verify PASS; typecheck.**
- [ ] **Step 5: Commit** — `git commit -am "scope block on quote document from Scope Template"`.

### Task 9: Seed neutral defaults

**Files:**
- Modify: `src/logic-functions/seed-call-policy.ts`
- Create: `src/logic-functions/lib/scope-template-defaults.ts` (flagged working-default inclusions/exclusions per `ProjectType`)

**Interfaces:**
- Consumes: Task 6 creators/counters.

- [ ] **Step 1: Implement** in `seed-lakhi-defaults`: if `countQuotePricingSettings === 0`, create one record named "Default pricing settings" with **neutral** values (loading 0, hardware 0, flatChargeAmount 0, flatChargeLabel "Site & installation", minimumOrderValue 0, roundGrandTotalTo 0, tier multipliers 1, isActive true). If `countScopeTemplates === 0`, create one Scope Template per `ProjectType` from `scope-template-defaults.ts` (inclusions/exclusions clearly marked as editable working drafts). Idempotent (only-if-empty); extend the function's return summary.
- [ ] **Step 2: Typecheck** — Expected: PASS.
- [ ] **Step 3: Commit** — `git commit -am "seed neutral pricing settings + default scope templates"`.

### Task 10: Integration — apply + full suite + live smoke

**Files:** none (verification).

- [ ] **Step 1: Full unit suite** — `npx vitest run --config vitest.unit.config.ts`. Expected: all pass.
- [ ] **Step 2: Typecheck** — `npx tsgo --noEmit -p tsconfig.spec.json`. Expected: PASS.
- [ ] **Step 3: Apply** — `npx twenty app apply --remote local`. Expected: new objects added, no errors.
- [ ] **Step 4: Live smoke** — via REST on the local instance: create a Quote Pricing Settings with non-neutral values (e.g. loading 10, flat 5000, round 1000, min 50000) set active; create opportunity + completed site visit + measurements; confirm the auto-drafted quote's grand total reflects loading + flat + round + floor, and line amounts carry loading. Clean up the test records.
- [ ] **Step 5: Commit** any doc note; open PR `phase2/slice1-pricing-settings` → main (no attribution).

## Self-review notes

- Spec coverage: pricing settings (T1), scope templates (T2/T9), engine rules (T3–T5), wiring (T7), document surfacing (T8), seed (T9), tests throughout. ✓
- Neutral-identity, round-then-floor, tier-no-double-count, null-line survival, no-active-settings, no-template — each mapped to a task test in Review Focus. ✓
- Type consistency: `PricingRules`, `lineAdjustmentFactor`, `roundToStep`, `applyGrandTotalRules`, `buildRateSet(…, tierMultipliers?)`, `buildQuoteDraft({…, rules})`, `QuoteDraft.lineSum`, `getActivePricingRules`, `getScopeTemplateForProjectType`, `QuoteDocument.scope` — names consistent across tasks. ✓
