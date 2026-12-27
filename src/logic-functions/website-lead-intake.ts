/**
 * Website lead intake: a public HTTP endpoint the Lakhi website form POSTs to.
 * Dedupes the Person by phone and creates an Opportunity at NEW_LEAD; the
 * lead-created automation then sets the first-call SLA and task.
 *
 * Security: if the LAKHI_WEBSITE_FORM_TOKEN app variable is set, requests must
 * carry a matching x-lakhi-form-token header. The token and the website wiring
 * are configured at go-live (flagged). Runs with the application role.
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import {
  WEBSITE_FORM_TOKEN_ENV,
  WEBSITE_FORM_TOKEN_HEADER,
  WEBSITE_LEAD_INTAKE_LOGIC_FUNCTION_UID,
  WEBSITE_LEAD_INTAKE_ROUTE,
} from 'src/constants/m1-automation-identifiers';
import { LakhiStage, LeadSource } from 'src/constants/m1-identifiers';
import { upsertLead } from 'src/logic-functions/lib/lead-intake';
import { appClient } from 'src/logic-functions/lib/twenty-client';

const JSON_HEADERS = { 'content-type': 'application/json' };

export default defineLogicFunction({
  universalIdentifier: WEBSITE_LEAD_INTAKE_LOGIC_FUNCTION_UID,
  name: 'website-lead-intake',
  description: 'Public endpoint: create/dedupe a lead from the Lakhi website form.',
  timeoutSeconds: 20,
  httpRouteTriggerSettings: {
    path: WEBSITE_LEAD_INTAKE_ROUTE,
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: [WEBSITE_FORM_TOKEN_HEADER, 'content-type'],
  },
  handler: async (event: RoutePayload<Record<string, unknown>>) => {
    const expectedToken = process.env[WEBSITE_FORM_TOKEN_ENV];
    if (expectedToken && event.headers?.[WEBSITE_FORM_TOKEN_HEADER] !== expectedToken) {
      return new Response({ error: 'unauthorized' }, { status: 401, headers: JSON_HEADERS });
    }

    const body = (event.body ?? {}) as Record<string, any>;
    const fullName: string | null = body.name ?? body.fullName ?? null;
    const phone: string | null = body.phone ?? body.mobile ?? body.phoneNumber ?? null;
    const email: string | null = body.email ?? null;

    if (!fullName && !phone) {
      return new Response({ error: 'name or phone is required' }, { status: 400, headers: JSON_HEADERS });
    }

    const client = appClient();
    const result = await upsertLead(client, {
      fullName,
      phone,
      email,
      leadSource: LeadSource.WEBSITE,
      stage: LakhiStage.NEW_LEAD,
    });

    return new Response({ ok: true, ...result }, { status: 201, headers: JSON_HEADERS });
  },
});
