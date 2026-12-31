/**
 * Report composition (pure) — turns live rows into a Markdown report body.
 *
 * No I/O. Weekly digest here; monthly summary added in the same module. Numbers
 * reuse the KPI engine. Finance sections (receivables now, registers/GST in the
 * monthly report) render an explicit "Pending M3" stub — never fabricated.
 */

import { LAKHI_STAGE_OPTIONS, LakhiStage } from 'src/constants/m1-identifiers';
import { ProjectHealthStatus, PROJECT_HEALTH_STATUS_OPTIONS } from 'src/constants/m4-identifiers';
import { GOAL_METRIC_OPTIONS, KPI_METRIC_OPTIONS, GoalMetric, GoalPeriod, KpiMetric, MetricUnit } from 'src/constants/m5-identifiers';
import {
  computeKpis,
  financialYearOf,
  fyPeriod,
  inPeriod,
  monthPeriod,
  type OppRow,
  type Period,
  type QuoteRow,
  quarterKeyOf,
  quarterPeriod,
  weekPeriod,
} from 'src/logic-functions/lib/kpi-engine';

export type ReportGoal = {
  metric: string | null;
  period: string | null;
  financialYear: string | null;
  unit: string | null;
  targetValue: number | null;
  actualValue: number | null;
};

export type ReportOpp = OppRow & {
  name: string | null;
  healthStatus: string | null;
  callAttempts: number | null;
  firstCallDueAt: string | null;
};

export type FollowUpTask = { id: string; title: string | null; dueAt: string | null };

export type ComposedReport = { periodLabel: string; periodStart: string; summaryLine: string; body: string };

/** Follow-up reporting window (days): a task overdue or due within this many
 *  days is surfaced. Shared by the composer and the Task reader so the horizon
 *  is defined once. */
export const FOLLOWUP_WINDOW_DAYS = 7;

export const PENDING_M3 = '_Receivables: **Pending M3** (finance automations on hold)._';
export const PENDING_M3_REGISTERS = '_Sales & purchase registers, GST summary: **Pending M3** (finance automations on hold)._';

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const CLOSED_STAGES = new Set<string>([LakhiStage.WON, LakhiStage.EXECUTION, LakhiStage.HANDOVER, LakhiStage.LOST]);
const LEAD_STAGES = new Set<string>([LakhiStage.NEW_LEAD, LakhiStage.COLD_CALL]);
/** Active project stages (mirror M4's project-health sweep). Only these carry
 *  meaningful health/daysDelayed; a LOST deal keeps stale values, so the
 *  delayed/at-risk list is gated to these. */
const PROJECT_STAGES = new Set<string>([LakhiStage.WON, LakhiStage.EXECUTION, LakhiStage.HANDOVER]);
const GOAL_LABEL = new Map(GOAL_METRIC_OPTIONS.map((o) => [o.value, o.label]));
/** The operational KPIs the monthly report shows, in order. Finance metrics are
 *  deliberately excluded — they render as the "Pending M3" registers stub, not
 *  as null KPI lines mislabelled "Pending M3". */
const MONTHLY_KPI_ORDER: string[] = [
  KpiMetric.REVENUE_BOOKED,
  GoalMetric.PROJECTS_WON,
  KpiMetric.LEADS,
  KpiMetric.LEAD_TO_WON_PCT,
  KpiMetric.AVG_DEAL_SIZE,
  KpiMetric.ON_TIME_HANDOVER_PCT,
];
const METRIC_LABEL = new Map<string, string>([
  ...GOAL_METRIC_OPTIONS.map((o) => [o.value, o.label] as [string, string]),
  ...KPI_METRIC_OPTIONS.map((o) => [o.value, o.label] as [string, string]),
]);
const STAGE_LABEL = new Map(LAKHI_STAGE_OPTIONS.map((o) => [o.value, o.label]));
const HEALTH_LABEL = new Map(PROJECT_HEALTH_STATUS_OPTIONS.map((o) => [o.value, o.label]));

export function reportEnabled(schedule: { enabled: boolean | null } | null): boolean {
  if (!schedule) return true;
  return schedule.enabled !== false;
}

/** Fraction of `p` elapsed at `now`, clamped to [0,1]. */
export function elapsedFraction(p: Period, now: string): number {
  const s = Date.parse(p.start);
  const e = Date.parse(p.end);
  const n = Date.parse(now);
  if (!(e > s)) return 0;
  return Math.max(0, Math.min(1, (n - s) / (e - s)));
}

/** Indian-grouped rupee string, e.g. 800000 -> "₹8,00,000". */
function formatInr(n: number): string {
  const neg = n < 0 ? '-' : '';
  const s = Math.abs(Math.round(n)).toString();
  let grouped: string;
  if (s.length <= 3) {
    grouped = s;
  } else {
    const last3 = s.slice(-3);
    let rest = s.slice(0, -3);
    const parts: string[] = [];
    while (rest.length > 2) {
      parts.unshift(rest.slice(-2));
      rest = rest.slice(0, -2);
    }
    if (rest.length) parts.unshift(rest);
    grouped = `${parts.join(',')},${last3}`;
  }
  return `${neg}₹${grouped}`;
}

/** DD/MM/YYYY on the IST calendar. */
function formatDate(iso: string | null): string {
  if (!iso) return '—';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '—';
  const d = new Date(ms + IST_OFFSET_MS);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

function goalValue(unit: string | null, v: number | null): string {
  if (v == null) return '—';
  if (unit === MetricUnit.INR) return formatInr(v);
  if (unit === MetricUnit.PERCENT) return `${v}%`;
  return String(v);
}

/** One Markdown line per goal: rate/percent goals omit the pro-rated "expected". */
function goalLine(g: ReportGoal, now: string): string {
  const label = GOAL_LABEL.get(g.metric ?? '') ?? g.metric ?? 'Goal';
  const fmt = (v: number | null) => goalValue(g.unit, v);
  if (g.unit === MetricUnit.PERCENT) {
    return `- **${label}** — target ${fmt(g.targetValue)}, actual ${fmt(g.actualValue)}`;
  }
  const pacePeriod = (g.period ?? '') === GoalPeriod.ANNUAL ? fyPeriod(now) : quarterPeriod(now);
  const expected = g.targetValue == null ? null : Math.round(g.targetValue * elapsedFraction(pacePeriod, now));
  return `- **${label}** — target ${fmt(g.targetValue)}, expected ${fmt(expected)}, actual ${fmt(g.actualValue)}`;
}

function currentGoals(goals: ReportGoal[], now: string): ReportGoal[] {
  const fy = financialYearOf(now);
  const q = quarterKeyOf(now);
  return goals.filter(
    (g) => (g.financialYear ?? '').trim() === fy && ((g.period ?? '').trim() === GoalPeriod.ANNUAL || (g.period ?? '').trim() === q),
  );
}

export function composeWeekly(
  input: { goals: ReportGoal[]; opps: ReportOpp[]; quotes: QuoteRow[]; tasks: FollowUpTask[] },
  now: string,
): ComposedReport {
  const week = weekPeriod(now);
  const { goals, opps, tasks } = input;

  // Goals
  const goalLines = currentGoals(goals, now).map((g) => goalLine(g, now));

  // Pipeline (open opps, by stage)
  const open = opps.filter((o) => o.lakhiStage != null && !CLOSED_STAGES.has(o.lakhiStage));
  const pipelineTotal = open.reduce((s, o) => s + (o.quotedValueInr ?? 0), 0);
  const byStage = new Map<string, { count: number; sum: number }>();
  for (const o of open) {
    const k = o.lakhiStage as string;
    const e = byStage.get(k) ?? { count: 0, sum: 0 };
    e.count += 1;
    e.sum += o.quotedValueInr ?? 0;
    byStage.set(k, e);
  }
  const stageLines = [...byStage.entries()].map(
    ([stage, v]) => `  - ${STAGE_LABEL.get(stage) ?? stage}: ${v.count} · ${formatInr(v.sum)}`,
  );

  // Delayed / at-risk — only active-project-stage opps (a closed/LOST deal keeps
  // stale M4 health fields and must not linger here).
  const delayed = opps.filter(
    (o) =>
      o.lakhiStage != null &&
      PROJECT_STAGES.has(o.lakhiStage) &&
      (o.healthStatus === ProjectHealthStatus.AT_RISK || o.healthStatus === ProjectHealthStatus.DELAYED || (o.daysDelayed ?? 0) > 0),
  );
  const delayedLines = delayed.map(
    (o) => `- **${o.name ?? 'Unnamed project'}** — ${o.daysDelayed ?? 0} day(s) late (${HEALTH_LABEL.get(o.healthStatus ?? '') ?? o.healthStatus ?? 'unknown'})`,
  );

  // Follow-ups due: tasks overdue / due ≤7d, plus leads awaiting first call
  const horizon = Date.parse(now) + FOLLOWUP_WINDOW_DAYS * 24 * 3600 * 1000;
  const dueTasks = tasks.filter((t) => t.dueAt != null && Date.parse(t.dueAt) <= horizon);
  const taskLines = dueTasks.map((t) => `- ${t.title ?? 'Task'} (due ${formatDate(t.dueAt)})`);
  const leads = opps.filter(
    (o) =>
      o.lakhiStage != null &&
      LEAD_STAGES.has(o.lakhiStage) &&
      (o.callAttempts ?? 0) === 0 &&
      o.firstCallDueAt != null &&
      Date.parse(o.firstCallDueAt) < Date.parse(now),
  );
  const leadLines = leads.map((o) => `- Lead awaiting first call: **${o.name ?? 'Unnamed lead'}** (due ${formatDate(o.firstCallDueAt)})`);

  const body = [
    `# Weekly Owner Report — ${week.label}`,
    '',
    '## Goals (vs expected pace vs actual)',
    goalLines.length ? goalLines.join('\n') : '_None set._',
    '',
    '## Pipeline',
    open.length ? `**${formatInr(pipelineTotal)}** across ${open.length} open opportunities` : '_None._',
    ...stageLines,
    '',
    '## Delayed / at-risk projects',
    delayedLines.length ? delayedLines.join('\n') : '_None._',
    '',
    '## Follow-ups due',
    taskLines.length || leadLines.length ? [...taskLines, ...leadLines].join('\n') : '_None._',
    '',
    PENDING_M3,
  ].join('\n');

  const summaryLine = `${open.length} open opps · pipeline ${formatInr(pipelineTotal)}`;

  return { periodLabel: week.label, periodStart: week.start, summaryLine, body };
}

/** An instant inside the calendar month that just ended at `now` (IST). */
export function previousMonthAnchor(now: string): string {
  const monthStart = Date.parse(monthPeriod(now).start);
  return new Date(monthStart - 1).toISOString();
}

export function composeMonthly(
  input: { goals: ReportGoal[]; opps: ReportOpp[]; quotes: QuoteRow[] },
  now: string,
): ComposedReport {
  const anchor = previousMonthAnchor(now);
  const period = monthPeriod(anchor);
  const { goals, opps, quotes } = input;

  // KPIs recomputed live over the completed month (not a frozen snapshot), so a
  // win booked on the month's last day — after the daily 02:00 snapshot — counts.
  // Only the operational KPIs (MONTHLY_KPI_ORDER); a null one means "no activity
  // this month", never finance's "Pending M3". Point-in-time metrics (pipeline
  // value) and the duplicate on-time-handover goal key are intentionally omitted.
  const kpiByMetric = new Map(computeKpis({ opps, quotes, now }, period).map((k) => [k.metric as string, k]));
  const kpiLines = MONTHLY_KPI_ORDER.map((m) => {
    const label = METRIC_LABEL.get(m) ?? m;
    const k = kpiByMetric.get(m);
    return k && k.value != null
      ? `- ${label}: ${goalValue(k.unit, k.value)}`
      : `- ${label}: _no activity this month_`;
  });

  // Goal progress keyed to the reported month's FY + quarter; frozen, no pace.
  const fy = financialYearOf(anchor);
  const q = quarterKeyOf(anchor);
  const goalLines = goals
    .filter((g) => (g.financialYear ?? '').trim() === fy && ((g.period ?? '').trim() === GoalPeriod.ANNUAL || (g.period ?? '').trim() === q))
    .map((g) => {
      const label = GOAL_LABEL.get(g.metric ?? '') ?? g.metric ?? 'Goal';
      const tag = (g.period ?? '').trim() === GoalPeriod.ANNUAL ? 'Annual' : (g.period ?? '').trim();
      return `- **${label}** (${tag}) — target ${goalValue(g.unit, g.targetValue)}, actual ${goalValue(g.unit, g.actualValue)}`;
    });

  const wins = opps.filter((o) => o.wonAt != null && inPeriod(o.wonAt, period));
  const winLines = wins.map((o) => `- **${o.name ?? 'Unnamed project'}** — ${formatInr(o.wonValueInr ?? 0)} (won ${formatDate(o.wonAt)})`);

  const body = [
    `# Monthly Owner Report — ${period.label}`,
    '',
    '## KPIs (recomputed live for the month)',
    kpiLines.length ? kpiLines.join('\n') : '_None._',
    '',
    '## Goal progress',
    goalLines.length ? goalLines.join('\n') : '_None set._',
    '',
    '## Wins this month',
    winLines.length ? winLines.join('\n') : '_None._',
    '',
    PENDING_M3_REGISTERS,
  ].join('\n');

  const summaryLine = `${wins.length} win(s) · ${period.label}`;

  return { periodLabel: period.label, periodStart: period.start, summaryLine, body };
}
