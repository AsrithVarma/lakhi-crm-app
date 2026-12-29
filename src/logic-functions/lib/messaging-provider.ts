/**
 * Provider-agnostic messaging layer.
 *
 * The send engine talks only to the MessagingProvider interface, so the choice
 * of WhatsApp provider (Meta Cloud API direct, or an Indian BSP such as
 * Interakt / AiSensy / Wati / Gupshup) is a swappable adapter, not a rewrite.
 *
 * The default provider is `log`: it records intent and sends NOTHING, so the
 * whole M1-M5 trigger pipeline + inbound webhook are safe and testable before a
 * real provider is chosen. When a provider is picked, add an adapter to the
 * registry below and set the LAKHI_WHATSAPP_PROVIDER app variable. Credentials
 * come from app variables / env (isSecret) and are never hard-coded here.
 */

import { WHATSAPP_PROVIDER_ENV } from 'src/constants/m6-automation-identifiers';
import { MessageChannel, MessageLogStatus } from 'src/constants/m6-identifiers';

export type OutboundMessage = {
  /** Recipient number, E.164, e.g. +9198XXXXXXXX. */
  to: string;
  /** Sender number, if the provider needs it echoed. */
  from?: string;
  channel: MessageChannel;
  /** Rendered message text (placeholders already filled). */
  body: string;
  /** Meta-approved template name, for WhatsApp template sends. */
  templateName?: string;
  /** Language code (EN / HI / TE). */
  language?: string;
};

export type SendResult = {
  status: MessageLogStatus; // SENT | FAILED | SKIPPED
  providerMessageId?: string;
  error?: string;
};

export interface MessagingProvider {
  readonly name: string;
  send(msg: OutboundMessage): Promise<SendResult>;
}

/**
 * Default provider: records the intent to the function logs and returns SKIPPED.
 * Nothing is sent to any external service. Safe to run in every environment.
 */
export class LogOnlyProvider implements MessagingProvider {
  readonly name = 'log';

  async send(msg: OutboundMessage): Promise<SendResult> {
    console.log(
      `[lakhi][messaging] (log-only) would send ${msg.channel} to ${msg.to}` +
        (msg.templateName ? ` using template "${msg.templateName}"` : '') +
        `: ${JSON.stringify(msg.body)}`,
    );
    return { status: MessageLogStatus.SKIPPED };
  }
}

/**
 * Provider that has no adapter yet. Returned when LAKHI_WHATSAPP_PROVIDER names a
 * provider we have not implemented, so sends fail loudly (and are logged as
 * FAILED) instead of silently vanishing.
 */
class UnconfiguredProvider implements MessagingProvider {
  constructor(readonly name: string) {}

  async send(_msg: OutboundMessage): Promise<SendResult> {
    const error = `WhatsApp provider "${this.name}" has no adapter yet — add one in messaging-provider.ts`;
    console.error(`[lakhi][messaging] ${error}`);
    return { status: MessageLogStatus.FAILED, error };
  }
}

/**
 * Resolve the active provider from the LAKHI_WHATSAPP_PROVIDER app variable.
 * Defaults to the log-only provider when unset or set to 'log'. Concrete
 * adapters (meta, interakt, …) register here once a provider is chosen.
 */
export function getProvider(env: NodeJS.ProcessEnv = process.env): MessagingProvider {
  const choice = (env[WHATSAPP_PROVIDER_ENV] ?? 'log').trim().toLowerCase();
  switch (choice) {
    case '':
    case 'log':
      return new LogOnlyProvider();
    // case 'meta':     return new MetaCloudProvider(env);
    // case 'interakt': return new InteraktProvider(env);
    default:
      return new UnconfiguredProvider(choice);
  }
}
