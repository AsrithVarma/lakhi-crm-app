/**
 * Phase 2 — Generate a DRAFT quote from a package, on demand.
 *
 *   POST /quote-from-package  { opportunityId, packageId, tier? }  → { quoteId }
 *
 * Auth: a signed-in Designer or Sales Caller only (403 otherwise). The quote is
 * always a provisional DRAFT and is never sent; each call creates a new one, and
 * a later measured (site-visit) draft supersedes it. A chosen tier is written to
 * the Opportunity's finish tier, which the quote document prints.
 *
 * Records are read and written with the application role.
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import { Response, type LogicFunctionExecutionContext, type RoutePayload } from 'twenty-sdk/logic-function';

import {
  QUOTE_FROM_PACKAGE_ROUTE,
  QUOTE_FROM_PACKAGE_ROUTE_LOGIC_FUNCTION_UID,
  QuoteSource,
  QuoteStatus,
} from 'src/constants/m2-quote-identifiers';
import { getCallerRoles } from 'src/logic-functions/lib/caller-role';
import {
  canGeneratePackageQuote,
  MISSING_IDS_ERROR,
  parseGenerateIds,
  resolveGenerateInputs,
} from 'src/logic-functions/lib/package-generate';
import { buildPackageQuoteDraft } from 'src/logic-functions/lib/package-quote';
import {
  createQuote,
  createQuoteLineItem,
  getActivePricingRules,
  getActiveRateCardItems,
  getOpportunityForQuote,
  getPackage,
  getPackageLines,
  inrToMoney,
  updateOpportunityFinishTier,
} from 'src/logic-functions/lib/quote-client';
import { buildRateSet } from 'src/logic-functions/lib/quote-draft';
import { appClient } from 'src/logic-functions/lib/twenty-client';

const json = (status: number, body: Record<string, unknown>) =>
  new Response(body, { status, headers: { 'Content-Type': 'application/json' } });

export default defineLogicFunction({
  universalIdentifier: QUOTE_FROM_PACKAGE_ROUTE_LOGIC_FUNCTION_UID,
  name: 'quote-from-package',
  description:
    'Designer / Sales Caller: build a DRAFT quote for an opportunity from a package (and optional finish tier). Never sends.',
  timeoutSeconds: 30,
  httpRouteTriggerSettings: {
    path: QUOTE_FROM_PACKAGE_ROUTE,
    httpMethod: 'POST',
    isAuthRequired: true,
  },
  handler: async (event: RoutePayload, context: LogicFunctionExecutionContext) => {
    try {
      // API keys and other callers with no person behind them are refused.
      const { workspaceMemberId } = context;
      if (!workspaceMemberId || !canGeneratePackageQuote(await getCallerRoles(workspaceMemberId))) {
        return json(403, { error: 'not permitted' });
      }

      const ids = parseGenerateIds(event.body);
      if (!ids) return json(400, { error: MISSING_IDS_ERROR });

      const client = appClient();
      const opp = await getOpportunityForQuote(client, ids.opportunityId);
      if (!opp) return json(404, { error: 'opportunity not found' });

      const pkg = await getPackage(client, ids.packageId);
      if (!pkg?.isActive) return json(404, { error: 'package not found or inactive' });

      const lines = await getPackageLines(client, pkg.id);
      const resolved = resolveGenerateInputs(event.body, pkg, lines.length);
      if (!resolved.ok) return json(400, { error: resolved.error });
      const { tier } = resolved.inputs;

      const rateEntries = await getActiveRateCardItems(client);
      const rules = await getActivePricingRules(client);
      const rateCard = buildRateSet(rateEntries, tier, rules.tierMultipliers);
      const draft = buildPackageQuoteDraft({ pkg, lines, rateCard, rules });

      const quoteId = await createQuote(client, {
        name: [opp.name, pkg.name].filter(Boolean).join(' — ') || 'Package quote',
        version: 1,
        status: QuoteStatus.DRAFT,
        source: QuoteSource.PACKAGE,
        opportunityId: opp.id,
        subtotal: inrToMoney(draft.lineSum), // pre-GST (GST at invoicing, M3)
        taxTotal: inrToMoney(0),
        grandTotal: inrToMoney(draft.grandTotal),
        paymentSplit: pkg.paymentSplit,
        notes: pkg.scopeSummary,
      });
      if (!quoteId) return json(500, { error: 'quote could not be created' });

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

        await createQuoteLineItem(client, data);
      }

      if (tier && tier !== opp.finishTier) {
        await updateOpportunityFinishTier(client, opp.id, tier);
      }

      return json(200, { quoteId });
    } catch (err) {
      console.error('[quote-from-package] error', err instanceof Error ? err.message : String(err));
      return json(500, { error: 'could not generate the quote' });
    }
  },
});
