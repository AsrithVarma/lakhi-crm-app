/**
 * M5 — Monthly Owner Report (cron, 1st of the month 03:00).
 *
 * Composes the month-just-ended summary — KPIs recomputed live over the
 * completed month (not a frozen snapshot), goal progress for that month's
 * FY/quarter, and the month's wins — and upserts one Report Run. Finance
 * registers/GST render an explicit "Pending M3" stub.
 *
 * Honours the Report Schedule (reportKind MONTHLY_OWNER): a disabled row makes
 * the run a no-op. Idempotent — re-running updates the month's row in place.
 * Runs with the application role (see src/default-role.ts).
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { CronPayload } from 'twenty-sdk/logic-function';

import { REPORT_MONTHLY_LOGIC_FUNCTION_UID } from 'src/constants/m5-automation-identifiers';
import { ReportKind } from 'src/constants/m5-report-identifiers';
import { composeMonthly, reportEnabled } from 'src/logic-functions/lib/report-compose';
import {
  getGoalsForReport,
  getOpportunitiesForReport,
  getReportSchedule,
  upsertReportRun,
} from 'src/logic-functions/lib/report-client';
import { getQuotesForKpis } from 'src/logic-functions/lib/kpi-client';
import { appClient } from 'src/logic-functions/lib/twenty-client';

export default defineLogicFunction({
  universalIdentifier: REPORT_MONTHLY_LOGIC_FUNCTION_UID,
  name: 'report-monthly',
  description: 'Monthly (1st): compose the Owner summary of the month just ended and store a Report Run.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '0 3 1 * *' }, // 1st of month 03:00
  handler: async (_event: CronPayload) => {
    const client = appClient();
    const now = new Date().toISOString();

    const schedule = await getReportSchedule(client, ReportKind.MONTHLY_OWNER);
    if (!reportEnabled(schedule)) return { skipped: 'disabled' };

    const [goals, opps, quotes] = await Promise.all([
      getGoalsForReport(client),
      getOpportunitiesForReport(client),
      getQuotesForKpis(client),
    ]);

    const composed = composeMonthly({ goals, opps, quotes }, now);

    try {
      const outcome = await upsertReportRun(client, {
        reportKind: ReportKind.MONTHLY_OWNER,
        periodLabel: composed.periodLabel,
        periodStart: composed.periodStart,
        generatedAt: now,
        summaryLine: composed.summaryLine,
        body: composed.body,
        name: `Monthly Owner Report — ${composed.periodLabel}`,
      });
      return { period: composed.periodLabel, opps: opps.length, outcome };
    } catch (err) {
      console.error('[report-monthly] upsert error', err instanceof Error ? err.message : String(err));
      return { period: composed.periodLabel, error: true };
    }
  },
});
