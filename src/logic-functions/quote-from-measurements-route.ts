/**
 * Phase 2 — Generate a DRAFT quote from site visit measurements, on demand.
 *
 *   POST /quote-from-measurements  { opportunityId }  → { quoteId, linesCreated, linesExpected, unpricedCount }
 *
 * Auth: the same roles as the package generator (403 otherwise). Prices the
 * measurements of the opportunity's most recent completed Site Visit with the
 * same engine as the auto-draft. Each call creates a new DRAFT version; unlike
 * the auto-draft it is not blocked by existing quotes. Never sends, never
 * changes another quote.
 *
 * Records are read and written with the application role.
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import { Response, type LogicFunctionExecutionContext, type RoutePayload } from 'twenty-sdk/logic-function';

import {
  QUOTE_FROM_MEASUREMENTS_ROUTE,
  QUOTE_FROM_MEASUREMENTS_ROUTE_LOGIC_FUNCTION_UID,
  QuoteSource,
  QuoteStatus,
} from 'src/constants/m2-quote-identifiers';
import { getCallerRoles } from 'src/logic-functions/lib/caller-role';
import {
  canGenerateMeasuredQuote,
  MISSING_OPPORTUNITY_ERROR,
  nextQuoteVersion,
  NO_COMPLETED_VISIT_ERROR,
  NO_MEASUREMENTS_ERROR,
  parseMeasuredGenerateBody,
  selectLatestCompletedVisit,
} from 'src/logic-functions/lib/measured-quote';
import {
  createQuote,
  createQuoteLineItem,
  getActivePricingRules,
  getActiveRateCardItems,
  getMeasurementsForVisit,
  getOpportunityForQuote,
  getQuoteVersionsForOpportunity,
  getSiteVisitsForOpportunity,
  inrToMoney,
} from 'src/logic-functions/lib/quote-client';
import { buildQuoteDraft, buildRateSet } from 'src/logic-functions/lib/quote-draft';
import { appClient } from 'src/logic-functions/lib/twenty-client';

const json = (status: number, body: Record<string, unknown>) =>
  new Response(body, { status, headers: { 'Content-Type': 'application/json' } });

export default defineLogicFunction({
  universalIdentifier: QUOTE_FROM_MEASUREMENTS_ROUTE_LOGIC_FUNCTION_UID,
  name: 'quote-from-measurements',
  description:
    'Designer / Sales Caller: build a new DRAFT quote version from the latest completed site visit measurements. Never sends.',
  timeoutSeconds: 30,
  httpRouteTriggerSettings: {
    path: QUOTE_FROM_MEASUREMENTS_ROUTE,
    httpMethod: 'POST',
    isAuthRequired: true,
  },
  handler: async (event: RoutePayload, context: LogicFunctionExecutionContext) => {
    try {
      // API keys and other callers with no person behind them are refused.
      const { workspaceMemberId } = context;
      if (!workspaceMemberId || !canGenerateMeasuredQuote(await getCallerRoles(workspaceMemberId))) {
        return json(403, { error: 'not permitted' });
      }

      const body = parseMeasuredGenerateBody(event.body);
      if (!body) return json(400, { error: MISSING_OPPORTUNITY_ERROR });
      const { opportunityId } = body;

      const client = appClient();
      const visit = selectLatestCompletedVisit(await getSiteVisitsForOpportunity(client, opportunityId));
      if (!visit) return json(404, { error: NO_COMPLETED_VISIT_ERROR });

      const measurements = await getMeasurementsForVisit(client, visit.id);
      if (measurements.length === 0) return json(400, { error: NO_MEASUREMENTS_ERROR });

      const rateEntries = await getActiveRateCardItems(client);
      if (rateEntries.length === 0) return json(400, { error: 'no active rate card items' });

      const opp = await getOpportunityForQuote(client, opportunityId);
      const rules = await getActivePricingRules(client);
      const rateCard = buildRateSet(rateEntries, opp?.finishTier ?? null, rules.tierMultipliers);
      const draft = buildQuoteDraft({ measurements, rateCard, rules });

      const existing = await getQuoteVersionsForOpportunity(client, opportunityId);
      const quoteId = await createQuote(client, {
        name: opp?.name ? `${opp.name} — draft quote` : 'Draft quote',
        version: nextQuoteVersion(existing),
        status: QuoteStatus.DRAFT,
        source: QuoteSource.SITE_VISIT,
        opportunityId,
        subtotal: inrToMoney(draft.lineSum), // sum of priced lines, pre-GST (GST at invoicing, M3)
        taxTotal: inrToMoney(0),
        grandTotal: inrToMoney(draft.grandTotal), // lineSum + flat, rounded, floored at min order
        notes:
          `Drafted from site visit measurements. Woodwork ₹${Math.round(draft.woodworkTotal)} + ` +
          `services ₹${Math.round(draft.servicesTotal)}. ` +
          (draft.unpricedCount > 0 ? `${draft.unpricedCount} line(s) need a rate / design input. ` : '') +
          'Review rates, add the civil/finishing (K) items and GST before sending.',
      });
      if (!quoteId) return json(500, { error: 'quote could not be created' });

      let linesCreated = 0;
      for (const l of draft.lineDrafts) {
        const data: Record<string, unknown> = {
          quoteId,
          name: l.name,
          sectionKind: l.sectionKind,
          sectionCode: l.sectionCode,
          pricingMode: l.pricingMode,
          lengthUnit: l.lengthUnit,
          gstPercent: l.gstPercent,
          lineOrder: l.lineOrder,
        };
        if (l.room) data.room = l.room;
        if (l.width != null) data.width = l.width;
        if (l.height != null) data.height = l.height;
        if (l.areaSqft != null) data.areaSqft = l.areaSqft;
        if (l.quantity != null) data.quantity = l.quantity;
        if (l.rate != null) data.rate = inrToMoney(l.rate);
        if (l.amount != null) data.amount = inrToMoney(l.amount);
        if (l.sacHsnCode) data.sacHsnCode = l.sacHsnCode;
        if (l.rateCardItemId) data.rateCardItemId = l.rateCardItemId;

        const id = await createQuoteLineItem(client, data);
        if (id) linesCreated += 1;
      }

      // linesExpected lets the caller tell a partly written quote from a complete one.
      return json(201, {
        quoteId,
        linesCreated,
        linesExpected: draft.lineDrafts.length,
        unpricedCount: draft.unpricedCount,
      });
    } catch (err) {
      console.error('[quote-from-measurements] error', err instanceof Error ? err.message : String(err));
      return json(500, { error: 'could not generate the quote' });
    }
  },
});
