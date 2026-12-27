import { describe, expect, it } from 'vitest';

import { LakhiStage, LeadSource } from 'src/constants/m1-identifiers';
import { splitName, toPhoneParts, upsertLead } from 'src/logic-functions/lib/lead-intake';

describe('splitName', () => {
  it('splits first and last name', () => {
    expect(splitName('Rohin Mathur')).toEqual({ firstName: 'Rohin', lastName: 'Mathur' });
  });
  it('keeps multi-word last names (joint owners)', () => {
    expect(splitName('Rohin Mathur / Nivedita Ganesh')).toEqual({
      firstName: 'Rohin',
      lastName: 'Mathur / Nivedita Ganesh',
    });
  });
  it('handles a single word and blanks', () => {
    expect(splitName('Priya')).toEqual({ firstName: 'Priya', lastName: '' });
    expect(splitName('')).toEqual({ firstName: 'Unknown', lastName: '' });
    expect(splitName(null)).toEqual({ firstName: 'Unknown', lastName: '' });
  });
});

describe('toPhoneParts', () => {
  it('splits a +91 number into Twenty phone parts', () => {
    expect(toPhoneParts('+919876543210')).toEqual({
      primaryPhoneNumber: '9876543210',
      primaryPhoneCountryCode: 'IN',
      primaryPhoneCallingCode: '+91',
    });
  });
  it('returns null for no phone', () => {
    expect(toPhoneParts(null)).toBeNull();
  });
});

/** A stub genql client that records mutations and returns canned query results. */
function stubClient(opts: { personByPhone?: string; activeOpp?: string } = {}) {
  const calls: { createPerson?: any; createOpportunity?: any } = {};
  const client = {
    async query(req: any) {
      if ('people' in req) {
        return { people: { edges: opts.personByPhone ? [{ node: { id: opts.personByPhone } }] : [] } };
      }
      if ('opportunities' in req) {
        return {
          opportunities: {
            edges: opts.activeOpp ? [{ node: { id: opts.activeOpp, lakhiStage: 'NEW_LEAD' } }] : [],
          },
        };
      }
      return {};
    },
    async mutation(req: any) {
      if ('createPerson' in req) {
        calls.createPerson = req.createPerson.__args.data;
        return { createPerson: { id: 'new-person' } };
      }
      if ('createOpportunity' in req) {
        calls.createOpportunity = req.createOpportunity.__args.data;
        return { createOpportunity: { id: 'new-opp' } };
      }
      return {};
    },
  };
  return { client, calls };
}

describe('upsertLead', () => {
  it('creates a new person and opportunity for a fresh phone', async () => {
    const { client, calls } = stubClient();
    const res = await upsertLead(client as any, {
      fullName: 'Asha Rao',
      phone: '9876543210',
      leadSource: LeadSource.WEBSITE,
      stage: LakhiStage.NEW_LEAD,
    });
    expect(res.personId).toBe('new-person');
    expect(res.opportunityId).toBe('new-opp');
    expect(res.personDeduped).toBe(false);
    expect(res.phoneValid).toBe(true);
    expect(calls.createPerson.phones.primaryPhoneNumber).toBe('9876543210');
    expect(calls.createPerson.leadSource).toBe(LeadSource.WEBSITE);
    expect(calls.createOpportunity.lakhiStage).toBe(LakhiStage.NEW_LEAD);
    expect(calls.createOpportunity.pointOfContactId).toBe('new-person');
  });

  it('dedupes an existing person by phone and does not create a second person', async () => {
    const { client, calls } = stubClient({ personByPhone: 'existing-person' });
    const res = await upsertLead(client as any, {
      fullName: 'Asha Rao',
      phone: '+91 98765 43210',
      leadSource: LeadSource.WEBSITE,
      stage: LakhiStage.NEW_LEAD,
    });
    expect(res.personId).toBe('existing-person');
    expect(res.personDeduped).toBe(true);
    expect(calls.createPerson).toBeUndefined();
    expect(calls.createOpportunity.pointOfContactId).toBe('existing-person');
  });

  it('reuses an existing open opportunity instead of duplicating it', async () => {
    const { client, calls } = stubClient({ personByPhone: 'existing-person', activeOpp: 'open-opp' });
    const res = await upsertLead(client as any, {
      fullName: 'Asha Rao',
      phone: '9876543210',
      leadSource: LeadSource.WEBSITE,
      stage: LakhiStage.NEW_LEAD,
    });
    expect(res.opportunityId).toBe('open-opp');
    expect(res.opportunityReused).toBe(true);
    expect(calls.createOpportunity).toBeUndefined();
  });
});
