# M7 — Data migration guide

How to get Lakhi's existing data (leads sheet, client contacts, past quotes,
payments Excel, vendor numbers — questionnaire #15) into the CRM cleanly.
Twenty has **CSV import for any object** (Settings → Data model → object →
Import, Owner/Admin). This guide gives the cleaning rules, the field mapping,
and the import order. CSV header templates are in
[`migration/templates/`](../migration/templates/).

## Principles
- **One CSV per object.** Import in dependency order so links resolve.
- **Clean once, in a copy.** Never edit the only copy of the source sheet.
- **Phones are the identity key.** Store every phone as `+91XXXXXXXXXX`
  (no spaces, no `0`/`91` prefix duplication). Dedupe leads by phone.
- **Dates:** enter as the CRM expects on import; display is DD/MM/YYYY.
- **Money:** INR, plain rupees (no `₹`, no commas) in CSV amount columns.
- Test every import on **staging first**, verify counts and a few records,
  then repeat on production.

## Cleaning steps (do these in the working copy)
1. Merge all lead sources into one sheet; one row per person.
2. Standardise phones to `+91XXXXXXXXXX`; drop rows with no usable phone.
3. **Dedupe by phone** — keep the most recent/complete row; note merges.
4. Normalise lead source, locality, client type, language to the CRM's
   option values (see mapping below). Anything unknown → `OTHER` / blank.
5. Split full name into First / Last where possible.
6. For money columns, strip `₹` and commas; blank if unknown.

## Import order (dependency-safe)
1. **Companies** (only if you track B2B/commercial clients as companies)
2. **People** (leads & clients) — `leads-people.csv`
3. **Properties** — `properties.csv` (links to a Person as the contact)
4. **Opportunities** — `opportunities.csv` (one per lead/project; links to
   the Person as Point of Contact and to the Property)
5. **Vendors** — `vendors.csv`
6. **Payments / invoices** — only if migrating financial history; usually
   start fresh from the current FY. `payments-received.csv` links to the
   Opportunity by name.

> One Opportunity carries a lead all the way to project handover, so each
> lead/project is a single Opportunity row — set its **Lakhi stage** to where
> it is today (New lead, Quote sent, Won, In production, Handover, …).

## Field mapping

### People (object: Person) — `leads-people.csv`
| CSV column | CRM field | Notes |
|---|---|---|
| First name | name (first) | |
| Last name | name (last) | |
| Phone | phones | `+91XXXXXXXXXX` |
| WhatsApp number | whatsappNumber | if different from phone |
| Email | emails | optional |
| Lead source | leadSource | map to options (Website, Referral, Instagram, …) |
| Client type | clientType | Homeowner / Builder / Commercial / … |
| Locality | locality | Hyderabad locality text |
| Preferred language | preferredLanguage | English / Hindi / Telugu |
| Budget min | budgetMin | plain rupees |
| Budget max | budgetMax | plain rupees |
| GSTIN | gstin | B2B only |

### Properties (object: Property) — `properties.csv`
| CSV column | CRM field | Notes |
|---|---|---|
| Property name | name | e.g. "3BHK, Kokapet" |
| Property type | propertyType | Apartment / Villa / Independent / Commercial |
| Configuration | configuration | 2BHK / 3BHK / … |
| Carpet area (sqft) | carpetAreaSqft | number |
| Locality | locality | |
| Address | propertyAddress | full address |
| Contact phone | (link to Person) | matches a People row's phone |

### Opportunities (object: Opportunity) — `opportunities.csv`
| CSV column | CRM field | Notes |
|---|---|---|
| Opportunity name | name | e.g. "Kokapet 3BHK — Ramesh" |
| Point of contact phone | pointOfContact | matches a People row |
| Property name | property | matches a Properties row |
| Lakhi stage | lakhiStage | current stage |
| Project type | projectType | Full home / Kitchen / … |
| Finish tier | finishTier | Essential / Premium / Luxury |
| Estimated / quoted value | quotedValue | plain rupees |
| Won value | wonValue | if Won |
| Close date | closeDate | expected or actual |

### Vendors (object: Vendor) — `vendors.csv`
| CSV column | CRM field | Notes |
|---|---|---|
| Vendor name | name | |
| Trade | trade | Carpenter / Electrician / Modular factory / … |
| Phone | phone | `+91XXXXXXXXXX` |
| GSTIN | gstin | if registered |
| Address | vendorAddress | |
| Rating | rating | 1–5 |
| Notes | notes | |

### Payments received (object: Payment Received) — `payments-received.csv`
Only if migrating financial history (usually start fresh current FY).
| CSV column | CRM field | Notes |
|---|---|---|
| Name | name | e.g. "Advance — Kokapet 3BHK" |
| Opportunity name | (link) | matches an Opportunities row |
| Payment date | paymentDate | |
| Amount | amount | plain rupees |
| Method | method | UPI / Bank transfer / Cheque / Cash |
| Reference number | referenceNumber | UTR / cheque no. |

## After import — verify
- Record counts match the cleaned source (minus dedupe removals).
- Spot-check 5–10 records per object: phones `+91`, stage, links resolved.
- Open the **dashboards** — pipeline, leads by source, project health — and
  confirm the numbers look right.
- Run the **permissions test** (log in as each role; see the UAT checklist).

> **Not yet automated:** de-dupe-on-import and roll-ups (project totals,
> margins, KPI actuals) are logic functions awaiting the runtime. Until then,
> dedupe during cleaning and treat roll-up fields as blank until entered.
