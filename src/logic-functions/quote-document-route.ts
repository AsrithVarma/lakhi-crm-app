/**
 * M2 / Phase 2 — Branded quote document export (HTTP route).
 *
 *   GET /quote-document?quoteId=<uuid>[&download=1]
 *     → the quote rendered as the Lakhi-branded, print/share-ready HTML document
 *       (the same pure builder as Slice 4, src/logic-functions/lib/quote-document.ts).
 *       Open it and "Save as PDF" to send over email/WhatsApp, or add &download=1
 *       to get it straight as a downloadable .html file. Always reflects the
 *       quote's current line items + totals (nothing is stored or cached).
 *
 * Auth: isAuthRequired is false, because a browser navigation to this link does
 * not carry an API token — making it auth-required would 401 every click. A quote
 * document is client-facing by nature: it shows SELL prices only. Cost price,
 * margin and profit are never queried here and must never be added to it (they are
 * hidden from non-finance roles by field permissions). The id is an unguessable
 * UUID. On an internet-facing deployment, treat the quote id as the only secret.
 *
 * Runs with the application role (read-only: quote, its line items, opportunity).
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import {
  QUOTE_DOCUMENT_ROUTE,
  QUOTE_DOCUMENT_ROUTE_LOGIC_FUNCTION_UID,
} from 'src/constants/m2-quote-identifiers';
import {
  getOpportunityForQuote,
  getQuoteForDocument,
  getQuoteLineItemsForDocument,
} from 'src/logic-functions/lib/quote-client';
import {
  buildPaymentStages,
  buildQuoteHtml,
  draftLinesToDocSections,
} from 'src/logic-functions/lib/quote-document';
import { appClient } from 'src/logic-functions/lib/twenty-client';

const HTML_HEADERS = { 'content-type': 'text/html; charset=utf-8' };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** DD/MM/YYYY (Lakhi UI / export convention) from an ISO timestamp. */
const toDdMmYyyy = (iso: string | null): string | null => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

const errorPage = (title: string, message: string, status: number): Response =>
  new Response(
    `<!doctype html><meta charset="utf-8"><title>${title}</title>` +
      `<body style="font-family:system-ui,-apple-system,sans-serif;padding:40px;color:#2B2B2B">` +
      `<h1 style="color:#C8456B;margin:0 0 8px">${title}</h1><p>${message}</p></body>`,
    { status, headers: HTML_HEADERS },
  );

export default defineLogicFunction({
  universalIdentifier: QUOTE_DOCUMENT_ROUTE_LOGIC_FUNCTION_UID,
  name: 'quote-document-route',
  description:
    'GET /quote-document?quoteId=… → the quote as the branded, print/share-ready HTML document (add &download=1 for a downloadable file). Read-only; sell prices only.',
  timeoutSeconds: 20,
  httpRouteTriggerSettings: {
    path: QUOTE_DOCUMENT_ROUTE,
    httpMethod: 'GET',
    isAuthRequired: false,
  },
  handler: async (event: RoutePayload) => {
    const quoteId = (event.queryStringParameters?.quoteId ?? '').trim();
    const wantDownload = ['1', 'true', 'yes'].includes(
      (event.queryStringParameters?.download ?? '').toLowerCase(),
    );

    if (!quoteId) {
      return errorPage('Quote document', 'Add <code>?quoteId=&lt;id&gt;</code> to the URL.', 400);
    }
    if (!UUID_RE.test(quoteId)) {
      return errorPage('Quote document', 'That quote id is not valid.', 400);
    }

    try {
      const client = appClient();
      const quote = await getQuoteForDocument(client, quoteId);
      if (!quote) {
        return errorPage('Quote not found', 'No quote matches that id.', 404);
      }

      const [lines, opp] = await Promise.all([
        getQuoteLineItemsForDocument(client, quoteId),
        quote.opportunityId
          ? getOpportunityForQuote(client, quote.opportunityId)
          : Promise.resolve(null),
      ]);

      const sections = draftLinesToDocSections(lines);
      const woodworkTotal = sections
        .filter((s) => s.kind === 'WOODWORK')
        .reduce((t, s) => t + s.subtotal, 0);
      const servicesTotal = sections
        .filter((s) => s.kind === 'SERVICES')
        .reduce((t, s) => t + s.subtotal, 0);
      const grandTotal = quote.grandTotalInr ?? woodworkTotal + servicesTotal;

      const html = buildQuoteHtml({
        header: {
          quoteNumber: quote.name ?? 'Quotation',
          version: quote.version,
          date: toDdMmYyyy(quote.createdAt),
          project: opp?.name ?? null,
          finishTier: opp?.finishTier ?? null,
          status: quote.status,
        },
        sections,
        woodworkTotal,
        servicesTotal,
        grandTotal,
        paymentStages: buildPaymentStages(grandTotal),
        notes: quote.notes,
      });

      const headers: Record<string, string> = { ...HTML_HEADERS };
      if (wantDownload) {
        const safe =
          (quote.name ?? 'quote')
            .replace(/[^\w.-]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 60) || 'quote';
        headers['content-disposition'] = `attachment; filename="Lakhi-${safe}.html"`;
      }
      return new Response(html, { status: 200, headers });
    } catch (err) {
      console.error(
        '[quote-document-route] error for quote',
        quoteId,
        err instanceof Error ? err.message : String(err),
      );
      return errorPage('Quote document', 'Could not build the document just now. Please try again.', 500);
    }
  },
});
