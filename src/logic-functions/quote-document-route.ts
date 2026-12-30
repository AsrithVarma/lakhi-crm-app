/**
 * M2 / Phase 2 — Branded quote document export (HTTP route).
 *
 *   GET /quote-document?quoteId=<uuid>[&format=pdf][&download=1]
 *     → the quote rendered as the Lakhi-branded, share-ready document. Default is
 *       the HTML document (the Slice 4 builder, src/logic-functions/lib/quote-document.ts).
 *       &format=pdf downloads a true PDF (pdf-lib, src/logic-functions/lib/quote-pdf.ts)
 *       in one click — no browser "Save as PDF" step (the bytes travel base64 inside a
 *       self-downloading page, since the runtime can't emit raw binary). For the HTML
 *       document, &download=1 forces a .html attachment rather than inline view. Always
 *       reflects the quote's current line items + totals (nothing is stored or cached).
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
  getActiveFlatCharge,
  getOpportunityForQuote,
  getQuoteForDocument,
  getQuoteLineItemsForDocument,
  getScopeTemplateForProjectType,
} from 'src/logic-functions/lib/quote-client';
import { round2 } from 'src/logic-functions/lib/quote-pricing';
import {
  buildPaymentStages,
  buildQuoteHtml,
  draftLinesToDocSections,
  type QuoteDocument,
} from 'src/logic-functions/lib/quote-document';
import { buildQuotePdf, pdfDownloadPage } from 'src/logic-functions/lib/quote-pdf';
import { appClient } from 'src/logic-functions/lib/twenty-client';

const HTML_HEADERS = { 'content-type': 'text/html; charset=utf-8' };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Filesystem-safe base name from the quote name, e.g. "QT-2026-021". */
const safeFileBase = (name: string | null): string =>
  (name ?? 'quote')
    .replace(/[^\w.-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'quote';

/** DD/MM/YYYY (Lakhi UI / export convention) from an ISO timestamp. */
const toDdMmYyyy = (iso: string | null): string | null => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

/** Split a multi-line text field into trimmed, non-empty lines. */
const toLines = (text: string | null): string[] =>
  (text ?? '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);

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
    'GET /quote-document?quoteId=… → the quote as the branded, share-ready document: HTML by default, &format=pdf for a true one-click PDF (add &download=1 to force a file download). Read-only; sell prices only.',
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
    const wantPdf = (event.queryStringParameters?.format ?? '').toLowerCase() === 'pdf';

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

      const [lines, opp, flat] = await Promise.all([
        getQuoteLineItemsForDocument(client, quoteId),
        quote.opportunityId
          ? getOpportunityForQuote(client, quote.opportunityId)
          : Promise.resolve(null),
        getActiveFlatCharge(client),
      ]);

      const scopeTemplate = opp?.projectType
        ? await getScopeTemplateForProjectType(client, opp.projectType)
        : null;
      const scope = scopeTemplate
        ? { inclusions: toLines(scopeTemplate.inclusions), exclusions: toLines(scopeTemplate.exclusions) }
        : null;

      const sections = draftLinesToDocSections(lines);
      const woodworkTotal = sections
        .filter((s) => s.kind === 'WOODWORK')
        .reduce((t, s) => t + s.subtotal, 0);
      const servicesTotal = sections
        .filter((s) => s.kind === 'SERVICES')
        .reduce((t, s) => t + s.subtotal, 0);
      const grandTotal = quote.grandTotalInr ?? woodworkTotal + servicesTotal;

      // Reconcile the stored grand total back to the displayed line totals so the
      // document always foots: show the active flat charge (labelled) and whatever
      // rounding/floor remains as a single adjustment. Neutral rules → flat 0 and
      // adjustment 0 (grandTotal === line sum) → no rows, unchanged from before.
      const flatCharge = flat?.amount ?? 0;
      const adjustment = round2(grandTotal - woodworkTotal - servicesTotal - flatCharge);
      const charges =
        flatCharge !== 0 || adjustment !== 0
          ? { flatCharge, flatChargeLabel: flat?.label?.trim() || 'Additional charges', adjustment }
          : null;

      const doc: QuoteDocument = {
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
        charges,
        paymentStages: buildPaymentStages(grandTotal),
        scope,
        notes: quote.notes,
      };

      const fileBase = safeFileBase(quote.name);

      if (wantPdf) {
        // True one-click PDF. The route can only emit a string body (the runtime
        // JSON-stringifies non-strings and re-encodes strings as UTF-8, which would
        // corrupt binary), so pdf-lib's bytes travel as base64 inside a tiny page
        // that rebuilds the file and downloads it. One click on the link → a .pdf.
        const bytes = await buildQuotePdf(doc);
        const base64 = Buffer.from(bytes).toString('base64');
        const page = pdfDownloadPage(base64, `Lakhi-${fileBase}.pdf`);
        return new Response(page, { status: 200, headers: { ...HTML_HEADERS } });
      }

      const html = buildQuoteHtml(doc);
      const headers: Record<string, string> = { ...HTML_HEADERS };
      if (wantDownload) {
        headers['content-disposition'] = `attachment; filename="Lakhi-${fileBase}.html"`;
      }
      return new Response(html, { status: 200, headers });
    } catch (err) {
      console.error(
        '[quote-document-route] error for quote',
        quoteId,
        err instanceof Error ? (err.stack ?? err.message) : String(err),
      );
      return errorPage('Quote document', 'Could not build the document just now. Please try again.', 500);
    }
  },
});
