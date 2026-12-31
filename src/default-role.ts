import { defineApplicationRole, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { CALL_LOG_OBJECT_UID, CALL_POLICY_OBJECT_UID } from 'src/constants/m1-identifiers';
import {
  MEASUREMENT_OBJECT_UID,
  PACKAGE_LINE_OBJECT_UID,
  PACKAGE_OBJECT_UID,
  RATE_CARD_ITEM_OBJECT_UID,
  SITE_VISIT_OBJECT_UID,
} from 'src/constants/m2-identifiers';
import { QUOTE_LINE_ITEM_OBJECT_UID, QUOTE_OBJECT_UID } from 'src/constants/m2-quote-identifiers';
import {
  QUOTE_PRICING_SETTINGS_OBJECT_UID,
  SCOPE_TEMPLATE_OBJECT_UID,
} from 'src/constants/m2-pricing-identifiers';
import {
  PROJECT_HEALTH_POLICY_OBJECT_UID,
  PROJECT_PLAN_PHASE_OBJECT_UID,
  PROJECT_PLAN_TEMPLATE_OBJECT_UID,
} from 'src/constants/m4-identifiers';
import { MESSAGE_LOG_OBJECT_UID, MESSAGE_TEMPLATE_OBJECT_UID } from 'src/constants/m6-identifiers';
import { GOAL_OBJECT_UID, KPI_SNAPSHOT_OBJECT_UID } from 'src/constants/m5-identifiers';
import {
  MILESTONE_TEMPLATE_LINE_OBJECT_UID,
  MILESTONE_TEMPLATE_OBJECT_UID,
} from 'src/constants/m2-milestone-identifiers';
import { PAYMENT_MILESTONE_OBJECT_UID } from 'src/constants/m3-payment-milestone-identifiers';
import { REPORT_RUN_OBJECT_UID, REPORT_SCHEDULE_OBJECT_UID } from 'src/constants/m5-report-identifiers';
import {
  APP_DISPLAY_NAME,
  DEFAULT_ROLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineApplicationRole({
  universalIdentifier: DEFAULT_ROLE_UNIVERSAL_IDENTIFIER,
  label: `${APP_DISPLAY_NAME} default function role`,
  description: `${APP_DISPLAY_NAME} default function role`,
  // Least privilege: the app's logic-function role has NO blanket record access.
  // It is granted per-object read/update only on the objects the M1 automations
  // touch, so a buggy or compromised function can't read/write all records
  // (including hidden cost/margin fields and customer PII on other objects).
  // NOTE: this SDK's role model has no separate "create" grant — create is
  // covered by canUpdateObjectRecords, so update is set on objects we create.
  canReadAllObjectRecords: false,
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  canBeAssignedToUsers: false,
  canBeAssignedToApiKeys: false,
  objectPermissions: [
    // Opportunity: read + update stage/SLA/attempts; create via intake endpoints.
    {
      objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // Person: dedupe (read) + create/merge leads (update covers create).
    {
      objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // Task + TaskTarget: create and read back the automation's tasks and links.
    {
      objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.taskTarget.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // Call Log: read the saved call (the create is done by users in-app).
    {
      objectUniversalIdentifier: CALL_LOG_OBJECT_UID,
      canReadObjectRecords: true,
    },
    // Call Policy: read the active policy; seed it on install (update covers create).
    {
      objectUniversalIdentifier: CALL_POLICY_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // M4 Project Plan Template + Phase: read for auto-plan on Won; seed on install
    // (update covers create). Phases/durations stay editable in-app as data.
    {
      objectUniversalIdentifier: PROJECT_PLAN_TEMPLATE_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: PROJECT_PLAN_PHASE_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // M4 Project Health Policy: read the active thresholds for the health
    // roll-up; seed it on install (update covers create).
    {
      objectUniversalIdentifier: PROJECT_HEALTH_POLICY_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // M6 Message Template: read the active templates to render outbound messages.
    {
      objectUniversalIdentifier: MESSAGE_TEMPLATE_OBJECT_UID,
      canReadObjectRecords: true,
    },
    // M6 Message Log: dedupe (read) + record outbound sends / inbound replies
    // (update covers create).
    {
      objectUniversalIdentifier: MESSAGE_LOG_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // M2 quote auto-draft: read the completed visit + its measurements and the
    // active rate card; create the draft Quote and its line items (update covers
    // create). Source objects are read-only to the function.
    {
      objectUniversalIdentifier: SITE_VISIT_OBJECT_UID,
      canReadObjectRecords: true,
    },
    {
      objectUniversalIdentifier: MEASUREMENT_OBJECT_UID,
      canReadObjectRecords: true,
    },
    // Package + Package Line: read by the generate-quote-from-package function.
    {
      objectUniversalIdentifier: PACKAGE_OBJECT_UID,
      canReadObjectRecords: true,
    },
    {
      objectUniversalIdentifier: PACKAGE_LINE_OBJECT_UID,
      canReadObjectRecords: true,
    },
    // Rate Card: read for pricing the auto-draft; seed the working defaults on
    // install (update covers create). Owner/Admin edit the rates in-app as data.
    {
      objectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: QUOTE_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // Phase 2 slice 1 — Quote Pricing Settings: read the active settings-driven
    // pricing rules (loading/hardware/flat/round/min/tier) for the engine; seed
    // the neutral defaults on install (update covers create).
    {
      objectUniversalIdentifier: QUOTE_PRICING_SETTINGS_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // Phase 2 slice 1 — Scope Template: read the active inclusions/exclusions for
    // the quote document's scope block; seed the defaults on install.
    {
      objectUniversalIdentifier: SCOPE_TEMPLATE_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // M5 KPI engine — Goal: read targets and write back the rolled-up actual.
    {
      objectUniversalIdentifier: GOAL_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // M5 KPI engine — KPI Snapshot: read to upsert, create/update the dated
    // captures (update covers create).
    {
      objectUniversalIdentifier: KPI_SNAPSHOT_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // M3 payment milestones: read the active templates + lines (seeded on install)
    // and create the project's Payment Milestones (update covers create).
    {
      objectUniversalIdentifier: MILESTONE_TEMPLATE_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: MILESTONE_TEMPLATE_LINE_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: PAYMENT_MILESTONE_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    // M5 report engine — Report Schedule: read whether each report is enabled.
    {
      objectUniversalIdentifier: REPORT_SCHEDULE_OBJECT_UID,
      canReadObjectRecords: true,
    },
    // M5 report engine — Report Run: read to upsert, create/update the dated
    // reports (update covers create).
    {
      objectUniversalIdentifier: REPORT_RUN_OBJECT_UID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
  ],
});
