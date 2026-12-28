/**
 * Calendly webhook: when an invitee books a consultation, create/dedupe the
 * Person, move the Opportunity to CONSULTATION_BOOKED, and raise a prep task for
 * the consultation time. HMAC-verified against the Calendly signing key.
 *
 * Security: the LAKHI_CALENDLY_SIGNING_KEY app variable must be set — unsigned or
 * mis-signed requests are rejected. The Calendly subscription + key are wired at
 * go-live (flagged). Runs with the application role.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';

import { defineLogicFunction } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import {
  CALENDLY_SIGNATURE_HEADER,
  CALENDLY_SIGNING_KEY_ENV,
  CALENDLY_WEBHOOK_LOGIC_FUNCTION_UID,
  CALENDLY_WEBHOOK_ROUTE,
  CONSULTATION_TASK_TITLE,
} from 'src/constants/m1-automation-identifiers';
import { LakhiStage, LeadSource } from 'src/constants/m1-identifiers';
import { upsertLead } from 'src/logic-functions/lib/lead-intake';
import { appClient, createTaskForOpportunity } from 'src/logic-functions/lib/twenty-client';

const JSON_HEADERS = { 'content-type': 'application/json' };

/** Verify a Calendly "t=..,v1=.." signature header against the raw body. */
function verifyCalendlySignature(header: string | undefined, rawBody: string, key: string): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(',').map((kv) => {
      const idx = kv.indexOf('=');
      return [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()];
    }),
  );
  const timestamp = parts['t'];
  const signature = parts['v1'];
  if (!timestamp || !signature) return false;

  const expected = createHmac('sha256', key).update(`${timestamp}.${rawBody}`).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

function extractPhone(payload: Record<string, any>): string | null {
  if (typeof payload.text_reminder_number === 'string' && payload.text_reminder_number) {
    return payload.text_reminder_number;
  }
  const qa = Array.isArray(payload.questions_and_answers) ? payload.questions_and_answers : [];
  for (const item of qa) {
    const q = String(item?.question ?? '').toLowerCase();
    if ((q.includes('phone') || q.includes('mobile') || q.includes('number')) && item?.answer) {
      return String(item.answer);
    }
  }
  return null;
}

export default defineLogicFunction({
  universalIdentifier: CALENDLY_WEBHOOK_LOGIC_FUNCTION_UID,
  name: 'calendly-webhook',
  description: 'Calendly booking → set the lead to Consultation booked and raise a prep task.',
  timeoutSeconds: 20,
  httpRouteTriggerSettings: {
    path: CALENDLY_WEBHOOK_ROUTE,
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: [CALENDLY_SIGNATURE_HEADER, 'content-type'],
  },
  handler: async (event: RoutePayload<Record<string, any>>) => {
    const key = process.env[CALENDLY_SIGNING_KEY_ENV];
    if (!key) {
      console.error('[lakhi] Calendly signing key not configured; rejecting webhook');
      return new Response({ error: 'webhook not configured' }, { status: 503, headers: JSON_HEADERS });
    }
    if (!verifyCalendlySignature(event.headers?.[CALENDLY_SIGNATURE_HEADER], event.rawBody ?? '', key)) {
      return new Response({ error: 'invalid signature' }, { status: 401, headers: JSON_HEADERS });
    }

    const body = (event.body ?? {}) as Record<string, any>;
    if (body.event !== 'invitee.created') {
      return new Response({ ignored: body.event ?? null }, { status: 200, headers: JSON_HEADERS });
    }

    const payload = (body.payload ?? {}) as Record<string, any>;
    const fullName: string | null = payload.name ?? null;
    const email: string | null = payload.email ?? null;
    const phone = extractPhone(payload);
    const startTime: string | null = payload?.scheduled_event?.start_time ?? null;

    const client = appClient();
    const result = await upsertLead(client, {
      fullName,
      phone,
      email,
      leadSource: LeadSource.WEBSITE,
      stage: LakhiStage.CONSULTATION_BOOKED,
      closeDate: startTime,
    });

    if (result.opportunityId) {
      await createTaskForOpportunity(client, result.opportunityId, {
        title: CONSULTATION_TASK_TITLE,
        dueAt: startTime ?? undefined,
      });
    }

    return new Response({ ok: true, ...result }, { status: 201, headers: JSON_HEADERS });
  },
});
