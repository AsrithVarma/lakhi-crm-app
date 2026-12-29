/**
 * M2 / Phase 2 — Twenty API helpers for the quote auto-draft.
 *
 * Same genql-shaped, app-role contract as twenty-client.ts / project-client.ts.
 * The restricted application role rejects relation sub-selects, so related
 * records (a visit's measurements, the opportunity's existing quotes) are read
 * with a scalar FK filter, never by relation traversal. Money is a composite
 * ({ amountMicros, currencyCode }); these helpers convert to/from plain INR.
 */

import type { appClient } from 'src/logic-functions/lib/twenty-client';
import type { MeasurementLike, RateCardLike } from 'src/logic-functions/lib/quote-draft';

type GenqlClient = ReturnType<typeof appClient>;

/** INR number -> Twenty currency composite. */
export const inrToMoney = (inr: number): { amountMicros: number; currencyCode: string } => ({
  amountMicros: Math.round(inr * 1_000_000),
  currencyCode: 'INR',
});

/** Twenty currency composite -> INR number (null when absent). */
export const moneyToInr = (money: unknown): number | null => {
  const micros = (money as { amountMicros?: number | string } | null)?.amountMicros;
  if (micros == null) return null;
  const n = typeof micros === 'string' ? Number(micros) : micros;
  return Number.isFinite(n) ? n / 1_000_000 : null;
};

/* -------------------------------------------------------------------------- */
/* Site visit + measurements                                                  */
/* -------------------------------------------------------------------------- */

export type SiteVisitForQuote = { id: string; status: string | null; opportunityId: string | null };

export async function getSiteVisit(client: GenqlClient, id: string): Promise<SiteVisitForQuote | null> {
  const res = await client.query({
    siteVisit: {
      __args: { filter: { id: { eq: id } } },
      id: true,
      status: true,
      opportunityId: true,
    },
  });
  const v = res?.siteVisit;
  if (!v?.id) return null;
  return { id: String(v.id), status: v.status ?? null, opportunityId: v.opportunityId ?? null };
}

export async function getMeasurementsForVisit(client: GenqlClient, siteVisitId: string): Promise<MeasurementLike[]> {
  const res = await client.query({
    measurements: {
      __args: { filter: { siteVisitId: { eq: siteVisitId } }, first: 200 },
      edges: {
        node: {
          id: true,
          createdAt: true,
          room: true,
          itemType: true,
          widthFt: true,
          heightFt: true,
          areaSqft: true,
          runningFt: true,
          quantity: true,
        },
      },
    },
  });
  const edges = res?.measurements?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter(Boolean)
    // Capture order: the query has no guaranteed order, so sort by creation time
    // in the handler. This keeps the section letters (A, B, C …) stable and in
    // the order the designer measured the rooms.
    .sort((a: any, b: any) => String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? '')))
    .map((m: any) => ({
      id: m.id ? String(m.id) : null,
      room: m.room ?? null,
      itemType: m.itemType ?? null,
      widthFt: m.widthFt ?? null,
      heightFt: m.heightFt ?? null,
      areaSqft: m.areaSqft ?? null,
      runningFt: m.runningFt ?? null,
      quantity: m.quantity ?? null,
    }));
}

/* -------------------------------------------------------------------------- */
/* Opportunity (finish tier) + Rate Card                                      */
/* -------------------------------------------------------------------------- */

export async function getOpportunityForQuote(
  client: GenqlClient,
  id: string,
): Promise<{ id: string; name: string | null; finishTier: string | null } | null> {
  const res = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: id } } },
      id: true,
      name: true,
      finishTier: true,
    },
  });
  const o = res?.opportunity;
  if (!o?.id) return null;
  return { id: String(o.id), name: o.name ?? null, finishTier: o.finishTier ?? null };
}

export async function getActiveRateCardItems(client: GenqlClient): Promise<RateCardLike[]> {
  const res = await client.query({
    rateCardItems: {
      __args: { filter: { isActive: { eq: true } }, first: 200 },
      edges: {
        node: {
          id: true,
          category: true,
          tier: true,
          unit: true,
          sellRate: { amountMicros: true, currencyCode: true },
          gstPercent: true,
          sacHsnCode: true,
        },
      },
    },
  });
  const edges = res?.rateCardItems?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter((n: any) => n?.id)
    .map((n: any) => ({
      id: String(n.id),
      category: n.category ?? null,
      tier: n.tier ?? null,
      unit: n.unit ?? null,
      sellRate: moneyToInr(n.sellRate),
      gstPercent: n.gstPercent ?? null,
      sacHsnCode: n.sacHsnCode ?? null,
    }));
}

/* -------------------------------------------------------------------------- */
/* Quote + Quote Line Item                                                    */
/* -------------------------------------------------------------------------- */

/** Any Rate Card Item exists? (seed-only-if-empty guard; active or not). */
export async function countRateCardItems(client: GenqlClient): Promise<number> {
  const res = await client.query({
    rateCardItems: { __args: { first: 1 }, edges: { node: { id: true } } },
  });
  return res?.rateCardItems?.edges?.length ?? 0;
}

/** Create one Rate Card Item (used by the post-install seed). */
export async function createRateCardItem(client: GenqlClient, data: Record<string, unknown>): Promise<string | null> {
  const res = await client.mutation({ createRateCardItem: { __args: { data }, id: true } });
  return res?.createRateCardItem?.id ?? null;
}

/** Count quotes already attached to an opportunity (idempotency guard). */
export async function countQuotesForOpportunity(client: GenqlClient, opportunityId: string): Promise<number> {
  const res = await client.query({
    quotes: {
      __args: { filter: { opportunityId: { eq: opportunityId } }, first: 1 },
      edges: { node: { id: true } },
    },
  });
  return res?.quotes?.edges?.length ?? 0;
}

export async function createQuote(client: GenqlClient, data: Record<string, unknown>): Promise<string | null> {
  const res = await client.mutation({ createQuote: { __args: { data }, id: true } });
  return res?.createQuote?.id ?? null;
}

export async function createQuoteLineItem(client: GenqlClient, data: Record<string, unknown>): Promise<string | null> {
  const res = await client.mutation({ createQuoteLineItem: { __args: { data }, id: true } });
  return res?.createQuoteLineItem?.id ?? null;
}

export type QuoteForAcceptance = {
  id: string;
  status: string | null;
  grandTotalInr: number | null;
  opportunityId: string | null;
};

/** Read the fields needed to act on a quote reaching Accepted (scalar-only, app-role safe). */
export async function getQuoteForAcceptance(client: GenqlClient, id: string): Promise<QuoteForAcceptance | null> {
  const res = await client.query({
    quote: {
      __args: { filter: { id: { eq: id } } },
      id: true,
      status: true,
      opportunityId: true,
      grandTotal: { amountMicros: true, currencyCode: true },
    },
  });
  const q = res?.quote;
  if (!q?.id) return null;
  return {
    id: String(q.id),
    status: q.status ?? null,
    grandTotalInr: moneyToInr(q.grandTotal),
    opportunityId: q.opportunityId ?? null,
  };
}
