import { defineRole, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  CALL_LOG_OBJECT_UID,
  CALL_POLICY_OBJECT_UID,
  PROPERTY_OBJECT_UID,
} from 'src/constants/m1-identifiers';
import {
  MEASUREMENT_OBJECT_UID,
  PACKAGE_LINE_OBJECT_UID,
  PACKAGE_OBJECT_UID,
  RATE_CARD_COST_RATE_FIELD_UID,
  RATE_CARD_ITEM_OBJECT_UID,
  SITE_VISIT_OBJECT_UID,
} from 'src/constants/m2-identifiers';
import {
  QUOTE_LINE_ITEM_OBJECT_UID,
  QUOTE_OBJECT_UID,
} from 'src/constants/m2-quote-identifiers';
import {
  OPPORTUNITY_COST_TOTAL_FIELD_UID,
  OPPORTUNITY_GROSS_MARGIN_FIELD_UID,
} from 'src/constants/m3-identifiers';
import {
  VENDOR_BILL_OBJECT_UID,
  VENDOR_OBJECT_UID,
  VENDOR_PAYMENT_OBJECT_UID,
} from 'src/constants/m3-vendor-identifiers';
import { PAYMENT_MILESTONE_OBJECT_UID } from 'src/constants/m3-payment-milestone-identifiers';
import {
  PROJECT_PLAN_PHASE_OBJECT_UID,
  PROJECT_PLAN_TEMPLATE_OBJECT_UID,
} from 'src/constants/m4-identifiers';
import { GOAL_OBJECT_UID, KPI_SNAPSHOT_OBJECT_UID } from 'src/constants/m5-identifiers';
import { MESSAGE_LOG_OBJECT_UID, MESSAGE_TEMPLATE_OBJECT_UID } from 'src/constants/m6-identifiers';

const rw = {
  canReadObjectRecords: true,
  canUpdateObjectRecords: true,
  canSoftDeleteObjectRecords: false,
  canDestroyObjectRecords: false,
};
const ro = {
  canReadObjectRecords: true,
  canUpdateObjectRecords: false,
  canSoftDeleteObjectRecords: false,
  canDestroyObjectRecords: false,
};
const OPP = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier;
const hidden = { canReadFieldValue: false, canUpdateFieldValue: false };

/** Project Manager — execution, tasks, properties, vendors and site expenses. No invoices / margins. */
export default defineRole({
  universalIdentifier: 'd86d3864-641c-45c0-bec4-641a16f4e3a8',
  label: 'Project Manager',
  description: 'Execution, tasks, properties, vendors and site expenses; no invoices or margins',
  icon: 'IconClipboardCheck',
  canReadAllObjectRecords: false,
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  canUpdateAllSettings: false,
  canBeAssignedToUsers: true,
  canBeAssignedToApiKeys: false,
  objectPermissions: [
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier, ...ro },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier, ...ro },
    { objectUniversalIdentifier: OPP, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.note.universalIdentifier, ...rw },
    { objectUniversalIdentifier: PROPERTY_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: CALL_LOG_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: CALL_POLICY_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PACKAGE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PACKAGE_LINE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: SITE_VISIT_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: MEASUREMENT_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: QUOTE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: VENDOR_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: VENDOR_BILL_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: VENDOR_PAYMENT_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PAYMENT_MILESTONE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PROJECT_PLAN_TEMPLATE_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: PROJECT_PLAN_PHASE_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: GOAL_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: KPI_SNAPSHOT_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: MESSAGE_TEMPLATE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: MESSAGE_LOG_OBJECT_UID, ...ro },
  ],
  fieldPermissions: [
    { objectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID, fieldUniversalIdentifier: RATE_CARD_COST_RATE_FIELD_UID, ...hidden },
    { objectUniversalIdentifier: OPP, fieldUniversalIdentifier: OPPORTUNITY_COST_TOTAL_FIELD_UID, ...hidden },
    { objectUniversalIdentifier: OPP, fieldUniversalIdentifier: OPPORTUNITY_GROSS_MARGIN_FIELD_UID, ...hidden },
  ],
});
