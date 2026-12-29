import { defineApplication } from 'twenty-sdk/define';

import { INTERNAL_API_URL_ENV, INTERNAL_API_URL_VARIABLE_UID } from 'src/constants/m1-automation-identifiers';
import {
  WHATSAPP_API_KEY_ENV,
  WHATSAPP_API_KEY_VARIABLE_UID,
  WHATSAPP_FROM_NUMBER_ENV,
  WHATSAPP_FROM_NUMBER_VARIABLE_UID,
  WHATSAPP_PHONE_ID_ENV,
  WHATSAPP_PHONE_ID_VARIABLE_UID,
  WHATSAPP_PROVIDER_ENV,
  WHATSAPP_PROVIDER_VARIABLE_UID,
  WHATSAPP_WEBHOOK_SECRET_ENV,
  WHATSAPP_WEBHOOK_SECRET_VARIABLE_UID,
  WHATSAPP_WEBHOOK_VERIFY_TOKEN_ENV,
  WHATSAPP_WEBHOOK_VERIFY_TOKEN_VARIABLE_UID,
} from 'src/constants/m6-automation-identifiers';
import {
  PUBLIC_BASE_URL_ENV,
  PUBLIC_BASE_URL_VARIABLE_UID,
} from 'src/constants/m2-quote-identifiers';
import {
  APP_DESCRIPTION,
  APP_DISPLAY_NAME,
  APPLICATION_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineApplication({
  universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
  displayName: APP_DISPLAY_NAME,
  description: APP_DESCRIPTION,
  applicationVariables: {
    // Base URL the logic functions use to reach the Twenty API from inside the
    // worker/function runtime. On a self-hosted docker-compose instance the public
    // SERVER_URL (http://localhost:3000) is NOT reachable from inside the worker
    // container, so the CoreApiClient must call the server over the compose network.
    // On Twenty Cloud/managed the platform sets TWENTY_INTERNAL_API_URL, which the
    // client prefers over this value — so this default is safe there too.
    [INTERNAL_API_URL_ENV]: {
      universalIdentifier: INTERNAL_API_URL_VARIABLE_UID,
      label: 'Internal API base URL',
      description:
        'Base URL (no trailing slash) the logic functions use to reach the Twenty API from the worker runtime. Default suits the standard self-hosted docker-compose. Override only if the server is reachable at a different internal host; ignored on managed Twenty.',
      isSecret: false,
      scope: 'WORKSPACE',
      value: 'http://server:3000',
    },

    // Public origin a staff browser can reach — used to build the clickable
    // "Document" link on each Quote (<base>/s/quote-document?quoteId=…). This is
    // the PUBLIC URL (not the internal one above): set it to your real server
    // address in production, e.g. https://crm.lakhiinteriors.com. Default suits
    // local dev. Not a secret; never holds credentials.
    [PUBLIC_BASE_URL_ENV]: {
      universalIdentifier: PUBLIC_BASE_URL_VARIABLE_UID,
      label: 'Public base URL',
      description:
        'Public origin (no trailing slash) staff browsers use to open the branded quote document, e.g. https://crm.example.com. Default suits local dev (http://localhost:3000).',
      isSecret: false,
      scope: 'WORKSPACE',
      value: 'http://localhost:3000',
    },

    // --- M6 WhatsApp (provider-agnostic) ---------------------------------------
    // The messaging layer talks to a provider adapter chosen by this variable.
    // Default 'log' sends NOTHING (records intent only), so the pipeline is safe
    // until a real provider (Meta Cloud API / an Indian BSP) is chosen and its
    // credentials below are filled. Credentials are isSecret and never hard-coded.
    [WHATSAPP_PROVIDER_ENV]: {
      universalIdentifier: WHATSAPP_PROVIDER_VARIABLE_UID,
      label: 'WhatsApp provider',
      description: "Messaging provider adapter: 'log' (default, sends nothing), or a configured adapter such as 'meta' / 'interakt'.",
      isSecret: false,
      scope: 'WORKSPACE',
      value: 'log',
    },
    [WHATSAPP_API_KEY_ENV]: {
      universalIdentifier: WHATSAPP_API_KEY_VARIABLE_UID,
      label: 'WhatsApp API key / token',
      description: 'Provider API key or access token. Leave blank while using the log-only provider.',
      isSecret: true,
      scope: 'WORKSPACE',
    },
    [WHATSAPP_PHONE_ID_ENV]: {
      universalIdentifier: WHATSAPP_PHONE_ID_VARIABLE_UID,
      label: 'WhatsApp phone/sender id',
      description: 'Meta phone-number-id, or the BSP sender handle.',
      isSecret: false,
      scope: 'WORKSPACE',
      value: '',
    },
    [WHATSAPP_FROM_NUMBER_ENV]: {
      universalIdentifier: WHATSAPP_FROM_NUMBER_VARIABLE_UID,
      label: 'WhatsApp from number',
      description: 'The business WhatsApp number messages are sent from, e.g. +9198XXXXXXXX.',
      isSecret: false,
      scope: 'WORKSPACE',
      value: '',
    },
    [WHATSAPP_WEBHOOK_VERIFY_TOKEN_ENV]: {
      universalIdentifier: WHATSAPP_WEBHOOK_VERIFY_TOKEN_VARIABLE_UID,
      label: 'WhatsApp webhook verify token',
      description: 'Token echoed on the provider webhook verification handshake.',
      isSecret: true,
      scope: 'WORKSPACE',
    },
    [WHATSAPP_WEBHOOK_SECRET_ENV]: {
      universalIdentifier: WHATSAPP_WEBHOOK_SECRET_VARIABLE_UID,
      label: 'WhatsApp webhook secret',
      description: 'App secret used to HMAC-verify inbound webhook POSTs. Inbound is rejected until this is set.',
      isSecret: true,
      scope: 'WORKSPACE',
    },
  },
});
