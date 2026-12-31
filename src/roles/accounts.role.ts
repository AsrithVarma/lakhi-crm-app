import { defineRole, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { CALL_POLICY_OBJECT_UID } from 'src/constants/m1-identifiers';
import {
  PACKAGE_LINE_OBJECT_UID,
  PACKAGE_OBJECT_UID,
  RATE_CARD_ITEM_OBJECT_UID,
} from 'src/constants/m2-identifiers';
import {
  QUOTE_LINE_ITEM_OBJECT_UID,
  QUOTE_OBJECT_UID,
} from 'src/constants/m2-quote-identifiers';
import {
  MILESTONE_TEMPLATE_LINE_OBJECT_UID,
  MILESTONE_TEMPLATE_OBJECT_UID,
} from 'src/constants/m2-milestone-identifiers';
import { GST_SETTINGS_OBJECT_UID } from 'src/constants/m3-identifiers';
import {
  CREDIT_NOTE_OBJECT_UID,
  INVOICE_LINE_ITEM_OBJECT_UID,
  PAYMENT_RECEIVED_OBJECT_UID,
  TAX_INVOICE_OBJECT_UID,
} from 'src/constants/m3-invoice-identifiers';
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
import {
  AD_SPEND_OBJECT_UID,
  GOAL_OBJECT_UID,
  KPI_SNAPSHOT_OBJECT_UID,
} from 'src/constants/m5-identifiers';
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

/** Accounts — finance: GST settings, invoices, payments, credit notes, vendors, bills, milestones. Sees cost/margin. */
export default defineRole({
  universalIdentifier: '47b0195f-e387-402a-a3ba-d41e30c5a428',
  label: 'Accounts',
  description: 'Finance: GST, invoices, payments, vendors, bills and milestones',
  icon: 'IconCalculator',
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
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier, ...ro },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.note.universalIdentifier, ...rw },
    { objectUniversalIdentifier: CALL_POLICY_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: PACKAGE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PACKAGE_LINE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: QUOTE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: MILESTONE_TEMPLATE_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: MILESTONE_TEMPLATE_LINE_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: GST_SETTINGS_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: TAX_INVOICE_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: INVOICE_LINE_ITEM_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: CREDIT_NOTE_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: PAYMENT_RECEIVED_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: VENDOR_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: VENDOR_BILL_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: VENDOR_PAYMENT_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: PAYMENT_MILESTONE_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: PROJECT_PLAN_TEMPLATE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PROJECT_PLAN_PHASE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: GOAL_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: KPI_SNAPSHOT_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: AD_SPEND_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: MESSAGE_TEMPLATE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: MESSAGE_LOG_OBJECT_UID, ...ro },
  ],
});
