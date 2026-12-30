# Lakhi Interiors — Rate Card & Pricing Rules (reverse-engineered from past quotes)

**Source:** Google Drive signed in as `lakhi.intern@gmail.com` (the Lakhi business
Drive, opened in the session browser — **not** the `asrith.skater@gmail.com`
connector), client quotation workbooks.
**Method:** 20 quotation workbooks located by Drive search; **18 read** (5 deep-read
in full + 13 via gviz HTML export). Not read: 1 uploaded Excel file (Amulya
Kondapur `.xlsx`) that the gviz export can't open, and 1 "Agreement" doc that isn't
a quote. This document is a
*record of what the past quotes show*, for the owner to confirm before it drives
the CRM pricing engine. It is **not** a confirmed rate card yet — see "Open
questions" at the end.

> ⚠️ These figures are observed from historical quotes, not an owner-confirmed
> master sheet. A later session must not treat them as authoritative pricing
> without the owner's sign-off.

---

## 1. Quote structure (consistent across every quote)

Each quote is a single sheet, grouped into lettered **rooms/sections** (A, B, C…),
each with line items, then a **services block** at the end, then a grand total,
then fixed terms. Columns per line:

`section | item# | description | width | height | area(sft) | rate(₹/sft) | amount`

- **Woodwork lines:** `amount = area × rate`, where `area` depends on the item's
  measurement type (below). Rate is the **sell rate per sqft** and already
  embeds the finish tier — there is **no separate loading/markup column**.
- **Services block** (false ceiling, wiring, putty, painting, cleaning, etc.):
  mostly lump sums, one explicit per-sqft rate (false ceiling).
- **Grand total = plain sum of all line amounts.** No GST line, no discount line,
  no rounding, no minimum-order line appears in any quote read.

### Measurement → quantity rules observed
- **Feet × feet:** `area = width_ft × height_ft` (most quotes, e.g. Madhu, Prabhakar).
- **Inches ÷ 144:** some quotes record W/H in inches; `area = (W_in × H_in) / 144`
  (e.g. Ramkumar: 89.5 × 31 ÷ 144 = 19.27 sft). *(Matches the CRM engine's
  DIMENSIONED-in-inches path.)*
- **Area given directly:** box panelling etc. enter a sqft figure in the area column.
- **Per-unit:** drawers, bottle pullouts — `amount = qty × unit_price` (no area).
- **Lump sum:** headboard, glass work, feature walls — fixed amount, no area.
- **"As per design" / "as per choice":** carried in the quote as a line with **no
  price** (priced later). The CRM should keep these as unpriced carry lines.

---

## 2. Rate card — woodwork (₹/sqft), by finish tier

**Five** effective carcass bands were observed (₹1350 / 1450 / 1550 / 1650 / 1750).
The "general carcass rate" is the tier knob; most box units take it, with
base/loft/panelling offset from it.

| Item type | Budget | Economy | Standard | Standard+ | Premium |
|---|---:|---:|---:|---:|---:|
| **General carcass** (overhead cabinet, wardrobe, dressing, crockery, vanity, tall unit, pantry, seating, shoe box, showcase, side tables, pooja base) | 1350 | 1450 | 1550 | 1650 | 1750 |
| **Kitchen base unit** (higher-spec) | 1450 | 1650 | 1650–1770 | 1850 | 1950 |
| **Overhead cabinet** | 1350 | 1450 | 1550 | 1650 | 1650 |
| **Loft** | 1350 | 1450 | 1550 | 1450–1650 | 1750 |
| **Study table / study unit** | 1350 | 1050–1250 | 1350–1550 | 1450 | — |
| **Box panelling** (full decorative surface, by sqft) | 1050 | 1050 | 1050 | 1250 | 1250 |
| **Feature / decorative panelling** (sofa-back wall, seating back, arch, crockery backsplash) | — | 600–650 | 600–950 | — | 600–1250 |

Representative tier anchors (carcass rate → source):
`1350` Ganapathi/Mani Babu (My Home Sayuk), Supriya (Aparna Zicon) ·
`1450` Prabhakar & Kallem (Mayfair villas), Upendra (Uppal) ·
`1550` Chandu, Bhanu, Kishore, Naresh, Sandeep, Nagabhushanam, Raghavendra, Sravya ·
`1650` Madhu, Dathri, Ladeep · `1750` Ramkumar (premium Hettich/Century Bond).

**Effective tier multipliers** (relative to Standard = 1550): Budget ≈ 0.87,
Economy ≈ 0.94, Standard+ ≈ 1.06, Premium ≈ 1.13. *(Maps to the CRM
`tierMultiplierStandard/Premium/Luxury` — but note the real ladder is ~5 bands, not 3.)*

### Per-unit hardware (₹ per unit)
| Item | Rate |
|---|---:|
| Tandem drawer (per drawer, Hettich/Ebco/Sleek) | 5,000–6,000 |
| Extra single drawer | 4,000 |
| Bottle pullout | 7,000–10,000 |
| Combined "5 tandems + 1 bottle pullout" (lump) | ~30,000 |

> Rule: **two drawers per wardrobe are included; extra drawers charged extra.**

### Lump-sum / "as per design" items (₹, tentative)
| Item | Typical |
|---|---:|
| Headboard | 15,000–20,000 |
| Side tables (pair) | 12,000–15,000 |
| Glass profile doors with digital print | ~72,000 |
| Glass & profile work (general: crockery, mirrors, OH doors) | 70,000–75,000 |
| PVD partition | 40,000 |
| TV / sofa-back / bed-back / pooja feature walls | "as per design" (unpriced until designed) |

---

## 3. Rate card — services block (₹)

| Service | Rate / typical amount |
|---|---|
| **False ceiling (gypsum board)** | **₹60 / sqft** — explicit in 4 quotes (Bhanu 1038×60, Ganapathi 1319×60, Sandeep 1295×60, Nagabhushanam 1289×60); **₹65 / sqft** in Upendra (1057×65). Elsewhere billed as a lump 62k–130k by area |
| PVC ceiling (balcony) | ~9,900 |
| Ceiling wiring (excl. light/fan fixtures) | 50,000–125,000 by size |
| Putty, 2 coats (ceiling + required walls) | 23,000–60,000 |
| Painting — entire walls & ceiling (Asian Premium) | 35,000–75,000 |
| Floor protectors (buy + lay) | 5,000–18,000 |
| Debris removal | 8,000–10,000 (or "as per actuals") |
| Deep cleaning | 12,000–15,000 (or "as per actuals") |
| Transport & hamali | ~25,000 (or folded into above) |
| Electrician charges (excl. fixtures) | ~25,000 |
| Granite platforms (kitchen/crockery/pooja/shoe-rack top), tiles, sink & tap | "as per choice/actuals" (kitchen granite ~41k, tiles ~30k, sink&tap 15k–35k) |

---

## 4. Pricing rules & standard terms (identical across all quotes)

- **Payment split — 10 / 50 / 35 / 5:**
  1. **10%** advance on order acceptance → start 3D/2D designs.
  2. **50%** for false ceiling + wood carcass.
  3. **35%** for doors, glass/profile, finishing & all misc items.
  4. **5%** for cleaning, painting & handover.
  *(Maps to the CRM `paymentMilestones` / `DEFAULT_PAYMENT_SPLIT`.)*
- **Handles:** company scope = **1% of project value**.
- **Quantity variation clause:** quoted price is for the stated quantity; any
  increase/decrease charged **as per actuals**.
- **Delivery:** **100 working days** (≈ 3 months) from approved 2D drawings, for
  approved designs only.
- **Validity:** price valid for the approved make-list only; schedule may change
  after 3D/2D approval or site modifications.
- **No GST / discount / rounding / minimum-order** appears in any quote — totals
  are exact sums. GST appears to be handled at invoicing, outside the quote.
  *(Consistent with the CRM's neutral pricing defaults and M3 finance being
  separate / on hold for CA-confirmed GST.)*

### Inclusions (woodwork scope)
Carcass + shutters (BWP ply / block board), false ceiling, ceiling wiring,
putty + painting, hardware (Ebco/Sleek/Hettich), laminates (0.8mm internal +
1mm shutters), basic lighting wiring.

### Exclusions (customer scope — "as per actuals / choice")
Kitchen platform, tiles, sink & tap; glass & mirror work; wallpaper; vanity sink
& fittings; electrical **fixtures** (lights/fans); electrician & pest control;
material lifting, transport, floor-protection, deep cleaning (when not listed);
all feature/theme walls & pooja/sofa/bed-back designs ("as per design").

---

## 5. Finish tiers ↔ material specs (brand ladder)

| Tier | Plywood | Hardware | Laminate | Other |
|---|---|---|---|---|
| **Standard** | BWP ply / Action Tesa Boilo (kitchen) | Ebco / Sleek | 0.8mm internal (Virgo/Croma) + 1mm shutters | Saint Gobain/Knauf ceiling; Birla putty + Asian paint |
| **Premium** | Century Bond Shield (21-yr warranty), 25mm block board sliding, 16mm ply shutters | Hettich | same laminate spec, premium brands | Saint Gobain glass |

The tier a project is quoted at (and thus the carcass rate) tracks this brand
ladder — this is the real-world meaning of the CRM's tier multiplier.

---

## 6. Sample-quote register (18 of 20 read)

Grand total = plain sum (woodwork + services). "sep. tab / split" = services or
per-floor woodwork live on other sheets of a multi-tab villa workbook, so the first
tab's figure is woodwork-only.

| Client / project | Type | Tier (carcass ₹) | Woodwork ₹ | Services ₹ | Grand total ₹ |
|---|---|---:|---:|---:|---:|
| **Ganapathi / Mani Babu** — My Home Sayuk T1/2807 (1926 sft) | Apt 3BHK | **1350 (budget)** | 964,838 | 377,416 | **1,342,254** |
| **Supriya** — Aparna Zicon F-1008 (1530 sft) | Apt 3BHK | **1350 (budget)** | 946,333 | 465,089 | **1,411,422** |
| **Prabhakar** — Mayfair Visista Villa 65 | Villa | 1450 (economy) | 1,141,905 | 650,000 | **1,791,905** |
| **Kallem** — Mayfair Visista Villa 47 | Villa | 1450 (economy) | 1,190,655 | 650,000 | **1,840,655** |
| **Upendra** — Uppal | Apt | 1450 (economy) | 970,250 | sep. tab | woodwork **970,250** |
| **Bhanu** — Aspire Ameya A-1310 (2BHK, 1330 sft) | Apt | 1550 (std) | 745,810 | ~212,000 | **~958,000** |
| **Chandu** — Lansum Eldarado A-1503 | Apt | 1550 (std) | 1,242,363 | 262,925 | **1,505,288** |
| **Kishore** — Mirchi Venice City Villa 85 | Villa | 1550 (std) | 1,141,360 | 487,000 | **1,628,360** |
| **Sandeep** — Vision (2000 sft; base unit 1770) | Apt 3BHK | 1550 (std) | 912,567 | 332,700 | **1,245,267** |
| **Naresh Chinta** — Bhavyas Avani (1998 sft) | Apt 3BHK | 1550 (std) | 1,314,995 | 452,485 | **1,767,480** |
| **Nagabhushanam** — Lansum Eldarado B-1103 | Apt | 1550 (std) | 1,548,170 | 246,840 | **1,795,010** |
| **Raghavendra** — Doyen Ascent Eagle 205 (3BHK) | Apt | 1550 (std) | 1,616,458 | sep. tab | woodwork **1,616,458** |
| **Sravya** — Nizampet Villa | Villa | 1550 (std) | split | split | multi-tab (not consolidated) |
| **Madhu** — Bhavyas Avani A-606 (1988 sft) | Apt 3BHK | 1650 (std+) | 1,504,585 | 340,380 | **1,844,965** |
| **Dathri** — Lansum Eldarado A-2102 | Apt | 1650 (std+) | 1,260,245 | 401,600 | **1,661,845** |
| **Ladeep** — My Home Sayuk (2BHK) | Apt | 1650 (std+) | 1,008,778 | 329,625 | **1,338,403** |
| **Ramkumar** — Doyen's Ascent Eagle 501 (3BHK) | Apt, premium | 1750 | 1,774,073 | sep. tab | woodwork **1,774,073** |
| **Premnath** — (duplicate) | — | 1650 | — | — | = Madhu's sheet, uncustomised (**1,844,965**) |

**Not read:** *Amulya Kondapur* (uploaded `.xlsx` — gviz can't export native cells;
needs opening in Sheets to read); *"Agreement"* (not a quotation).

**Register notes for the CRM:**
- **Template reuse is common.** The "Premnath" workbook's first sheet is Madhu's quote,
  not yet customised. Past quotes shouldn't be treated 1:1 as distinct deals — the CRM
  is the system of record, not the Drive file count.
- **Villa workbooks are multi-tab** (woodwork per floor + a services/summary tab), so a
  single sheet's total is partial.
- **Delivery clause varies:** mostly *100 working days / 3 months*; *60–75 days* on the
  "manual work" / smaller quotes (Kishore, Sandeep).
- Every quote otherwise repeats the identical terms (10/50/35/5, handles 1%, quantity
  as-per-actuals) and carries **no GST / discount / rounding / minimum-order** line —
  now confirmed across all 18.

---

## 7. How this maps to the CRM (Phase 2) and open questions for the owner

**Maps cleanly to existing CRM objects:**
- `Quote Pricing Settings` — tier multipliers (needs ~4 bands, not 3), neutral
  loading/flat/min/round (confirmed: real quotes have none).
- Rate card records — item-type → ₹/sqft per tier (Section 2), per-unit prices,
  services rates (false ceiling ₹60/sqft).
- `paymentMilestones` — 10/50/35/5 (confirmed).
- Scope templates — inclusions/exclusions (Section 4).

> **Loaded into the CRM 2026-12-29** (3-tier, editable in-app): Standard 1550 /
> Premium 1650 / Luxury 1750 for carcass categories, with Budget 1350 + Economy 1450
> folded below Standard. Kitchen +100, false ceiling 60/65/75. See the seed in
> `src/logic-functions/lib/rate-card-defaults.ts`. Still owner-unconfirmed.

**🔴 Open questions — need owner confirmation before this drives pricing:**
1. The observed tier ladder is **5 bands** (Budget 1350 / Economy 1450 / Standard 1550 /
   Standard+ 1650 / Premium 1750). The CRM is currently loaded 3-tier (Standard 1550 /
   Premium 1650 / Luxury 1750), folding Budget + Economy below Standard. Confirm that
   collapse, or add a 4th/5th tier?
2. Confirm **base-unit uplift** over carcass (observed +100 to +200) — fixed offset
   or its own rate row?
3. Confirm **services rates** beyond false-ceiling ₹60/sft (wiring, putty, painting
   are currently lump-sum judgement calls — any per-sqft formula?).
4. **GST** — add at quote or only at invoice? Rate (CGST+SGST vs IGST)?
5. Any **discount / rounding / minimum-order** policy not visible in these quotes?
6. Per-unit prices (drawers 5–6k, pullout 7–10k) — pick canonical values.
