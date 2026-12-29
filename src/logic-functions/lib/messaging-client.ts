/**
 * Scalar I/O for the messaging layer, over the same app-role CoreApiClient as
 * twenty-client.ts. Kept separate from the pure engine so the engine stays
 * unit-testable and these calls stay thin.
 */

import type { TemplateRecord } from 'src/logic-functions/lib/message-template-engine';

type GenqlClient = {
  query: (request: unknown) => Promise<any>;
  mutation: (request: unknown) => Promise<any>;
};

export type PersonContact = {
  id: string;
  name: string;
  /** Best WhatsApp number for the person, E.164-ish (e.g. +9198XXXXXXXX), or null. */
  number: string | null;
  /** Person.preferredLanguage (TELUGU / HINDI / ENGLISH), or null. */
  preferredLanguage: string | null;
};

const TEMPLATE_FIELDS = {
  id: true,
  trigger: true,
  channel: true,
  language: true,
  body: true,
  metaTemplateName: true,
  metaApprovalStatus: true,
  isActive: true,
} as const;

/** Active Message Templates for a trigger + channel (selection/filtering is pure). */
export async function getActiveMessageTemplates(
  client: GenqlClient,
  trigger: string,
  channel: string,
): Promise<TemplateRecord[]> {
  const res = await client.query({
    messageTemplates: {
      __args: {
        filter: { trigger: { eq: trigger }, channel: { eq: channel }, isActive: { eq: true } },
        first: 50,
      },
      edges: { node: TEMPLATE_FIELDS },
    },
  });
  const edges = res?.messageTemplates?.edges ?? [];
  return edges.map((e: any) => e?.node).filter(Boolean) as TemplateRecord[];
}

function joinNumber(phone: any): string | null {
  if (!phone) return null;
  const num = phone.primaryPhoneNumber;
  if (!num) return null;
  const cc = phone.primaryPhoneCallingCode ?? '';
  return `${cc}${num}`;
}

/** Read a person's name, best messaging number (WhatsApp first), and language. */
export async function getPersonContact(client: GenqlClient, personId: string): Promise<PersonContact | null> {
  const res = await client.query({
    person: {
      __args: { filter: { id: { eq: personId } } },
      id: true,
      name: { firstName: true, lastName: true },
      whatsappNumber: { primaryPhoneNumber: true, primaryPhoneCallingCode: true },
      phones: { primaryPhoneNumber: true, primaryPhoneCallingCode: true },
      preferredLanguage: true,
    },
  });
  const p = res?.person;
  if (!p) return null;
  const name = [p.name?.firstName, p.name?.lastName].filter(Boolean).join(' ').trim();
  return {
    id: p.id,
    name,
    number: joinNumber(p.whatsappNumber) ?? joinNumber(p.phones),
    preferredLanguage: p.preferredLanguage ?? null,
  };
}

/** Find a person by a stored phone number (WhatsApp or primary), for inbound replies. */
export async function findPersonIdByNumber(client: GenqlClient, numberDigits: string): Promise<string | null> {
  const res = await client.query({
    people: {
      __args: {
        filter: {
          or: [
            { whatsappNumber: { primaryPhoneNumber: { eq: numberDigits } } },
            { phones: { primaryPhoneNumber: { eq: numberDigits } } },
          ],
        },
        first: 1,
      },
      edges: { node: { id: true } },
    },
  });
  return res?.people?.edges?.[0]?.node?.id ?? null;
}

/** Statuses that count as "already handled" so we don't re-send. SKIPPED (log-only,
 *  no provider) and FAILED do NOT count, so retries still work once a provider is set. */
const EFFECTIVE_SENT_STATUSES = new Set(['SENT', 'DELIVERED', 'QUEUED', 'RECEIVED']);

/**
 * Idempotency: has an outbound message with this dedupe key already been *actually*
 * sent (not merely skipped by the log-only provider or failed)?
 */
export async function alreadySentForDedupe(client: GenqlClient, dedupeKey: string): Promise<boolean> {
  const res = await client.query({
    messageLogs: {
      __args: { filter: { dedupeKey: { eq: dedupeKey } }, first: 20 },
      edges: { node: { status: true } },
    },
  });
  const edges = res?.messageLogs?.edges ?? [];
  return edges.some((e: any) => EFFECTIVE_SENT_STATUSES.has(String(e?.node?.status ?? '')));
}

export async function createMessageLog(client: GenqlClient, data: Record<string, unknown>): Promise<string | null> {
  const res = await client.mutation({ createMessageLog: { __args: { data }, id: true } });
  return res?.createMessageLog?.id ?? null;
}
