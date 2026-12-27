/**
 * Shared lead-intake logic for the website-form and Calendly endpoints.
 * Dedupes the Person by phone (+91) and avoids creating a second open
 * Opportunity for a returning lead. Pure helpers are exported for testing.
 */

import { LakhiStage, LeadSource } from 'src/constants/m1-identifiers';
import { normalizeIndianPhone } from 'src/logic-functions/lib/phone';
import {
  createOpportunity,
  createPerson,
  findActiveOpportunityIdForPerson,
  findPersonIdByPhone,
} from 'src/logic-functions/lib/twenty-client';

type GenqlClient = Parameters<typeof findPersonIdByPhone>[0];

/** Split a full name into Twenty's firstName/lastName composite parts. */
export function splitName(full: string | null | undefined): { firstName: string; lastName: string } {
  const cleaned = (full ?? '').trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return { firstName: 'Unknown', lastName: '' };
  }
  const idx = cleaned.indexOf(' ');
  if (idx === -1) {
    return { firstName: cleaned, lastName: '' };
  }
  return { firstName: cleaned.slice(0, idx), lastName: cleaned.slice(idx + 1) };
}

/** Turn a normalised +91XXXXXXXXXX into Twenty PHONES composite parts, or null. */
export function toPhoneParts(
  normalized: string | null,
): { primaryPhoneNumber: string; primaryPhoneCountryCode: string; primaryPhoneCallingCode: string } | null {
  if (!normalized) {
    return null;
  }
  // normalized is +91 followed by the 10-digit subscriber number.
  const number = normalized.slice(3);
  return { primaryPhoneNumber: number, primaryPhoneCountryCode: 'IN', primaryPhoneCallingCode: '+91' };
}

export type LeadInput = {
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  leadSource: LeadSource;
  stage: LakhiStage;
  /** Optional ISO close/target date (e.g. consultation time) for the opportunity. */
  closeDate?: string | null;
};

export type LeadResult = {
  personId: string | null;
  opportunityId: string | null;
  personDeduped: boolean;
  opportunityReused: boolean;
  phoneValid: boolean;
};

/**
 * Create or merge a Person + Opportunity from an inbound lead.
 * - Dedupes the Person by +91 phone when a valid phone is supplied.
 * - Reuses an existing non-Lost Opportunity for that Person instead of duplicating.
 */
export async function upsertLead(client: GenqlClient, input: LeadInput): Promise<LeadResult> {
  const normalized = normalizeIndianPhone(input.phone);
  const phoneParts = toPhoneParts(normalized);
  const { firstName, lastName } = splitName(input.fullName);

  let personId: string | null = null;
  let personDeduped = false;

  if (normalized) {
    personId = await findPersonIdByPhone(client, normalized.slice(3));
    personDeduped = personId !== null;
  }

  if (!personId) {
    const personData: Record<string, unknown> = {
      name: { firstName, lastName },
      leadSource: input.leadSource,
    };
    if (phoneParts) {
      personData.phones = phoneParts;
      personData.whatsappNumber = phoneParts;
    }
    if (input.email) {
      personData.emails = { primaryEmail: input.email };
    }
    personId = await createPerson(client, personData);
  }

  let opportunityId: string | null = null;
  let opportunityReused = false;

  if (personId) {
    opportunityId = await findActiveOpportunityIdForPerson(client, personId);
    opportunityReused = opportunityId !== null;
    if (!opportunityId) {
      const oppData: Record<string, unknown> = {
        name: (input.fullName ?? 'New lead').trim() || 'New lead',
        lakhiStage: input.stage,
        pointOfContactId: personId,
      };
      if (input.closeDate) {
        oppData.closeDate = input.closeDate;
      }
      opportunityId = await createOpportunity(client, oppData);
    }
  }

  return {
    personId,
    opportunityId,
    personDeduped,
    opportunityReused,
    phoneValid: normalized !== null,
  };
}
