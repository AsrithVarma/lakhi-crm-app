/**
 * M5 KPI engine (pure) — FY/period date math + KPI computation.
 *
 * All windowing is done on the IST calendar (the instance runs in IST) and the
 * Indian financial year (Apr-Mar; Q1 Apr-Jun, Q2 Jul-Sep, Q3 Oct-Dec festive,
 * Q4 Jan-Mar). Period bounds are half-open [start, end) and expressed as UTC
 * (Z) ISO strings — the UTC instant of the IST wall-clock boundary. No I/O.
 */

import { LakhiStage } from 'src/constants/m1-identifiers';
import { GoalMetric, GoalPeriod, KpiMetric, MetricUnit } from 'src/constants/m5-identifiers';

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export type Period = { label: string; start: string; end: string };

/** IST calendar parts (month is 0-based) for the instant `iso`. */
function istParts(iso: string): { y: number; m: number; day: number } {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) throw new Error(`kpi-engine: invalid date ${iso}`);
  const d = new Date(ms + IST_OFFSET_MS);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), day: d.getUTCDate() };
}

/** UTC-Z ISO string for IST wall-clock midnight of (y, m0, day). */
function istMidnightIso(y: number, m0: number, day: number): string {
  return new Date(Date.UTC(y, m0, day) - IST_OFFSET_MS).toISOString();
}

/** FY start calendar year for IST month m0 (April = index 3). */
function fyStartYear(y: number, m0: number): number {
  return m0 >= 3 ? y : y - 1;
}

/** Indian FY label, e.g. "2026-27", for the instant `iso`. */
export function financialYearOf(iso: string): string {
  const { y, m } = istParts(iso);
  const s = fyStartYear(y, m);
  return `${s}-${String(s + 1).slice(2)}`;
}

/** The FY period [Apr 1, next Apr 1) containing `iso`. */
export function fyPeriod(iso: string): Period {
  const { y, m } = istParts(iso);
  const s = fyStartYear(y, m);
  return {
    label: `${s}-${String(s + 1).slice(2)}`,
    start: istMidnightIso(s, 3, 1),
    end: istMidnightIso(s + 1, 3, 1),
  };
}

/** FY quarter info for IST (y, m0): quarter number + its start year/month. */
function quarterInfo(y: number, m: number, s: number): { q: number; startYear: number; startM0: number } {
  if (m >= 3 && m <= 5) return { q: 1, startYear: s, startM0: 3 };
  if (m >= 6 && m <= 8) return { q: 2, startYear: s, startM0: 6 };
  if (m >= 9 && m <= 11) return { q: 3, startYear: s, startM0: 9 };
  return { q: 4, startYear: s + 1, startM0: 0 }; // Jan-Mar of the next calendar year
}

/** The FY quarter period containing `iso`, label e.g. "FY26-27 Q3". */
export function quarterPeriod(iso: string): Period {
  const { y, m } = istParts(iso);
  const s = fyStartYear(y, m);
  const { q, startYear, startM0 } = quarterInfo(y, m, s);
  const fyShort = `FY${String(s).slice(2)}-${String(s + 1).slice(2)}`;
  return {
    label: `${fyShort} Q${q}`,
    start: istMidnightIso(startYear, startM0, 1),
    end: istMidnightIso(startYear, startM0 + 3, 1),
  };
}

/** FY quarter token for `iso`, e.g. "Q3" (matches GoalPeriod Q1..Q4). */
export function quarterKeyOf(iso: string): string {
  const { y, m } = istParts(iso);
  return `Q${quarterInfo(y, m, fyStartYear(y, m)).q}`;
}

/** The calendar-month period containing `iso`, label e.g. "Dec 2026". */
export function monthPeriod(iso: string): Period {
  const { y, m } = istParts(iso);
  return {
    label: `${MONTHS[m]} ${y}`,
    start: istMidnightIso(y, m, 1),
    end: istMidnightIso(y, m + 1, 1),
  };
}

/** The Mon-Sun IST week containing `iso`, label e.g. "Week of 28 Dec 2026". */
export function weekPeriod(iso: string): Period {
  const { y, m, day } = istParts(iso);
  // getUTCDay: 0=Sun..6=Sat; convert to Mon=0..Sun=6.
  const dow = new Date(Date.UTC(y, m, day)).getUTCDay();
  const mondayOffset = (dow + 6) % 7;
  const start = istMidnightIso(y, m, day - mondayOffset);
  const end = istMidnightIso(y, m, day - mondayOffset + 7);
  const mon = istParts(start);
  return {
    label: `Week of ${mon.day} ${MONTHS[mon.m]} ${mon.y}`,
    start,
    end,
  };
}

/** True when `iso` is a valid instant within [p.start, p.end). Null -> false. */
export function inPeriod(iso: string | null, p: Period): boolean {
  if (!iso) return false;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return false;
  return ms >= Date.parse(p.start) && ms < Date.parse(p.end);
}

/* ----------------------------------------------------------------------------
 * KPI computation (pure)
 * -------------------------------------------------------------------------- */

/** A metric key is either a KPI Snapshot metric or a Goal metric. */
export type MetricKey = KpiMetric | GoalMetric;

/** Scalar fields of an Opportunity the engine needs (money already in INR). */
export type OppRow = {
  id: string;
  lakhiStage: string | null;
  wonValueInr: number | null;
  quotedValueInr: number | null;
  createdAt: string | null;
  wonAt: string | null;
  plannedHandoverDate: string | null;
  daysDelayed: number | null;
  percentComplete: number | null;
};

/** Scalar fields of a Quote the engine needs. */
export type QuoteRow = {
  id: string;
  opportunityId: string | null;
  createdAt: string | null;
};

export type KpiResult = { metric: MetricKey; unit: MetricUnit; value: number | null };

/** Stages that are no longer open pipeline. */
const CLOSED_STAGES = new Set<string>([
  LakhiStage.WON,
  LakhiStage.EXECUTION,
  LakhiStage.HANDOVER,
  LakhiStage.LOST,
]);

const roundInr = (n: number): number => Math.round(n);
const roundPct = (n: number): number => Math.round(n * 10) / 10;

/**
 * Compute every currently-available KPI for `period`. Revenue/wins window by
 * `wonAt`, leads by `createdAt`, pipeline is point-in-time over open opps.
 * M3 finance metrics (revenue collected, overdue receivables, gross margin %)
 * return `null`. Results are keyed by MetricKey so both the KPI-snapshot writer
 * (KpiMetric keys) and the goal-actual writer (GoalMetric keys) can read them.
 */
export function computeKpis(
  input: { opps: OppRow[]; quotes: QuoteRow[]; now: string },
  period: Period,
): KpiResult[] {
  const { opps, quotes } = input;

  const wonInPeriod = opps.filter((o) => inPeriod(o.wonAt, period));
  const revenueBooked = roundInr(wonInPeriod.reduce((s, o) => s + (o.wonValueInr ?? 0), 0));
  const projectsWon = wonInPeriod.length;
  const avgDeal = projectsWon > 0 ? roundInr(revenueBooked / projectsWon) : 0;

  const leads = opps.filter((o) => inPeriod(o.createdAt, period)).length;
  const leadToWon = leads > 0 ? roundPct((projectsWon / leads) * 100) : 0;

  const pipeline = roundInr(
    opps
      .filter((o) => o.lakhiStage != null && !CLOSED_STAGES.has(o.lakhiStage))
      .reduce((s, o) => s + (o.quotedValueInr ?? 0), 0),
  );

  const quotedOpps = new Set(
    quotes
      .filter((q) => q.opportunityId != null && inPeriod(q.createdAt, period))
      .map((q) => q.opportunityId as string),
  );
  const quoteToWin =
    quotedOpps.size > 0 ? roundPct((projectsWon / quotedOpps.size) * 100) : null;

  const dueHandovers = opps.filter(
    (o) =>
      inPeriod(o.plannedHandoverDate, period) &&
      (o.lakhiStage === LakhiStage.HANDOVER || o.percentComplete === 100),
  );
  const onTimeHandover =
    dueHandovers.length > 0
      ? roundPct(
          (dueHandovers.filter((o) => o.daysDelayed != null && o.daysDelayed <= 0).length /
            dueHandovers.length) *
            100,
        )
      : null;

  return [
    { metric: KpiMetric.REVENUE_BOOKED, unit: MetricUnit.INR, value: revenueBooked },
    { metric: GoalMetric.PROJECTS_WON, unit: MetricUnit.COUNT, value: projectsWon },
    { metric: KpiMetric.AVG_DEAL_SIZE, unit: MetricUnit.INR, value: avgDeal },
    { metric: KpiMetric.LEADS, unit: MetricUnit.COUNT, value: leads },
    { metric: KpiMetric.LEAD_TO_WON_PCT, unit: MetricUnit.PERCENT, value: leadToWon },
    { metric: KpiMetric.PIPELINE_VALUE, unit: MetricUnit.INR, value: pipeline },
    { metric: KpiMetric.QUOTE_TO_WIN_PCT, unit: MetricUnit.PERCENT, value: quoteToWin },
    { metric: KpiMetric.ON_TIME_HANDOVER_PCT, unit: MetricUnit.PERCENT, value: onTimeHandover },
    // Goal-only key mirrors the on-time handover percentage.
    { metric: GoalMetric.ON_TIME_HANDOVERS, unit: MetricUnit.PERCENT, value: onTimeHandover },
    // Deferred to M3 — left null, never zeroed.
    { metric: KpiMetric.REVENUE_COLLECTED, unit: MetricUnit.INR, value: null },
    { metric: KpiMetric.OVERDUE_RECEIVABLES, unit: MetricUnit.INR, value: null },
    { metric: KpiMetric.GROSS_MARGIN_PCT, unit: MetricUnit.PERCENT, value: null },
  ];
}

export type GoalActualContext = {
  currentFy: string;
  currentQuarter: string; // "Q1".."Q4"
  fyResults: KpiResult[];
  quarterResults: KpiResult[];
};

/**
 * The actual value to write for a Goal, or null to leave it untouched. Only the
 * current FY's annual goal (from the FY window) and the current quarter's goals
 * (from the quarter window) are rolled up; other periods return null. FY/period
 * strings are trimmed before matching (Goal.financialYear is free text).
 */
export function goalActual(
  goal: { metric: string | null; financialYear: string | null; period: string | null },
  ctx: GoalActualContext,
): number | null {
  if ((goal.financialYear ?? '').trim() !== ctx.currentFy) return null;
  const period = (goal.period ?? '').trim();
  let results: KpiResult[] | null = null;
  if (period === GoalPeriod.ANNUAL) results = ctx.fyResults;
  else if (period === ctx.currentQuarter) results = ctx.quarterResults;
  if (!results) return null;
  const hit = results.find((x) => x.metric === goal.metric);
  return hit?.value ?? null;
}
