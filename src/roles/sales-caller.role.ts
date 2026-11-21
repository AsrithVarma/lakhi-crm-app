import { defineRole, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  CALL_LOG_OBJECT_UID,
  CALL_POLICY_OBJECT_UID,
  PROPERTY_OBJECT_UID,
} from 'src/constants/m1-identifiers';
import {
  MEASUREMENT_OBJECT_UID,
  PACKAGE_OBJECT_UID,
  RATE_CARD_COST_RATE_FIELD_UID,
  RATE_CARD_ITEM_OBJECT_UID,
  SITE_VISIT_OBJECT_UID,
} from 'src/constants/m2-identifiers';
import {
  QUOTE_LINE_ITEM_OBJECT_UID,
  QUOTE_OBJECT_UID,
} from 'src/constants/m2-quote-identifiers';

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
 * Sales Caller — leads, call log, clients and properties; views quotes/rate card
 * at sell price only. No finance, no cost rate.
 */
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
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.note.universalIdentifier, ...rw },
    { objectUniversalIdentifier: PROPERTY_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: CALL_LOG_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: CALL_POLICY_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PACKAGE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: SITE_VISIT_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: MEASUREMENT_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: QUOTE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID, ...ro },
  ],
  fieldPermissions: [
    {
      objectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID,
      fieldUniversalIdentifier: RATE_CARD_COST_RATE_FIELD_UID,
      canReadFieldValue: false,
      canUpdateFieldValue: false,
    },
  ],
});
