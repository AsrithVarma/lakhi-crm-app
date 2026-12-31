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

/** Sales Caller — leads, call log, clients, properties; quotes at sell price. No finance, no cost/margin. */
export default defineRole({
  universalIdentifier: '1c75e40a-6e2c-4657-8932-5251de053481',
  label: 'Sales Caller',
  description: 'Leads, call log, clients and properties; quotes at sell price only',
  icon: 'IconHeadphones',
  canReadAllObjectRecords: false,
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  canUpdateAllSettings: false,
  canBeAssignedToUsers: true,
  canBeAssignedToApiKeys: false,
  objectPermissions: [
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier, ...rw },
    { objectUniversalIdentifier: OPP, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.note.universalIdentifier, ...rw },
    { objectUniversalIdentifier: PROPERTY_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: CALL_LOG_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: CALL_POLICY_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PACKAGE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PACKAGE_LINE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: SITE_VISIT_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: MEASUREMENT_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: QUOTE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID, ...ro },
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
