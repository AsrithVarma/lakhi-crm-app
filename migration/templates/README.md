# CSV import templates

One template per object, header row + a single example row. Workflow:

1. Copy a template, **delete the example row**, paste your cleaned data.
2. Keep the header names (they map to CRM fields — see
   [`docs/m7-migration-guide.md`](../../docs/m7-migration-guide.md)).
3. Import in order: **People → Properties → Opportunities → Vendors →
   Payments**. Link columns (phone, property name, opportunity name) must
   match a record already imported.
4. Import via Settings → Data model → the object → **Import**, on **staging
   first**, then production.

| File | Object | Import step |
|---|---|---|
| `leads-people.csv` | Person | 1 |
| `properties.csv` | Property | 2 |
| `opportunities.csv` | Opportunity | 3 |
| `vendors.csv` | Vendor | 4 |
| `payments-received.csv` | Payment Received | 5 (only if migrating history) |

Phones `+91XXXXXXXXXX`; money in plain rupees (no `₹`, no commas); select
values must match the option labels in each object.
