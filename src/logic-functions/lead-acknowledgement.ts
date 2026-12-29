/**
 * New-lead acknowledgement: when an Opportunity is created (a lead enters the
 * pipeline from any source), send the lead-acknowledgement WhatsApp message to
 * its point-of-contact.
 *
 * This is the reference wiring for the provider-agnostic messaging layer: the
 * decision/send/log all go through dispatchTemplateMessage. With the default
 * log-only provider nothing is actually sent (the attempt is logged as SKIPPED);
 * once a provider + an approved template are configured it sends for real.
 * Idempotent: dispatch dedupes one acknowledgement per contact. Runs with the
 * application role (see src/default-role.ts).
 *
 * Other M1-M5 triggers (consultation reminder, quote sent, payment reminder /
 * receipt, handover) follow this exact pattern and are wired as their source
 * data lands (quotes = M2, payments = M3).
 */

import { defineLogicFunction, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordCreateEvent } from 'twenty-sdk/logic-function';

import { LEAD_ACKNOWLEDGEMENT_LOGIC_FUNCTION_UID } from 'src/constants/m6-automation-identifiers';
import { MessageTrigger } from 'src/constants/m6-identifiers';
import { dispatchTemplateMessage } from 'src/logic-functions/lib/message-dispatch';
import { appClient } from 'src/logic-functions/lib/twenty-client';

type OpportunityCreated = {
  id?: string;
  pointOfContactId?: string | null;
  lakhiStage?: string | null;
  name?: string | null;
};

export default defineLogicFunction({
  universalIdentifier: LEAD_ACKNOWLEDGEMENT_LOGIC_FUNCTION_UID,
  name: 'lead-acknowledgement',
  description: 'On a new Opportunity: send the lead-acknowledgement WhatsApp message to its contact.',
  timeoutSeconds: 15,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    action: 'created',
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordCreateEvent<OpportunityCreated>>) => {
    const after = event.properties?.after;
    const personId = after?.pointOfContactId ?? null;
    if (!personId) {
      return { skipped: 'opportunity has no point of contact' };
    }

    const result = await dispatchTemplateMessage(
      { trigger: MessageTrigger.LEAD_ACKNOWLEDGEMENT, personId },
      { client: appClient() },
    );

    return { personId, ...result };
  },
});
