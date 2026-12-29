# M2 / Phase 2 — Lakhi quotation format (extracted from real quotes)

**Source:** 3 live client quotations + the Letter of Agreement in the Lakhi Google Drive
(`lakhi.intern@gmail.com`), read 29 Dec 2026. **All client names, phone numbers and
addresses have been masked** — only the *structure, item types, rates, clauses and
material brands* (the business format) are kept here. This file is the source of truth
for the M2 Quote schema and the Phase 2 auto-quote engine.

Samples used (masked):
- **Client A** — 3BHK apartment, 1998 sft, West-facing. Mid tier (base-unit rate ₹1650).
- **Client B** — apartment, Uppal. Mid tier (base-unit rate ₹1650, most items ₹1450).
- **Client C** — 2BHK, acrylic-finish kitchen. Higher tier (base-unit rate ₹1850, Aristo profile ₹2500).
- **Client D** — 3BHK apartment (from the Agreement example). Base rate ₹1450.

---

## 1. Quote document structure (every quote follows this)

```
1. HEADER line
   Quote-<number><version>/<date>/[LAI/]<client>/<project-community>/<area-BHK-facing> <block/unit>
   e.g.  Quote-1/A/04/11/25/ <Client> /<Community>/1998sft-3Bhk-West A
         Quote-1A/04/04/26/ <Client>/<Community> A
         Quote-1/11/03/2026/LAI/<Client>/<Community>/2bhk A
   (delimiters & date format are inconsistent across quotes — see "Improvements".)

2. WOODWORK sections, one per room, labelled A, B, C, D, …
   - The first section carries a room-type label (e.g. "Kitchen East",
     "Kitchen with acrylic finish East"); later sections often show only the letter,
     with the room identity carried by the 2D drawings.
   - Each section = ordered line items:
        Sr# | Description | Width(ft) | Height(ft) | Area(sqft) | Rate(₹/sqft) | Amount(₹)
        Area   = Width × Height        (verified: 8.2 × 3 = 24.6)
        Amount = Area × Rate           (verified: 24.6 × 1650 = 40,590)
   - Item variants:
        • dimensioned         → W,H given, Area & Amount computed
        • area-only           → Area entered directly (e.g. panelling 85 sqft × ₹1050)
        • lump-sum            → no dims, fixed Amount (e.g. Headboard ₹25,000)
        • "as per design/choice" → no price; priced later once design is approved
   - Each section ends with a SUBTOTAL row (amount in the last column only).

3. WOODWORK TOTAL  = sum of all room sections (A…J).

4. SERVICES / FINISHING section (always labelled "K") — civil & finishing line items:
        False ceiling (gypsum) · electrical wiring/points · kitchen granite · wall tiles ·
        tandem drawers · utility storage · putty + primer + premium paint (ceiling & walls) ·
        glass / mirrors / profiles · floor protectors · debris removal · deep cleaning.
   - Priced three ways: qty × unit-rate (ceiling sqft × ₹/sqft; electrical points × ₹/point;
     tandem drawers × ₹/unit; floor protectors sqft × ₹/sqft), OR lump-sum, OR "as per actuals".
   - Ends with a K SUBTOTAL row.

5. GRAND TOTAL = Woodwork total + K total.

6. Standard trailing blocks (near-identical text every quote):
   • Quantity-variation clause
   • Payment terms  (see §3)
   • Delivery schedule (see §3)
   • Other terms & conditions
   • Material specifications (see §4)
```

Companion tabs seen in each client's spreadsheet (part of the **design** deliverable, not the quote total):
- **Laminate list** — per room: `Room | Album/Brand | Code | Page no | Colour`
  (e.g. TV unit → Welmica 5G, PL-174-856, p42, Cream).
- **Electrical list** — lighting fixtures & quantities per area (e.g. "15 W Wipro lights ×N").

---

## 2. Rate card (observed — rates are per item-type AND per project tier)

Woodwork rates (₹ / sqft) seen across the three tiers. These are **working-default data**
for the Rate Card object; Lakhi confirms/edits the real numbers.

| Item type                              | Low (B/D) | Mid (A)   | High (C)  |
|----------------------------------------|-----------|-----------|-----------|
| Kitchen base unit                      | 1450–1650 | 1650      | 1850      |
| Overhead cabinet                       | 1350–1450 | 1550      | 1850      |
| Loft                                   | 1250–1350 | 1550      | 1850      |
| Tall unit                              | 1350      | 1550      | 1850      |
| Wardrobe                               | 1450      | 1550      | 1450–1850 |
| Study table / book rack / storage      | 1050–1450 | 1250–1550 | 1850      |
| Dressing unit (with mirror)            | 1050–1450 | 1550      | 1450      |
| Bed with hydraulic / side tables       | —         | 1550      | —         |
| TV / crockery / pooja unit             | 1450      | 1550      | 1750–1850 |
| Wall / box / arch panelling (area-only)| 850–1050  | 1050      | 850       |
| Acrylic / Aristo profile doors         | —         | —         | 2500      |
| Profile shutter + glass + "I" handle   | —         | —         | 550       |
| Mirror with "I" handle profile         | —         | —         | 550       |

Lump-sum / design-dependent items: Headboard (~₹25,000), "charged as per design"
(bed-back / sofa-back / pooja-back wall features), handles = **1% of project value**.

Section-K unit rates seen:
- False ceiling (gypsum): ~₹65 / sqft of ceiling area
- Electrical: ~₹750 / point (fittings excluded)
- Tandem kitchen drawers: ~₹5,000 / drawer
- Putty + paint (false ceiling): ~₹25 / sqft
- Floor protectors: ~₹4.5 / sqft
- Granite / tiles / glass / debris / cleaning: lump-sum or "as per actuals"

---

## 3. Payment terms & schedule (consistent — matches M3 milestone defaults)

**Payment split 10 / 50 / 35 / 5** on every quote:
1. **10%** advance with order acceptance → initiates 3D & 2D designs.
2. **50%** for false-ceiling work + wood-structure carcass / material procurement.
3. **35%** for doors, finishing & miscellaneous (Client C wording: "before material dispatch from factory").
4. **5%** to finish cleaning & painting works.

**Delivery schedule:** "project completion is **X working days / months** from the date of
approved 2D drawings" — X varies with project size (seen: 60 working days, 90 working days / 3 months).

**Other T&C (standard):** schedule may shift for post-approval deviations/site changes;
price valid for the approved make-list only; **handles scope = 1% of project value**;
(sometimes) debris removal & deep cleaning as per actuals; material-lifting charges to
client if no service lift.

---

## 4. Material specifications (brand defaults by category)

| Category      | Brands / spec (working defaults) |
|---------------|----------------------------------|
| False ceiling | USG / Saint-Gobain gypsum boards & channels |
| Plywood       | Century Sainik / Century Club / Guran 710; **Action Tesa Boilo** for kitchen base; 25mm block board for sliding doors |
| Carcass       | 18–19 mm ply carcass, 8–9 mm ply box-back / wall panelling, 16 mm shutters |
| Hardware      | Ebco / Sleek / Hettich (soft-close hinges) |
| Laminates     | 0.8 mm inner liner (Virgo), 1 mm shutters (various brands / Merino) |
| Acrylic       | 1.5 mm (Kooyoo) |
| Electrical    | Polycab (or equivalent) wiring in false ceiling |
| Lighting      | Wipro / Havells / Philips / Crompton — client's choice (panel/profile lights ~₹50k) |
| Painting      | Birla wall-care putty + Asian primer & premium paint |
| Glass         | Saint-Gobain / equivalent, high-quality profiles |

**Exclusions (from the Agreement):** chimney, geyser, HOB, oven, AC, RO, fans, chandelier,
granite, sink, wash basin, taps, plumbing material/labour, bathroom doors/accessories,
grills/mesh, curtains/rods, and any civil work — unless explicitly in the quote.

---

## 5. Letter of Agreement (contract that follows an accepted quote)

Formal contract, masked. Contains:
- Parties: client(s) + **Lakhi Architects & Interiors** (registered address on file → feed into M3 GST Settings).
- Project description & site address (masked).
- Total agreed cost in figures **and words**.
- Full material specifications + exclusions (as §4).
- **Timeline:** ~90 working days from physical start; dependent on payment & material-selection timeliness.
- Client-scope items: statutory/builder payments, builder coordination, anything not in the sheet.
- Photography permission for the firm's records.
- **12-month service warranty**: from handover date; valid only if full payment cleared;
  covers the designer's works & supplied materials only; **excludes** civil, plumbing, and
  breakage of glass/granite/ceramic.

---

## 6. Proposed improvements (format stays the same underneath)

1. **Structured header** instead of a free-text string — store quote number, version, date,
   client, project/community, area (sft), BHK, facing, block/unit as fields; render the
   familiar `Quote-1/A/…` line from them. Fixes the inconsistent delimiters/date formats.
2. **Explicit room identity on every section** (not just a letter) — carry room name/type
   so sections B, C… are self-describing.
3. **Rate from Rate Card, not typed per line** — line picks item-type + tier → rate auto-fills;
   still editable. Removes arithmetic/typing errors (a few totals are hand-rounded today).
4. **Item "pricing mode"** as a field: `dimensioned | area-only | lump-sum | as-per-design`,
   so "charged as per design" items are first-class (carried, not silently ₹0).
5. **Section grouping** = Woodwork rooms vs. the "K" Services/Finishing bucket, with per-section
   and grand subtotals computed, not typed.
6. **Versioning** (A/B/C…) as real revisions of one Quote, linked to the Opportunity, so the
   accepted version flows into M3 invoicing and M4 project milestones.
7. Keep **Laminate list** and **Electrical list** as structured per-room selection sheets
   attached to the quote (design deliverable).

Underlying logic unchanged: rooms → line items (W×H×rate), woodwork + K totals, 10/50/35/5
payment split, same clauses & material specs, same Agreement.

---

## 7. Variations found across the FULL quote set (~20 quotes reviewed)

Reviewed the 3 root quotes in full + 17 more client quotes (first tab each) + the Agreement.
The skeleton holds everywhere, but the engine must handle these real variations:

1. **Unit of measure varies — feet vs inches.** Most quotes give Width/Height in **feet**
   (Area = W×H). Some newer ones (e.g. "Ramkumar", and the measurement scratch tabs) give
   dimensions in **inches** and compute sqft = (W×H)/144, with an extra "Box / Panelling"
   method column. → store a **unit** (ft/inch) per line (or per quote) and a method/type.
2. **Directional sub-zones within a room.** Newer kitchens group line items under
   **East / West / South / North** sub-headers inside the one "Kitchen" section.
   → a section (room) can hold optional **zone** sub-groups.
3. **Villas / multi-floor.** Villa quotes (e.g. "Villa 85") use the same structure but add a
   **floor** qualifier ("Ground floor Kitchen") and simply have more rooms. No new format.
4. **Scope/finish markers in the header:** `(Semi modular)`, `semi modular with Century Sainik 710`,
   `Kitchen (Acrylic finish)`, and **`Tentative Quote`** (draft status) all appear in the header
   string. → model **finish/scope** and **status** as fields, not free text.
5. **Header conventions differ** (`Quote-1/A/date/…`, `LAI/ Q1A/date/…`, `Quote 1A/date/LAI/…`,
   `Quote-1-A/…`, `Tentative Quote/…`). Confirms the structured-header improvement (§6.1).
6. **Rates are per-quote, NOT a fixed 3-tier table.** Observed woodwork ranges:
   base unit 1350–1950, overhead 1350–1750, loft 1350–1750, wardrobe 1350–1650,
   tall unit 1450–1850, study/misc 1050–1450, TV/crockery/pooja 1250–1850,
   panelling 850–1250, acrylic/Aristo profile 2500, profile shutter / mirror 550.
   → Rate Card holds **named rate sets** (by finish/tier), selectable per quote and still
   line-editable. Don't hard-code a single number.
7. **Hardware as qty × rate lines:** Tandem drawers (₹5,000–7,000 each), bottle pullout
   (₹7,000–10,000), sometimes lumped ("5 tandems & 1 bottle pullout = ₹30,000"). Hettich/Ebco/Sleek.
8. **Explicit room labels & subtotal labels** in newer quotes: "B / Master bed room",
   "C / Children bedroom", "D / Drawing Hall", and "Total cost of the <room>" subtotal rows
   (older quotes leave these blank). Adopt the labelled form.

## 8. Measurement sheets = the Phase-2 input

Several client spreadsheets have a **measurements/area-calc tab** (raw W×H in inches →
computed sqft, summed) feeding the quote tab, plus the **Laminate list** and **Electrical list**
tabs. This is exactly the Phase-2 pipeline: **Site-visit measurements → auto-priced quote**.
The Site Visit / Measurement object should capture per-room, per-zone dimensions (ft or inch)
and flow into the Quote line items.

## 9. Housekeeping & data-hygiene notes (from the sweep)

- **Duplicates / templates:** at least one quote is a copy of another (same header, different
  file), and some "Untitled"/blank-client sheets are in-progress templates. The CRM's single
  versioned Quote-per-Opportunity model replaces this sprawl.
- **Uploaded .xlsx** (one client quote) can't be read by the Sheets-export path; its Google-Sheets
  twin was read, so the format is covered. Folders like *Completed Projects*, *villa's*, *2D PLANS*
  hold drawings/CAD and possibly older quotes — not individually opened; expected same structure.
- **⚠ SECURITY — plaintext credentials in Drive:** one sheet stores **login passwords for several
  `@lakhiinteriors.com` staff email accounts** in plain text. Not reproduced here or anywhere in
  this repo. Recommend moving it out of Drive and **rotating those passwords**; CRM email/SMTP
  creds must come from app variables / environment, never a shared sheet.

