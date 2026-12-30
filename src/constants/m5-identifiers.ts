/**
 * M5 — Goals, KPIs & Ad Spend identifiers.
 *
 * Goal (targets by metric/FY/period), KPI Snapshot (dated KPI capture for
 * trends) and Ad Spend (monthly spend by channel) are Lakhi Settings / reporting
 * records the Owner/Accounts maintain. The daily KPI engine that fills actuals &
 * snapshots is deferred to the logic-function runtime; dashboards read live
 * records directly. Money in INR. Fresh UUID v4 per id/option.
 */

type TagColor =
  | 'red' | 'ruby' | 'crimson' | 'tomato' | 'orange' | 'amber' | 'yellow' | 'lime'
  | 'grass' | 'green' | 'jade' | 'mint' | 'turquoise' | 'cyan' | 'sky' | 'blue'
  | 'iris' | 'violet' | 'purple' | 'plum' | 'pink' | 'bronze' | 'gold' | 'brown' | 'gray';

export type SelectOption = {
  id: string;
  value: string;
  label: string;
  position: number;
  color: TagColor;
};

/* ----------------------------------------------------------------------------
 * Shared: metric unit (how to read target/actual/value)
 * -------------------------------------------------------------------------- */
export enum MetricUnit {
  INR = 'INR',
  COUNT = 'COUNT',
  PERCENT = 'PERCENT',
}

/* ----------------------------------------------------------------------------
 * Goal (new object) — a target by metric, FY and period.
 * -------------------------------------------------------------------------- */
export const GOAL_OBJECT_UID = 'b5def407-fb5f-4ab0-83c9-6fd8452fc496';
export const GOAL_NAME_FIELD_UID = 'a18ffdb4-cdbf-4116-987f-5aad28e1b43c';
export const GOAL_METRIC_FIELD_UID = '523e54f7-94fe-4de6-a27b-e92c333176ae';
export const GOAL_FY_FIELD_UID = '6de18377-b93b-4ab8-a551-7878d28b850c';
export const GOAL_PERIOD_FIELD_UID = 'dbddc67e-b7be-4f33-aa33-62de9656723a';
export const GOAL_UNIT_FIELD_UID = '3eff5837-c0eb-48e9-bebc-a1a358a733f9';
export const GOAL_TARGET_FIELD_UID = 'a03bb034-9db4-4eff-8816-013baea84ce0';
export const GOAL_ACTUAL_FIELD_UID = 'cf58695d-af58-418d-9040-aa0247a7aad9';
export const GOAL_OWNER_ROLE_FIELD_UID = 'abae495a-6a23-4630-bda3-db06b7f3bc82';
export const GOAL_NOTES_FIELD_UID = '5d7e64c6-1f7e-43bd-8dd6-3ecefd7453b1';

export enum GoalMetric {
  REVENUE_BOOKED = 'REVENUE_BOOKED',
  REVENUE_COLLECTED = 'REVENUE_COLLECTED',
  PROJECTS_WON = 'PROJECTS_WON',
  LEADS = 'LEADS',
  ON_TIME_HANDOVERS = 'ON_TIME_HANDOVERS',
}

export const GOAL_METRIC_OPTIONS: SelectOption[] = [
  { id: '1be63cce-8fa4-4d69-be0b-028949652c9f', value: GoalMetric.REVENUE_BOOKED, label: 'Revenue booked', position: 0, color: 'green' },
  { id: '902484b3-d7a5-4ac7-b967-b8c0e006cdfe', value: GoalMetric.REVENUE_COLLECTED, label: 'Revenue collected', position: 1, color: 'jade' },
  { id: 'ad509b2b-d7d8-482d-b0a5-ab231c8b3e71', value: GoalMetric.PROJECTS_WON, label: 'Projects won', position: 2, color: 'blue' },
  { id: '3623e020-97cf-462a-bcaa-d5c4dacb48d7', value: GoalMetric.LEADS, label: 'Leads', position: 3, color: 'orange' },
  { id: 'c7cac17a-54c5-4834-8737-a02e77e79013', value: GoalMetric.ON_TIME_HANDOVERS, label: 'On-time handovers', position: 4, color: 'violet' },
];

export enum GoalPeriod {
  ANNUAL = 'ANNUAL',
  Q1 = 'Q1',
  Q2 = 'Q2',
  Q3 = 'Q3',
  Q4 = 'Q4',
}

export const GOAL_PERIOD_OPTIONS: SelectOption[] = [
  { id: '02615ac8-c318-4397-a6a2-71fea5cda02a', value: GoalPeriod.ANNUAL, label: 'Annual', position: 0, color: 'gray' },
  { id: '4569bdd7-2d44-403c-b345-414019bf1271', value: GoalPeriod.Q1, label: 'Q1 (Apr-Jun)', position: 1, color: 'sky' },
  { id: '9849c08b-df36-4b07-b689-46bcf1c12035', value: GoalPeriod.Q2, label: 'Q2 (Jul-Sep)', position: 2, color: 'cyan' },
  { id: 'd67901f6-26b7-4a06-bee5-9ad1f405c49e', value: GoalPeriod.Q3, label: 'Q3 festive (Oct-Dec)', position: 3, color: 'amber' },
  { id: '11c8fe15-e5d0-4abf-bac3-7b2a0ed9b243', value: GoalPeriod.Q4, label: 'Q4 (Jan-Mar)', position: 4, color: 'purple' },
];

export const GOAL_UNIT_OPTIONS: SelectOption[] = [
  { id: '2e375ccf-718f-4ec1-a039-e532ba582be3', value: MetricUnit.INR, label: 'INR (₹)', position: 0, color: 'green' },
  { id: '77709254-9f2b-40c3-ae2a-491e9952f25e', value: MetricUnit.COUNT, label: 'Count', position: 1, color: 'blue' },
  { id: '13fa71d2-e7d8-44c3-a80d-433d7a4b0dce', value: MetricUnit.PERCENT, label: 'Percent (%)', position: 2, color: 'orange' },
];

export enum GoalOwnerRole {
  OWNER = 'OWNER',
  SALES_CALLER = 'SALES_CALLER',
  DESIGNER = 'DESIGNER',
  PROJECT_MANAGER = 'PROJECT_MANAGER',
  ACCOUNTS = 'ACCOUNTS',
}

export const GOAL_OWNER_ROLE_OPTIONS: SelectOption[] = [
  { id: '42d9b6f1-a276-4af5-b5f4-fe84b4100ec5', value: GoalOwnerRole.OWNER, label: 'Owner', position: 0, color: 'gray' },
  { id: '872ef6ec-7dd3-4535-b45e-bd5cdee3a0b0', value: GoalOwnerRole.SALES_CALLER, label: 'Sales Caller', position: 1, color: 'orange' },
  { id: '16832c6d-d761-420d-8e15-fa0768ef0f0f', value: GoalOwnerRole.DESIGNER, label: 'Designer', position: 2, color: 'violet' },
  { id: 'c9da9e15-2d08-4325-903b-7b5888010ffe', value: GoalOwnerRole.PROJECT_MANAGER, label: 'Project Manager', position: 3, color: 'blue' },
  { id: 'f86a3e02-d91e-472b-b844-a40ea430d13d', value: GoalOwnerRole.ACCOUNTS, label: 'Accounts', position: 4, color: 'green' },
];

/* ----------------------------------------------------------------------------
 * KPI Snapshot (new object) — a dated capture of one KPI value (for trends).
 * -------------------------------------------------------------------------- */
export const KPI_SNAPSHOT_OBJECT_UID = 'b4566a14-d6a5-489d-81a1-706bf8ae2461';
export const KPI_NAME_FIELD_UID = '9b30f7fc-6c65-4680-9181-f7a51924e94d';
export const KPI_METRIC_FIELD_UID = 'e5ac86dc-c3ae-45bf-994c-79ee6fada443';
export const KPI_PERIOD_LABEL_FIELD_UID = '46eeee4c-1e49-42ed-8ad2-d417a1a409bd';
export const KPI_PERIOD_START_FIELD_UID = 'e514b5a1-2fe2-4621-be44-cfe1325f3058';
export const KPI_VALUE_FIELD_UID = 'e65845c2-5613-4c33-abce-26120acea539';
export const KPI_UNIT_FIELD_UID = 'b912e541-134c-4af4-a953-52e7ee9be0e8';
export const KPI_CAPTURED_AT_FIELD_UID = '82e5ed0d-0f9c-483d-8c68-ed9cdf096307';

export enum KpiMetric {
  REVENUE_BOOKED = 'REVENUE_BOOKED',
  REVENUE_COLLECTED = 'REVENUE_COLLECTED',
  PIPELINE_VALUE = 'PIPELINE_VALUE',
  LEADS = 'LEADS',
  LEAD_TO_WON_PCT = 'LEAD_TO_WON_PCT',
  QUOTE_TO_WIN_PCT = 'QUOTE_TO_WIN_PCT',
  AVG_DEAL_SIZE = 'AVG_DEAL_SIZE',
  ON_TIME_HANDOVER_PCT = 'ON_TIME_HANDOVER_PCT',
  OVERDUE_RECEIVABLES = 'OVERDUE_RECEIVABLES',
  GROSS_MARGIN_PCT = 'GROSS_MARGIN_PCT',
}

export const KPI_METRIC_OPTIONS: SelectOption[] = [
  { id: 'bcd689b9-142a-4773-8f0c-133c244e09ff', value: KpiMetric.REVENUE_BOOKED, label: 'Revenue booked', position: 0, color: 'green' },
  { id: '8e3cd6a6-55e4-4437-b6e8-bb5f4e1e314f', value: KpiMetric.REVENUE_COLLECTED, label: 'Revenue collected', position: 1, color: 'jade' },
  { id: '8fe1fd2a-214b-408f-99a7-fa2688dbaf0a', value: KpiMetric.PIPELINE_VALUE, label: 'Pipeline value', position: 2, color: 'blue' },
  { id: 'a482521e-685e-4887-93a1-0d28d4e319b8', value: KpiMetric.LEADS, label: 'Leads', position: 3, color: 'orange' },
  { id: '53dee6d8-3a12-4bf0-ac2c-0bcd8011dc18', value: KpiMetric.LEAD_TO_WON_PCT, label: 'Lead → Won %', position: 4, color: 'sky' },
  { id: 'ffb89489-07cb-4be5-8fef-1430c769e69c', value: KpiMetric.QUOTE_TO_WIN_PCT, label: 'Quote-to-win %', position: 5, color: 'cyan' },
  { id: 'eec77a0b-7e82-4479-93df-1a90a214442f', value: KpiMetric.AVG_DEAL_SIZE, label: 'Average deal size', position: 6, color: 'purple' },
  { id: '496a769c-4bab-4b18-b239-b733a2f46103', value: KpiMetric.ON_TIME_HANDOVER_PCT, label: 'On-time handover %', position: 7, color: 'violet' },
  { id: 'f08ad7b1-bbbf-4053-8d12-a55b3a8ca4cb', value: KpiMetric.OVERDUE_RECEIVABLES, label: 'Overdue receivables', position: 8, color: 'red' },
  { id: '6ce29670-ca29-40e6-8c1a-c966ffc7f4e3', value: KpiMetric.GROSS_MARGIN_PCT, label: 'Gross margin %', position: 9, color: 'amber' },
];

export const KPI_UNIT_OPTIONS: SelectOption[] = [
  { id: '1caf3be7-a871-42fd-98c7-ee8436f848c7', value: MetricUnit.INR, label: 'INR (₹)', position: 0, color: 'green' },
  { id: 'b41580fa-2e5a-4d70-9f47-e60a257a2806', value: MetricUnit.COUNT, label: 'Count', position: 1, color: 'blue' },
  { id: '17872a58-1f98-4cb9-85bc-73a12d8442fc', value: MetricUnit.PERCENT, label: 'Percent (%)', position: 2, color: 'orange' },
];

/* ----------------------------------------------------------------------------
 * Ad Spend (new object) — monthly spend by channel.
 * -------------------------------------------------------------------------- */
export const AD_SPEND_OBJECT_UID = '0cb08620-663c-4971-ab5c-680e73fe2685';
export const AD_NAME_FIELD_UID = 'e2a364c8-602d-4a9d-b8ec-f9fe8a46b629';
export const AD_CHANNEL_FIELD_UID = '52e45c5d-aa0f-46d9-b32c-276f6a3d5db0';
export const AD_MONTH_FIELD_UID = 'df4fe677-788b-40ca-94ec-f5fb54edb323';
export const AD_FY_FIELD_UID = 'b4b9e845-3e97-499e-892d-a3dec265306a';
export const AD_AMOUNT_FIELD_UID = 'ebee2c03-8e79-4e49-9574-ef8c806a4ff0';
export const AD_NOTES_FIELD_UID = '176f6058-3bd7-4322-b8d7-122d3ad04a90';

export enum AdChannel {
  INSTAGRAM_FACEBOOK = 'INSTAGRAM_FACEBOOK',
  GOOGLE_ADS = 'GOOGLE_ADS',
  NOBROKER_HOUSING = 'NOBROKER_HOUSING',
  FLYERS = 'FLYERS',
  REFERRAL = 'REFERRAL',
  OTHER = 'OTHER',
}

export const AD_CHANNEL_OPTIONS: SelectOption[] = [
  { id: '6bdffb68-4881-4164-b810-c0c4dde600ca', value: AdChannel.INSTAGRAM_FACEBOOK, label: 'Instagram / Facebook', position: 0, color: 'pink' },
  { id: '9c138495-1fd3-4227-85a4-bff9f8652d76', value: AdChannel.GOOGLE_ADS, label: 'Google Ads', position: 1, color: 'blue' },
  { id: '7280de65-b966-48e2-ad2d-59f0cb5ce016', value: AdChannel.NOBROKER_HOUSING, label: 'NoBroker / Housing', position: 2, color: 'orange' },
  { id: 'f88e6c8c-8a2d-412b-8e42-e107eced2e71', value: AdChannel.FLYERS, label: 'Flyers / gated communities', position: 3, color: 'brown' },
  { id: 'a76fad1f-099c-4f2a-bccb-ec19fb3be2c5', value: AdChannel.REFERRAL, label: 'Referral / word of mouth', position: 4, color: 'green' },
  { id: 'a01374b5-8638-417c-a722-06c318ab74d9', value: AdChannel.OTHER, label: 'Other', position: 5, color: 'gray' },
];

/* Nav items */
export const GOAL_NAV_UID = 'b159d0c7-9201-4a85-b387-a78c12c13743';
export const KPI_SNAPSHOT_NAV_UID = 'bf8c7176-50ba-4203-9e04-514184506d32';
export const AD_SPEND_NAV_UID = '8a16ec7c-b669-46fb-bf11-e46822c30e68';
