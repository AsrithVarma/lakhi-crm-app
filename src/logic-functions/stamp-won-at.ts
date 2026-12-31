/**
 * M5 — Stamp Opportunity.wonAt on any win.
 *
 * quote-accepted stamps wonAt when a quote is accepted, but a deal can also be
 * won by dragging its pipeline stage straight to Won/Execution/Handover. Without
 * a wonAt those wins are invisible to the KPI engine (revenue booked / projects
 * won window by wonAt), so this covers every win path. Idempotent: it stamps
 * once and never overwrites an existing wonAt, so its own write (and any later
 * edit) no-ops. Runs with the application role (see src/default-role.ts).
 */

import { defineLogicFunction, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordUpdateEvent } from 'twenty-sdk/logic-function';

import { STAMP_WON_AT_LOGIC_FUNCTION_UID } from 'src/constants/m5-automation-identifiers';
import { shouldStampWonAt } from 'src/logic-functions/lib/won-stamp';
import { appClient, updateOpportunity } from 'src/logic-functions/lib/twenty-client';

type OpportunityUpdated = { id?: string; lakhiStage?: string | null };

export default defineLogicFunction({
  universalIdentifier: STAMP_WON_AT_LOGIC_FUNCTION_UID,
  name: 'stamp-won-at',
  description:
    'On an Opportunity reaching Won/Execution/Handover: stamp wonAt once so KPIs attribute the win to its period, however it was won.',
  timeoutSeconds: 30,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    action: 'updated',
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordUpdateEvent<OpportunityUpdated>>) => {
    const after = event.properties?.after;
    const opportunityId = event.recordId ?? after?.id;
    if (!opportunityId) return { skipped: 'no opportunity id' };

    try {
      const client = appClient();
      const res: any = await client.query({
        opportunities: {
          __args: { filter: { id: { eq: opportunityId } }, first: 1 },
          edges: { node: { id: true, lakhiStage: true, wonAt: true } },
        },
      });
      const node = res?.opportunities?.edges?.[0]?.node;
      if (!node?.id) return { skipped: 'opportunity not found' };

      const stage = node.lakhiStage ?? after?.lakhiStage ?? null;
      const wonAt = node.wonAt ?? null;
      if (!shouldStampWonAt(stage, wonAt)) {
        return { skipped: `no stamp (stage=${stage}, wonAt=${wonAt ? 'set' : 'null'})` };
      }

      const stampedWonAt = new Date().toISOString();
      await updateOpportunity(client, opportunityId, { wonAt: stampedWonAt });
      return { opportunityId, stampedWonAt, stage };
    } catch (err) {
      console.error(
        '[stamp-won-at] error for opportunity',
        opportunityId,
        err instanceof Error ? err.message : String(err),
      );
      throw err; // let Twenty retry
    }
  },
});
