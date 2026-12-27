import { defineApplication } from 'twenty-sdk/define';

import { INTERNAL_API_URL_ENV, INTERNAL_API_URL_VARIABLE_UID } from 'src/constants/m1-automation-identifiers';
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
  },
});
