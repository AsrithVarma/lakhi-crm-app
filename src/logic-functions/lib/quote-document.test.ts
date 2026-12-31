import { describe, expect, it } from 'vitest';

import { buildPackageQuoteDraft, parsePaymentSplit } from './package-quote';
import {
  buildDocumentCharges,
  buildPaymentStages,
  buildQuoteHtml,
  DEFAULT_PAYMENT_SPLIT,
  draftLinesToDocSections,
  esc,
  formatInr,
  inrInWords,
  type QuoteDocument,
} from './quote-document';

describe('per-quote payment split', () => {
  it("splits by the quote's stored 50/50", () => {
    const stages = buildPaymentStages(100000, parsePaymentSplit('50/50', DEFAULT_PAYMENT_SPLIT));
    expect(stages.map((s) => s.amount)).toEqual([50000, 50000]);
  });

  it("keeps the document's default stages for a blank or standard stored split", () => {
    const unchanged = buildPaymentStages(100000);
    expect(unchanged.map((s) => s.label)).toEqual(DEFAULT_PAYMENT_SPLIT.map((s) => s.label));
    for (const stored of [null, '', '10/50/35/5']) {
      expect(buildPaymentStages(100000, parsePaymentSplit(stored, DEFAULT_PAYMENT_SPLIT))).toEqual(unchanged);
    }
  });
});

describe('buildDocumentCharges', () => {
  const flat = { amount: 5000, label: 'Site & installation' };

  it('emits no charge rows for a FIXED package whose line already equals the grand total', () => {
    const draft = buildPackageQuoteDraft({
      pkg: { name: 'Rental', kind: 'FIXED', fixedPriceInr: 350000, paymentSplit: '50/50' },
      lines: [],
      rateCard: {} as Parameters<typeof buildPackageQuoteDraft>[0]['rateCard'],
    });
    const sections = draftLinesToDocSections(draft.lineDrafts);
    const woodworkTotal = sections.reduce((t, s) => t + s.subtotal, 0);
    const charges = buildDocumentCharges({
      grandTotal: draft.grandTotal,
      woodworkTotal,
      servicesTotal: 0,
      flat,
    });
    expect(charges).toBeNull();

    const html = buildQuoteHtml({
      header: { quoteNumber: 'Q' },
      sections,
      woodworkTotal,
      servicesTotal: 0,
      grandTotal: draft.grandTotal,
      charges,
      paymentStages: buildPaymentStages(draft.grandTotal, parsePaymentSplit('50/50', DEFAULT_PAYMENT_SPLIT)),
    });
    expect(html).not.toContain('Site &amp; installation');
    expect(html).not.toContain('Rounding adjustment');
    expect(html.match(/<td class="num">50%<\/td>/g)).toHaveLength(2);
    expect(html).toContain('₹1,75,000');
  });

  it('treats float noise in the line totals as footed', () => {
    expect(
      buildDocumentCharges({ grandTotal: 0.3, woodworkTotal: 0.1, servicesTotal: 0.2, flat }),
    ).toBeNull();
  });

  it('keeps the flat charge and adjustment when the grand total differs from the line sum', () => {
    expect(
      buildDocumentCharges({ grandTotal: 179000, woodworkTotal: 161100, servicesTotal: 13000, flat }),
    ).toEqual({ flatCharge: 5000, flatChargeLabel: 'Site & installation', adjustment: -100 });
  });

  it('shows the gap as an adjustment when there is no flat charge', () => {
    expect(
      buildDocumentCharges({ grandTotal: 1100, woodworkTotal: 1000, servicesTotal: 0, flat: null }),
    ).toEqual({ flatCharge: 0, flatChargeLabel: 'Additional charges', adjustment: 100 });
  });
});

describe('buildPaymentStages', () => {
  it('splits a total into the default 10/50/35/5 stages that sum exactly', () => {
    const stages = buildPaymentStages(174100);
    expect(stages.map((s) => s.percent)).toEqual([10, 50, 35, 5]);
    expect(stages.map((s) => s.amount)).toEqual([17410, 87050, 60935, 8705]);
    expect(stages.reduce((t, s) => t + s.amount, 0)).toBe(174100);
  });
  it('absorbs rounding remainder in the last stage so stages always sum to the total', () => {
    const total = 100001; // 10% = 10000.1 -> rounds; remainder lands on the last stage
    const stages = buildPaymentStages(total);
    expect(stages.reduce((t, s) => t + s.amount, 0)).toBe(total);
  });
  it('accepts a custom split', () => {
    const stages = buildPaymentStages(100000, [
      { label: 'On signing', percent: 50 },
      { label: 'On handover', percent: 50 },
    ]);
    expect(stages).toHaveLength(2);
    expect(stages.reduce((t, s) => t + s.amount, 0)).toBe(100000);
    expect(DEFAULT_PAYMENT_SPLIT.reduce((t, s) => t + s.percent, 0)).toBe(100);
  });
});

describe('formatInr (Indian grouping)', () => {
  it('groups in the Indian system', () => {
    expect(formatInr(500)).toBe('₹500');
    expect(formatInr(1000)).toBe('₹1,000');
    expect(formatInr(174100)).toBe('₹1,74,100');
    expect(formatInr(100000)).toBe('₹1,00,000');
    expect(formatInr(10000000)).toBe('₹1,00,00,000');
  });
  it('rounds and handles negatives', () => {
    expect(formatInr(49.6)).toBe('₹50');
    expect(formatInr(-1500)).toBe('-₹1,500');
  });
});

describe('inrInWords', () => {
  it('reads amounts in the Indian system', () => {
    expect(inrInWords(0)).toBe('Zero');
    expect(inrInWords(100)).toBe('One Hundred');
    expect(inrInWords(25000)).toBe('Twenty Five Thousand');
    expect(inrInWords(174100)).toBe('One Lakh Seventy Four Thousand One Hundred');
    expect(inrInWords(10000000)).toBe('One Crore');
  });
});

describe('esc', () => {
  it('escapes HTML metacharacters', () => {
    expect(esc('<b>"x" & \'y\'</b>')).toBe('&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;');
  });
});

const doc: QuoteDocument = {
  header: {
    quoteNumber: 'LAI/Q/26-27/draft',
    version: 1,
    clientName: '<Client A>',
    project: 'Prestige Lakeside',
    finishTier: 'STANDARD',
    status: 'Draft',
  },
  sections: [
    {
      code: 'A', room: 'Master bedroom', kind: 'WOODWORK', subtotal: 111600,
      lines: [{ description: 'Wardrobe <script>', width: 8, height: 9, lengthUnit: 'FT', areaSqft: 72, rate: 1550, amount: 111600 }],
    },
    {
      code: 'B', room: 'Kitchen', kind: 'WOODWORK', subtotal: 49500,
      lines: [
        { description: 'Modular kitchen', width: 10, height: 3, lengthUnit: 'FT', areaSqft: 30, rate: 1650, amount: 49500 },
        { description: 'Bed back wall design', asPerDesign: true },
      ],
    },
    {
      code: 'K', room: 'Services & finishing', kind: 'SERVICES', subtotal: 13000,
      lines: [{ description: 'False ceiling', areaSqft: 200, rate: 65, amount: 13000 }],
    },
  ],
  woodworkTotal: 161100,
  servicesTotal: 13000,
  grandTotal: 174100,
  paymentStages: [
    { label: 'On order (3D & 2D designs)', percent: 10, amount: 17410 },
    { label: 'False ceiling & carcass / material', percent: 50, amount: 87050 },
    { label: 'Doors, finishing & miscellaneous', percent: 35, amount: 60935 },
    { label: 'Cleaning & painting', percent: 5, amount: 8705 },
  ],
  deliveryDays: 60,
};

describe('buildQuoteHtml', () => {
  const html = buildQuoteHtml(doc);

  it('is a complete HTML document with A4 print CSS and the brand logo', () => {
    expect(html.startsWith('<!doctype html')).toBe(true);
    expect(html).toContain('@page { size: A4;');
    expect(html).toContain('<img src="data:'); // embedded Lakhi logo
  });

  it('renders the header, every section and the totals', () => {
    expect(html).toContain('LAI/Q/26-27/draft');
    expect(html).toContain('Prestige Lakeside');
    expect(html).toContain('A · Master bedroom');
    expect(html).toContain('B · Kitchen');
    expect(html).toContain('K · Services &amp; finishing');
    expect(html).toContain('₹1,74,100'); // grand total
    expect(html).toContain('Rupees One Lakh Seventy Four Thousand One Hundred only');
  });

  it('shows the payment schedule and delivery', () => {
    expect(html).toContain('10%');
    expect(html).toContain('On order (3D &amp; 2D designs)');
    expect(html).toContain('₹17,410');
    expect(html).toContain('60 working days');
  });

  it('includes default material specs, terms and the warranty', () => {
    expect(html).toContain('Saint-Gobain');
    expect(html).toContain('1% of project value');
    expect(html).toContain('12-month service warranty');
  });

  it('escapes caller strings (no HTML injection)', () => {
    expect(html).toContain('Wardrobe &lt;script&gt;');
    expect(html).not.toContain('Wardrobe <script>');
    expect(html).toContain('&lt;Client A&gt;');
  });

  it('shows "As per design" for unpriced carried lines', () => {
    expect(html).toContain('As per design');
  });
});

describe('draftLinesToDocSections', () => {
  it('groups flat priced lines into sections by code, preserving order and subtotals', () => {
    const secs = draftLinesToDocSections([
      { sectionCode: 'A', sectionKind: 'WOODWORK', room: 'MBR', name: 'Wardrobe', amount: 111600 },
      { sectionCode: 'B', sectionKind: 'WOODWORK', room: 'Kitchen', name: 'Kitchen', amount: 49500 },
      { sectionCode: 'K', sectionKind: 'SERVICES', room: 'Services', name: 'False ceiling', amount: 13000 },
      { sectionCode: 'A', sectionKind: 'WOODWORK', room: 'MBR', name: 'Loft', amount: 10000 },
    ]);
    expect(secs.map((s) => s.code)).toEqual(['A', 'B', 'K']);
    expect(secs[0].lines).toHaveLength(2);
    expect(secs[0].subtotal).toBe(121600);
    expect(secs[2].kind).toBe('SERVICES');
  });
});

describe('buildQuoteHtml scope block (Phase 2 slice 1)', () => {
  it('renders a Project scope block with inclusions and exclusions when present', () => {
    const html = buildQuoteHtml({
      ...doc,
      scope: {
        inclusions: ['Modular kitchen with soft-close', 'Two wardrobes'],
        exclusions: ['Civil & plumbing work', 'Loose furniture'],
      },
    });
    expect(html).toContain('Project scope');
    expect(html).toContain('Modular kitchen with soft-close');
    expect(html).toContain('Two wardrobes');
    expect(html).toContain('Civil &amp; plumbing work');
    expect(html).toContain('Loose furniture');
  });

  it('renders no Project scope block when scope is absent and does not crash', () => {
    expect(buildQuoteHtml(doc)).not.toContain('Project scope');
    expect(buildQuoteHtml({ ...doc, scope: null })).not.toContain('Project scope');
    expect(buildQuoteHtml({ ...doc, scope: { inclusions: [], exclusions: [] } })).not.toContain('Project scope');
  });

  it('escapes scope text', () => {
    const html = buildQuoteHtml({ ...doc, scope: { inclusions: ['<script>x</script>'], exclusions: [] } });
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('&lt;script&gt;');
  });
});

describe('buildQuoteHtml charge + adjustment rows (Phase 2 slice 1)', () => {
  it('renders the flat charge line with its label and foots to the grand total', () => {
    const html = buildQuoteHtml({
      ...doc,
      grandTotal: 179100,
      charges: { flatCharge: 5000, flatChargeLabel: 'Site & installation', adjustment: 0 },
    });
    expect(html).toContain('Site &amp; installation');
    expect(html).toContain('₹5,000');
    expect(html).not.toContain('Rounding adjustment');
    // woodwork 1,61,100 + services 13,000 + flat 5,000 = grand 1,79,100
    expect(html).toContain('₹1,79,100');
  });

  it('renders a rounding adjustment line when non-zero (including negative)', () => {
    const html = buildQuoteHtml({
      ...doc,
      grandTotal: 179000,
      charges: { flatCharge: 5000, flatChargeLabel: 'Site & installation', adjustment: -100 },
    });
    expect(html).toContain('Rounding adjustment');
    expect(html).toContain('-₹100');
  });

  it('renders no charge rows when charges is absent or all-zero', () => {
    expect(buildQuoteHtml(doc)).not.toContain('Rounding adjustment');
    expect(buildQuoteHtml({ ...doc, charges: null })).not.toContain('Rounding adjustment');
    const z = buildQuoteHtml({ ...doc, charges: { flatCharge: 0, flatChargeLabel: 'ZeroLabel', adjustment: 0 } });
    expect(z).not.toContain('Rounding adjustment');
    expect(z).not.toContain('ZeroLabel');
  });

  it('escapes the charge label', () => {
    const html = buildQuoteHtml({
      ...doc,
      grandTotal: 179100,
      charges: { flatCharge: 5000, flatChargeLabel: '<b>fee</b>', adjustment: 0 },
    });
    expect(html).toContain('&lt;b&gt;fee&lt;/b&gt;');
    expect(html).not.toContain('<b>fee</b>');
  });
});
