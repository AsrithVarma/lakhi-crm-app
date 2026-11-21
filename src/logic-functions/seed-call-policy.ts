import { CoreApiClient } from 'twenty-client-sdk/core';
import { definePostInstallLogicFunction } from 'twenty-sdk/define';

/**
 * Seed the default Call Policy on install if none exists (idempotent).
 * These are the questionnaire #3 working defaults; Owner/Admin edits the record
 * in-app afterwards. Automations read the active policy at run time.
 */
export default definePostInstallLogicFunction({
  universalIdentifier: 'c60688d1-050c-44b7-a120-3a55169dbdf6',
  name: 'seed-call-policy',
  description: 'Seed the default Call Policy if none exists',
  timeoutSeconds: 60,
  shouldRunSynchronously: true,
  handler: async () => {
    const client = new CoreApiClient();

    const existing = (await client.query({
      callPolicies: { __args: { first: 1 }, edges: { node: { id: true } } },
    } as any)) as any;

    if ((existing?.callPolicies?.edges?.length ?? 0) > 0) {
      return { seeded: false };
    }

    await client.mutation({
      createCallPolicy: {
        __args: {
          data: {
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
          },
        },
        id: true,
      },
    } as any);

    return { seeded: true };
  },
});
