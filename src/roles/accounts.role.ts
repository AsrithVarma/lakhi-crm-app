import { defineRole, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { CALL_POLICY_OBJECT_UID } from 'src/constants/m1-identifiers';
import {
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

/**
 * Accounts — finance: rate card (incl. cost), milestone templates and GST
 * settings; invoices/payments arrive in M3. Sees cost/margin (no field hiding).
 */
export default defineRole({
  universalIdentifier: '47b0195f-e387-402a-a3ba-d41e30c5a428',
  label: 'Accounts',
  description: 'Finance: rate card, milestone templates, GST settings (M3); reads pipeline',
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
    { objectUniversalIdentifier: QUOTE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: MILESTONE_TEMPLATE_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: MILESTONE_TEMPLATE_LINE_OBJECT_UID, ...rw },
  ],
});
