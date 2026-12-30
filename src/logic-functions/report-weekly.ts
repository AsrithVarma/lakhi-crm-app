/**
 * M5 — Weekly Owner Report (cron, Monday 03:00 IST-ish / server TZ).
 *
 * Composes the weekly digest (goals vs pace, pipeline, delayed/at-risk,
 * follow-ups due) from live records + the KPI engine and upserts one Report
 * Run for the week. Finance sections render an explicit "Pending M3" stub.
 *
 * Honours the Report Schedule (reportKind WEEKLY_OWNER): if a row exists and is
 * disabled, the run is a no-op. Idempotent — re-running updates the week's row
 * in place. Runs with the application role (see src/default-role.ts).
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { CronPayload } from 'twenty-sdk/logic-function';

import { REPORT_WEEKLY_LOGIC_FUNCTION_UID } from 'src/constants/m5-automation-identifiers';
import { ReportKind } from 'src/constants/m5-report-identifiers';
import { composeWeekly, reportEnabled } from 'src/logic-functions/lib/report-compose';
import {
  getFollowUpTasks,
  getGoalsForReport,
  getOpportunitiesForReport,
  getReportSchedule,
  upsertReportRun,
} from 'src/logic-functions/lib/report-client';
import { getQuotesForKpis } from 'src/logic-functions/lib/kpi-client';
import { appClient } from 'src/logic-functions/lib/twenty-client';

export default defineLogicFunction({
  universalIdentifier: REPORT_WEEKLY_LOGIC_FUNCTION_UID,
  name: 'report-weekly',
  description: 'Weekly (Mon): compose the Owner weekly digest from live records and store a Report Run.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '0 3 * * 1' }, // Monday 03:00
  handler: async (_event: CronPayload) => {
    const client = appClient();
    const now = new Date().toISOString();

    const schedule = await getReportSchedule(client, ReportKind.WEEKLY_OWNER);
    if (!reportEnabled(schedule)) return { skipped: 'disabled' };

    const [goals, opps, quotes, tasks] = await Promise.all([
      getGoalsForReport(client),
      getOpportunitiesForReport(client),
      getQuotesForKpis(client),
      getFollowUpTasks(client, now),
    ]);

    const composed = composeWeekly({ goals, opps, quotes, tasks }, now);

    try {
      const outcome = await upsertReportRun(client, {
        reportKind: ReportKind.WEEKLY_OWNER,
        periodLabel: composed.periodLabel,
        periodStart: composed.periodStart,
        generatedAt: now,
        summaryLine: composed.summaryLine,
        body: composed.body,
        name: `Weekly Owner Report — ${composed.periodLabel}`,
      });
      return { period: composed.periodLabel, opps: opps.length, tasks: tasks.length, outcome };
    } catch (err) {
      console.error('[report-weekly] upsert error', err instanceof Error ? err.message : String(err));
      return { period: composed.periodLabel, error: true };
    }
  },
});
