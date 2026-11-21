import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

const DEFAULT_SLA_HOURS = 2;

/**
 * On a new Opportunity (lead), compute firstCallDueAt from the active Call
 * Policy SLA. Idempotent: skips if firstCallDueAt is already set. The SLA value
 * comes from the Call Policy record (data, not code), with a safe fallback.
 */
export default defineLogicFunction({
  universalIdentifier: '3b30cf46-63a9-424b-84d5-2b9bce559303',
  name: 'first-call-on-new-lead',
  description: 'Compute firstCallDueAt from the active Call Policy when a lead is created',
  timeoutSeconds: 60,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    action: 'created',
  },
  handler: async (payload: any) => {
    const client = new CoreApiClient();

    const opportunityId: string | undefined =
      payload?.recordId ?? payload?.properties?.after?.id;
    if (!opportunityId) {
      return { skipped: 'no recordId in payload' };
    }

    // Idempotency guard: skip if already computed.
    const current = (await client.query({
      opportunities: {
        __args: { filter: { id: { eq: opportunityId } }, first: 1 },
        edges: { node: { id: true, firstCallDueAt: true } },
      },
    } as any)) as any;
    const node = current?.opportunities?.edges?.[0]?.node;
    if (!node) {
      return { skipped: 'opportunity not found' };
    }
    if (node.firstCallDueAt) {
      return { skipped: 'firstCallDueAt already set' };
    }

    // Business rule as data: read the active Call Policy.
    const policyRes = (await client.query({
      callPolicies: {
        __args: { filter: { isActive: { eq: true } }, first: 1 },
        edges: { node: { id: true, slaWorkingHours: true } },
      },
    } as any)) as any;
    const policy = policyRes?.callPolicies?.edges?.[0]?.node;
    const slaHours =
      typeof policy?.slaWorkingHours === 'number' ? policy.slaWorkingHours : DEFAULT_SLA_HOURS;

    const dueAt = new Date(Date.now() + slaHours * 3_600_000).toISOString();

    await client.mutation({
      updateOpportunity: {
        __args: { id: opportunityId, data: { firstCallDueAt: dueAt } },
        id: true,
      },
    } as any);

    return { opportunityId, dueAt, slaHours };
  },
});
