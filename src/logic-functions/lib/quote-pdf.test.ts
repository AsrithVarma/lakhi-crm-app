import { describe, expect, it } from 'vitest';

import { buildQuotePdf, pdfDownloadPage, safe } from 'src/logic-functions/lib/quote-pdf';
import type { QuoteDocument } from 'src/logic-functions/lib/quote-document';

const sampleDoc = (overrides: Partial<QuoteDocument> = {}): QuoteDocument => ({
  header: {
    quoteNumber: 'QT-2026-021',
    version: 1,
    date: '29/12/2026',
    clientName: 'Ravi Kumar',
    project: '2BHK — Kondapur',
    finishTier: 'STANDARD',
    status: 'DRAFT',
  },
  sections: [
    {
      code: 'A',
      room: 'Bedroom',
      kind: 'WOODWORK',
      subtotal: 111600,
      lines: [
        {
          description: 'Sliding wardrobe with acrylic shutters and internal lofts, full height',
          width: 8,
          height: 9,
          lengthUnit: 'FT',
          areaSqft: 72,
          rate: 1550,
          amount: 111600,
        },
        { description: 'Study unit', asPerDesign: true },
      ],
    },
    {
      code: 'K',
      room: null,
      kind: 'SERVICES',
      subtotal: 13000,
      lines: [
        { description: 'False ceiling', areaSqft: 200, rate: 65, amount: 13000 },
      ],
    },
  ],
  woodworkTotal: 111600,
  servicesTotal: 13000,
  grandTotal: 124600,
  paymentStages: [
    { label: 'Advance / booking confirmation', percent: 10, amount: 12460 },
    { label: 'On material procurement', percent: 50, amount: 62300 },
    { label: 'During execution', percent: 35, amount: 43610 },
    { label: 'On handover', percent: 5, amount: 6230 },
  ],
  deliveryDays: 45,
  notes: 'Thank you for choosing Lakhi.',
  ...overrides,
});

describe('safe (font-subset sanitiser)', () => {
  it('keeps the rupee sign (the embedded font has it)', () => {
    expect(safe('₹1,74,100')).toBe('₹1,74,100');
  });

  it('keeps typographic dashes and smart quotes', () => {
    expect(safe('A — B')).toBe('A — B');
    expect(safe('the designer’s “works”')).toBe('the designer’s “works”');
  });

  it('replaces characters outside the subset (e.g. non-Latin scripts) with "?"', () => {
    // Telugu letters are not in the subset → each replaced, never tofu or a crash.
    expect(safe('రవి Kumar')).toBe('??? Kumar');
  });

  it('keeps Latin-1 accented characters', () => {
    expect(safe('Café façade')).toBe('Café façade');
  });
});

describe('buildQuotePdf', () => {
  it('produces valid PDF bytes', async () => {
    const bytes = await buildQuotePdf(sampleDoc());
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBeGreaterThan(1000);
    // PDF magic number
    expect(Buffer.from(bytes.slice(0, 5)).toString('latin1')).toBe('%PDF-');
    // ends with the EOF marker
    expect(Buffer.from(bytes.slice(-6)).toString('latin1')).toContain('EOF');
  });

  it('does not throw on non-Latin names, long descriptions or ₹ money', async () => {
    const bytes = await buildQuotePdf(
      sampleDoc({
        header: { quoteNumber: 'QT-₹-99', clientName: 'రవి', project: 'ఫ్లాట్ — హైదరాబాద్' },
      }),
    );
    expect(Buffer.from(bytes.slice(0, 5)).toString('latin1')).toBe('%PDF-');
  });

  it('handles a minimal document (no optional sections) without throwing', async () => {
    const bytes = await buildQuotePdf({
      header: { quoteNumber: 'QT-MIN' },
      sections: [],
      woodworkTotal: 0,
      servicesTotal: 0,
      grandTotal: 0,
      paymentStages: [],
    });
    expect(Buffer.from(bytes.slice(0, 5)).toString('latin1')).toBe('%PDF-');
  });
});

describe('pdfDownloadPage', () => {
  it('embeds the base64 and reconstructs the PDF via a download anchor', async () => {
    const bytes = await buildQuotePdf(sampleDoc());
    const b64 = Buffer.from(bytes).toString('base64');
    const page = pdfDownloadPage(b64, 'Lakhi-QT-2026-021.pdf');

    expect(page.startsWith('<!doctype html>')).toBe(true);
    expect(page).toContain(b64); // full PDF carried as text
    expect(page).toContain('download="Lakhi-QT-2026-021.pdf"');
    expect(page).toContain('atob(');
    expect(page).toContain('application/pdf');
    // base64 never contains "</script>", so the inline script can't be broken out of
    expect(b64.includes('</')).toBe(false);
  });
});
