/**
 * M2 / Phase 2 — Fill the Quote "Document" link on creation.
 *
 * When a Quote is created (auto-drafted from a site visit, or added by hand), set
 * its Document LINKS field to the branded-export URL so staff get a one-click
 * "Download PDF" (a true .pdf ready to email/WhatsApp) plus an "Open in browser"
 * HTML view, straight on the Quote record page. The document is rendered fresh by
 * the quote-document-route HTTP route; this function only writes the links.
 *
 * The public base comes from the LAKHI_PUBLIC_BASE_URL app variable (never
 * hard-coded): full URL = <public base> + '/s' + '/quote-document?quoteId=<id>'.
 * Idempotent: skips if a link is already set, so retries never clobber it.
 * Runs with the application role (reads + updates Quote).
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordCreateEvent } from 'twenty-sdk/logic-function';

import {
  APP_ROUTE_PREFIX,
  PUBLIC_BASE_URL_ENV,
  QUOTE_DOCUMENT_LINK_LOGIC_FUNCTION_UID,
  QUOTE_DOCUMENT_ROUTE,
  QUOTE_OBJECT_UID,
} from 'src/constants/m2-quote-identifiers';
import { getQuoteDocumentLinkUrl, setQuoteDocumentLink } from 'src/logic-functions/lib/quote-client';
import { appClient } from 'src/logic-functions/lib/twenty-client';

type QuoteCreated = { id?: string };

export default defineLogicFunction({
  universalIdentifier: QUOTE_DOCUMENT_LINK_LOGIC_FUNCTION_UID,
  name: 'quote-document-link',
  description:
    'On Quote created: set the Document link field to the branded-export URL (Open + Download). Idempotent; reads the public base from an app variable.',
  timeoutSeconds: 20,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: QUOTE_OBJECT_UID,
    action: 'created',
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordCreateEvent<QuoteCreated>>) => {
    const quoteId = event.recordId ?? event.properties?.after?.id;
    if (!quoteId) {
      return { skipped: 'no quote id' };
    }

    try {
      const client = appClient();

      // Idempotent: never clobber an existing (e.g. manually edited) link.
      const existing = await getQuoteDocumentLinkUrl(client, quoteId);
      if (existing) {
        return { skipped: 'document link already set' };
      }

      const base = (process.env[PUBLIC_BASE_URL_ENV] ?? 'http://localhost:3000').replace(/\/+$/, '');
      const docUrl = `${base}${APP_ROUTE_PREFIX}${QUOTE_DOCUMENT_ROUTE}?quoteId=${quoteId}`;
      const pdfUrl = `${docUrl}&format=pdf`;

      await setQuoteDocumentLink(client, quoteId, {
        // Primary = true one-click PDF download, ready to email / WhatsApp.
        primaryLinkLabel: 'Download PDF',
        primaryLinkUrl: pdfUrl,
        secondaryLinks: [{ label: 'Open in browser', url: docUrl }],
      });

      return { quoteId, documentUrl: docUrl, pdfUrl };
    } catch (err) {
      console.error(
        '[quote-document-link] error for quote',
        quoteId,
        err instanceof Error ? err.message : String(err),
      );
      throw err; // let Twenty retry
    }
  },
});
