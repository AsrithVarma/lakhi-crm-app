import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { MILESTONES_CLAIMED_AT_FIELD_UID } from 'src/constants/m4-automation-identifiers';

/**
 * Internal concurrency lock for create-milestones-on-won: timestamp of the
 * in-flight run. Set via an atomic compare-and-set, cleared when done. Prevents
 * two near-simultaneous Won events from each creating a full milestone set.
 * Managed by automation — not for manual editing.
 */
export default defineField({
  universalIdentifier: MILESTONES_CLAIMED_AT_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'milestonesClaimedAt',
  label: 'Milestones claim (internal)',
  description:
    'Internal lock to avoid duplicate payment milestones on rapid Won events. Managed by automation; do not edit.',
  icon: 'IconLock',
  isNullable: true,
});
