/**
 * M5 KPI engine (pure) — FY/period date math + KPI computation.
 *
 * All windowing is done on the IST calendar (the instance runs in IST) and the
 * Indian financial year (Apr-Mar; Q1 Apr-Jun, Q2 Jul-Sep, Q3 Oct-Dec festive,
 * Q4 Jan-Mar). Period bounds are half-open [start, end) and expressed as UTC
 * (Z) ISO strings — the UTC instant of the IST wall-clock boundary. No I/O.
 */

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export type Period = { label: string; start: string; end: string };

/** IST calendar parts (month is 0-based) for the instant `iso`. */
function istParts(iso: string): { y: number; m: number; day: number } {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) throw new Error(`kpi-engine: invalid date ${iso}`);
  const d = new Date(ms + IST_OFFSET_MS);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), day: d.getUTCDate() };
}

/** UTC-Z ISO string for IST wall-clock midnight of (y, m0, day). */
function istMidnightIso(y: number, m0: number, day: number): string {
  return new Date(Date.UTC(y, m0, day) - IST_OFFSET_MS).toISOString();
}

/** FY start calendar year for IST month m0 (April = index 3). */
function fyStartYear(y: number, m0: number): number {
  return m0 >= 3 ? y : y - 1;
}

/** Indian FY label, e.g. "2026-27", for the instant `iso`. */
export function financialYearOf(iso: string): string {
  const { y, m } = istParts(iso);
  const s = fyStartYear(y, m);
  return `${s}-${String(s + 1).slice(2)}`;
}

/** The FY period [Apr 1, next Apr 1) containing `iso`. */
export function fyPeriod(iso: string): Period {
  const { y, m } = istParts(iso);
  const s = fyStartYear(y, m);
  return {
    label: `${s}-${String(s + 1).slice(2)}`,
    start: istMidnightIso(s, 3, 1),
    end: istMidnightIso(s + 1, 3, 1),
  };
}

/** The FY quarter period containing `iso`, label e.g. "FY26-27 Q3". */
export function quarterPeriod(iso: string): Period {
  const { y, m } = istParts(iso);
  const s = fyStartYear(y, m);
  let q: number;
  let startYear: number;
  let startM0: number;
  if (m >= 3 && m <= 5) {
    q = 1; startYear = s; startM0 = 3;
  } else if (m >= 6 && m <= 8) {
    q = 2; startYear = s; startM0 = 6;
  } else if (m >= 9 && m <= 11) {
    q = 3; startYear = s; startM0 = 9;
  } else {
    q = 4; startYear = s + 1; startM0 = 0; // Jan-Mar of the next calendar year
  }
  const fyShort = `FY${String(s).slice(2)}-${String(s + 1).slice(2)}`;
  return {
    label: `${fyShort} Q${q}`,
    start: istMidnightIso(startYear, startM0, 1),
    end: istMidnightIso(startYear, startM0 + 3, 1),
  };
}

/** The calendar-month period containing `iso`, label e.g. "Dec 2026". */
export function monthPeriod(iso: string): Period {
  const { y, m } = istParts(iso);
  return {
    label: `${MONTHS[m]} ${y}`,
    start: istMidnightIso(y, m, 1),
    end: istMidnightIso(y, m + 1, 1),
  };
}

/** True when `iso` is a valid instant within [p.start, p.end). Null -> false. */
export function inPeriod(iso: string | null, p: Period): boolean {
  if (!iso) return false;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return false;
  return ms >= Date.parse(p.start) && ms < Date.parse(p.end);
}
