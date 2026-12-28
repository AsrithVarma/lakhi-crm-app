/**
 * Post-install hook: seed the default Lakhi Call Policy as DATA so the call
 * automations have rules to read. Idempotent — only seeds when no Call Policy
 * exists, so it is safe on re-install and version upgrades. Values are the
 * questionnaire #3 working defaults; Owner/Admin edits them in-app thereafter.
 */

import { definePostInstallLogicFunction } from 'twenty-sdk/define';
import type { InstallPayload } from 'twenty-sdk/logic-function';

import { SEED_CALL_POLICY_LOGIC_FUNCTION_UID } from 'src/constants/m1-automation-identifiers';
import { appClient, countCallPolicies, createCallPolicy } from 'src/logic-functions/lib/twenty-client';

export default definePostInstallLogicFunction({
  universalIdentifier: SEED_CALL_POLICY_LOGIC_FUNCTION_UID,
  name: 'seed-call-policy',
  description: 'Seed the default Lakhi Call Policy (questionnaire #3 defaults) once, if none exists.',
  timeoutSeconds: 300,
  shouldRunOnVersionUpgrade: true,
  shouldRunSynchronously: false,
  handler: async (_payload: InstallPayload) => {
    const client = appClient();

    const existing = await countCallPolicies(client);
    if (existing > 0) {
      return { seeded: false, reason: 'a Call Policy already exists' };
    }

    const id = await createCallPolicy(client, {
      name: 'Default call policy',
      slaWorkingHours: 2,
      callingHourStart: 9,
      callingHourEnd: 19,
      callingDays: 'Mon,Tue,Wed,Thu,Fri,Sat',
      maxAttempts: 4,
      attemptIntervalDays: '0,1,3,5',
      whatsappAfterAttempt: 2,
      lostAfterAttempt: 4,
      reEngageMonths: 3,
      isActive: true,
    });
    return { seeded: true, callPolicyId: id };
  },
});
