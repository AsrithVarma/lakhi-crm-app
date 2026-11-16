import { defineRole, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import {
  CALL_LOG_OBJECT_UID,
  CALL_POLICY_OBJECT_UID,
  PROPERTY_OBJECT_UID,
} from 'src/constants/m1-identifiers';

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
 * Project Manager — execution stages, tasks (assign to team) and properties.
 * Vendors and site expenses arrive in M3. No margins.
 */
export default defineRole({
  universalIdentifier: 'd86d3864-641c-45c0-bec4-641a16f4e3a8',
  label: 'Project Manager',
  description: 'Execution, tasks, properties; no finance or margins',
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
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier, ...rw },
    { objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.note.universalIdentifier, ...rw },
    { objectUniversalIdentifier: PROPERTY_OBJECT_UID, ...rw },
    { objectUniversalIdentifier: CALL_LOG_OBJECT_UID, ...ro },
    { objectUniversalIdentifier: CALL_POLICY_OBJECT_UID, ...ro },
  ],
});
