/**
 * M2 / Phase 2 — Auto-draft a quote when a site visit is completed.
 *
 * When a Site Visit moves to Completed, read its structured Measurements + the
 * active Rate Card and write a DRAFT Quote with one priced line per measurement
 * (woodwork rooms A, B, C … + the services "K" bucket), using the pure pricing
 * engine. The designer then reviews, adjusts and sends it — nothing is sent to
 * the client automatically.
 *
 * Everything priced is DATA: rates come from Rate Card records at the
 * opportunity's finish tier; no amount is hard-coded.
 *
 * A package-generated DRAFT is provisional: it is superseded (marked Revised),
 * only after the measured draft and its lines exist, so a failed run can simply
 * be retried. Idempotent: if the opportunity has any real quote, nothing is
 * created (lingering provisional drafts are still retired), so the extra
 * "updated" events (and re-completing a visit) never duplicate it.
 * Runs with the application role (see src/default-role.ts).
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordUpdateEvent } from 'twenty-sdk/logic-function';

import { SITE_VISIT_OBJECT_UID, SiteVisitStatus } from 'src/constants/m2-identifiers';
import {
  QUOTE_DRAFT_ON_VISIT_LOGIC_FUNCTION_UID,
  QuoteSource,
  QuoteStatus,
} from 'src/constants/m2-quote-identifiers';
import { buildQuoteDraft, buildRateSet } from 'src/logic-functions/lib/quote-draft';
import {
  createQuote,
  createQuoteLineItem,
  getActivePricingRules,
  getActiveRateCardItems,
  getMeasurementsForVisit,
  getOpportunityForQuote,
  getSiteVisit,
  inrToMoney,
  listQuotesForOpportunity,
  updateQuoteStatus,
} from 'src/logic-functions/lib/quote-client';
import { classifyAutoDraft } from 'src/logic-functions/lib/quote-source';
import { appClient } from 'src/logic-functions/lib/twenty-client';

type SiteVisitUpdated = { id?: string; status?: string | null };

export default defineLogicFunction({
  universalIdentifier: QUOTE_DRAFT_ON_VISIT_LOGIC_FUNCTION_UID,
  name: 'quote-draft-on-visit',
  description:
    'On Site Visit Completed: build a DRAFT quote from the visit measurements + active Rate Card (priced line per measurement, 10/50/35/5 split). Idempotent; never sends.',
  timeoutSeconds: 30,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: SITE_VISIT_OBJECT_UID,
    action: 'updated',
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordUpdateEvent<SiteVisitUpdated>>) => {
    const after = event.properties?.after;
    const siteVisitId = event.recordId ?? after?.id;
    if (!siteVisitId) {
      return { skipped: 'no site visit id' };
    }

    try {
      const client = appClient();
      const visit = await getSiteVisit(client, siteVisitId);
      if (!visit) {
        return { skipped: 'site visit not found' };
      }

      const status = visit.status ?? after?.status ?? null;
      if (status !== SiteVisitStatus.COMPLETED) {
        return { skipped: `status ${status} is not Completed` };
      }
      if (!visit.opportunityId) {
        return { skipped: 'site visit has no opportunity' };
      }

      // Idempotent: any real quote blocks a new draft.
      const existing = await listQuotesForOpportunity(client, visit.opportunityId);
      const decision = classifyAutoDraft(existing);
      const retireProvisionalDrafts = async () => {
        for (const id of decision.supersede) {
          await updateQuoteStatus(client, id, QuoteStatus.REVISED);
        }
      };
      if (!decision.create) {
        await retireProvisionalDrafts();
        return { skipped: 'opportunity already has a non-provisional quote' };
      }

      const measurements = await getMeasurementsForVisit(client, siteVisitId);
      if (measurements.length === 0) {
        return { skipped: 'no measurements captured on the visit' };
      }

      const opp = await getOpportunityForQuote(client, visit.opportunityId);
      const rateEntries = await getActiveRateCardItems(client);
      if (rateEntries.length === 0) {
        console.warn('[quote-draft-on-visit] no active rate card items; cannot price', siteVisitId);
        return { skipped: 'no active rate card items' };
      }

      const rules = await getActivePricingRules(client);
      const rateCard = buildRateSet(rateEntries, opp?.finishTier ?? null, rules.tierMultipliers);
      const draft = buildQuoteDraft({ measurements, rateCard, rules });

      const quoteName = opp?.name ? `${opp.name} — draft quote` : 'Draft quote';
      const quoteId = await createQuote(client, {
        name: quoteName,
        version: 1,
        status: QuoteStatus.DRAFT,
        source: QuoteSource.SITE_VISIT,
        opportunityId: visit.opportunityId,
        subtotal: inrToMoney(draft.lineSum), // sum of priced lines, pre-GST (GST at invoicing, M3)
        taxTotal: inrToMoney(0),
        grandTotal: inrToMoney(draft.grandTotal), // lineSum + flat, rounded, floored at min order
        notes:
          `Auto-drafted from site visit measurements. Woodwork ₹${Math.round(draft.woodworkTotal)} + ` +
          `services ₹${Math.round(draft.servicesTotal)}. ` +
          (draft.unpricedCount > 0 ? `${draft.unpricedCount} line(s) need a rate / design input. ` : '') +
          'Review rates, add the civil/finishing (K) items and GST before sending.',
      });
      if (!quoteId) {
        return { skipped: 'quote create returned no id' };
      }

      let created = 0;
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
        if (id) created += 1;
      }

      // Last: until the measured draft exists, the package draft must stay live.
      await retireProvisionalDrafts();

      return {
        siteVisitId,
        opportunityId: visit.opportunityId,
        quoteId,
        linesCreated: created,
        grandTotal: draft.grandTotal,
        unpricedCount: draft.unpricedCount,
      };
    } catch (err) {
      console.error(
        '[quote-draft-on-visit] error for site visit',
        siteVisitId,
        err instanceof Error ? err.message : String(err),
      );
      throw err; // let Twenty retry the logic function
    }
  },
});
