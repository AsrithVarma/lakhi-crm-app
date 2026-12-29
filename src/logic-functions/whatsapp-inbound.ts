/**
 * Inbound WhatsApp webhook: a customer's reply is logged as an INBOUND Message
 * Log row on the matching Person (so replies live on the lead).
 *
 * Security: HMAC-verified against the LAKHI_WHATSAPP_WEBHOOK_SECRET app variable
 * (Meta's X-Hub-Signature-256 scheme) — unsigned/mis-signed posts are rejected,
 * and if no secret is configured the endpoint refuses (503). The payload parser
 * here handles the Meta Cloud API shape; a BSP shape (and the GET verification
 * handshake Meta requires before it will POST) are added alongside the concrete
 * provider adapter. Runs with the application role (see src/default-role.ts).
 */

import { createHmac, timingSafeEqual } from 'node:crypto';

import { defineLogicFunction } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import {
  WHATSAPP_INBOUND_LOGIC_FUNCTION_UID,
  WHATSAPP_INBOUND_ROUTE,
  WHATSAPP_SIGNATURE_HEADER,
  WHATSAPP_WEBHOOK_SECRET_ENV,
} from 'src/constants/m6-automation-identifiers';
import { MessageChannel, MessageDirection, MessageLogStatus } from 'src/constants/m6-identifiers';
import { createMessageLog, findPersonIdByNumber } from 'src/logic-functions/lib/messaging-client';
import { appClient } from 'src/logic-functions/lib/twenty-client';

const JSON_HEADERS = { 'content-type': 'application/json' };

type InboundMessage = { from: string; text: string; providerMessageId?: string };

/** Verify Meta's `X-Hub-Signature-256: sha256=<hex>` over the raw body. */
function verifySignature(header: string | undefined, rawBody: string, secret: string): boolean {
  if (!header) return false;
  const expected = 'sha256=' + createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(header, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Extract inbound messages from a Meta Cloud API webhook payload (safe on any shape). */
export function parseMetaInbound(body: Record<string, any>): InboundMessage[] {
  const out: InboundMessage[] = [];
  const entries = Array.isArray(body?.entry) ? body.entry : [];
  for (const entry of entries) {
    const changes = Array.isArray(entry?.changes) ? entry.changes : [];
    for (const change of changes) {
      const messages = Array.isArray(change?.value?.messages) ? change.value.messages : [];
      for (const m of messages) {
        const from = typeof m?.from === 'string' ? m.from : null;
        const text = m?.text?.body ?? m?.button?.text ?? m?.interactive?.list_reply?.title ?? null;
        if (from && typeof text === 'string') {
          out.push({ from, text, providerMessageId: typeof m?.id === 'string' ? m.id : undefined });
        }
      }
    }
  }
  return out;
}

/** Last 10 digits — matches the 10-digit primaryPhoneNumber we store for Indian numbers. */
function last10(num: string): string {
  return num.replace(/\D/g, '').slice(-10);
}

export default defineLogicFunction({
  universalIdentifier: WHATSAPP_INBOUND_LOGIC_FUNCTION_UID,
  name: 'whatsapp-inbound',
  description: 'Inbound WhatsApp reply → log an INBOUND Message Log row on the matching contact.',
  timeoutSeconds: 20,
  httpRouteTriggerSettings: {
    path: WHATSAPP_INBOUND_ROUTE,
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: [WHATSAPP_SIGNATURE_HEADER, 'content-type'],
  },
  handler: async (event: RoutePayload<Record<string, any>>) => {
    const secret = process.env[WHATSAPP_WEBHOOK_SECRET_ENV];
    if (!secret) {
      console.error('[lakhi][messaging] inbound webhook secret not configured; rejecting');
      return new Response({ error: 'webhook not configured' }, { status: 503, headers: JSON_HEADERS });
    }
    if (!verifySignature(event.headers?.[WHATSAPP_SIGNATURE_HEADER], event.rawBody ?? '', secret)) {
      return new Response({ error: 'invalid signature' }, { status: 401, headers: JSON_HEADERS });
    }

    const messages = parseMetaInbound((event.body ?? {}) as Record<string, any>);
    if (messages.length === 0) {
      return new Response({ ok: true, logged: 0 }, { status: 200, headers: JSON_HEADERS });
    }

    const client = appClient();
    let logged = 0;
    for (const msg of messages) {
      const personId = await findPersonIdByNumber(client, last10(msg.from));
      await createMessageLog(client, {
        name: `Reply from ${msg.from}`,
        direction: MessageDirection.INBOUND,
        channel: MessageChannel.WHATSAPP,
        status: MessageLogStatus.RECEIVED,
        fromNumber: msg.from,
        body: msg.text,
        providerMessageId: msg.providerMessageId,
        sentAt: new Date().toISOString(),
        ...(personId ? { personId } : {}),
      });
      logged += 1;
    }

    return new Response({ ok: true, logged }, { status: 200, headers: JSON_HEADERS });
  },
});
