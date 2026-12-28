import { describe, expect, it } from 'vitest';

import { normalizeIndianPhone } from 'src/logic-functions/lib/phone';

describe('normalizeIndianPhone', () => {
  it('normalises a bare 10-digit mobile', () => {
    expect(normalizeIndianPhone('9876543210')).toBe('+919876543210');
  });

  it('keeps an already +91-prefixed number', () => {
    expect(normalizeIndianPhone('+919876543210')).toBe('+919876543210');
  });

  it('strips spaces, dashes and brackets', () => {
    expect(normalizeIndianPhone('+91 98765-43210')).toBe('+919876543210');
    expect(normalizeIndianPhone('(0) 98765 43210')).toBe('+919876543210');
  });

  it('handles a leading 0 trunk prefix', () => {
    expect(normalizeIndianPhone('09876543210')).toBe('+919876543210');
  });

  it('handles 91 / 0091 country-code forms', () => {
    expect(normalizeIndianPhone('919876543210')).toBe('+919876543210');
    expect(normalizeIndianPhone('00919876543210')).toBe('+919876543210');
  });

  it('rejects numbers that are not valid Indian mobiles', () => {
    expect(normalizeIndianPhone('12345')).toBeNull();
    expect(normalizeIndianPhone('5432109876')).toBeNull(); // starts with 5
    expect(normalizeIndianPhone('')).toBeNull();
    expect(normalizeIndianPhone(null)).toBeNull();
    expect(normalizeIndianPhone(undefined)).toBeNull();
  });
});
