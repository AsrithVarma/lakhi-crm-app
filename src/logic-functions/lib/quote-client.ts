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
import type { VisitRow } from 'src/logic-functions/lib/measured-quote';
import type { PackageLike, PackageLineLike } from 'src/logic-functions/lib/package-quote';
import type { DefaultPackage, DefaultPackageLine } from 'src/logic-functions/lib/package-defaults';
import type { MeasurementLike, RateCardLike } from 'src/logic-functions/lib/quote-draft';
import { NEUTRAL_PRICING_RULES, type PricingRules } from 'src/logic-functions/lib/quote-pricing';
import type { QuoteRow } from 'src/logic-functions/lib/quote-source';
import type { QuoteSource } from 'src/constants/m2-quote-identifiers';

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
    siteVisits: {
      __args: { filter: { id: { eq: id } }, first: 1 },
      edges: {
        node: {
          id: true,
          status: true,
          opportunityId: true,
        },
      },
    },
  });
  const v = res?.siteVisits?.edges?.[0]?.node;
  if (!v?.id) return null;
  return { id: String(v.id), status: v.status ?? null, opportunityId: v.opportunityId ?? null };
}

/** All site visits on an opportunity (scalar FK filter); the caller picks which one to use. */
export async function getSiteVisitsForOpportunity(client: GenqlClient, opportunityId: string): Promise<VisitRow[]> {
  const res = await client.query({
    siteVisits: {
      __args: { filter: { opportunityId: { eq: opportunityId } }, first: 200 },
      edges: { node: { id: true, status: true, visitDate: true, createdAt: true } },
    },
  });
  const edges = res?.siteVisits?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter((n: any) => n?.id)
    .map((n: any) => ({
      id: String(n.id),
      status: n.status ?? null,
      visitDate: n.visitDate ?? null,
      createdAt: n.createdAt ?? null,
    }));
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
): Promise<{ id: string; name: string | null; finishTier: string | null; projectType: string | null } | null> {
  const res = await client.query({
    opportunities: {
      __args: { filter: { id: { eq: id } }, first: 1 },
      edges: {
        node: {
          id: true,
          name: true,
          finishTier: true,
          projectType: true,
        },
      },
    },
  });
  const o = res?.opportunities?.edges?.[0]?.node;
  if (!o?.id) return null;
  return {
    id: String(o.id),
    name: o.name ?? null,
    finishTier: o.finishTier ?? null,
    projectType: o.projectType ?? null,
  };
}

/** Opportunity fields the messaging layer needs: display name + point-of-contact FK. */
export async function getOpportunityForMessaging(
  client: GenqlClient,
  id: string,
): Promise<{ id: string; name: string | null; pointOfContactId: string | null } | null> {
  const res = await client.query({
    opportunities: {
      __args: { filter: { id: { eq: id } }, first: 1 },
      edges: {
        node: {
          id: true,
          name: true,
          pointOfContactId: true,
        },
      },
    },
  });
  const o = res?.opportunities?.edges?.[0]?.node;
  if (!o?.id) return null;
  return { id: String(o.id), name: o.name ?? null, pointOfContactId: o.pointOfContactId ?? null };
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

/** Status + source of the quotes on an opportunity (scalar-only, app-role safe). */
export async function listQuotesForOpportunity(client: GenqlClient, opportunityId: string): Promise<QuoteRow[]> {
  const res = await client.query({
    quotes: {
      __args: { filter: { opportunityId: { eq: opportunityId } }, first: 200 },
      edges: { node: { id: true, status: true, source: true } },
    },
  });
  const edges = res?.quotes?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter((n: any) => n?.id)
    .map((n: any) => ({ id: String(n.id), status: n.status ?? null, source: n.source ?? null }));
}

/** Versions of the quotes on an opportunity (used to number the next one). */
export async function getQuoteVersionsForOpportunity(
  client: GenqlClient,
  opportunityId: string,
): Promise<{ version: number | null }[]> {
  const res = await client.query({
    quotes: {
      __args: { filter: { opportunityId: { eq: opportunityId } }, first: 200 },
      edges: { node: { id: true, version: true } },
    },
  });
  const edges = res?.quotes?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter((n: any) => n?.id)
    .map((n: any) => ({ version: n.version ?? null }));
}

/** Move a quote to another status (used to retire a superseded provisional draft). */
export async function updateQuoteStatus(client: GenqlClient, quoteId: string, status: string): Promise<void> {
  await client.mutation({ updateQuote: { __args: { id: quoteId, data: { status } }, id: true } });
}

/** `source` is optional: when omitted the Quote object's default (Manual) applies. */
export async function createQuote(
  client: GenqlClient,
  data: Record<string, unknown> & { source?: QuoteSource },
): Promise<string | null> {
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
    quotes: {
      __args: { filter: { id: { eq: id } }, first: 1 },
      edges: {
        node: {
          id: true,
          status: true,
          opportunityId: true,
          grandTotal: { amountMicros: true, currencyCode: true },
        },
      },
    },
  });
  const q = res?.quotes?.edges?.[0]?.node;
  if (!q?.id) return null;
  return {
    id: String(q.id),
    status: q.status ?? null,
    grandTotalInr: moneyToInr(q.grandTotal),
    opportunityId: q.opportunityId ?? null,
  };
}

/* -------------------------------------------------------------------------- */
/* Manual "send quote on WhatsApp"                                            */
/* -------------------------------------------------------------------------- */

export type QuoteForWhatsapp = {
  id: string;
  sendOnWhatsapp: boolean;
  opportunityId: string | null;
  grandTotalInr: number | null;
};

/** Read the fields the manual WhatsApp send needs (scalar-only, app-role safe). */
export async function getQuoteForWhatsapp(client: GenqlClient, id: string): Promise<QuoteForWhatsapp | null> {
  const res = await client.query({
    quotes: {
      __args: { filter: { id: { eq: id } }, first: 1 },
      edges: {
        node: {
          id: true,
          sendOnWhatsapp: true,
          opportunityId: true,
          grandTotal: { amountMicros: true, currencyCode: true },
        },
      },
    },
  });
  const q = res?.quotes?.edges?.[0]?.node;
  if (!q?.id) return null;
  return {
    id: String(q.id),
    sendOnWhatsapp: q.sendOnWhatsapp === true,
    opportunityId: q.opportunityId ?? null,
    grandTotalInr: moneyToInr(q.grandTotal),
  };
}

/** Set the Quote "Send on WhatsApp" flag (used to consume it once handled). */
export async function setQuoteSendOnWhatsapp(client: GenqlClient, quoteId: string, value: boolean): Promise<void> {
  await client.mutation({ updateQuote: { __args: { id: quoteId, data: { sendOnWhatsapp: value } }, id: true } });
}

/* -------------------------------------------------------------------------- */
/* Quote document export (branded HTML render)                                */
/* -------------------------------------------------------------------------- */

export type QuoteForDocument = {
  id: string;
  name: string | null;
  version: number | null;
  status: string | null;
  notes: string | null;
  createdAt: string | null;
  opportunityId: string | null;
  grandTotalInr: number | null;
  paymentSplit?: string;
};

/** Read a quote's header/total fields for the branded document (scalar-only). */
export async function getQuoteForDocument(client: GenqlClient, id: string): Promise<QuoteForDocument | null> {
  const res = await client.query({
    quotes: {
      __args: { filter: { id: { eq: id } }, first: 1 },
      edges: {
        node: {
          id: true,
          name: true,
          version: true,
          status: true,
          notes: true,
          createdAt: true,
          opportunityId: true,
          grandTotal: { amountMicros: true, currencyCode: true },
          paymentSplit: true,
        },
      },
    },
  });
  const q = res?.quotes?.edges?.[0]?.node;
  if (!q?.id) return null;
  return {
    id: String(q.id),
    name: q.name ?? null,
    version: q.version ?? null,
    status: q.status ?? null,
    notes: q.notes ?? null,
    createdAt: q.createdAt ?? null,
    opportunityId: q.opportunityId ?? null,
    grandTotalInr: moneyToInr(q.grandTotal),
    paymentSplit: q.paymentSplit ?? undefined,
  };
}

export type QuoteDocumentLink = {
  primaryLinkLabel: string;
  primaryLinkUrl: string;
  secondaryLinks: { label: string; url: string }[];
};

/** Current value of a quote's Document link field (primary URL only; app-role safe). */
export async function getQuoteDocumentLinkUrl(client: GenqlClient, quoteId: string): Promise<string | null> {
  const res = await client.query({
    quotes: {
      __args: { filter: { id: { eq: quoteId } }, first: 1 },
      edges: {
        node: {
          id: true,
          document: { primaryLinkUrl: true },
        },
      },
    },
  });
  const node = res?.quotes?.edges?.[0]?.node;
  const url = (node?.document as { primaryLinkUrl?: string | null } | null)?.primaryLinkUrl;
  return url ? String(url) : null;
}

/** Set a quote's Document link field (branded-export URL, Open + Download). */
export async function setQuoteDocumentLink(
  client: GenqlClient,
  quoteId: string,
  document: QuoteDocumentLink,
): Promise<void> {
  await client.mutation({ updateQuote: { __args: { id: quoteId, data: { document } }, id: true } });
}

export type QuoteLineForDocument = {
  sectionCode: string;
  sectionKind: 'WOODWORK' | 'SERVICES';
  room: string | null;
  name: string;
  width: number | null;
  height: number | null;
  lengthUnit: 'FT' | 'INCH' | null;
  areaSqft: number | null;
  rate: number | null;
  amount: number | null;
  pricingMode: string | null;
};

/** Read a quote's line items for the branded document, ordered as drafted (lineOrder asc). */
export async function getQuoteLineItemsForDocument(
  client: GenqlClient,
  quoteId: string,
): Promise<QuoteLineForDocument[]> {
  const res = await client.query({
    quoteLineItems: {
      __args: { filter: { quoteId: { eq: quoteId } }, first: 200 },
      edges: {
        node: {
          id: true,
          name: true,
          sectionCode: true,
          sectionKind: true,
          room: true,
          pricingMode: true,
          width: true,
          height: true,
          lengthUnit: true,
          areaSqft: true,
          lineOrder: true,
          rate: { amountMicros: true, currencyCode: true },
          amount: { amountMicros: true, currencyCode: true },
        },
      },
    },
  });
  const edges = res?.quoteLineItems?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter((n: any) => n?.id)
    .sort((a: any, b: any) => Number(a.lineOrder ?? 0) - Number(b.lineOrder ?? 0))
    .map((n: any) => ({
      sectionCode: String(n.sectionCode ?? ''),
      sectionKind: n.sectionKind === 'SERVICES' ? 'SERVICES' : 'WOODWORK',
      room: n.room ?? null,
      name: String(n.name ?? ''),
      width: n.width ?? null,
      height: n.height ?? null,
      lengthUnit: n.lengthUnit === 'INCH' ? 'INCH' : n.lengthUnit === 'FT' ? 'FT' : null,
      areaSqft: n.areaSqft ?? null,
      rate: moneyToInr(n.rate),
      amount: moneyToInr(n.amount),
      pricingMode: n.pricingMode ?? null,
    }));
}

/* -------------------------------------------------------------------------- */
/* Quote Pricing Settings (Phase 2 slice 1 — rules read at run time)          */
/* -------------------------------------------------------------------------- */

/**
 * Deterministically choose one active settings record when several exist: the
 * most recently created (createdAt desc), id as a stable tiebreak. Nothing
 * enforces a single active row, so without this the "active settings" would
 * depend on the API's unspecified ordering and pricing could flip run to run.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function pickLatestActive(edges: any): any {
  const nodes: any[] = (Array.isArray(edges) ? edges : []).map((e: any) => e?.node).filter(Boolean);
  if (nodes.length === 0) return null;
  return nodes.reduce((best: any, n: any) => {
    const bc = best.createdAt ?? '';
    const nc = n.createdAt ?? '';
    if (nc !== bc) return nc > bc ? n : best;
    return (n.id ?? '') > (best.id ?? '') ? n : best;
  });
}

/**
 * Read the active Quote Pricing Settings as a PricingRules. Returns the NEUTRAL
 * rules (no change to any total) when no active record exists, so the engine
 * always has a well-formed rule set and never throws on a missing settings row.
 */
export async function getActivePricingRules(client: GenqlClient): Promise<PricingRules> {
  const res = await client.query({
    quotePricingSettingsItems: {
      __args: { filter: { isActive: { eq: true } }, first: 100 },
      edges: {
        node: {
          id: true,
          createdAt: true,
          loadingPercent: true,
          hardwareAllowancePercent: true,
          flatChargeAmount: { amountMicros: true, currencyCode: true },
          minimumOrderValue: { amountMicros: true, currencyCode: true },
          roundGrandTotalTo: true,
          tierMultiplierStandard: true,
          tierMultiplierPremium: true,
          tierMultiplierLuxury: true,
        },
      },
    },
  });
  const n = pickLatestActive(res?.quotePricingSettingsItems?.edges);
  if (!n) return NEUTRAL_PRICING_RULES;
  return {
    loadingPercent: n.loadingPercent ?? 0,
    hardwareAllowancePercent: n.hardwareAllowancePercent ?? 0,
    flatChargeAmount: moneyToInr(n.flatChargeAmount) ?? 0,
    roundGrandTotalTo: n.roundGrandTotalTo ?? 0,
    minimumOrderValue: moneyToInr(n.minimumOrderValue) ?? 0,
    tierMultipliers: {
      STANDARD: n.tierMultiplierStandard ?? 1,
      PREMIUM: n.tierMultiplierPremium ?? 1,
      LUXURY: n.tierMultiplierLuxury ?? 1,
    },
  };
}

/** Any Quote Pricing Settings record exists? (seed-only-if-empty guard). */
export async function countQuotePricingSettings(client: GenqlClient): Promise<number> {
  const res = await client.query({
    quotePricingSettingsItems: { __args: { first: 1 }, edges: { node: { id: true } } },
  });
  return res?.quotePricingSettingsItems?.edges?.length ?? 0;
}

/** Create one Quote Pricing Settings record (used by the post-install seed). */
export async function createQuotePricingSettings(
  client: GenqlClient,
  data: Record<string, unknown>,
): Promise<string | null> {
  const res = await client.mutation({ createQuotePricingSettings: { __args: { data }, id: true } });
  return res?.createQuotePricingSettings?.id ?? null;
}

/**
 * Active flat charge (amount + its display label) for the quote document's totals
 * block. Display-only — the engine reads flatChargeAmount via getActivePricingRules;
 * this also returns the label (not part of the pure PricingRules type). null when
 * there is no active settings record.
 */
export async function getActiveFlatCharge(
  client: GenqlClient,
): Promise<{ amount: number; label: string } | null> {
  const res = await client.query({
    quotePricingSettingsItems: {
      __args: { filter: { isActive: { eq: true } }, first: 100 },
      edges: {
        node: {
          id: true,
          createdAt: true,
          flatChargeAmount: { amountMicros: true, currencyCode: true },
          flatChargeLabel: true,
        },
      },
    },
  });
  const n = pickLatestActive(res?.quotePricingSettingsItems?.edges);
  if (!n) return null;
  return { amount: moneyToInr(n.flatChargeAmount) ?? 0, label: n.flatChargeLabel ?? '' };
}

/* -------------------------------------------------------------------------- */
/* Scope Template (Phase 2 slice 1 — scope text on the quote document)        */
/* -------------------------------------------------------------------------- */

export type ScopeTemplateText = { inclusions: string | null; exclusions: string | null };

/**
 * First active Scope Template for a project type. Returns null when there is no
 * project type or no matching active template (the document then shows no Scope block).
 */
export async function getScopeTemplateForProjectType(
  client: GenqlClient,
  projectType: string | null,
): Promise<ScopeTemplateText | null> {
  if (!projectType) return null;
  const res = await client.query({
    scopeTemplates: {
      __args: { filter: { projectType: { eq: projectType }, isActive: { eq: true } }, first: 1 },
      edges: { node: { id: true, inclusions: true, exclusions: true } },
    },
  });
  const n = res?.scopeTemplates?.edges?.[0]?.node;
  if (!n) return null;
  return { inclusions: n.inclusions ?? null, exclusions: n.exclusions ?? null };
}

/** Any Scope Template record exists? (seed-only-if-empty guard). */
export async function countScopeTemplates(client: GenqlClient): Promise<number> {
  const res = await client.query({
    scopeTemplates: { __args: { first: 1 }, edges: { node: { id: true } } },
  });
  return res?.scopeTemplates?.edges?.length ?? 0;
}

/** Create one Scope Template record (used by the post-install seed). */
export async function createScopeTemplate(
  client: GenqlClient,
  data: Record<string, unknown>,
): Promise<string | null> {
  const res = await client.mutation({ createScopeTemplate: { __args: { data }, id: true } });
  return res?.createScopeTemplate?.id ?? null;
}

/* -------------------------------------------------------------------------- */
/* Package + Package Line (generate a quote from a package)                   */
/* -------------------------------------------------------------------------- */

export type PackageRecord = PackageLike & {
  id: string;
  tier: string | null;
  scopeSummary: string | null;
  isActive: boolean;
  projectType: string | null;
};

/** Any Package record exists? (seed-only-if-empty guard). */
export async function countPackages(client: GenqlClient): Promise<number> {
  const res = await client.query({
    packages: { __args: { first: 1 }, edges: { node: { id: true } } },
  });
  return res?.packages?.edges?.length ?? 0;
}

/** Create one active Package (used by the post-install seed). */
export async function createPackage(client: GenqlClient, pkg: DefaultPackage): Promise<string | null> {
  const { fixedPriceInr, lines: _lines, ...fields } = pkg;
  const data: Record<string, unknown> = { ...fields, isActive: true };
  if (fixedPriceInr != null) data.fixedPrice = inrToMoney(fixedPriceInr);
  const res = await client.mutation({ createPackage: { __args: { data }, id: true } });
  return res?.createPackage?.id ?? null;
}

/** Create one Package Line under a package (used by the post-install seed). */
export async function createPackageLine(
  client: GenqlClient,
  packageId: string,
  line: DefaultPackageLine,
): Promise<string | null> {
  const res = await client.mutation({
    createPackageLine: { __args: { data: { ...line, packageId } }, id: true },
  });
  return res?.createPackageLine?.id ?? null;
}

export async function getPackage(client: GenqlClient, packageId: string): Promise<PackageRecord | null> {
  const res = await client.query({
    packages: {
      __args: { filter: { id: { eq: packageId } }, first: 1 },
      edges: {
        node: {
          id: true,
          name: true,
          tier: true,
          kind: true,
          fixedPrice: { amountMicros: true, currencyCode: true },
          scopeSummary: true,
          paymentSplit: true,
          isActive: true,
          projectType: true,
        },
      },
    },
  });
  const p = res?.packages?.edges?.[0]?.node;
  if (!p?.id) return null;
  return {
    id: String(p.id),
    name: p.name ?? '',
    tier: p.tier ?? null,
    // An unset kind is treated as fixed, so it needs a price to be quoted.
    kind: p.kind === 'SCOPE' ? 'SCOPE' : 'FIXED',
    fixedPriceInr: moneyToInr(p.fixedPrice),
    scopeSummary: p.scopeSummary ?? null,
    paymentSplit: p.paymentSplit ?? null,
    isActive: p.isActive === true,
    projectType: p.projectType ?? null,
  };
}

/** A package's lines in sequence order (scalar FK filter). */
export async function getPackageLines(client: GenqlClient, packageId: string): Promise<PackageLineLike[]> {
  const res = await client.query({
    packageLines: {
      __args: {
        filter: { packageId: { eq: packageId } },
        orderBy: [{ sequence: 'AscNullsLast' }],
        first: 200,
      },
      edges: {
        node: {
          id: true,
          name: true,
          category: true,
          pricingMode: true,
          defaultAreaSqft: true,
          defaultQty: true,
          unitRate: { amountMicros: true, currencyCode: true },
          amount: { amountMicros: true, currencyCode: true },
          room: true,
          sequence: true,
        },
      },
    },
  });
  const edges = res?.packageLines?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter((n: any) => n?.id)
    .map((n: any) => ({
      name: n.name ?? undefined,
      category: n.category ?? undefined,
      pricingMode: n.pricingMode ?? undefined,
      defaultAreaSqft: n.defaultAreaSqft ?? null,
      defaultQty: n.defaultQty ?? null,
      unitRateInr: moneyToInr(n.unitRate),
      amountInr: moneyToInr(n.amount),
      room: n.room ?? null,
      sequence: n.sequence ?? null,
    }));
}

export type ActivePackage = {
  id: string;
  name: string;
  tier: string | null;
  kind: string | null;
  projectType: string | null;
  isActive: boolean;
};

/** Active packages for the picker, optionally narrowed to one project type. */
export async function getActivePackages(
  client: GenqlClient,
  projectType?: string | null,
): Promise<ActivePackage[]> {
  const res = await client.query({
    packages: {
      __args: {
        filter: { isActive: { eq: true }, ...(projectType ? { projectType: { eq: projectType } } : {}) },
        first: 200,
      },
      edges: { node: { id: true, name: true, tier: true, kind: true, projectType: true, isActive: true } },
    },
  });
  const edges = res?.packages?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter((n: any) => n?.id)
    .map((n: any) => ({
      id: String(n.id),
      name: n.name ?? '',
      tier: n.tier ?? null,
      kind: n.kind ?? null,
      projectType: n.projectType ?? null,
      isActive: n.isActive === true,
    }));
}

export async function updateOpportunityFinishTier(
  client: GenqlClient,
  opportunityId: string,
  tier: string,
): Promise<void> {
  await client.mutation({
    updateOpportunity: { __args: { id: opportunityId, data: { finishTier: tier } }, id: true },
  });
}
