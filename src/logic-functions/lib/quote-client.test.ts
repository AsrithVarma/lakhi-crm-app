import { describe, expect, it } from 'vitest';

import {
  getActiveFlatCharge,
  getActivePricingRules,
  getOpportunityForQuote,
  getQuoteForDocument,
  getSiteVisit,
} from './quote-client';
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

/* -------------------------------------------------------------------------- */
/* Single-record getters must be null-safe on a miss (not 500)                */
/* -------------------------------------------------------------------------- */

/**
 * Fake GenqlClient modelling Twenty's real resolver contract:
 *  - the PLURAL resolver (quotes/opportunities/siteVisits) returns { edges } and
 *    is EMPTY on a miss — never throws;
 *  - the SINGULAR resolver (quote/opportunity/siteVisit) THROWS "Record not found"
 *    on a miss, so a getter still using it surfaces a 500 instead of returning null.
 * `store` maps a plural resolver key -> its records.
 */
function storeClient(store: Record<string, Array<Record<string, unknown>>>) {
  const pluralOf: Record<string, string> = {
    quote: 'quotes',
    opportunity: 'opportunities',
    siteVisit: 'siteVisits',
  };
  const client = {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    query: async (req: Record<string, any>) => {
      const key = Object.keys(req)[0];
      const idEq = req[key]?.__args?.filter?.id?.eq;
      if (key in store) {
        const rows = store[key].filter((r) => idEq == null || r.id === idEq);
        return { [key]: { edges: rows.map((node) => ({ node })) } };
      }
      if (key in pluralOf) {
        const row = (store[pluralOf[key]] ?? []).find((r) => r.id === idEq);
        if (!row) throw new Error('Record not found'); // Twenty's singular-resolver miss
        return { [key]: row };
      }
      return {};
    },
    mutation: async () => ({}),
  };
  return client as unknown as Parameters<typeof getQuoteForDocument>[0];
}

const money = (inr: number) => ({ amountMicros: inr * 1_000_000, currencyCode: 'INR' });

describe('single-record getters on a miss (null, never throw)', () => {
  it('getQuoteForDocument returns null when the quote does not exist', async () => {
    expect(await getQuoteForDocument(storeClient({ quotes: [] }), 'missing')).toBeNull();
  });

  it('getOpportunityForQuote returns null when the opportunity does not exist', async () => {
    expect(await getOpportunityForQuote(storeClient({ opportunities: [] }), 'missing')).toBeNull();
  });

  it('getSiteVisit returns null when the site visit does not exist', async () => {
    expect(await getSiteVisit(storeClient({ siteVisits: [] }), 'missing')).toBeNull();
  });

  it('getQuoteForDocument maps the header/total fields when the quote exists', async () => {
    const q = await getQuoteForDocument(
      storeClient({
        quotes: [
          {
            id: 'q1',
            name: 'Quote A',
            version: 1,
            status: 'DRAFT',
            notes: null,
            createdAt: '2026-06-01T00:00:00.000Z',
            opportunityId: 'opp1',
            grandTotal: money(123456),
          },
        ],
      }),
      'q1',
    );
    expect(q).toEqual({
      id: 'q1',
      name: 'Quote A',
      version: 1,
      status: 'DRAFT',
      notes: null,
      createdAt: '2026-06-01T00:00:00.000Z',
      opportunityId: 'opp1',
      grandTotalInr: 123456,
    });
  });

  it("getQuoteForDocument returns the quote's stored payment split", async () => {
    const q = await getQuoteForDocument(
      storeClient({ quotes: [{ id: 'q2', paymentSplit: '50/50' }] }),
      'q2',
    );
    expect(q?.paymentSplit).toBe('50/50');
  });
});
