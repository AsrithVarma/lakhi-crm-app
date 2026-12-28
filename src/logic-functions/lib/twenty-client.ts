/**
 * Thin wrappers over the Twenty CoreApiClient (genql-style) for the M1 automations.
 *
 * All helpers act with the APPLICATION role (`runAs: 'application'`) so the
 * automations have deterministic permissions — the app's default function role
 * (see src/default-role.ts) is granted exactly the per-object access these calls
 * need. Record-event handlers also use the app role so their behaviour does not
 * depend on which user happened to trigger the event.
 *
 * The CoreApiClient is schema-generated at `twenty app generate-client` (run by
 * `apply`/`dev`); its generated types are not present at author time, so we call
 * through a minimal genql-shaped interface.
 */

import { CoreApiClient } from 'twenty-client-sdk/core';

import { INTERNAL_API_URL_ENV } from 'src/constants/m1-automation-identifiers';

type GenqlClient = {
  query: (request: unknown) => Promise<any>;
  mutation: (request: unknown) => Promise<any>;
};

/**
 * Resolve the GraphQL endpoint the function runtime should call. On managed
 * Twenty the platform sets TWENTY_INTERNAL_API_URL (preferred). On self-hosted
 * docker-compose the public TWENTY_API_URL (localhost:3000) is unreachable from
 * inside the worker container, so we fall back to the LAKHI_INTERNAL_API_URL app
 * variable (default http://server:3000) before the public URL.
 */
function resolveGraphqlUrl(): string | undefined {
  const base =
    process.env.TWENTY_INTERNAL_API_URL || process.env[INTERNAL_API_URL_ENV] || process.env.TWENTY_API_URL;
  return base ? `${base.replace(/\/+$/, '')}/graphql` : undefined;
}

/** A CoreApiClient acting as the application role, pointed at a reachable API URL. */
export function appClient(): GenqlClient {
  const url = resolveGraphqlUrl();
  const options: Record<string, unknown> = { runAs: 'application' };
  if (url) options.url = url;
  return new CoreApiClient(options) as unknown as GenqlClient;
}

/* -------------------------------------------------------------------------- */
/* Call Policy                                                                */
/* -------------------------------------------------------------------------- */

const CALL_POLICY_FIELDS = {
  id: true,
  name: true,
  slaWorkingHours: true,
  callingHourStart: true,
  callingHourEnd: true,
  callingDays: true,
  maxAttempts: true,
  attemptIntervalDays: true,
  whatsappAfterAttempt: true,
  lostAfterAttempt: true,
  reEngageMonths: true,
  isActive: true,
} as const;

export async function getActiveCallPolicy(client: GenqlClient): Promise<any | null> {
  const res = await client.query({
    callPolicies: {
      __args: { filter: { isActive: { eq: true } }, first: 1 },
      edges: { node: CALL_POLICY_FIELDS },
    },
  });
  return res?.callPolicies?.edges?.[0]?.node ?? null;
}

export async function countCallPolicies(client: GenqlClient): Promise<number> {
  const res = await client.query({
    callPolicies: { __args: { first: 1 }, edges: { node: { id: true } } },
  });
  return res?.callPolicies?.edges?.length ?? 0;
}

export async function createCallPolicy(client: GenqlClient, data: Record<string, unknown>): Promise<string | null> {
  const res = await client.mutation({ createCallPolicy: { __args: { data }, id: true } });
  return res?.createCallPolicy?.id ?? null;
}

/* -------------------------------------------------------------------------- */
/* Opportunity                                                                */
/* -------------------------------------------------------------------------- */

export async function getOpportunity(client: GenqlClient, id: string): Promise<any | null> {
  const res = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: id } } },
      id: true,
      name: true,
      lakhiStage: true,
      callAttempts: true,
      firstCallDueAt: true,
      createdAt: true,
    },
  });
  return res?.opportunity ?? null;
}

export async function updateOpportunity(
  client: GenqlClient,
  id: string,
  data: Record<string, unknown>,
): Promise<void> {
  await client.mutation({ updateOpportunity: { __args: { id, data }, id: true } });
}

export async function createOpportunity(client: GenqlClient, data: Record<string, unknown>): Promise<string | null> {
  const res = await client.mutation({ createOpportunity: { __args: { data }, id: true } });
  return res?.createOpportunity?.id ?? null;
}

/** Open (not DONE) task titles already linked to an opportunity — for idempotency. */
export async function openTaskTitlesForOpportunity(client: GenqlClient, opportunityId: string): Promise<string[]> {
  const res = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      taskTargets: { edges: { node: { task: { id: true, title: true, status: true } } } },
    },
  });
  const edges = res?.opportunity?.taskTargets?.edges ?? [];
  return edges
    .map((e: any) => e?.node?.task)
    .filter((t: any) => t && t.status !== 'DONE')
    .map((t: any) => String(t.title ?? ''));
}

/* -------------------------------------------------------------------------- */
/* Task + task target                                                         */
/* -------------------------------------------------------------------------- */

export async function createTask(
  client: GenqlClient,
  data: { title: string; dueAt?: string; status?: string },
): Promise<string | null> {
  const res = await client.mutation({
    createTask: { __args: { data: { status: 'TODO', ...data } }, id: true },
  });
  return res?.createTask?.id ?? null;
}

/** Link an existing task to one target record (opportunity and/or person). */
export async function linkTask(
  client: GenqlClient,
  taskId: string,
  targets: { opportunityId?: string; personId?: string },
): Promise<void> {
  const data: Record<string, unknown> = { taskId };
  if (targets.opportunityId) data.targetOpportunityId = targets.opportunityId;
  if (targets.personId) data.targetPersonId = targets.personId;
  await client.mutation({ createTaskTarget: { __args: { data }, id: true } });
}

/** Create a task and link it to an opportunity in one step. Returns the task id. */
export async function createTaskForOpportunity(
  client: GenqlClient,
  opportunityId: string,
  task: { title: string; dueAt?: string },
): Promise<string | null> {
  const taskId = await createTask(client, task);
  if (taskId) {
    await linkTask(client, taskId, { opportunityId });
  }
  return taskId;
}

/* -------------------------------------------------------------------------- */
/* Person                                                                     */
/* -------------------------------------------------------------------------- */

/** Find a person id by their stored 10-digit primary phone number. */
export async function findPersonIdByPhone(client: GenqlClient, phone10: string): Promise<string | null> {
  const res = await client.query({
    people: {
      __args: { filter: { phones: { primaryPhoneNumber: { eq: phone10 } } }, first: 1 },
      edges: { node: { id: true } },
    },
  });
  return res?.people?.edges?.[0]?.node?.id ?? null;
}

export async function createPerson(client: GenqlClient, data: Record<string, unknown>): Promise<string | null> {
  const res = await client.mutation({ createPerson: { __args: { data }, id: true } });
  return res?.createPerson?.id ?? null;
}

/** An existing non-Lost opportunity for a person, so returning leads aren't duplicated. */
export async function findActiveOpportunityIdForPerson(
  client: GenqlClient,
  personId: string,
): Promise<string | null> {
  const res = await client.query({
    opportunities: {
      __args: { filter: { pointOfContactId: { eq: personId } }, first: 20 },
      edges: { node: { id: true, lakhiStage: true } },
    },
  });
  const edges = res?.opportunities?.edges ?? [];
  const open = edges.find((e: any) => e?.node && e.node.lakhiStage !== 'LOST');
  return open?.node?.id ?? null;
}
