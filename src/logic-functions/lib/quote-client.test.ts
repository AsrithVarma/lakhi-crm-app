import { describe, expect, it } from 'vitest';

import { getActiveFlatCharge, getActivePricingRules } from './quote-client';
import { NEUTRAL_PRICING_RULES } from './quote-pricing';

const micros = (inr: number) => ({ amountMicros: inr * 1_000_000, currencyCode: 'INR' });

/** Fake GenqlClient returning the given active-settings edges for the settings query. */
function clientWith(edges: unknown[]) {
  return {
    query: async (req: Record<string, unknown>) =>
      'quotePricingSettingsItems' in req ? { quotePricingSettingsItems: { edges } } : {},
    mutation: async () => ({}),
  } as unknown as Parameters<typeof getActivePricingRules>[0];
}

// Deliberately ordered [older, newer] so a naive edges[0] pick would choose the OLDER one.
const OLDER = {
  id: 'aaaa', createdAt: '2026-01-01T00:00:00.000Z',
  loadingPercent: 5, hardwareAllowancePercent: 1, flatChargeAmount: micros(1000), flatChargeLabel: 'Older fee',
  minimumOrderValue: micros(0), roundGrandTotalTo: 0,
  tierMultiplierStandard: 1, tierMultiplierPremium: 1, tierMultiplierLuxury: 1,
};
const NEWER = {
  id: 'bbbb', createdAt: '2026-06-01T00:00:00.000Z',
  loadingPercent: 10, hardwareAllowancePercent: 2, flatChargeAmount: micros(5000), flatChargeLabel: 'Site & installation',
  minimumOrderValue: micros(50000), roundGrandTotalTo: 1000,
  tierMultiplierStandard: 1, tierMultiplierPremium: 1.2, tierMultiplierLuxury: 1.5,
};

describe('getActivePricingRules', () => {
  it('returns NEUTRAL when there is no active settings record', async () => {
    expect(await getActivePricingRules(clientWith([]))).toEqual(NEUTRAL_PRICING_RULES);
  });

  it('deterministically picks the most recently created active record', async () => {
    const rules = await getActivePricingRules(clientWith([{ node: OLDER }, { node: NEWER }]));
    expect(rules.loadingPercent).toBe(10);
    expect(rules.hardwareAllowancePercent).toBe(2);
    expect(rules.flatChargeAmount).toBe(5000);
    expect(rules.minimumOrderValue).toBe(50000);
    expect(rules.roundGrandTotalTo).toBe(1000);
    expect(rules.tierMultipliers).toEqual({ STANDARD: 1, PREMIUM: 1.2, LUXURY: 1.5 });
  });

  it('is order-insensitive (same pick regardless of edge order)', async () => {
    const a = await getActivePricingRules(clientWith([{ node: OLDER }, { node: NEWER }]));
    const b = await getActivePricingRules(clientWith([{ node: NEWER }, { node: OLDER }]));
    expect(a).toEqual(b);
  });
});

describe('getActiveFlatCharge', () => {
  it('returns null when there is no active settings record', async () => {
    expect(await getActiveFlatCharge(clientWith([]))).toBeNull();
  });

  it('picks the most recently created active record', async () => {
    const flat = await getActiveFlatCharge(clientWith([{ node: OLDER }, { node: NEWER }]));
    expect(flat).toEqual({ amount: 5000, label: 'Site & installation' });
  });
});
