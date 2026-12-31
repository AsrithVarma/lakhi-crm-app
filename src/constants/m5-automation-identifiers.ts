/**
 * M5 — KPI engine automation identifiers.
 *
 * The daily KPI engine fills Goal actuals and writes KPI Snapshots from live
 * records (see src/logic-functions/kpi-daily.ts). Fresh UUID v4 per id, never
 * reused. KPI definitions and goal targets are DATA, held in the M5 objects.
 */

/** Opportunity.wonAt — timestamp stamped when a deal is won, so revenue and
 *  wins can be attributed to a financial-year period. */
export const OPPORTUNITY_WON_AT_FIELD_UID = '83c03ea0-26b9-4f50-8d6b-79cd5ce1899d';

/** Daily KPI engine — cron that computes Goal actuals + KPI Snapshots. */
export const KPI_DAILY_LOGIC_FUNCTION_UID = 'f8baef70-df7a-4858-bb7a-d9437f7e7b9a';

/** Stamp Opportunity.wonAt on any Won/Execution/Handover transition (covers
 *  wins made by a direct pipeline-stage change, not just quote acceptance). */
export const STAMP_WON_AT_LOGIC_FUNCTION_UID = '1eca2aeb-d396-4609-8f83-dd12c8b9d75a';

/** Weekly (Mon) Owner report — composes + stores a Report Run. */
export const REPORT_WEEKLY_LOGIC_FUNCTION_UID = '8c97df7f-5853-4c64-90e9-acd274922e09';

/** Monthly (1st) Owner report — composes + stores a Report Run. */
export const REPORT_MONTHLY_LOGIC_FUNCTION_UID = 'b1953362-cf0d-458b-b690-0985d85347d9';
