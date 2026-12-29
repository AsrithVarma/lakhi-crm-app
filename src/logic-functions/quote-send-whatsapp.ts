/**
 * M2 × M6 — Manual "send quote on WhatsApp".
 *
 * Staff tick the Quote's "Send on WhatsApp" box to share the quote with the
 * client over WhatsApp. On that update this function reads the quote and its
 * opportunity's point-of-contact, renders the approved QUOTE_SENT template
 * (client name, amount, project scope and a one-click PDF download link) and
 * dispatches it through the provider-agnostic messaging layer, recording a
 * Message Log row.
 *
 * Manual by design (not auto on status): nothing is sent until a human ticks the
 * box. The flag is consumed (cleared) once a send is dispatched, so unrelated
 * quote edits never re-send and the box is ready to tick again for a revised
 * quote. Idempotent: dedupeKey `QUOTE_SENT:<quoteId>` means a real send happens
 * at most once per quote even if two updates race. With the default log-only
 * provider nothing is actually sent (logged SKIPPED, or NO_TEMPLATE until a
 * Meta-approved template exists); it sends for real once a provider + approved
 * template are configured. Runs with the application role (reads + updates Quote,
 * reads Opportunity/Person, writes Message Log — all already granted).
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordUpdateEvent } from 'twenty-sdk/logic-function';

import { PUBLIC_BASE_URL_ENV, QUOTE_OBJECT_UID } from 'src/constants/m2-quote-identifiers';
import { QUOTE_SEND_WHATSAPP_LOGIC_FUNCTION_UID } from 'src/constants/m6-automation-identifiers';
import { MessageTrigger } from 'src/constants/m6-identifiers';
import { dispatchTemplateMessage } from 'src/logic-functions/lib/message-dispatch';
import {
  getOpportunityForMessaging,
  getQuoteDocumentLinkUrl,
  getQuoteForWhatsapp,
  setQuoteSendOnWhatsapp,
} from 'src/logic-functions/lib/quote-client';
import { quotePdfUrl, quoteSentVars } from 'src/logic-functions/lib/quote-whatsapp';
import { appClient } from 'src/logic-functions/lib/twenty-client';

type QuoteUpdated = {
  id?: string;
  sendOnWhatsapp?: boolean | null;
};

export default defineLogicFunction({
  universalIdentifier: QUOTE_SEND_WHATSAPP_LOGIC_FUNCTION_UID,
  name: 'quote-send-whatsapp',
  description:
    'On a Quote with "Send on WhatsApp" ticked: send the client the quote (with a one-click PDF link) over WhatsApp. Manual, idempotent; clears the flag once sent.',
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

      // Read current state from the DB (never trust the event diff alone).
      const quote = await getQuoteForWhatsapp(client, quoteId);
      if (!quote) {
        return { skipped: 'quote not found' };
      }
      if (!quote.sendOnWhatsapp) {
        return { skipped: 'send-on-whatsapp not requested' };
      }
      if (!quote.opportunityId) {
        return { skipped: 'quote has no opportunity' };
      }

      const opp = await getOpportunityForMessaging(client, quote.opportunityId);
      const personId = opp?.pointOfContactId ?? null;
      if (!personId) {
        return { skipped: 'opportunity has no point of contact' };
      }

      // Prefer the stored Document link (the branded one-click PDF); fall back to
      // constructing it from the public base when the link field is not set yet.
      const base = (process.env[PUBLIC_BASE_URL_ENV] ?? 'http://localhost:3000').replace(/\/+$/, '');
      const quoteLink = (await getQuoteDocumentLinkUrl(client, quoteId)) ?? quotePdfUrl(base, quoteId);

      const vars = quoteSentVars({
        grandTotalInr: quote.grandTotalInr,
        projectName: opp?.name ?? null,
        quoteLink,
      });

      const result = await dispatchTemplateMessage(
        { trigger: MessageTrigger.QUOTE_SENT, personId, vars, dedupeKey: `QUOTE_SENT:${quoteId}` },
        { client },
      );

      // Consume the one-shot flag once a send has been dispatched (logged or a
      // dedupe no-op). A thrown error below is NOT reached here, so the flag
      // stays set and Twenty's retry re-sends (deduped), never losing the request.
      await setQuoteSendOnWhatsapp(client, quoteId, false);

      return { quoteId, personId, quoteLink, ...result };
    } catch (err) {
      console.error(
        '[quote-send-whatsapp] error for quote',
        quoteId,
        err instanceof Error ? err.message : String(err),
      );
      throw err; // let Twenty retry the logic function
    }
  },
});
