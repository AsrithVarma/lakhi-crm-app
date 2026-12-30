/**
 * M5 — Daily KPI engine (cron).
 *
 * Turns live Opportunity/Quote records into the M5 reporting objects:
 *   - upserts one KPI Snapshot per KPI for the current month (Option A: one
 *     point per metric per month, so trends stay bounded and idempotent), and
 *   - writes each current-FY Goal's actual (annual goals from the FY window,
 *     quarter goals from the current quarter).
 *
 * Scope-aware: the 3 M3 finance KPIs compute to null and are skipped (no fake
 * zeros) until M3 lands. Only the current FY's annual + current-quarter goals
 * are rolled up; past periods are left as captured (forward-looking — pre-engine
 * wins have no wonAt). Idempotent; one bad write never aborts the sweep.
 *
 * Runs with the application role (see src/default-role.ts): reads Opportunity/
 * Quote/Goal, writes Goal + KPI Snapshot — all granted there.
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { CronPayload } from 'twenty-sdk/logic-function';

import { KPI_DAILY_LOGIC_FUNCTION_UID } from 'src/constants/m5-automation-identifiers';
import { KpiMetric, KPI_METRIC_OPTIONS } from 'src/constants/m5-identifiers';
import {
  computeKpis,
  financialYearOf,
  fyPeriod,
  goalActual,
  monthPeriod,
  quarterKeyOf,
  quarterPeriod,
} from 'src/logic-functions/lib/kpi-engine';
import {
  getGoals,
  getOpportunitiesForKpis,
  getQuotesForKpis,
  updateGoalActual,
  upsertKpiSnapshot,
} from 'src/logic-functions/lib/kpi-client';
import { appClient } from 'src/logic-functions/lib/twenty-client';

const KPI_METRIC_VALUES = new Set<string>(Object.values(KpiMetric));
const KPI_LABEL = new Map<string, string>(KPI_METRIC_OPTIONS.map((o) => [o.value, o.label]));

export default defineLogicFunction({
  universalIdentifier: KPI_DAILY_LOGIC_FUNCTION_UID,
  name: 'kpi-daily',
  description:
    'Daily: compute KPIs from live records — upsert monthly KPI Snapshots and roll up current-FY Goal actuals.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '0 2 * * *' }, // 02:00 daily
  handler: async (_event: CronPayload) => {
    const client = appClient();
    const now = new Date().toISOString();

    const [opps, quotes, goals] = await Promise.all([
      getOpportunitiesForKpis(client),
      getQuotesForKpis(client),
      getGoals(client),
    ]);

    const monthP = monthPeriod(now);
    const quarterP = quarterPeriod(now);
    const fyP = fyPeriod(now);
    const currentFy = financialYearOf(now);
    const currentQuarter = quarterKeyOf(now); // "Q1".."Q4"

    const monthResults = computeKpis({ opps, quotes, now }, monthP);
    const quarterResults = computeKpis({ opps, quotes, now }, quarterP);
    const fyResults = computeKpis({ opps, quotes, now }, fyP);

    // 1) Monthly KPI Snapshots — one per KPI-metric with a non-null value.
    let created = 0;
    let updated = 0;
    for (const r of monthResults) {
      if (!KPI_METRIC_VALUES.has(r.metric) || r.value == null) continue;
      const label = KPI_LABEL.get(r.metric) ?? r.metric;
      try {
        const outcome = await upsertKpiSnapshot(client, {
          metric: r.metric,
          unit: r.unit,
          periodLabel: monthP.label,
          periodStart: monthP.start,
          value: r.value,
          name: `${label} — ${monthP.label}`,
        });
        if (outcome === 'created') created += 1;
        else updated += 1;
      } catch (err) {
        console.error('[kpi-daily] snapshot error for', r.metric, err instanceof Error ? err.message : String(err));
      }
    }

    // 2) Goal actuals — current FY only; annual from FY window, quarter goals
    //    from the current quarter. Other periods left untouched (see goalActual).
    const ctx = { currentFy, currentQuarter, fyResults, quarterResults };
    let goalsUpdated = 0;
    let currentFyGoals = 0;
    for (const g of goals) {
      if ((g.financialYear ?? '').trim() === currentFy) currentFyGoals += 1;
      const value = goalActual(g, ctx);
      if (value == null) continue;
      try {
        await updateGoalActual(client, g.id, value);
        goalsUpdated += 1;
      } catch (err) {
        console.error('[kpi-daily] goal error for', g.id, err instanceof Error ? err.message : String(err));
      }
    }
    // A current-FY goal set that produced no updates usually means a format
    // mismatch (e.g. financialYear not "2026-27") — surface it rather than
    // failing silently.
    if (currentFyGoals > 0 && goalsUpdated === 0) {
      console.warn(
        `[kpi-daily] ${currentFyGoals} goal(s) tagged FY ${currentFy} but none matched a computable metric/period — check Goal.financialYear/period/metric values.`,
      );
    }

    return {
      month: monthP.label,
      quarter: quarterP.label,
      fy: currentFy,
      opps: opps.length,
      quotes: quotes.length,
      snapshots: { created, updated },
      goals: goals.length,
      goalsUpdated,
    };
  },
});
