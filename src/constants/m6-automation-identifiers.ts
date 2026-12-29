/**
 * M6 — WhatsApp automation identifiers: app-variable env names + UIDs, logic
 * function UIDs, and the inbound webhook route.
 *
 * The messaging layer is provider-AGNOSTIC: the send engine talks to a
 * MessagingProvider interface (see logic-functions/lib/messaging-provider.ts).
 * The default provider is "log" (records intent, sends nothing), so the whole
 * pipeline is safe and testable before a real provider (Meta Cloud API / an
 * Indian BSP) is chosen and its credentials are supplied via these app
 * variables. Credentials are marked isSecret and NEVER hard-coded. Fresh UUID
 * v4 per id.
 */

/* ----------------------------------------------------------------------------
 * App variables (read via process.env at run time; declared in application-config)
 * -------------------------------------------------------------------------- */

/** Which provider adapter to use: 'log' (default, sends nothing), 'meta', 'interakt', … */
export const WHATSAPP_PROVIDER_ENV = 'LAKHI_WHATSAPP_PROVIDER';
export const WHATSAPP_PROVIDER_VARIABLE_UID = '5cebf89c-38c4-4e4b-96ae-5ef5715a8820';

/** Provider API key / access token (secret). */
export const WHATSAPP_API_KEY_ENV = 'LAKHI_WHATSAPP_API_KEY';
export const WHATSAPP_API_KEY_VARIABLE_UID = '8f640fa0-4a0c-4a56-b1d4-f79bb68148d0';

/** Provider sender id: Meta phone-number-id, or a BSP sender handle. */
export const WHATSAPP_PHONE_ID_ENV = 'LAKHI_WHATSAPP_PHONE_ID';
export const WHATSAPP_PHONE_ID_VARIABLE_UID = '085c65a3-0065-429c-a4f8-8253bf35d7db';

/** The business WhatsApp number messages are sent from, e.g. +9198XXXXXXXX. */
export const WHATSAPP_FROM_NUMBER_ENV = 'LAKHI_WHATSAPP_FROM_NUMBER';
export const WHATSAPP_FROM_NUMBER_VARIABLE_UID = '3e87433c-7f86-4a83-bbd2-41dc37e8e910';

/** Token echoed back on the webhook GET verification handshake (secret). */
export const WHATSAPP_WEBHOOK_VERIFY_TOKEN_ENV = 'LAKHI_WHATSAPP_WEBHOOK_VERIFY_TOKEN';
export const WHATSAPP_WEBHOOK_VERIFY_TOKEN_VARIABLE_UID = '1074e056-e875-46f4-a44b-a0aa59b30ee5';

/** App secret used to HMAC-verify inbound webhook POSTs (secret). */
export const WHATSAPP_WEBHOOK_SECRET_ENV = 'LAKHI_WHATSAPP_WEBHOOK_SECRET';
export const WHATSAPP_WEBHOOK_SECRET_VARIABLE_UID = 'f7de6f1a-80b4-4126-91ba-33b029f7d201';

/* ----------------------------------------------------------------------------
 * Logic functions
 * -------------------------------------------------------------------------- */

/** Record-event: new lead (Opportunity created) → WhatsApp acknowledgement. */
export const LEAD_ACKNOWLEDGEMENT_LOGIC_FUNCTION_UID = '266913a0-e043-4824-900a-7995d08e859a';

/** Record-event: Quote "Send on WhatsApp" ticked → send the client the quote (QUOTE_SENT). */
export const QUOTE_SEND_WHATSAPP_LOGIC_FUNCTION_UID = '40981f37-27f7-4383-a322-c875ae5fe316';

/** Boolean field on Quote: staff tick it to send the quote to the client over WhatsApp. */
export const QUOTE_SEND_WHATSAPP_FIELD_UID = 'b4d13c63-02f9-4771-a842-d09ef6892750';

/** HTTP webhook: inbound WhatsApp reply → log on the Person. */
export const WHATSAPP_INBOUND_LOGIC_FUNCTION_UID = '13911653-9630-4014-8981-4802ba5ea1d7';

/** Inbound webhook route. Meta-style: GET verifies the subscription, POST delivers messages. */
export const WHATSAPP_INBOUND_ROUTE = 'whatsapp/inbound';

/** Header carrying the provider's HMAC signature over the raw POST body (Meta uses this). */
export const WHATSAPP_SIGNATURE_HEADER = 'x-hub-signature-256';
