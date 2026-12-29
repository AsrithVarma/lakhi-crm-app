/**
 * Post-install hook: seed the default Lakhi Settings DATA so the automations have
 * rules to read — the Call Policy (M1), Project Plan Templates + Health Policy
 * (M4) and the Rate Card working defaults (M2). The SDK allows only one
 * post-install function per app, so all seeders live here.
 * Idempotent — each only seeds when its records are missing, so it is safe on
 * re-install and version upgrades. Values are the questionnaire working defaults;
 * Owner/Admin edit them in-app thereafter.
 */

import { definePostInstallLogicFunction } from 'twenty-sdk/define';
import type { InstallPayload } from 'twenty-sdk/logic-function';

import { SEED_CALL_POLICY_LOGIC_FUNCTION_UID } from 'src/constants/m1-automation-identifiers';
import { appClient, countCallPolicies, createCallPolicy } from 'src/logic-functions/lib/twenty-client';
import { seedDefaultProjectPlans } from 'src/logic-functions/lib/project-client';
import {
  countProjectHealthPolicies,
  createProjectHealthPolicy,
} from 'src/logic-functions/lib/project-health-client';
import {
  countRateCardItems,
  createRateCardItem,
  inrToMoney,
} from 'src/logic-functions/lib/quote-client';
import { buildReferenceRateCardItems } from 'src/logic-functions/lib/rate-card-defaults';

export default definePostInstallLogicFunction({
  universalIdentifier: SEED_CALL_POLICY_LOGIC_FUNCTION_UID,
  name: 'seed-lakhi-defaults',
  description: 'Seed the default Lakhi settings (Call Policy + Project Plan Templates) once, if missing.',
  timeoutSeconds: 300,
  shouldRunOnVersionUpgrade: true,
  shouldRunSynchronously: false,
  handler: async (_payload: InstallPayload) => {
    const client = appClient();

    let callPolicyId: string | null = null;
    const existingPolicies = await countCallPolicies(client);
    if (existingPolicies === 0) {
      callPolicyId = await createCallPolicy(client, {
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
    }

    const plans = await seedDefaultProjectPlans(client);

    let healthPolicyId: string | null = null;
    const existingHealthPolicies = await countProjectHealthPolicies(client);
    if (existingHealthPolicies === 0) {
      healthPolicyId = await createProjectHealthPolicy(client, {
        name: 'Default health policy',
        atRiskWindowDays: 5,
        delayedGraceDays: 0,
        reminderAfterDays: 0,
        escalateAfterDays: 3,
        isActive: true,
      });
    }

    // M2 Rate Card working defaults (from the reference quotations) — seed only
    // when the Rate Card is empty, so edited/confirmed rates are never clobbered.
    let rateCardSeeded = 0;
    const existingRateCard = await countRateCardItems(client);
    if (existingRateCard === 0) {
      for (const item of buildReferenceRateCardItems()) {
        const id = await createRateCardItem(client, {
          name: item.name,
          category: item.category,
          tier: item.tier,
          unit: item.unit,
          sellRate: inrToMoney(item.sellRateInr),
          isActive: item.isActive,
          notes: item.notes,
        });
        if (id) rateCardSeeded += 1;
      }
    }

    return {
      callPolicy: existingPolicies === 0 ? { seeded: true, callPolicyId } : { seeded: false },
      projectPlans: plans,
      healthPolicy: existingHealthPolicies === 0 ? { seeded: true, healthPolicyId } : { seeded: false },
      rateCard: existingRateCard === 0 ? { seeded: true, count: rateCardSeeded } : { seeded: false },
    };
  },
});
