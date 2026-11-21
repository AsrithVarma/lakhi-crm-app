import { defineRole, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { CALL_LOG_OBJECT_UID, PROPERTY_OBJECT_UID } from 'src/constants/m1-identifiers';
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
 * Designer — clients, properties, site visits, measurements and quotes. Rate
 * card at sell price only (cost rate hidden). No finance.
 */
export default defineRole({
  universalIdentifier: 'e341eac1-adcd-4040-9c73-749eb7925894',
  label: 'Designer',
  description: 'Clients, properties, site visits, measurements and quotes',
  icon: 'IconRulerMeasure',
  canReadAllObjectRecords: false,
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  canUpdateAllSettings: false,
  canBeAssignedToUsers: true,
  canBeAssignedToApiKeys: false,
  objectPermissions: [
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier, ...ro },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.note.universalIdentifier, ...rw },
    { objectUniversalIdentifier: PROPERTY_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: CALL_LOG_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: PACKAGE_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: SITE_VISIT_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: MEASUREMENT_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: QUOTE_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: QUOTE_LINE_ITEM_OBJECT_UID, ...rw },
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
