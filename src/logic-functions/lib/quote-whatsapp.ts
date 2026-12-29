/**
 * M2 × M6 — pure helpers for the manual "send quote on WhatsApp" flow.
 *
 * No I/O, fully unit-tested (quote-whatsapp.test.ts). The logic function
 * (quote-send-whatsapp.ts) does the reads/writes and dispatch; this file builds
 * the template variables and the PDF link so that logic is testable without a
 * live instance.
 */

import { APP_ROUTE_PREFIX, QUOTE_DOCUMENT_ROUTE } from 'src/constants/m2-quote-identifiers';
import { formatInr } from 'src/logic-functions/lib/quote-document';

/**
 * Grand total as Indian-grouped digits WITHOUT the ₹ sign — the QUOTE_SENT
 * template already prefixes "₹". 174100 -> "1,74,100". Empty string when the
 * total is unknown (so the message reads "₹ for …" rather than "₹null for …").
 */
export const quoteAmountDigits = (inr: number | null | undefined): string =>
  inr == null ? '' : formatInr(inr).replace(/[^\d,]/g, '');

/** One-click PDF download URL for a quote (same shape the Document link uses). */
export const quotePdfUrl = (base: string, quoteId: string): string => {
  const b = base.replace(/\/+$/, '');
  return `${b}${APP_ROUTE_PREFIX}${QUOTE_DOCUMENT_ROUTE}?quoteId=${quoteId}&format=pdf`;
};

export type QuoteSentVarsInput = {
  grandTotalInr: number | null;
  projectName: string | null;
  quoteLink: string;
};

/**
 * Template vars for the QUOTE_SENT message. `clientName` is added by the
 * dispatcher from the contact, so it is not set here.
 */
export const quoteSentVars = (
  input: QuoteSentVarsInput,
): { quoteAmount: string; projectScope: string; quoteLink: string } => ({
  quoteAmount: quoteAmountDigits(input.grandTotalInr),
  projectScope: (input.projectName ?? '').trim() || 'your project',
  quoteLink: input.quoteLink,
});
