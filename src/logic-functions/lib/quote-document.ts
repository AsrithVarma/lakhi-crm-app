/**
 * M2 / Phase 2 — Branded quote document builder (pure, no I/O).
 *
 * Turns a structured quote (header + room/service sections + totals + payment
 * schedule + material specs + terms) into one print-ready, A4, Lakhi-branded
 * HTML document. This is the REUSABLE "PDF generator": the HTML is the document;
 * any HTML→PDF path can render it (browser Print-to-PDF now, a headless renderer
 * or a service later). Pure and deterministic, so it is unit-tested directly.
 *
 * Brand colours and the logo come from src/constants (never hard-coded here).
 * All caller-supplied strings are HTML-escaped. Money is formatted in the Indian
 * system (₹1,74,100) and the grand total is also rendered in words, as the real
 * Lakhi quotes and the Letter of Agreement do.
 */

import {
  LAKHI_GREEN,
  LAKHI_INK,
  LAKHI_INK_MUTED,
  LAKHI_PINK,
} from 'src/constants/brand';
import { LAKHI_LOGO_DATA_URI } from 'src/constants/lakhi-logo-data';
import { round2, type PaymentSplit } from 'src/logic-functions/lib/quote-pricing';

export type QuoteDocLine = {
  description: string;
  width?: number | null;
  height?: number | null;
  lengthUnit?: 'FT' | 'INCH' | null;
  areaSqft?: number | null;
  rate?: number | null;
  amount?: number | null;
  /** when true (AS_PER_DESIGN), the amount cell shows "As per design" */
  asPerDesign?: boolean;
};

export type QuoteDocSection = {
  code: string;
  room?: string | null;
  kind: 'WOODWORK' | 'SERVICES';
  lines: QuoteDocLine[];
  subtotal: number;
};

export type QuoteDocHeader = {
  quoteNumber: string;
  version?: number | null;
  date?: string | null;
  clientName?: string | null;
  project?: string | null;
  areaBhkFacing?: string | null;
  finishTier?: string | null;
  status?: string | null;
};

export type PaymentStage = { label: string; percent: number; amount: number };

export type QuoteDocument = {
  header: QuoteDocHeader;
  sections: QuoteDocSection[];
  woodworkTotal: number;
  servicesTotal: number;
  grandTotal: number;
  /**
   * Grand-total-level charges that are NOT in any line amount, shown so the
   * document foots: a flat charge (labelled) and a rounding/floor adjustment.
   * woodworkTotal + servicesTotal + flatCharge + adjustment === grandTotal.
   * Omitted/null (or all-zero) → no rows, so a neutral-rules quote is unchanged.
   */
  charges?: { flatCharge: number; flatChargeLabel: string; adjustment: number } | null;
  paymentStages: PaymentStage[];
  deliveryDays?: number | null;
  /** Standard scope from the matching Scope Template; omitted/empty → no Scope block. */
  scope?: { inclusions: string[]; exclusions: string[] } | null;
  materialSpecs?: { category: string; spec: string }[];
  terms?: string[];
  warranty?: string | null;
  notes?: string | null;
};

/* -------------------------------------------------------------------------- */
/* Formatting helpers                                                         */
/* -------------------------------------------------------------------------- */

/** HTML-escape a caller-supplied string. */
export const esc = (s: unknown): string =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Indian-system rupee formatting, e.g. 174100 -> "₹1,74,100". */
export const formatInr = (n: number): string => {
  const neg = n < 0;
  const s = Math.round(Math.abs(n)).toString();
  const last3 = s.length > 3 ? s.slice(-3) : s;
  const rest = s.length > 3 ? s.slice(0, -3) : '';
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  return (neg ? '-' : '') + '₹' + grouped;
};

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const twoDigits = (n: number): string =>
  n < 20 ? ONES[n] : (TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''));

const threeDigits = (n: number): string => {
  const h = Math.floor(n / 100);
  const r = n % 100;
  return [h ? ONES[h] + ' Hundred' : '', r ? twoDigits(r) : ''].filter(Boolean).join(' ');
};

/** Indian-system number to words, e.g. 174100 -> "One Lakh Seventy Four Thousand One Hundred". */
export const inrInWords = (amount: number): string => {
  let num = Math.round(Math.abs(amount));
  if (num === 0) return 'Zero';
  const crore = Math.floor(num / 10000000); num %= 10000000;
  const lakh = Math.floor(num / 100000); num %= 100000;
  const thousand = Math.floor(num / 1000); num %= 1000;
  const parts = [
    crore ? threeDigits(crore) + ' Crore' : '',
    lakh ? threeDigits(lakh) + ' Lakh' : '',
    thousand ? threeDigits(thousand) + ' Thousand' : '',
    num ? threeDigits(num) : '',
  ].filter(Boolean);
  return parts.join(' ');
};

/* -------------------------------------------------------------------------- */
/* Default document text (data — editable; mirrors docs/m2-quote-format.md)   */
/* -------------------------------------------------------------------------- */

export const DEFAULT_MATERIAL_SPECS: { category: string; spec: string }[] = [
  { category: 'False ceiling', spec: 'USG / Saint-Gobain gypsum boards & channels' },
  { category: 'Plywood', spec: 'Century Sainik / Club / Guran 710; Action Tesa Boilo for kitchen base; 25 mm block board for sliding doors' },
  { category: 'Carcass', spec: '18–19 mm ply carcass, 8–9 mm ply box-back / wall panelling, 16 mm shutters' },
  { category: 'Hardware', spec: 'Ebco / Sleek / Hettich soft-close hinges' },
  { category: 'Laminates', spec: '0.8 mm inner liner, 1 mm shutter laminates' },
  { category: 'Acrylic', spec: '1.5 mm (Kooyoo) where specified' },
  { category: 'Electrical', spec: 'Polycab (or equivalent) wiring in false ceiling' },
  { category: 'Painting', spec: 'Birla wall-care putty + Asian primer & premium paint' },
  { category: 'Glass', spec: 'Saint-Gobain / equivalent' },
];

export const DEFAULT_TERMS: string[] = [
  'Quantities and amounts are indicative; the final quote is confirmed against the approved make-list and 2D drawings.',
  'Prices are valid for the approved scope only; post-approval deviations or site changes are charged separately.',
  'Handles / hardware allowance is 1% of project value unless itemised above.',
  'Granite, tiles, debris removal and deep cleaning may be charged as per actuals where noted.',
  'Material-lifting charges apply to the client if no service lift is available.',
  'GST is charged as applicable, over and above the amounts shown.',
];

export const DEFAULT_WARRANTY =
  '12-month service warranty from the date of handover, valid once full payment is cleared; covers the designer’s ' +
  'works and supplied materials only, and excludes civil, plumbing, and breakage of glass / granite / ceramic.';

/**
 * Default staged-payment split for the quotation (working default — confirm with
 * the owner). This is document-template data, like DEFAULT_TERMS / DEFAULT_WARRANTY
 * above (not a pricing number): it mirrors the split the auto-draft references
 * (10 / 50 / 35 / 5). Edit here, or pass a different split to buildPaymentStages.
 */
export const DEFAULT_PAYMENT_SPLIT: PaymentSplit = [
  { label: 'Advance / booking confirmation', percent: 10 },
  { label: 'On material procurement', percent: 50 },
  { label: 'During execution', percent: 35 },
  { label: 'On handover', percent: 5 },
];

/**
 * Turn a grand total + percentage split into payment stages. The last stage
 * absorbs the rounding remainder so the stage amounts sum exactly to the total.
 */
export const buildPaymentStages = (
  grandTotal: number,
  split: PaymentSplit = DEFAULT_PAYMENT_SPLIT,
): PaymentStage[] => {
  const total = Math.round(grandTotal);
  let allocated = 0;
  return split.map((s, i) => {
    const amount = i === split.length - 1 ? total - allocated : Math.round((total * s.percent) / 100);
    allocated += amount;
    return { label: s.label, percent: s.percent, amount };
  });
};

/**
 * Charge rows that make the document foot. When the stored grand total already
 * equals the line sum (e.g. a FIXED package) there is nothing to reconcile, so
 * no rows are shown even if a flat charge is configured. Otherwise: the active
 * flat charge plus whatever rounding/floor remains as a single adjustment.
 */
export const buildDocumentCharges = ({
  grandTotal,
  woodworkTotal,
  servicesTotal,
  flat,
}: {
  grandTotal: number;
  woodworkTotal: number;
  servicesTotal: number;
  flat: { amount: number; label: string } | null;
}): QuoteDocument['charges'] => {
  if (round2(grandTotal - woodworkTotal - servicesTotal) === 0) return null;
  const flatCharge = flat?.amount ?? 0;
  const adjustment = round2(grandTotal - woodworkTotal - servicesTotal - flatCharge);
  return { flatCharge, flatChargeLabel: flat?.label?.trim() || 'Additional charges', adjustment };
};

/* -------------------------------------------------------------------------- */
/* Document builder                                                           */
/* -------------------------------------------------------------------------- */

const amountCell = (l: QuoteDocLine): string =>
  l.asPerDesign || l.amount == null ? 'As per design' : formatInr(l.amount);

const sectionRows = (section: QuoteDocSection): string => {
  const rows = section.lines
    .map((l, i) => {
      const unit = l.lengthUnit === 'INCH' ? '″' : l.lengthUnit === 'FT' ? '′' : '';
      return `<tr>
        <td class="sr">${i + 1}</td>
        <td class="desc">${esc(l.description)}</td>
        <td class="num">${l.width == null ? '—' : esc(l.width) + unit}</td>
        <td class="num">${l.height == null ? '—' : esc(l.height) + unit}</td>
        <td class="num">${l.areaSqft == null ? '—' : esc(l.areaSqft)}</td>
        <td class="num">${l.rate == null ? '—' : formatInr(l.rate)}</td>
        <td class="num amt">${amountCell(l)}</td>
      </tr>`;
    })
    .join('');
  const title = [section.code, section.room].filter(Boolean).map(esc).join(' · ');
  return `<tr class="section-head"><td colspan="7">${title || esc(section.code)}</td></tr>
    ${rows}
    <tr class="subtotal"><td colspan="6">Subtotal</td><td class="num amt">${formatInr(section.subtotal)}</td></tr>`;
};

const headerMeta = (h: QuoteDocHeader): string => {
  const items: [string, unknown][] = [
    ['Quote', h.version != null ? `${h.quoteNumber} (v${h.version})` : h.quoteNumber],
    ['Date', h.date],
    ['Client', h.clientName],
    ['Project', h.project],
    ['Area / BHK / facing', h.areaBhkFacing],
    ['Finish', h.finishTier],
    ['Status', h.status],
  ];
  return items
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `<div class="meta-row"><span class="meta-k">${esc(k)}</span><span class="meta-v">${esc(v)}</span></div>`)
    .join('');
};

/** Totals rows for grand-total-level charges; empty string when there are none. */
const chargeRows = (charges: QuoteDocument['charges']): string => {
  if (!charges) return '';
  const flat = charges.flatCharge !== 0
    ? `\n    <tr><td>${esc(charges.flatChargeLabel)}</td><td class="num">${formatInr(charges.flatCharge)}</td></tr>`
    : '';
  const adj = charges.adjustment !== 0
    ? `\n    <tr><td>Rounding adjustment</td><td class="num">${formatInr(charges.adjustment)}</td></tr>`
    : '';
  return flat + adj;
};

/** Build the complete branded, print-ready HTML document for a quote. */
export const buildQuoteHtml = (doc: QuoteDocument): string => {
  const specs = doc.materialSpecs ?? DEFAULT_MATERIAL_SPECS;
  const terms = doc.terms ?? DEFAULT_TERMS;
  const warranty = doc.warranty ?? DEFAULT_WARRANTY;

  const sectionsHtml = doc.sections.map(sectionRows).join('');

  const paymentRows = doc.paymentStages
    .map(
      (s, i) => `<tr>
        <td class="num">${i + 1}</td>
        <td>${esc(s.label)}</td>
        <td class="num">${s.percent}%</td>
        <td class="num amt">${formatInr(s.amount)}</td>
      </tr>`,
    )
    .join('');

  const specRows = specs
    .map((s) => `<tr><td class="spec-k">${esc(s.category)}</td><td>${esc(s.spec)}</td></tr>`)
    .join('');

  const termItems = terms.map((t) => `<li>${esc(t)}</li>`).join('');

  const delivery =
    doc.deliveryDays != null
      ? `<p class="delivery">Delivery: project completion in <strong>${esc(doc.deliveryDays)} working days</strong> from the date of approved 2D drawings.</p>`
      : '';

  const incl = doc.scope?.inclusions ?? [];
  const excl = doc.scope?.exclusions ?? [];
  const scopeHtml =
    incl.length > 0 || excl.length > 0
      ? `
  <h2>Project scope</h2>
  ${incl.length > 0 ? `<p class="scope-k">Inclusions</p><ul class="scope">${incl.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
  ${excl.length > 0 ? `<p class="scope-k">Exclusions</p><ul class="scope excl">${excl.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`
      : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(doc.header.quoteNumber)} — Lakhi Interiors</title>
<style>
  @page { size: A4; margin: 16mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: Inter, -apple-system, "Segoe UI", Roboto, sans-serif; color: ${LAKHI_INK}; font-size: 12px; line-height: 1.5; margin: 0; }
  .sheet { max-width: 800px; margin: 0 auto; padding: 24px; }
  .letterhead { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid ${LAKHI_PINK}; padding-bottom: 14px; margin-bottom: 18px; }
  .letterhead img { height: 54px; width: auto; }
  .firm { text-align: right; font-size: 11px; color: ${LAKHI_INK_MUTED}; }
  .firm .name { font-size: 14px; font-weight: 700; color: ${LAKHI_INK}; }
  h1 { font-size: 18px; margin: 0 0 10px; color: ${LAKHI_PINK}; }
  h2 { font-size: 13px; margin: 22px 0 8px; color: ${LAKHI_GREEN}; text-transform: uppercase; letter-spacing: .4px; }
  .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 24px; margin-bottom: 8px; }
  .meta-row { display: flex; justify-content: space-between; border-bottom: 1px dotted #E4E4E4; padding: 2px 0; }
  .meta-k { color: ${LAKHI_INK_MUTED}; }
  .meta-v { font-weight: 600; }
  table { width: 100%; border-collapse: collapse; }
  .items th { background: ${LAKHI_GREEN}; color: #fff; font-weight: 600; font-size: 11px; padding: 6px 8px; text-align: left; }
  .items td { padding: 5px 8px; border-bottom: 1px solid #EFEFEF; vertical-align: top; }
  .items .num { text-align: right; white-space: nowrap; }
  .items .sr { color: ${LAKHI_INK_MUTED}; width: 26px; }
  .items .amt { font-variant-numeric: tabular-nums; }
  .section-head td { background: ${LAKHI_PINK}; color:#fff; font-weight: 700; font-size: 11px; letter-spacing:.3px; }
  .subtotal td { font-weight: 700; background: #FAFAFA; }
  .totals { margin-top: 14px; margin-left: auto; width: 320px; }
  .totals td { padding: 5px 8px; }
  .totals .num { text-align: right; font-variant-numeric: tabular-nums; }
  .totals .grand td { font-size: 15px; font-weight: 800; color: ${LAKHI_PINK}; border-top: 2px solid ${LAKHI_PINK}; }
  .words { font-style: italic; color: ${LAKHI_INK_MUTED}; margin: 4px 0 0; }
  .pay th, .spec th { background: ${LAKHI_GREEN}; color:#fff; padding:6px 8px; text-align:left; font-size:11px; }
  .pay td, .spec td { padding: 5px 8px; border-bottom: 1px solid #EFEFEF; }
  .pay .amt { text-align:right; font-variant-numeric: tabular-nums; }
  .spec-k { font-weight: 600; width: 160px; }
  ul.terms { margin: 6px 0; padding-left: 18px; }
  ul.terms li { margin: 3px 0; }
  .scope-k { font-weight: 600; margin: 8px 0 2px; color: ${LAKHI_INK}; }
  ul.scope { margin: 2px 0 6px; padding-left: 18px; }
  ul.scope li { margin: 2px 0; }
  ul.scope.excl li { color: ${LAKHI_INK_MUTED}; }
  .warranty { background: ${'rgba(120,184,56,0.10)'}; border-left: 3px solid ${LAKHI_GREEN}; padding: 8px 12px; margin-top: 8px; border-radius: 4px; }
  .sign { display: flex; justify-content: space-between; margin-top: 40px; }
  .sign div { width: 45%; border-top: 1px solid ${LAKHI_INK}; padding-top: 6px; font-size: 11px; color: ${LAKHI_INK_MUTED}; }
  .foot { margin-top: 26px; text-align: center; font-size: 10px; color: #A6A6A6; letter-spacing:.3px; }
  .note { font-size: 11px; color: ${LAKHI_INK_MUTED}; margin-top: 6px; }
  @media print { .sheet { padding: 0; } }
</style>
</head>
<body>
<div class="sheet">
  <div class="letterhead">
    <img src="${LAKHI_LOGO_DATA_URI}" alt="Lakhi — Architects & Interiors" />
    <div class="firm"><div class="name">Lakhi Architects &amp; Interiors</div>Quotation</div>
  </div>

  <h1>Quotation ${esc(doc.header.quoteNumber)}</h1>
  <div class="meta">${headerMeta(doc.header)}</div>

  <h2>Scope &amp; pricing</h2>
  <table class="items">
    <thead>
      <tr><th>#</th><th>Description</th><th>Width</th><th>Height</th><th>Area (sqft)</th><th>Rate</th><th>Amount</th></tr>
    </thead>
    <tbody>${sectionsHtml}</tbody>
  </table>

  <table class="totals">
    <tr><td>Woodwork total</td><td class="num">${formatInr(doc.woodworkTotal)}</td></tr>
    <tr><td>Services &amp; finishing (K)</td><td class="num">${formatInr(doc.servicesTotal)}</td></tr>${chargeRows(doc.charges)}
    <tr class="grand"><td>Grand total</td><td class="num">${formatInr(doc.grandTotal)}</td></tr>
  </table>
  <p class="words">Rupees ${esc(inrInWords(doc.grandTotal))} only (excluding GST).</p>

  <h2>Payment schedule</h2>
  <table class="pay">
    <thead><tr><th>#</th><th>Stage</th><th>%</th><th class="amt">Amount</th></tr></thead>
    <tbody>${paymentRows}</tbody>
  </table>
  ${delivery}
  ${scopeHtml}

  <h2>Material specifications</h2>
  <table class="spec"><tbody>${specRows}</tbody></table>

  <h2>Terms &amp; conditions</h2>
  <ul class="terms">${termItems}</ul>
  <div class="warranty">${esc(warranty)}</div>
  ${doc.notes ? `<p class="note">${esc(doc.notes)}</p>` : ''}

  <div class="sign">
    <div>For Lakhi Architects &amp; Interiors</div>
    <div>Accepted by client</div>
  </div>

  <div class="foot">Lakhi Architects &amp; Interiors · This quotation is valid for the approved scope. GST extra as applicable.</div>
</div>
</body>
</html>`;
};

/* -------------------------------------------------------------------------- */
/* Mapper: priced sections (engine) -> document sections                      */
/* -------------------------------------------------------------------------- */

/** Group flat priced line drafts (by sectionCode) into document sections. */
export const draftLinesToDocSections = (
  lines: {
    sectionCode: string;
    sectionKind: 'WOODWORK' | 'SERVICES';
    room?: string | null;
    name: string;
    width?: number | null;
    height?: number | null;
    lengthUnit?: 'FT' | 'INCH' | null;
    areaSqft?: number | null;
    rate?: number | null;
    amount?: number | null;
    pricingMode?: string | null;
  }[],
): QuoteDocSection[] => {
  const order: string[] = [];
  const map = new Map<string, QuoteDocSection>();
  for (const l of lines) {
    let sec = map.get(l.sectionCode);
    if (!sec) {
      sec = { code: l.sectionCode, room: l.room ?? null, kind: l.sectionKind, lines: [], subtotal: 0 };
      map.set(l.sectionCode, sec);
      order.push(l.sectionCode);
    }
    sec.lines.push({
      description: l.name,
      width: l.width ?? null,
      height: l.height ?? null,
      lengthUnit: l.lengthUnit ?? null,
      areaSqft: l.areaSqft ?? null,
      rate: l.rate ?? null,
      amount: l.amount ?? null,
      asPerDesign: l.pricingMode === 'AS_PER_DESIGN',
    });
    sec.subtotal += l.amount ?? 0;
  }
  return order.map((c) => map.get(c)!);
};
