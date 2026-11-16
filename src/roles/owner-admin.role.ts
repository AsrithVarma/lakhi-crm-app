import { defineRole } from 'twenty-sdk/define';

/** Owner / Admin — everything, including settings, deletes and finance. */
export default defineRole({
  universalIdentifier: '52a54c26-1763-4139-86a5-b966722f94ab',
  label: 'Owner / Admin',
  description: 'Full access including settings, deletes, margins and finance',
  icon: 'IconCrown',
  canReadAllObjectRecords: true,
  canUpdateAllObjectRecords: true,
  canSoftDeleteAllObjectRecords: true,
  canDestroyAllObjectRecords: true,
  canUpdateAllSettings: true,
  canBeAssignedToUsers: true,
  canBeAssignedToApiKeys: true,
});
