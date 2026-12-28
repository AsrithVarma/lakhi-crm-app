/**
 * Phone normalisation. Lakhi stores every phone as +91XXXXXXXXXX (CLAUDE.md).
 * Indian mobile numbers are 10 digits starting 6-9. This helper is pure and is
 * used by the lead-intake endpoints to dedupe leads by phone.
 */

const INDIA_CC = '91';

/**
 * Normalise a raw phone string to +91XXXXXXXXXX, or return null when it cannot be
 * turned into a valid Indian mobile number. Accepts spaces, dashes, brackets,
 * a leading +91 / 91 / 0, and extracts the trailing 10 digits.
 */
export function normalizeIndianPhone(raw: string | null | undefined): string | null {
  if (raw == null) {
    return null;
  }

  // Keep digits only (drop +, spaces, dashes, brackets, etc.).
  let digits = String(raw).replace(/\D+/g, '');

  if (digits.length === 0) {
    return null;
  }

  // Strip a country code / trunk prefix to get the 10-digit subscriber number.
  if (digits.length === 12 && digits.startsWith(INDIA_CC)) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  } else if (digits.length > 10) {
    // Fall back to the trailing 10 digits (handles 0091…, +91 0…, etc.).
    digits = digits.slice(-10);
  }

  if (digits.length !== 10) {
    return null;
  }

  // Indian mobile numbers start with 6, 7, 8 or 9.
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return null;
  }

  return `+${INDIA_CC}${digits}`;
}
