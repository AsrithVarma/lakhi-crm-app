import { describe, expect, it } from 'vitest';

import {
  PackageKind,
  PackageProjectType,
  RateCategory,
  RateTier,
} from 'src/constants/m2-identifiers';

import { buildDefaultPackages } from './package-defaults';
import { buildPackageQuoteDraft } from './package-quote';
import { buildRateSet } from './quote-draft';
import { buildReferenceRateCardItems } from './rate-card-defaults';

describe('buildDefaultPackages', () => {
  const packages = buildDefaultPackages();
  const scope = packages.filter((p) => p.kind === PackageKind.SCOPE);
  const fixed = packages.filter((p) => p.kind === PackageKind.FIXED);
  const scopeLines = scope.flatMap((p) => p.lines);

  it('ships at least one FIXED and one SCOPE package per tier', () => {
    expect(fixed.length).toBeGreaterThanOrEqual(1);
    expect(scope.length).toBeGreaterThanOrEqual(3);
    expect(scope.map((p) => p.tier).sort()).toEqual(Object.values(RateTier).sort());
  });

  it('uses only known categories and pricing modes, never DIMENSIONED', () => {
    expect(scopeLines.length).toBeGreaterThan(0);
    for (const line of scopeLines) {
      expect(Object.values(RateCategory)).toContain(line.category);
      expect(['AREA', 'PER_UNIT', 'LUMP_SUM', 'AS_PER_DESIGN']).toContain(line.pricingMode);
      expect(line.pricingMode).not.toBe('DIMENSIONED');
    }
  });

  it('gives FIXED a price with a 50/50 split and leaves SCOPE split blank', () => {
    for (const p of fixed) {
      expect(p.fixedPriceInr).toBeGreaterThan(0);
      expect(p.paymentSplit).toBe('50/50');
      expect(p.projectType).toBe(PackageProjectType.RENTAL_MAKEOVER);
    }
    for (const p of scope) {
      expect(p.fixedPriceInr).toBeNull();
      expect(p.paymentSplit).toBeNull();
    }
  });

  it('has no NaN numbers and a positive sequence on every line', () => {
    for (const p of packages) {
      expect(Number.isNaN(p.fixedPriceInr)).toBe(false);
      p.lines.forEach((line, i) => {
        expect(Number.isNaN(line.defaultAreaSqft)).toBe(false);
        expect(Number.isNaN(line.defaultQty)).toBe(false);
        expect(line.sequence).toBe(i + 1);
      });
    }
  });

  it('flags every package as an unconfirmed working default in the internal description', () => {
    for (const p of packages) {
      expect(p.description).toContain('Working default — confirm');
    }
  });

  it('keeps customer-facing scope summaries clean and standalone', () => {
    for (const p of packages) {
      expect(p.scopeSummary.length).toBeGreaterThan(0);
      expect(p.scopeSummary).not.toMatch(/working default|confirm/i);
      expect(p.scopeSummary).not.toMatch(/standard|premium|luxury/i);
    }
  });

  it('prices every non as-per-design line from the reference rate card', () => {
    const entries = buildReferenceRateCardItems().map((item, i) => ({
      id: String(i),
      category: item.category,
      tier: item.tier,
      sellRate: item.sellRateInr,
    }));
    for (const p of scope) {
      const draft = buildPackageQuoteDraft({
        pkg: { name: p.name, kind: 'SCOPE', fixedPriceInr: null, paymentSplit: null },
        lines: p.lines,
        rateCard: buildRateSet(entries, p.tier),
      });
      const asPerDesign = p.lines.filter((l) => l.pricingMode === 'AS_PER_DESIGN').length;
      expect(draft.unpricedCount).toBe(asPerDesign);
      expect(draft.grandTotal).toBeGreaterThan(0);
    }
  });
});
