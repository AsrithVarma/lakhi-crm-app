/**
 * dispatchTemplateMessage — the one entry point M1-M5 triggers call to send a
 * templated message. Orchestrates: idempotency → contact lookup → template
 * selection (pure) → placeholder fill (pure) → provider send → Message Log row.
 *
 * Dependencies are injected so the branching is unit-testable without a live
 * instance (see message-dispatch.test.ts). With the default log-only provider,
 * a selected template is still rendered and logged with status SKIPPED (nothing
 * is sent), and SKIPPED/FAILED rows do NOT block a later real send.
 */

import { WHATSAPP_FROM_NUMBER_ENV } from 'src/constants/m6-automation-identifiers';
import { MessageChannel, MessageDirection, MessageLogStatus } from 'src/constants/m6-identifiers';
import {
  fillPlaceholders,
  mapPersonLanguage,
  selectTemplate,
  type PlaceholderVars,
} from 'src/logic-functions/lib/message-template-engine';
import {
  alreadySentForDedupe,
  createMessageLog,
  getActiveMessageTemplates,
  getPersonContact,
} from 'src/logic-functions/lib/messaging-client';
import { getProvider, type MessagingProvider } from 'src/logic-functions/lib/messaging-provider';

type GenqlClient = {
  query: (request: unknown) => Promise<any>;
  mutation: (request: unknown) => Promise<any>;
};

export type DispatchInput = {
  trigger: string;
  personId: string;
  /** Defaults to WhatsApp. */
  channel?: string;
  /** Merge values for the template body; `clientName` is added from the contact. */
  vars?: PlaceholderVars;
  /** Idempotency key; defaults to `${trigger}:${personId}`. */
  dedupeKey?: string;
};

export type DispatchDeps = {
  client: GenqlClient;
  provider?: MessagingProvider;
  now?: () => Date;
  fromNumber?: string | null;
  env?: NodeJS.ProcessEnv;
};

export type DispatchResult = {
  outcome: 'DUPLICATE' | 'NO_NUMBER' | 'NO_TEMPLATE' | 'LOGGED';
  status?: MessageLogStatus;
  messageLogId?: string | null;
};

export async function dispatchTemplateMessage(input: DispatchInput, deps: DispatchDeps): Promise<DispatchResult> {
  const channel = input.channel ?? MessageChannel.WHATSAPP;
  const vars = input.vars ?? {};
  const dedupeKey = input.dedupeKey ?? `${input.trigger}:${input.personId}`;
  const now = (deps.now ?? (() => new Date()))();
  const env = deps.env ?? process.env;
  const fromNumber = deps.fromNumber ?? env[WHATSAPP_FROM_NUMBER_ENV] ?? null;

  if (await alreadySentForDedupe(deps.client, dedupeKey)) {
    return { outcome: 'DUPLICATE' };
  }

  const contact = await getPersonContact(deps.client, input.personId);
  if (!contact || !contact.number) {
    console.warn(`[lakhi][messaging] no number for person ${input.personId}; skipping ${input.trigger}`);
    return { outcome: 'NO_NUMBER' };
  }

  const language = mapPersonLanguage(contact.preferredLanguage);
  const templates = await getActiveMessageTemplates(deps.client, input.trigger, channel);
  const template = selectTemplate(templates, { trigger: input.trigger, channel, language });
  if (!template) {
    console.log(`[lakhi][messaging] no eligible ${channel} template for ${input.trigger} (${language}); skipping`);
    return { outcome: 'NO_TEMPLATE' };
  }

  const body = fillPlaceholders(template.body ?? '', { clientName: contact.name, ...vars });
  const provider = deps.provider ?? getProvider(env);
  const result = await provider.send({
    to: contact.number,
    from: fromNumber ?? undefined,
    channel: channel as MessageChannel,
    body,
    templateName: template.metaTemplateName ?? undefined,
    language,
  });

  const messageLogId = await createMessageLog(deps.client, {
    name: `${input.trigger} → ${contact.number}`,
    direction: MessageDirection.OUTBOUND,
    channel,
    trigger: input.trigger,
    status: result.status,
    toNumber: contact.number,
    fromNumber: fromNumber ?? undefined,
    body,
    templateName: template.metaTemplateName ?? undefined,
    providerMessageId: result.providerMessageId ?? undefined,
    errorText: result.error ?? undefined,
    sentAt: now.toISOString(),
    dedupeKey,
    personId: input.personId,
  });

  return { outcome: 'LOGGED', status: result.status, messageLogId };
}
