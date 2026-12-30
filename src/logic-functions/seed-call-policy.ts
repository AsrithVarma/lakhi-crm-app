/**
 * Post-install hook: seed the default Lakhi Settings DATA so the automations have
 * rules to read — the Call Policy (M1), Project Plan Templates + Health Policy
 * (M4) and the Rate Card (M2), Scope Template and Package working defaults. The SDK allows only one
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
  countPackages,
  countQuotePricingSettings,
  countRateCardItems,
  countScopeTemplates,
  createPackage,
  createPackageLine,
  createQuotePricingSettings,
  createRateCardItem,
  createScopeTemplate,
  inrToMoney,
} from 'src/logic-functions/lib/quote-client';
import { buildDefaultPackages } from 'src/logic-functions/lib/package-defaults';
import { buildReferenceRateCardItems } from 'src/logic-functions/lib/rate-card-defaults';
import { buildDefaultScopeTemplates } from 'src/logic-functions/lib/scope-template-defaults';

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

    // Phase 2 slice 1 — Quote Pricing Settings. Seed ONE NEUTRAL record (percentages
    // 0, multipliers 1, no flat/floor/rounding) so the engine has active rules but no
    // existing quote total changes until Owner/Admin enter real figures.
    let pricingSettingsId: string | null = null;
    const existingPricingSettings = await countQuotePricingSettings(client);
    if (existingPricingSettings === 0) {
      pricingSettingsId = await createQuotePricingSettings(client, {
        name: 'Default pricing settings',
        loadingPercent: 0,
        hardwareAllowancePercent: 0,
        flatChargeAmount: inrToMoney(0),
        flatChargeLabel: 'Site & installation',
        minimumOrderValue: inrToMoney(0),
        roundGrandTotalTo: 0,
        tierMultiplierStandard: 1,
        tierMultiplierPremium: 1,
        tierMultiplierLuxury: 1,
        isActive: true,
      });
    }

    // Phase 2 slice 1 — Scope Templates (one working-default per project type).
    let scopeTemplatesSeeded = 0;
    const existingScopeTemplates = await countScopeTemplates(client);
    if (existingScopeTemplates === 0) {
      for (const t of buildDefaultScopeTemplates()) {
        const id = await createScopeTemplate(client, {
          name: t.name,
          projectType: t.projectType,
          inclusions: t.inclusions,
          exclusions: t.exclusions,
          isActive: true,
        });
        if (id) scopeTemplatesSeeded += 1;
      }
    }

    // Phase 2 — starter Packages and their lines (working defaults).
    let packagesSeeded = 0;
    const existingPackages = await countPackages(client);
    if (existingPackages === 0) {
      for (const pkg of buildDefaultPackages()) {
        const id = await createPackage(client, pkg);
        if (!id) continue;
        for (const line of pkg.lines) await createPackageLine(client, id, line);
        packagesSeeded += 1;
      }
    }

    return {
      callPolicy: existingPolicies === 0 ? { seeded: true, callPolicyId } : { seeded: false },
      projectPlans: plans,
      healthPolicy: existingHealthPolicies === 0 ? { seeded: true, healthPolicyId } : { seeded: false },
      rateCard: existingRateCard === 0 ? { seeded: true, count: rateCardSeeded } : { seeded: false },
      pricingSettings: existingPricingSettings === 0 ? { seeded: true, pricingSettingsId } : { seeded: false },
      scopeTemplates: existingScopeTemplates === 0 ? { seeded: true, count: scopeTemplatesSeeded } : { seeded: false },
      packages: existingPackages === 0 ? { seeded: true, count: packagesSeeded } : { seeded: false },
    };
  },
});
