/**
 * M3 — Accounts, GST & vendors: universal identifiers. Money in INR; Indian FY
 * (Apr–Mar). GST: CGST+SGST within Telangana; IGST only if enabled in GST
 * Settings. Invoice numbers are sequential per FY and never reused. Fresh UUID
 * v4 per identifier.
 */

/* ----------------------------------------------------------------------------
 * GST Settings (new object — Lakhi Settings, one active record).
 * Holds the legal identity, invoice series/numbering and defaults the invoice
 * logic reads at run time. interStateEnabled gates IGST (default off).
 * -------------------------------------------------------------------------- */
export const GST_SETTINGS_OBJECT_UID = '54b15a6f-cf9f-4141-b4f9-060d9f5cd583';
export const GST_LEGAL_NAME_FIELD_UID = 'f50cc417-b069-4cb8-a02d-a04524e609cc';
export const GST_GSTIN_FIELD_UID = '85140ac8-fabb-4f46-9933-6792538d7ed9';
export const GST_ADDRESS_FIELD_UID = '9ef42f45-61b2-4930-a567-f3eb9ff5e610';
export const GST_STATE_FIELD_UID = '3fbc9e76-ebbb-4ad2-b32c-9f39a6529e34';
export const GST_INVOICE_PREFIX_FIELD_UID = 'e3d23002-84c6-4d00-8b12-212621c2ad8c';
export const GST_FINANCIAL_YEAR_FIELD_UID = '7fe6a7cf-dbb1-47fd-aa12-0ada27942c73';
export const GST_NEXT_INVOICE_NUMBER_FIELD_UID = '9830a5d5-9ced-44a4-80a7-a9ca09775987';
export const GST_INVOICE_FORMAT_FIELD_UID = 'a52a8ebf-628c-43b8-b5d1-3ee11f6d2092';
export const GST_DEFAULT_PERCENT_FIELD_UID = 'f856976b-4a9e-4843-ac14-c147dbfb9f25';
export const GST_INTER_STATE_FIELD_UID = 'fb381a12-ecc9-42be-8ffa-710b1d44297f';
export const GST_BANK_DETAILS_FIELD_UID = 'b2bd61e0-b679-4495-86d3-d5d1b2b46501';
export const GST_IS_ACTIVE_FIELD_UID = '4197beda-d103-4578-91ce-ff1f88c9ccc6';

/* ----------------------------------------------------------------------------
 * Opportunity — project financial roll-ups (maintained from invoices/payments/
 * bills by the finance logic). Cost & margin are finance-only (field perms).
 * -------------------------------------------------------------------------- */
export const OPPORTUNITY_INVOICED_TOTAL_FIELD_UID = '12fabfc8-9147-4b01-8373-0c00c3f77555';
export const OPPORTUNITY_RECEIVED_TOTAL_FIELD_UID = 'e8fc2f7b-003c-4cbe-b267-3f1362e8e027';
export const OPPORTUNITY_COST_TOTAL_FIELD_UID = '35e5a864-d2b9-4792-bf50-84ab4b2d7033';
export const OPPORTUNITY_GROSS_MARGIN_FIELD_UID = '53f571e0-e38f-489d-971c-25177d7f7ab6';
