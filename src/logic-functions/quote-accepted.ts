/**
 * M2 / Slice 5 — On Quote Accepted, promote the Opportunity to Won.
 *
 * When a Quote's status reaches Accepted, move its Opportunity to the Won stage
 * and record the agreed value (wonValue). That Opportunity update is exactly the
 * event the live M4 `auto-plan-on-won` function listens for, so the project task
 * plan, planned handover and health are built from there — this function never
 * duplicates that work, it just closes the quote→project loop.
 *
 * Idempotent: if the Opportunity's outcome is already decided (Won / Execution /
 * Handover / Lost) the decision helper declines, so re-saving the quote no-ops.
 *
 * NOT handled here: M3 GST invoicing on acceptance — the M3 finance automations
 * are on hold pending CA-confirmed GST data. When M3 resumes, the invoice-draft
 * trigger hangs off this same "Accepted" event.
 *
 * Runs with the application role (see src/default-role.ts): reads Quote +
 * Opportunity, updates Opportunity — all already granted.
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordUpdateEvent } from 'twenty-sdk/logic-function';

import { QUOTE_ACCEPTED_LOGIC_FUNCTION_UID, QUOTE_OBJECT_UID } from 'src/constants/m2-quote-identifiers';
import { decideQuoteAcceptance } from 'src/logic-functions/lib/quote-acceptance';
import { getQuoteForAcceptance, inrToMoney } from 'src/logic-functions/lib/quote-client';
import { appClient, getOpportunity, updateOpportunity } from 'src/logic-functions/lib/twenty-client';

type QuoteUpdated = {
  id?: string;
  status?: string | null;
};

export default defineLogicFunction({
  universalIdentifier: QUOTE_ACCEPTED_LOGIC_FUNCTION_UID,
  name: 'quote-accepted',
  description:
    'On a Quote reaching Accepted: move its Opportunity to Won (recording the won value), which triggers the project plan.',
  timeoutSeconds: 30,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: QUOTE_OBJECT_UID,
    action: 'updated',
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordUpdateEvent<QuoteUpdated>>) => {
    const after = event.properties?.after;
    const quoteId = event.recordId ?? after?.id;
    if (!quoteId) {
      return { skipped: 'no quote id' };
    }

    try {
      const client = appClient();
      const quote = await getQuoteForAcceptance(client, quoteId);
      if (!quote) {
        return { skipped: 'quote not found' };
      }
      if (!quote.opportunityId) {
        return { skipped: 'quote has no opportunity' };
      }

      const opp = await getOpportunity(client, quote.opportunityId);
      if (!opp) {
        return { skipped: 'opportunity not found' };
      }

      const decision = decideQuoteAcceptance({
        quoteStatus: quote.status,
        oppStage: opp.lakhiStage ?? null,
        grandTotalInr: quote.grandTotalInr,
      });
      if (!decision.promote) {
        return { skipped: decision.reason };
      }

      const data: Record<string, unknown> = {
        lakhiStage: decision.toStage,
        // Stamp the won date so the KPI engine can attribute revenue/wins to a
        // period. promote only fires when the opp was not already decided, so
        // this never overwrites an earlier win date.
        wonAt: new Date().toISOString(),
      };
      if (decision.wonValueInr != null) {
        data.wonValue = inrToMoney(decision.wonValueInr);
      }
      await updateOpportunity(client, quote.opportunityId, data);

      return {
        quoteId,
        opportunityId: quote.opportunityId,
        promotedTo: decision.toStage,
        wonValueInr: decision.wonValueInr,
      };
    } catch (err) {
      console.error(
        '[quote-accepted] error for quote',
        quoteId,
        err instanceof Error ? err.message : String(err),
      );
      throw err; // let Twenty retry the logic function
    }
  },
});
