/**
 * Phase 2, Task 5 — Opportunity record-page panel: generate a DRAFT quote, from a
 * package or from the latest completed site visit's measurements.
 *
 * Reads the current opportunity id (useSelectedRecordIds), lists active packages
 * via the authenticated GET route /s/active-packages, and on "Generate" POSTs
 * /s/quote-from-package { opportunityId, packageId, tier } with the signed-in
 * user's session (RestApiClient attaches the app token and refreshes on 401).
 * The route (role-gated to Designer / Sales Caller) creates a DRAFT quote and
 * returns { quoteId }. 403 → no permission; 400/404 → the route's message.
 *
 * "Generate from site visit measurements" POSTs /s/quote-from-measurements
 * { opportunityId } the same way. It does not depend on packages. Both buttons
 * are disabled while either request is in flight.
 *
 * Runs sandboxed (Web Worker). It calls APP ROUTES via RestApiClient only — never
 * the CoreApiClient — and never duplicates the pricing/create logic. The widget
 * sizes to its content (no internal scroll).
 */

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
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
  LAKHI_PINK_BORDER,
  LAKHI_WHITE,
} from 'src/constants/brand';
import {
  describeMeasuredResult,
  type MeasuredGenerateResponse,
  type MeasuredResult,
} from 'src/logic-functions/lib/measured-quote';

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

const errorMessageFor = (err: unknown): string => {
  if (!(err instanceof RestApiClientError)) return 'Something went wrong generating the quote.';
  if (err.status === 403) return "You don't have permission to generate quotes.";
  const body = err.body as { error?: string } | null | undefined;
  return body?.error ? body.error : `Request failed (${err.status ?? 'error'}).`;
};

// A server or network failure can happen after the quote and some lines were
// already saved, so say so before the user retries. 4xx means nothing was written.
const measuredErrorMessageFor = (err: unknown): string => {
  const rejected = err instanceof RestApiClientError && err.status !== undefined && err.status < 500;
  if (rejected) return errorMessageFor(err);
  // Server error bodies often lack end punctuation, so add it before the next sentence.
  const message = errorMessageFor(err).trim();
  const sentence = /[.!?]$/.test(message) ? message : `${message}.`;
  return `${sentence} A partial draft may have been saved; check Quotes before retrying.`;
};

const buttonStyle = (disabled: boolean): CSSProperties => ({
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px 14px',
  fontSize: '14px',
  fontWeight: 600,
  color: LAKHI_WHITE,
  background: disabled ? '#BFBFBF' : LAKHI_GREEN,
  border: 'none',
  borderRadius: '10px',
  cursor: disabled ? 'default' : 'pointer',
});

const QuoteNotice = ({ quoteId, message }: { quoteId: string; message: string }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      padding: '10px 12px',
      borderRadius: '8px',
      // Opaque, so the dark ink stays readable on Twenty's dark theme.
      background: LAKHI_WHITE,
      border: `1px solid ${LAKHI_PINK_BORDER}`,
    }}
  >
    <span style={{ fontSize: '13px', fontWeight: 600, color: LAKHI_INK }}>{message}</span>
    <a
      href={`/object/quote/${quoteId}`}
      style={{ fontSize: '13px', color: LAKHI_PINK, textDecoration: 'none' }}
    >
      Open the draft quote →
    </a>
  </div>
);

const lineNoun = (count: number | undefined): string => (count === 1 ? 'line' : 'lines');

const measuredMessage = (result: Extract<MeasuredResult, { quoteId: string }>): string => {
  if (result.kind === 'incomplete') {
    const of = result.linesExpected === undefined ? '' : ` of ${result.linesExpected}`;
    // In "X of Y lines" the noun agrees with Y; the verb agrees with X.
    const noun = lineNoun(result.linesExpected ?? result.linesCreated);
    const verb = result.linesCreated === 1 ? 'was' : 'were';
    return `Draft quote is incomplete: only ${result.linesCreated}${of} ${noun} ${verb} saved. Do not send it.`;
  }
  const needs = result.unpricedCount === 1 ? 'needs' : 'need';
  const unpriced = result.unpricedCount > 0 ? ` ${result.unpricedCount} still ${needs} a rate.` : '';
  return `Draft quote created with ${result.linesCreated} ${lineNoun(result.linesCreated)}.${unpriced}`;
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
  const [measuring, setMeasuring] = useState<boolean>(false);
  const [measured, setMeasured] = useState<MeasuredResult | null>(null);
  const [measuredError, setMeasuredError] = useState<string | null>(null);
  // Blocks a second click that arrives before the disabled button re-renders.
  const inFlight = useRef<boolean>(false);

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
    if (!opportunityId || !packageId || inFlight.current) return;
    inFlight.current = true;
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
      setErrorMsg(errorMessageFor(err));
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }, [opportunityId, packageId, tier]);

  const onGenerateMeasured = useCallback(async () => {
    if (!opportunityId || inFlight.current) return;
    inFlight.current = true;
    setMeasuring(true);
    setMeasured(null);
    setMeasuredError(null);
    try {
      const res = await new RestApiClient().post<MeasuredGenerateResponse>(
        '/s/quote-from-measurements',
        { opportunityId },
      );
      setMeasured(describeMeasuredResult(res));
    } catch (err) {
      setMeasuredError(measuredErrorMessageFor(err));
    } finally {
      inFlight.current = false;
      setMeasuring(false);
    }
  }, [opportunityId]);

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
          Open a single opportunity to generate a quote.
        </span>
      </div>
    );
  }

  const hasPackages = (packages?.length ?? 0) > 0;
  const busy = submitting || measuring;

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
            disabled={busy || !packageId}
            style={buttonStyle(busy || !packageId)}
          >
            {submitting ? 'Generating…' : 'Generate draft quote'}
          </button>

          {resultQuoteId ? (
            <QuoteNotice quoteId={resultQuoteId} message="Draft quote created." />
          ) : null}

          {errorMsg ? (
            <span style={{ fontSize: '13px', color: '#B4231F' }}>{errorMsg}</span>
          ) : null}
        </>
      )}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          borderTop: '1px solid #E0E0E0',
          paddingTop: '12px',
        }}
      >
        <span style={{ fontSize: '12px', color: LAKHI_INK_MUTED, lineHeight: 1.5 }}>
          Or price the latest completed site visit. Each run adds a new DRAFT version.
        </span>
        <button
          type="button"
          onClick={onGenerateMeasured}
          disabled={busy}
          style={buttonStyle(busy)}
        >
          {measuring ? 'Generating…' : 'Generate from site visit measurements'}
        </button>

        {measured && measured.kind !== 'unconfirmed' ? (
          <QuoteNotice quoteId={measured.quoteId} message={measuredMessage(measured)} />
        ) : null}

        {measured?.kind === 'unconfirmed' ? (
          <span style={{ fontSize: '13px', color: '#B4231F' }}>
            No quote was confirmed. Check Quotes before retrying.
          </span>
        ) : null}

        {measuredError ? (
          <span style={{ fontSize: '13px', color: '#B4231F' }}>{measuredError}</span>
        ) : null}
      </div>
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: QUOTE_FROM_PACKAGE_FRONT_COMPONENT_UID,
  name: 'Generate quote',
  description:
    'Opportunity record-page panel: generate a DRAFT quote from a package or from site visit measurements.',
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [
      STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    ],
  },
  component: QuoteFromPackageButton,
});
