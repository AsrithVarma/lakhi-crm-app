/**
 * The roles of the person who called an authenticated app route.
 *
 * Reads `currentUser` with the caller's delegated token (MetadataApiClient's
 * default, runAs 'user'), so the app role needs no settings permission to read
 * roles. Only call this when the execution context names a workspace member:
 * without one, the runtime puts the application's own token in that slot.
 */

import { MetadataApiClient } from 'twenty-client-sdk/metadata';

import { INTERNAL_API_URL_ENV } from 'src/constants/m1-automation-identifiers';

export type CallerRole = { universalIdentifier: string | null };

/** Empty when the token's user is not the expected workspace member. */
export async function getCallerRoles(workspaceMemberId: string): Promise<CallerRole[]> {
  // Same reachable-host resolution as appClient(), for the metadata endpoint.
  const base =
    process.env.TWENTY_INTERNAL_API_URL || process.env[INTERNAL_API_URL_ENV] || process.env.TWENTY_API_URL;
  const client = new MetadataApiClient(base ? { url: `${base.replace(/\/+$/, '')}/metadata` } : {});

  const res = await client.query({
    currentUser: {
      workspaceMember: { id: true, roles: { id: true, universalIdentifier: true } },
    },
  });
  const member = res?.currentUser?.workspaceMember;
  if (member?.id !== workspaceMemberId) return [];
  return (member.roles ?? []).map((role) => ({ universalIdentifier: role.universalIdentifier ?? null }));
}
