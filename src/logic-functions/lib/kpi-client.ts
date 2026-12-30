/**
 * M5 KPI engine — Twenty API helpers (I/O).
 *
 * Same app-role contract as quote-client.ts: scalar reads only (no relation
 * sub-selects), money read via moneyToInr. Reads paginate by cursor because the
 * instance holds more opportunities than one page. Writes upsert a KPI Snapshot
 * per (metric, periodLabel) and set a Goal's actual.
 */

import type { appClient } from 'src/logic-functions/lib/twenty-client';
import { moneyToInr } from 'src/logic-functions/lib/quote-client';
import type { OppRow, QuoteRow } from 'src/logic-functions/lib/kpi-engine';

type GenqlClient = ReturnType<typeof appClient>;

export type GoalRow = {
  id: string;
  metric: string | null;
  financialYear: string | null;
  period: string | null;
};

/** Read every node of a connection, following cursors (scalar node only). */
async function pageAll(
  client: GenqlClient,
  root: 'opportunities' | 'quotes' | 'goals',
  node: Record<string, unknown>,
): Promise<any[]> {
  const out: any[] = [];
  let after: string | null = null;
  for (let page = 0; page < 500; page += 1) {
    const args: Record<string, unknown> = { first: 200 };
    if (after) args.after = after;
    const request: any = {
      [root]: {
        __args: args,
        edges: { node, cursor: true },
        pageInfo: { hasNextPage: true, endCursor: true },
      },
    };
    const res: any = await client.query(request);
    const conn = res?.[root];
    for (const e of conn?.edges ?? []) {
      if (e?.node) out.push(e.node);
    }
    if (!conn?.pageInfo?.hasNextPage) break;
    after = conn?.pageInfo?.endCursor ?? null;
    if (!after) break;
  }
  return out;
}

/** All opportunities as engine OppRows (money converted to INR). */
export async function getOpportunitiesForKpis(client: GenqlClient): Promise<OppRow[]> {
  const nodes = await pageAll(client, 'opportunities', {
    id: true,
    lakhiStage: true,
    wonValue: { amountMicros: true, currencyCode: true },
    quotedValue: { amountMicros: true, currencyCode: true },
    createdAt: true,
    wonAt: true,
    plannedHandoverDate: true,
    daysDelayed: true,
    percentComplete: true,
  });
  return nodes
    .filter((n) => n?.id)
    .map((n) => ({
      id: String(n.id),
      lakhiStage: n.lakhiStage ?? null,
      wonValueInr: moneyToInr(n.wonValue),
      quotedValueInr: moneyToInr(n.quotedValue),
      createdAt: n.createdAt ?? null,
      wonAt: n.wonAt ?? null,
      plannedHandoverDate: n.plannedHandoverDate ?? null,
      daysDelayed: n.daysDelayed ?? null,
      percentComplete: n.percentComplete ?? null,
    }));
}

/** All quotes as engine QuoteRows. */
export async function getQuotesForKpis(client: GenqlClient): Promise<QuoteRow[]> {
  const nodes = await pageAll(client, 'quotes', {
    id: true,
    opportunityId: true,
    createdAt: true,
  });
  return nodes
    .filter((n) => n?.id)
    .map((n) => ({
      id: String(n.id),
      opportunityId: n.opportunityId ?? null,
      createdAt: n.createdAt ?? null,
    }));
}

/** All goals (the targets the engine fills actuals for). */
export async function getGoals(client: GenqlClient): Promise<GoalRow[]> {
  const nodes = await pageAll(client, 'goals', {
    id: true,
    metric: true,
    financialYear: true,
    period: true,
  });
  return nodes
    .filter((n) => n?.id)
    .map((n) => ({
      id: String(n.id),
      metric: n.metric ?? null,
      financialYear: n.financialYear ?? null,
      period: n.period ?? null,
    }));
}

export type SnapshotUpsert = {
  metric: string;
  unit: string;
  periodLabel: string;
  periodStart: string;
  value: number;
  name: string;
};

/**
 * Upsert one KPI Snapshot keyed by (kpiMetric, periodLabel): update the existing
 * row in place, else create it. Keeps one point per metric per period (Option A).
 */
export async function upsertKpiSnapshot(
  client: GenqlClient,
  s: SnapshotUpsert,
): Promise<'created' | 'updated'> {
  const capturedAt = new Date().toISOString();
  const found: any = await client.query({
    kpiSnapshots: {
      __args: { filter: { kpiMetric: { eq: s.metric }, periodLabel: { eq: s.periodLabel } }, first: 1 },
      edges: { node: { id: true } },
    },
  });
  const existingId = found?.kpiSnapshots?.edges?.[0]?.node?.id;
  if (existingId) {
    await client.mutation({
      updateKpiSnapshot: {
        __args: {
          id: String(existingId),
          data: {
            name: s.name,
            periodStart: s.periodStart,
            value: s.value,
            unit: s.unit,
            capturedAt,
          },
        },
        id: true,
      },
    });
    return 'updated';
  }
  await client.mutation({
    createKpiSnapshot: {
      __args: {
        data: {
          name: s.name,
          kpiMetric: s.metric,
          periodLabel: s.periodLabel,
          periodStart: s.periodStart,
          value: s.value,
          unit: s.unit,
          capturedAt,
        },
      },
      id: true,
    },
  });
  return 'created';
}

/** Set a Goal's rolled-up actual value. */
export async function updateGoalActual(client: GenqlClient, goalId: string, value: number): Promise<void> {
  await client.mutation({
    updateGoal: { __args: { id: goalId, data: { actualValue: value } }, id: true },
  });
}
