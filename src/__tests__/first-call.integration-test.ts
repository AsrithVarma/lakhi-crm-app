import { CoreApiClient } from 'twenty-client-sdk/core';
import { describe, expect, it } from 'vitest';

/**
 * Validates the first-call-on-new-lead automation end to end: creating an
 * Opportunity should cause firstCallDueAt to be set (async, in the worker),
 * and the seed-call-policy post-install should have created the active policy.
 */
describe('first-call-on-new-lead', () => {
  it('seeds a default Call Policy on install', async () => {
    const client = new CoreApiClient();
    const res = (await client.query({
      callPolicies: {
        __args: { filter: { isActive: { eq: true } }, first: 1 },
        edges: { node: { id: true, slaWorkingHours: true } },
      },
    } as any)) as any;
    const policy = res?.callPolicies?.edges?.[0]?.node;
    expect(policy).toBeTruthy();
    expect(policy.slaWorkingHours).toBe(2);
  });

  it('sets firstCallDueAt on a new opportunity from the policy SLA', async () => {
    const client = new CoreApiClient();

    const created = (await client.mutation({
      createOpportunity: {
        __args: { data: { name: `Test lead ${Date.now()}` } },
        id: true,
      },
    } as any)) as any;
    const id = created.createOpportunity.id as string;

    let firstCallDueAt: string | null = null;
    for (let i = 0; i < 30; i++) {
      const res = (await client.query({
        opportunities: {
          __args: { filter: { id: { eq: id } }, first: 1 },
          edges: { node: { id: true, firstCallDueAt: true } },
        },
      } as any)) as any;
      firstCallDueAt = res?.opportunities?.edges?.[0]?.node?.firstCallDueAt ?? null;
      if (firstCallDueAt) break;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    expect(firstCallDueAt).toBeTruthy();

    await client.mutation({
      destroyOpportunity: { __args: { id }, id: true },
    } as any);
  }, 40000);
});
