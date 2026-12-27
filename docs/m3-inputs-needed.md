# M3 (Accounts, GST & vendors) — inputs needed before build

**Status: ON HOLD (27 Dec 2026)** pending client/CA confirmation. The requirements
questionnaire (`docs/Lakhi CRM - Requirements questionnaire.md`) is still a blank
template — every GST/accounts/vendor answer is the example placeholder, so no
finance specifics are confirmed. The M3 **schema** (GST Settings, Tax Invoice,
Invoice Line Item, Credit Note, Payment Received, Vendor, Vendor Bill, Vendor
Payment, Payment Milestone, and the Opportunity finance fields) is already built
and live; only the **automations** are held.

GST invoicing is legally sensitive (tax correctness + sequential, never-reused
invoice numbers). Building against unconfirmed rates/codes risks baking in wrong
assumptions, so the finance automations wait for CA-confirmed inputs and a
sample-invoice sign-off before go-live (build plan §8).

## Decisions already made (27 Dec 2026)
- **GST split: CGST+SGST only** (all supply within Telangana). No IGST. The
  `interStateEnabled` flag stays in GST Settings, off, editable later.
- **Vendor bills & vendor payments: deferred** to a later slice. The first M3
  slice will cover client invoicing + payments received only.

## Needed from Lakhi / their CA to unblock
Entered as **data** in the in-app **GST Settings** record (not hard-coded):
- Registered legal name
- GSTIN
- Registered address + place-of-supply state
- GST rate(s) per service category — **design services**, **works contract**,
  **supply items** (from the CA)
- SAC/HSN code for each of those categories (from the CA)
- Rounding rule — none specified; decide one (e.g. round tax per line to 2
  decimals, or round each invoice to the nearest rupee)
- Invoice number format + prefix — confirm the working default `LAI/26-27/0001`
- Financial-year form — confirm the working default `26-27`, series resets each April
- Bank details to print on invoices

To confirm (working defaults otherwise):
- Payment-milestone %/triggers — default 10% booking / 50% design sign-off /
  35% after installation / 5% at handover (standard); 50% / 50% (rental package)
- Payment modes — default Cash, Bank transfer, UPI, Cheque, Card, Other (already
  in schema)

## Planned build once unblocked
- Pure GST engine (`lib/gst.ts`): per-line amount/tax/line-total, CGST+SGST
  split, invoice-number formatting — unit-tested; rates/format read from GST
  Settings at run time.
- Sequential per-FY invoice numbering from GST Settings (never reused).
- Milestone → draft Tax Invoice when a milestone turns Due (next number,
  computed GST, linked to the project + milestone), with an Accounts review task.
- Payment Received → update invoice amount-received / balance / status +
  Opportunity `receivedTotal`.
- Invoice issued → Opportunity `invoicedTotal` + `grossMargin` roll-up.
- GST Settings post-install seeder (working defaults, like the Call Policy seeder).
- Function-role grants for the finance objects.
- Deferred within M3: vendor bill/payment cost roll-ups; monthly CA Excel export
  (sales/purchase registers) — also pending the CA's required format/Tally decision.
