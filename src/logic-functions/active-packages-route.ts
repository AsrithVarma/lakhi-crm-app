/**
 * Phase 2 — List active packages for the Opportunity "generate quote from
 * package" picker.
 *
 *   GET /active-packages[?projectType=…]  → { packages: ActivePackage[] }
 *
 * Auth: any signed-in user (isAuthRequired). Listing packages is low-risk, so
 * there is no role gate here — the generate route (/quote-from-package) is where
 * Designer / Sales Caller is enforced. Records are read with the application role.
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import {
  ACTIVE_PACKAGES_ROUTE,
  ACTIVE_PACKAGES_ROUTE_LOGIC_FUNCTION_UID,
} from 'src/constants/m2-quote-identifiers';
import { getActivePackages } from 'src/logic-functions/lib/quote-client';
import { appClient } from 'src/logic-functions/lib/twenty-client';

const json = (status: number, body: Record<string, unknown>) =>
  new Response(body, { status, headers: { 'Content-Type': 'application/json' } });

export default defineLogicFunction({
  universalIdentifier: ACTIVE_PACKAGES_ROUTE_LOGIC_FUNCTION_UID,
  name: 'active-packages',
  description:
    'List active packages (optionally for a project type) for the Opportunity quote-from-package picker. Any signed-in user.',
  timeoutSeconds: 30,
  httpRouteTriggerSettings: {
    path: ACTIVE_PACKAGES_ROUTE,
    httpMethod: 'GET',
    isAuthRequired: true,
  },
  handler: async (event: RoutePayload) => {
    try {
      const raw = event.queryStringParameters?.projectType;
      const projectType = typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : null;

      const client = appClient();
      const packages = await getActivePackages(client, projectType);

      return json(200, { packages });
    } catch (err) {
      console.error('[active-packages] error', err instanceof Error ? err.message : String(err));
      return json(500, { error: 'could not list packages' });
    }
  },
});
