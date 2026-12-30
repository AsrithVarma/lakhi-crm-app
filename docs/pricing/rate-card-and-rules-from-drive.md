# Lakhi Interiors — Rate Card & Pricing Rules (reverse-engineered from past quotes)

**Source:** Google Drive (`asrith.skater@gmail.com`), client quotation workbooks.
**Method:** ~20 quotation Google Sheets located by Drive search; **5 deep-read in full**
across the tier/project range (gviz CSV export per sheet). This document is a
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

Four effective tiers were observed. The "general carcass rate" is the tier knob;
most box units take it, with base/loft/panelling offset from it.

| Item type | Economy | Standard | Standard+ | Premium |
|---|---:|---:|---:|---:|
| **General carcass** (overhead cabinet, wardrobe, dressing, crockery, vanity, tall unit, pantry, seating, shoe box, showcase, side tables, pooja base) | 1450 | 1550 | 1650 | 1750 |
| **Kitchen base unit** (higher-spec) | 1650 | 1850 | 1850 | 1950 |
| **Loft** | 1250 | 1550 | 1450 | 1750 |
| **Study table / study unit** | 1050–1250 | 1350 | 1450 | — |
| **Box panelling** (full decorative surface, by sqft) | 1050 | 1050 | 1250 | 1250 |
| **Feature / decorative panelling** (sofa-back wall, arch, crockery backsplash) | — | 600–650 | — | 600–1250 |

Representative tier anchors (carcass rate → source):
`1450` Prabhakar (Mayfair villa, economy) · `1550` Chandu (Lansum), Bhanu (Ameya) ·
`1650` Madhu (Bhavyas Avani) · `1750` Ramkumar (Doyen's Ascent, premium Hettich/Century).

**Effective tier multipliers** (relative to Standard = 1550): Economy ≈ 0.94,
Standard+ ≈ 1.06, Premium ≈ 1.13. *(Maps to the CRM `tierMultiplierStandard/
Premium/Luxury` — but note the real ladder is ~4 bands, not 3.)*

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
| **False ceiling (gypsum board)** | **₹60 / sqft** (Bhanu: 1038 sft × 60 = 62,280); lump totals 62k–130k by area |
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

## 6. Sample-quote register (5 deep-read)

| Client / project | Type | Tier (carcass ₹) | Woodwork ₹ | Services ₹ | Grand total ₹ |
|---|---|---:|---:|---:|---:|
| **Madhu** — Bhavyas Tulasivanam Avani A-606 (1988 sft) | Apt 3BHK | 1650 (std+) | 1,504,585 | 340,380 | **1,844,965** |
| **Ramkumar** — Doyen's Ascent Eagle 501 (3BHK W) | Apt, premium | 1750 | 1,774,073 | (excl., as-actuals) | **1,774,073** woodwork |
| **Chandu** — Lansum Eldarado A-1503 | Apt | 1550 (std) | 1,242,363 | 262,925 | **1,505,288** |
| **Prabhakar** — Mayfair Visista Villa 65 (W) | Villa | 1450 (economy) | 1,141,905 | 650,000 | **1,791,905** |
| **Bhanu** — Aspire Spaces Ameya A-1310 (2BHK, 1330 sft) | Apt | 1550 (std) | 745,810 | ~212,000 | **~958,000** |

**~15 more quotation workbooks** remain in Drive (Kishore, Dathri, Sravya,
Nagabhushanam, Raghavendra, Ladeep, Mani Babu, Sandeep, Premnath, Naresh Chinta,
Upendra, Kallem, Supriya, Amulya [.xlsx], Mrs. Avanthi …) — not yet read; they
will mostly reconfirm the above bands.

---

## 7. How this maps to the CRM (Phase 2) and open questions for the owner

**Maps cleanly to existing CRM objects:**
- `Quote Pricing Settings` — tier multipliers (needs ~4 bands, not 3), neutral
  loading/flat/min/round (confirmed: real quotes have none).
- Rate card records — item-type → ₹/sqft per tier (Section 2), per-unit prices,
  services rates (false ceiling ₹60/sqft).
- `paymentMilestones` — 10/50/35/5 (confirmed).
- Scope templates — inclusions/exclusions (Section 4).

**🔴 Open questions — need owner confirmation before this drives pricing:**
1. Is the tier ladder **4 bands** (Economy 1450 / Standard 1550 / Standard+ 1650 /
   Premium 1750) or should we collapse to the CRM's 3 (Standard/Premium/Luxury)?
2. Confirm **base-unit uplift** over carcass (observed +100 to +200) — fixed offset
   or its own rate row?
3. Confirm **services rates** beyond false-ceiling ₹60/sft (wiring, putty, painting
   are currently lump-sum judgement calls — any per-sqft formula?).
4. **GST** — add at quote or only at invoice? Rate (CGST+SGST vs IGST)?
5. Any **discount / rounding / minimum-order** policy not visible in these quotes?
6. Per-unit prices (drawers 5–6k, pullout 7–10k) — pick canonical values.
