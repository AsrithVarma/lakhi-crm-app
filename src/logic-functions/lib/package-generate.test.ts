import { describe, expect, it } from 'vitest';

import { PackageKind, RateTier } from 'src/constants/m2-identifiers';
import { BUILTIN_ADMIN_ROLE_UID } from 'src/constants/m2-quote-identifiers';
import {
  canGeneratePackageQuote,
  NO_LINES_ERROR,
  parseGenerateIds,
  resolveGenerateInputs,
} from 'src/logic-functions/lib/package-generate';
import designerRole from 'src/roles/designer.role';
import ownerAdminRole from 'src/roles/owner-admin.role';
import projectManagerRole from 'src/roles/project-manager.role';
import salesCallerRole from 'src/roles/sales-caller.role';

const scopePkg = {
  name: '2BHK',
  kind: PackageKind.SCOPE,
  fixedPriceInr: null,
  paymentSplit: null,
  tier: RateTier.PREMIUM as string | null,
};
const body = { opportunityId: 'opp-1', packageId: 'pkg-1' };

describe('resolveGenerateInputs', () => {
  it('rejects a missing or empty opportunityId', () => {
    expect(resolveGenerateInputs({ packageId: 'pkg-1' }, scopePkg, 1).ok).toBe(false);
    expect(resolveGenerateInputs({ ...body, opportunityId: '  ' }, scopePkg, 1).ok).toBe(false);
  });

  it('rejects a missing or empty packageId, and a non-object body', () => {
    expect(resolveGenerateInputs({ opportunityId: 'opp-1' }, scopePkg, 1).ok).toBe(false);
    expect(resolveGenerateInputs({ ...body, packageId: '' }, scopePkg, 1).ok).toBe(false);
    expect(resolveGenerateInputs(null, scopePkg, 1).ok).toBe(false);
  });

  it('rejects a fixed package with no price', () => {
    const result = resolveGenerateInputs(body, { ...scopePkg, kind: PackageKind.FIXED }, 1);
    expect(result).toEqual({ ok: false, error: expect.stringMatching(/price/) });
  });

  it('accepts a priced fixed package', () => {
    const pkg = { ...scopePkg, kind: PackageKind.FIXED, fixedPriceInr: 350000 };
    expect(resolveGenerateInputs(body, pkg, 1).ok).toBe(true);
  });

  it('rejects a scope package with no lines', () => {
    expect(resolveGenerateInputs(body, scopePkg, 0)).toEqual({ ok: false, error: NO_LINES_ERROR });
  });

  it('accepts a priced fixed package with no lines', () => {
    const pkg = { ...scopePkg, kind: PackageKind.FIXED, fixedPriceInr: 350000 };
    expect(resolveGenerateInputs(body, pkg, 0).ok).toBe(true);
  });

  it('uses a valid body tier', () => {
    expect(resolveGenerateInputs({ ...body, tier: RateTier.LUXURY }, scopePkg, 1)).toEqual({
      ok: true,
      inputs: { opportunityId: 'opp-1', packageId: 'pkg-1', tier: RateTier.LUXURY },
    });
  });

  it('falls back to the package tier when the body tier is absent or invalid', () => {
    for (const tier of [undefined, 'GOLD', 7]) {
      expect(resolveGenerateInputs({ ...body, tier }, scopePkg, 1)).toMatchObject({
        inputs: { tier: RateTier.PREMIUM },
      });
    }
  });

  it('yields a null tier when neither has one', () => {
    expect(resolveGenerateInputs(body, { ...scopePkg, tier: null }, 1)).toMatchObject({
      inputs: { tier: null },
    });
  });
});

describe('parseGenerateIds', () => {
  it('returns trimmed ids, or null when either is missing', () => {
    expect(parseGenerateIds({ opportunityId: ' a ', packageId: 'b' })).toEqual({
      opportunityId: 'a',
      packageId: 'b',
    });
    expect(parseGenerateIds({ opportunityId: 'a' })).toBeNull();
  });
});

describe('canGeneratePackageQuote', () => {
  const uid = (role: { config: { universalIdentifier: string } }) => ({
    universalIdentifier: role.config.universalIdentifier,
  });

  it('allows the Designer, Sales Caller and Owner/Admin roles', () => {
    expect(canGeneratePackageQuote([uid(designerRole)])).toBe(true);
    expect(canGeneratePackageQuote([uid(salesCallerRole)])).toBe(true);
    expect(canGeneratePackageQuote([uid(ownerAdminRole)])).toBe(true);
  });

  it('allows the built-in Admin role (the workspace owner)', () => {
    expect(canGeneratePackageQuote([{ universalIdentifier: BUILTIN_ADMIN_ROLE_UID }])).toBe(true);
  });

  it('refuses other roles and no roles', () => {
    expect(canGeneratePackageQuote([uid(projectManagerRole)])).toBe(false);
    expect(canGeneratePackageQuote([{ universalIdentifier: null }])).toBe(false);
    expect(canGeneratePackageQuote([])).toBe(false);
  });
});
