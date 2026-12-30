/**
 * M5 report engine — Twenty API helpers (I/O).
 *
 * Same app-role contract as kpi-client.ts: scalar reads only (no relation
 * sub-selects), money via moneyToInr, cursor pagination via the shared pageAll.
 * Reads gather the live rows the composer needs; the write upserts one Report
 * Run per (reportKind, periodLabel) so a re-run updates in place.
 */

import type { ReportKind } from 'src/constants/m5-report-identifiers';
import { moneyToInr } from 'src/logic-functions/lib/quote-client';
import { pageAll } from 'src/logic-functions/lib/kpi-client';
import { FOLLOWUP_WINDOW_DAYS, type FollowUpTask, type ReportGoal, type ReportOpp } from 'src/logic-functions/lib/report-compose';
import type { appClient } from 'src/logic-functions/lib/twenty-client';

type GenqlClient = ReturnType<typeof appClient>;

/** Opportunities as ReportOpps — KPI fields plus name/health/call fields. */
export async function getOpportunitiesForReport(client: GenqlClient): Promise<ReportOpp[]> {
  const nodes = await pageAll(client, 'opportunities', {
    id: true,
    name: true,
    lakhiStage: true,
    wonValue: { amountMicros: true, currencyCode: true },
    quotedValue: { amountMicros: true, currencyCode: true },
    createdAt: true,
    wonAt: true,
    plannedHandoverDate: true,
    daysDelayed: true,
    percentComplete: true,
    healthStatus: true,
    callAttempts: true,
    firstCallDueAt: true,
  });
  return nodes
    .filter((n) => n?.id)
    .map((n) => ({
      id: String(n.id),
      name: n.name ?? null,
      lakhiStage: n.lakhiStage ?? null,
      wonValueInr: moneyToInr(n.wonValue),
      quotedValueInr: moneyToInr(n.quotedValue),
      createdAt: n.createdAt ?? null,
      wonAt: n.wonAt ?? null,
      plannedHandoverDate: n.plannedHandoverDate ?? null,
      daysDelayed: n.daysDelayed ?? null,
      percentComplete: n.percentComplete ?? null,
      healthStatus: n.healthStatus ?? null,
      callAttempts: n.callAttempts ?? null,
      firstCallDueAt: n.firstCallDueAt ?? null,
    }));
}

/** Goals as ReportGoals (target + actual + unit for the report lines). */
export async function getGoalsForReport(client: GenqlClient): Promise<ReportGoal[]> {
  const nodes = await pageAll(client, 'goals', {
    id: true,
    metric: true,
    financialYear: true,
    period: true,
    unit: true,
    targetValue: true,
    actualValue: true,
  });
  return nodes
    .filter((n) => n?.id)
    .map((n) => ({
      metric: n.metric ?? null,
      financialYear: n.financialYear ?? null,
      period: n.period ?? null,
      unit: n.unit ?? null,
      targetValue: n.targetValue ?? null,
      actualValue: n.actualValue ?? null,
    }));
}

/** Open standard Tasks due on or before now+7d (overdue included). */
export async function getFollowUpTasks(client: GenqlClient, now: string): Promise<FollowUpTask[]> {
  const horizon = Date.parse(now) + FOLLOWUP_WINDOW_DAYS * 24 * 3600 * 1000;
  const nodes = await pageAll(client, 'tasks', {
    id: true,
    title: true,
    dueAt: true,
    status: true,
  });
  return nodes
    .filter((n) => n?.id && n.status !== 'DONE' && n.dueAt != null && Date.parse(n.dueAt) <= horizon)
    .map((n) => ({ id: String(n.id), title: n.title ?? null, dueAt: n.dueAt ?? null }));
}

/** The Report Schedule row for a kind, or null if none exists (defaults on). */
export async function getReportSchedule(
  client: GenqlClient,
  kind: ReportKind,
): Promise<{ enabled: boolean | null } | null> {
  const res: any = await client.query({
    reportSchedules: {
      __args: { filter: { reportKind: { eq: kind } }, first: 1 },
      edges: { node: { enabled: true } },
    },
  });
  const node = res?.reportSchedules?.edges?.[0]?.node;
  if (!node) return null;
  return { enabled: node.enabled ?? null };
}

/** Upsert one Report Run keyed by (reportKind, periodLabel): update else create. */
export async function upsertReportRun(
  client: GenqlClient,
  r: {
    reportKind: string;
    periodLabel: string;
    periodStart: string;
    generatedAt: string;
    summaryLine: string;
    body: string;
    name: string;
  },
): Promise<'created' | 'updated'> {
  const found: any = await client.query({
    reportRuns: {
      __args: { filter: { reportKind: { eq: r.reportKind }, periodLabel: { eq: r.periodLabel } }, first: 1 },
      edges: { node: { id: true } },
    },
  });
  const existingId = found?.reportRuns?.edges?.[0]?.node?.id;
  const data = {
    name: r.name,
    periodLabel: r.periodLabel,
    periodStart: r.periodStart,
    generatedAt: r.generatedAt,
    summaryLine: r.summaryLine,
    body: r.body,
  };
  if (existingId) {
    await client.mutation({
      updateReportRun: { __args: { id: String(existingId), data }, id: true },
    });
    return 'updated';
  }
  await client.mutation({
    createReportRun: { __args: { data: { ...data, reportKind: r.reportKind } }, id: true },
  });
  return 'created';
}
