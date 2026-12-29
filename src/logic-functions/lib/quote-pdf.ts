/**
 * M2 / Phase 2 — Branded quote document as a real PDF (pure, no I/O).
 *
 * Renders the SAME structured QuoteDocument as lib/quote-document.ts (the HTML
 * builder) into an actual A4 PDF using pdf-lib — so the in-CRM "Download PDF"
 * link returns a true .pdf in one click, with no browser "Save as PDF" step.
 *
 * pdf-lib is pure JS (no headless browser, no native/WASM deps) so it bundles
 * and runs inside the logic-function sandbox. Two notes:
 *   - Fonts: a subset of DejaVu Sans (Regular + Bold) is embedded via fontkit so
 *     the rupee sign (₹) and typographic punctuation render; pdf-lib's standard
 *     fonts use WinAnsi, which has no ₹ glyph. `safe()` keeps Latin-1 + ₹ + a few
 *     marks and replaces anything else (e.g. non-Latin scripts) with "?", so a
 *     missing glyph can never crash or render as tofu.
 *   - Layout is hand-composed (pdf-lib has no HTML/CSS engine). It mirrors the
 *     HTML document's sections, not its pixels.
 *
 * Pure and deterministic, so it is unit-tested directly. Brand colours and the
 * logo come from src/constants (never hard-coded here); sell prices only — cost
 * and margin are never part of a QuoteDocument.
 */

import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from 'pdf-lib';

import { LAKHI_GREEN, LAKHI_INK, LAKHI_INK_MUTED, LAKHI_PINK } from 'src/constants/brand';
import { LAKHI_LOGO_DATA_URI } from 'src/constants/lakhi-logo-data';
import { DEJAVU_SANS_BOLD_B64, DEJAVU_SANS_REGULAR_B64 } from 'src/constants/lakhi-pdf-fonts';
import {
  DEFAULT_MATERIAL_SPECS,
  DEFAULT_TERMS,
  DEFAULT_WARRANTY,
  formatInr,
  inrInWords,
  type QuoteDocHeader,
  type QuoteDocLine,
  type QuoteDocSection,
  type QuoteDocument,
} from 'src/logic-functions/lib/quote-document';

/* -------------------------------------------------------------------------- */
/* Palette + text helpers                                                     */
/* -------------------------------------------------------------------------- */

const hexToRgb = (hex: string): RGB => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const PINK = hexToRgb(LAKHI_PINK);
const GREEN = hexToRgb(LAKHI_GREEN);
const INK = hexToRgb(LAKHI_INK);
const MUTED = hexToRgb(LAKHI_INK_MUTED);
const WHITE = rgb(1, 1, 1);
const HAIRLINE = rgb(0.937, 0.937, 0.937);
const GREY_BG = rgb(0.98, 0.98, 0.98);
const FOOT = rgb(0.65, 0.65, 0.65);

/** Glyphs beyond Latin-1 that the embedded DejaVu subset includes. */
const KEEP_EXTRA = '\u20B9\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u00B7\u2032\u2033';

/**
 * Keep only glyphs the embedded font subset can render: Latin-1 (incl. accents),
 * the rupee sign and a few typographic marks. Anything else (e.g. non-Latin
 * scripts) becomes "?", so a missing glyph never crashes or renders as tofu.
 */
export const safe = (s: unknown): string => {
  let out = '';
  for (const ch of String(s ?? '')) {
    if (ch === '\t') {
      out += ' ';
      continue;
    }
    const c = ch.codePointAt(0) ?? 0;
    out += (c >= 0x20 && c <= 0xff) || KEEP_EXTRA.includes(ch) ? ch : '?';
  }
  return out;
};

/** Money for the PDF, e.g. 174100 -> "₹1,74,100". */
const rs = (n: number): string => safe(formatInr(n));

/* -------------------------------------------------------------------------- */
/* Page geometry (A4 portrait, points)                                        */
/* -------------------------------------------------------------------------- */

const PW = 595.28;
const PH = 841.89;
const MX = 40; // left/right margin
const MTOP = 44;
const MBOT = 54; // leave room for the footer
const CW = PW - MX * 2; // content width

// Items table column right-edges (for right-aligned numeric cells).
const DESC_X = MX + 22;
const DESC_W = 206;
const COL_W_R = MX + 278;
const COL_H_R = MX + 328;
const COL_AREA_R = MX + 388;
const COL_RATE_R = MX + 450;
const COL_AMT_R = MX + CW;

/* -------------------------------------------------------------------------- */
/* Line wrapping                                                              */
/* -------------------------------------------------------------------------- */

const wrap = (text: string, font: PDFFont, size: number, maxWidth: number): string[] => {
  const words = safe(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let cur = '';
  const fits = (t: string) => font.widthOfTextAtSize(t, size) <= maxWidth;
  for (const w of words) {
    const trial = cur ? `${cur} ${w}` : w;
    if (fits(trial)) {
      cur = trial;
      continue;
    }
    if (cur) {
      lines.push(cur);
      cur = '';
    }
    if (fits(w)) {
      cur = w;
    } else {
      // hard-break a word longer than the column
      let chunk = '';
      for (const ch of w) {
        if (chunk && !fits(chunk + ch)) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      cur = chunk;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
};

/* -------------------------------------------------------------------------- */
/* Self-downloading page (binary-safe transport)                              */
/* -------------------------------------------------------------------------- */

/**
 * Wrap base64-encoded PDF bytes in a self-contained HTML page that reconstructs
 * the file in the browser and downloads it.
 *
 * Why: a logic-function HTTP route cannot emit raw binary — the function runtime
 * JSON-stringifies any non-string Response body, and a string body is re-encoded
 * as UTF-8 (which corrupts a PDF's compressed streams). So the PDF travels as
 * base64 text inside this page; `atob` + Blob rebuild the exact bytes, and an
 * anchor with a `download` attribute saves a true .pdf in one click. A visible
 * branded button is the fallback if the browser blocks the auto-download.
 *
 * `filename` must already be filesystem-safe ([\w.-]); it is placed in a JS
 * string and an attribute without further escaping.
 */
export const pdfDownloadPage = (pdfBase64: string, filename: string): string => `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${filename}</title>
<style>
  body { font-family: Inter, -apple-system, "Segoe UI", Roboto, sans-serif; color: ${LAKHI_INK}; margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; text-align: center; background: #FAFAFA; }
  .card { max-width: 440px; padding: 36px 28px; }
  h1 { color: ${LAKHI_PINK}; font-size: 18px; margin: 0 0 8px; }
  a.btn { display: inline-block; margin-top: 18px; background: ${LAKHI_PINK}; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; }
  p.muted { color: ${LAKHI_INK_MUTED}; font-size: 13px; margin-top: 16px; }
</style></head>
<body><div class="card">
  <h1>Lakhi Architects &amp; Interiors</h1>
  <p>Your quotation PDF is downloading&hellip;</p>
  <a id="dl" class="btn" href="#" download="${filename}">Download PDF</a>
  <p class="muted">If the download didn't start automatically, tap &ldquo;Download PDF&rdquo;.</p>
</div>
<script>
(function () {
  try {
    var b64 = "${pdfBase64}";
    var bin = atob(b64), n = bin.length, bytes = new Uint8Array(n);
    for (var i = 0; i < n; i++) bytes[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    var a = document.getElementById("dl");
    a.href = url;
    a.click();
  } catch (e) { /* fall back to the visible button */ }
})();
</script>
</body></html>`;

/* -------------------------------------------------------------------------- */
/* Document builder                                                           */
/* -------------------------------------------------------------------------- */

const amountText = (l: QuoteDocLine): string =>
  l.asPerDesign || l.amount == null ? 'As per design' : rs(l.amount);

const unitSuffix = (u: QuoteDocLine['lengthUnit']): string => (u === 'INCH' ? '"' : u === 'FT' ? "'" : '');

/** Build the complete branded A4 PDF for a quote. Returns the PDF bytes. */
export async function buildQuotePdf(doc: QuoteDocument): Promise<Uint8Array> {
  const specs = doc.materialSpecs ?? DEFAULT_MATERIAL_SPECS;
  const terms = doc.terms ?? DEFAULT_TERMS;
  const warranty = doc.warranty ?? DEFAULT_WARRANTY;

  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(safe(`${doc.header.quoteNumber} - Lakhi Interiors`));
  pdf.setAuthor('Lakhi Architects & Interiors');
  pdf.setCreator('Lakhi CRM');

  // Embedded DejaVu Sans subsets (so ₹ renders); subset again at embed time so
  // the output PDF only carries the glyphs this document actually uses.
  const font = await pdf.embedFont(Uint8Array.from(Buffer.from(DEJAVU_SANS_REGULAR_B64, 'base64')), { subset: true });
  const bold = await pdf.embedFont(Uint8Array.from(Buffer.from(DEJAVU_SANS_BOLD_B64, 'base64')), { subset: true });
  const italic = font; // no italic weight embedded; regular reads fine for the few italic lines

  let logo: PDFImage | null = null;
  try {
    logo = await pdf.embedPng(LAKHI_LOGO_DATA_URI); // pdf-lib accepts a base64 data URI
  } catch {
    logo = null; // degrade gracefully to a wordmark-only letterhead
  }

  let page = pdf.addPage([PW, PH]);
  let y = PH - MTOP;

  const widthOf = (t: string, f: PDFFont, s: number) => f.widthOfTextAtSize(t, s);
  const left = (t: string, x: number, baseY: number, s: number, f: PDFFont, c: RGB) =>
    page.drawText(safe(t), { x, y: baseY, size: s, font: f, color: c });
  const right = (t: string, rx: number, baseY: number, s: number, f: PDFFont, c: RGB) =>
    page.drawText(safe(t), { x: rx - widthOf(safe(t), f, s), y: baseY, size: s, font: f, color: c });

  const drawFooter = (p: PDFPage) =>
    p.drawText(safe('Lakhi Architects & Interiors · This quotation is valid for the approved scope. GST extra as applicable.'), {
      x: MX,
      y: 30,
      size: 7.5,
      font,
      color: FOOT,
    });

  const newPage = () => {
    drawFooter(page);
    page = pdf.addPage([PW, PH]);
    y = PH - MTOP;
  };

  /** Ensure `h` points fit above the bottom margin; page-break otherwise. */
  const need = (h: number) => {
    if (y - h < MBOT) newPage();
  };

  /* ----- letterhead ----- */
  // Constrain the logo by HEIGHT so the (tall) lockup fits the band and never
  // overlaps the title; cap the width too for very wide artwork.
  const LOGO_MAX_H = 40;
  const LOGO_MAX_W = 220;
  let logoH = 0;
  if (logo) {
    const ar = logo.width / logo.height;
    logoH = LOGO_MAX_H;
    let logoW = logoH * ar;
    if (logoW > LOGO_MAX_W) {
      logoW = LOGO_MAX_W;
      logoH = logoW / ar;
    }
    page.drawImage(logo, { x: MX, y: y - logoH, width: logoW, height: logoH });
  } else {
    left('Lakhi', MX, y - 24, 24, bold, PINK);
    logoH = 30;
  }
  const bandH = logoH + 14;
  const firmMid = y - bandH / 2;
  right('Lakhi Architects & Interiors', MX + CW, firmMid + 1, 13, bold, INK);
  right('Quotation', MX + CW, firmMid - 14, 10, font, MUTED);
  y -= bandH;
  page.drawLine({ start: { x: MX, y }, end: { x: MX + CW, y }, thickness: 2.5, color: PINK });
  y -= 26;

  /* ----- title ----- */
  left(`Quotation ${doc.header.quoteNumber}`, MX, y, 17, bold, PINK);
  y -= 22;

  /* ----- meta grid (two columns) ----- */
  const meta: [string, string][] = ([
    ['Quote', doc.header.version != null ? `${doc.header.quoteNumber} (v${doc.header.version})` : doc.header.quoteNumber],
    ['Date', doc.header.date],
    ['Client', doc.header.clientName],
    ['Project', doc.header.project],
    ['Area / BHK / facing', doc.header.areaBhkFacing],
    ['Finish', doc.header.finishTier],
    ['Status', doc.header.status],
  ] as [string, QuoteDocHeader[keyof QuoteDocHeader]][])
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => [k, String(v)] as [string, string]);

  const colW = CW / 2;
  for (let i = 0; i < meta.length; i += 2) {
    need(16);
    const rowY = y;
    for (let c = 0; c < 2; c++) {
      const item = meta[i + c];
      if (!item) continue;
      const x = MX + c * colW;
      left(`${item[0]}`, x, rowY, 8, font, MUTED);
      left(item[1], x + 96, rowY, 9, bold, INK);
    }
    y -= 15;
  }
  y -= 10;

  /* ----- section heading helper ----- */
  const h2 = (t: string) => {
    need(26);
    left(t.toUpperCase(), MX, y, 10, bold, GREEN);
    y -= 6;
    page.drawLine({ start: { x: MX, y }, end: { x: MX + CW, y }, thickness: 0.6, color: GREEN });
    y -= 14;
  };

  /* ----- scope & pricing ----- */
  h2('Scope & pricing');

  const itemsHeader = () => {
    need(18);
    page.drawRectangle({ x: MX, y: y - 15, width: CW, height: 15, color: GREEN });
    const hy = y - 11;
    left('#', MX + 4, hy, 8, bold, WHITE);
    left('Description', DESC_X, hy, 8, bold, WHITE);
    right('W', COL_W_R, hy, 8, bold, WHITE);
    right('H', COL_H_R, hy, 8, bold, WHITE);
    right('Area', COL_AREA_R, hy, 8, bold, WHITE);
    right('Rate', COL_RATE_R, hy, 8, bold, WHITE);
    right('Amount', COL_AMT_R - 4, hy, 8, bold, WHITE);
    y -= 15;
  };
  itemsHeader();

  const sectionTitle = (s: QuoteDocSection) => [s.code, s.room].filter(Boolean).join(' - ') || s.code;

  for (const section of doc.sections) {
    // section header row (pink)
    need(16);
    if (y === PH - MTOP) itemsHeader(); // just broke to a fresh page
    page.drawRectangle({ x: MX, y: y - 14, width: CW, height: 14, color: PINK });
    left(sectionTitle(section), MX + 4, y - 10.5, 8.5, bold, WHITE);
    y -= 14;

    section.lines.forEach((l, idx) => {
      const descLines = wrap(l.description, font, 8.5, DESC_W - 2);
      const rowH = Math.max(14, descLines.length * 11 + 4);
      if (y - rowH < MBOT) {
        newPage();
        itemsHeader();
      }
      const topBase = y - 10;
      left(String(idx + 1), MX + 4, topBase, 8.5, font, MUTED);
      descLines.forEach((dl, di) => left(dl, DESC_X, topBase - di * 11, 8.5, font, INK));
      right(l.width == null ? '-' : `${l.width}${unitSuffix(l.lengthUnit)}`, COL_W_R, topBase, 8.5, font, INK);
      right(l.height == null ? '-' : `${l.height}${unitSuffix(l.lengthUnit)}`, COL_H_R, topBase, 8.5, font, INK);
      right(l.areaSqft == null ? '-' : String(l.areaSqft), COL_AREA_R, topBase, 8.5, font, INK);
      right(l.rate == null ? '-' : rs(l.rate), COL_RATE_R, topBase, 8.5, font, INK);
      right(amountText(l), COL_AMT_R - 4, topBase, 8.5, font, INK);
      y -= rowH;
      page.drawLine({ start: { x: MX, y }, end: { x: MX + CW, y }, thickness: 0.4, color: HAIRLINE });
    });

    // subtotal row
    need(15);
    page.drawRectangle({ x: MX, y: y - 15, width: CW, height: 15, color: GREY_BG });
    left('Subtotal', DESC_X, y - 11, 8.5, bold, INK);
    right(rs(section.subtotal), COL_AMT_R - 4, y - 11, 8.5, bold, INK);
    y -= 19;
  }

  /* ----- totals (right-aligned block) ----- */
  y -= 10;
  need(60);
  const totalsLeft = MX + CW - 260;
  const totalRow = (label: string, amount: string, f: PDFFont, c: RGB, s = 9) => {
    left(label, totalsLeft, y, s, f, c);
    right(amount, COL_AMT_R - 4, y, s, f, c);
    y -= s + 7;
  };
  totalRow('Woodwork total', rs(doc.woodworkTotal), font, INK);
  totalRow('Services & finishing (K)', rs(doc.servicesTotal), font, INK);
  if (doc.charges) {
    if (doc.charges.flatCharge !== 0) totalRow(doc.charges.flatChargeLabel, rs(doc.charges.flatCharge), font, INK);
    if (doc.charges.adjustment !== 0) totalRow('Rounding adjustment', rs(doc.charges.adjustment), font, INK);
  }
  page.drawLine({ start: { x: totalsLeft, y: y + 6 }, end: { x: MX + CW, y: y + 6 }, thickness: 1.2, color: PINK });
  y -= 2;
  totalRow('Grand total', rs(doc.grandTotal), bold, PINK, 13);
  y -= 2;
  left(`Rupees ${inrInWords(doc.grandTotal)} only (excluding GST).`, MX, y, 9, italic, MUTED);
  y -= 22;

  /* ----- payment schedule ----- */
  h2('Payment schedule');
  need(16);
  page.drawRectangle({ x: MX, y: y - 15, width: CW, height: 15, color: GREEN });
  left('#', MX + 4, y - 11, 8, bold, WHITE);
  left('Stage', MX + 26, y - 11, 8, bold, WHITE);
  right('%', MX + 400, y - 11, 8, bold, WHITE);
  right('Amount', COL_AMT_R - 4, y - 11, 8, bold, WHITE);
  y -= 15;
  doc.paymentStages.forEach((stg, i) => {
    need(15);
    left(String(i + 1), MX + 4, y - 11, 8.5, font, MUTED);
    left(stg.label, MX + 26, y - 11, 8.5, font, INK);
    right(`${stg.percent}%`, MX + 400, y - 11, 8.5, font, INK);
    right(rs(stg.amount), COL_AMT_R - 4, y - 11, 8.5, font, INK);
    y -= 15;
    page.drawLine({ start: { x: MX, y }, end: { x: MX + CW, y }, thickness: 0.4, color: HAIRLINE });
  });
  if (doc.deliveryDays != null) {
    y -= 6;
    left(`Delivery: project completion in ${doc.deliveryDays} working days from the date of approved 2D drawings.`, MX, y, 8.5, font, MUTED);
    y -= 10;
  }
  y -= 12;

  /* ----- project scope (from the matching Scope Template) ----- */
  const inclusions = doc.scope?.inclusions ?? [];
  const exclusions = doc.scope?.exclusions ?? [];
  if (inclusions.length > 0 || exclusions.length > 0) {
    h2('Project scope');
    const scopeList = (label: string, items: string[], color: ReturnType<typeof rgb>) => {
      if (items.length === 0) return;
      need(13);
      left(label, MX, y - 9, 8.5, bold, INK);
      y -= 13;
      for (const it of items) {
        const lines = wrap(it, font, 8.5, CW - 16);
        const rowH = lines.length * 11 + 3;
        need(rowH);
        left('-', MX, y - 9, 8.5, font, MUTED);
        lines.forEach((l, di) => left(l, MX + 12, y - 9 - di * 11, 8.5, font, color));
        y -= rowH;
      }
    };
    scopeList('Inclusions', inclusions, INK);
    scopeList('Exclusions', exclusions, MUTED);
    y -= 12;
  }

  /* ----- material specifications ----- */
  h2('Material specifications');
  for (const s of specs) {
    const specLines = wrap(s.spec, font, 8.5, CW - 166);
    const rowH = Math.max(13, specLines.length * 11 + 2);
    need(rowH);
    const topBase = y - 10;
    left(s.category, MX, topBase, 8.5, bold, INK);
    specLines.forEach((sl, di) => left(sl, MX + 158, topBase - di * 11, 8.5, font, INK));
    y -= rowH;
    page.drawLine({ start: { x: MX, y }, end: { x: MX + CW, y }, thickness: 0.4, color: HAIRLINE });
  }
  y -= 14;

  /* ----- terms & conditions ----- */
  h2('Terms & conditions');
  for (const t of terms) {
    const tLines = wrap(t, font, 8.5, CW - 16);
    const rowH = tLines.length * 11 + 3;
    need(rowH);
    left('-', MX, y - 9, 8.5, font, MUTED);
    tLines.forEach((tl, di) => left(tl, MX + 12, y - 9 - di * 11, 8.5, font, INK));
    y -= rowH;
  }
  y -= 6;

  /* ----- warranty box ----- */
  const wLines = wrap(warranty, font, 8.5, CW - 24);
  const boxH = wLines.length * 11 + 12;
  need(boxH + 4);
  page.drawRectangle({ x: MX, y: y - boxH, width: CW, height: boxH, color: rgb(0.953, 0.973, 0.925) });
  page.drawRectangle({ x: MX, y: y - boxH, width: 3, height: boxH, color: GREEN });
  wLines.forEach((wl, di) => left(wl, MX + 12, y - 14 - di * 11, 8.5, font, INK));
  y -= boxH + 10;

  if (doc.notes) {
    const nLines = wrap(doc.notes, font, 8.5, CW);
    need(nLines.length * 11 + 4);
    nLines.forEach((nl, di) => left(nl, MX, y - di * 11, 8.5, italic, MUTED));
    y -= nLines.length * 11 + 6;
  }

  /* ----- signatures ----- */
  need(40);
  y -= 20;
  const sigW = CW * 0.42;
  page.drawLine({ start: { x: MX, y }, end: { x: MX + sigW, y }, thickness: 0.6, color: INK });
  page.drawLine({ start: { x: MX + CW - sigW, y }, end: { x: MX + CW, y }, thickness: 0.6, color: INK });
  left('For Lakhi Architects & Interiors', MX, y - 12, 8, font, MUTED);
  left('Accepted by client', MX + CW - sigW, y - 12, 8, font, MUTED);

  drawFooter(page);
  return pdf.save();
}
