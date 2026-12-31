/**
 * Phase 2, Task 5 — Opportunity record-page button: "Generate quote from package".
 *
 * Reads the current opportunity id (useSelectedRecordIds), lists active packages
 * via the authenticated GET route /s/active-packages, and on "Generate" POSTs
 * /s/quote-from-package { opportunityId, packageId, tier } with the signed-in
 * user's session (RestApiClient attaches the app token and refreshes on 401).
 * The route (role-gated to Designer / Sales Caller) creates a DRAFT quote and
 * returns { quoteId }. 403 → no permission; 400/404 → the route's message.
 *
 * Runs sandboxed (Web Worker). It calls APP ROUTES via RestApiClient only — never
 * the CoreApiClient — and never duplicates the pricing/create logic. The widget
 * sizes to its content (no internal scroll).
 */

import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import {
  defineFrontComponent,
  PageLayoutType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { useSelectedRecordIds } from 'twenty-sdk/front-component';
import { RestApiClient, RestApiClientError } from 'twenty-client-sdk/rest';

import { QUOTE_FROM_PACKAGE_FRONT_COMPONENT_UID } from 'src/constants/m2-quote-identifiers';
import {
  LAKHI_GREEN,
  LAKHI_INK,
  LAKHI_INK_MUTED,
  LAKHI_PINK,
  LAKHI_PINK_SOFT,
  LAKHI_WHITE,
} from 'src/constants/brand';

type ActivePackage = {
  id: string;
  name: string;
  tier: string | null;
  kind: string | null;
  projectType: string | null;
  isActive: boolean;
};

const TIERS: { value: string; label: string }[] = [
  { value: 'STANDARD', label: 'Standard' },
  { value: 'PREMIUM', label: 'Premium' },
  { value: 'LUXURY', label: 'Luxury' },
];
const TIER_VALUES = TIERS.map((tier) => tier.value);

const KIND_LABEL: Record<string, string> = { FIXED: 'Fixed price', SCOPE: 'Scope' };

const packageLabel = (pkg: ActivePackage): string => {
  const bits = [pkg.name || 'Package'];
  const extras = [pkg.tier, pkg.kind ? KIND_LABEL[pkg.kind] ?? pkg.kind : null]
    .filter(Boolean)
    .join(' · ');
  return extras ? `${bits[0]} (${extras})` : bits[0];
};

const defaultTierFor = (pkg: ActivePackage | undefined, fallback: string): string =>
  pkg?.tier && TIER_VALUES.includes(pkg.tier) ? pkg.tier : fallback;

const labelStyle: CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  color: LAKHI_INK_MUTED,
  marginBottom: '4px',
};

const controlStyle: CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '8px 10px',
  fontSize: '13px',
  color: LAKHI_INK,
  background: LAKHI_WHITE,
  border: '1px solid #E0E0E0',
  borderRadius: '8px',
};

const QuoteFromPackageButton = () => {
  const recordIds = useSelectedRecordIds();
  const opportunityId = recordIds.length === 1 ? recordIds[0] : null;

  const [packages, setPackages] = useState<ActivePackage[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [packageId, setPackageId] = useState<string>('');
  const [tier, setTier] = useState<string>('STANDARD');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [resultQuoteId, setResultQuoteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPackages(null);
    setLoadError(null);

    new RestApiClient()
      .get<{ packages?: ActivePackage[] }>('/s/active-packages')
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res?.packages) ? res.packages : [];
        setPackages(list);
        if (list.length > 0) {
          setPackageId(list[0].id);
          setTier(defaultTierFor(list[0], 'STANDARD'));
        }
      })
      .catch(() => {
        if (cancelled) return;
        setPackages([]);
        setLoadError('Could not load packages. Try reopening this tab.');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const onSelectPackage = (id: string) => {
    setPackageId(id);
    setTier((current) => defaultTierFor(packages?.find((p) => p.id === id), current));
    setResultQuoteId(null);
    setErrorMsg(null);
  };

  const onGenerate = useCallback(async () => {
    if (!opportunityId || !packageId || submitting) return;
    setSubmitting(true);
    setResultQuoteId(null);
    setErrorMsg(null);
    try {
      const res = await new RestApiClient().post<{ quoteId?: string }>(
        '/s/quote-from-package',
        { opportunityId, packageId, tier },
      );
      setResultQuoteId(res?.quoteId ?? null);
    } catch (err) {
      if (err instanceof RestApiClientError) {
        if (err.status === 403) {
          setErrorMsg("You don't have permission to generate quotes.");
        } else {
          const body = err.body as { error?: string } | null | undefined;
          setErrorMsg(
            body?.error ? body.error : `Request failed (${err.status ?? 'error'}).`,
          );
        }
      } else {
        setErrorMsg('Something went wrong generating the quote.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [opportunityId, packageId, tier, submitting]);

  const container: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
    boxSizing: 'border-box',
    padding: '16px',
    fontFamily:
      'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: LAKHI_INK,
  };

  if (!opportunityId) {
    return (
      <div style={container}>
        <span style={{ fontSize: '13px', color: LAKHI_INK_MUTED }}>
          Open a single opportunity to generate a quote from a package.
        </span>
      </div>
    );
  }

  const hasPackages = (packages?.length ?? 0) > 0;

  return (
    <div style={container}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <span style={{ fontSize: '15px', fontWeight: 700, color: LAKHI_PINK }}>
          Generate quote from package
        </span>
        <span style={{ fontSize: '12px', color: LAKHI_INK_MUTED, lineHeight: 1.5 }}>
          Creates a provisional DRAFT quote for this opportunity. A later measured
          site-visit quote supersedes it.
        </span>
      </div>

      {packages === null ? (
        <span style={{ fontSize: '13px', color: LAKHI_INK_MUTED }}>Loading packages…</span>
      ) : loadError ? (
        <span style={{ fontSize: '13px', color: '#B4231F' }}>{loadError}</span>
      ) : !hasPackages ? (
        <span style={{ fontSize: '13px', color: LAKHI_INK_MUTED }}>
          No active packages yet. Create one under Packages first.
        </span>
      ) : (
        <>
          <div>
            <div style={labelStyle}>Package</div>
            <select
              style={controlStyle}
              value={packageId}
              onChange={(e) => onSelectPackage(e.target.value)}
            >
              {packages!.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {packageLabel(pkg)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div style={labelStyle}>Finish tier</div>
            <select
              style={controlStyle}
              value={tier}
              onChange={(e) => {
                setTier(e.target.value);
                setResultQuoteId(null);
                setErrorMsg(null);
              }}
            >
              {TIERS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div style={{ fontSize: '11px', color: '#8A8A8A', lineHeight: 1.3 }}>
            Note: generating sets this opportunity&apos;s finish tier.
          </div>

          <button
            type="button"
            onClick={onGenerate}
            disabled={submitting || !packageId}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '10px 14px',
              fontSize: '14px',
              fontWeight: 600,
              color: LAKHI_WHITE,
              background: submitting || !packageId ? '#BFBFBF' : LAKHI_GREEN,
              border: 'none',
              borderRadius: '10px',
              cursor: submitting || !packageId ? 'default' : 'pointer',
            }}
          >
            {submitting ? 'Generating…' : 'Generate draft quote'}
          </button>

          {resultQuoteId ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                padding: '10px 12px',
                borderRadius: '8px',
                background: LAKHI_PINK_SOFT,
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: 600, color: LAKHI_INK }}>
                Draft quote created.
              </span>
              <a
                href={`/object/quote/${resultQuoteId}`}
                style={{ fontSize: '13px', color: LAKHI_PINK, textDecoration: 'none' }}
              >
                Open the draft quote →
              </a>
            </div>
          ) : null}

          {errorMsg ? (
            <span style={{ fontSize: '13px', color: '#B4231F' }}>{errorMsg}</span>
          ) : null}
        </>
      )}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: QUOTE_FROM_PACKAGE_FRONT_COMPONENT_UID,
  name: 'Generate quote from package',
  description:
    'Opportunity record-page button: pick an active package and finish tier to generate a DRAFT quote.',
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [
      STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    ],
  },
  component: QuoteFromPackageButton,
});
