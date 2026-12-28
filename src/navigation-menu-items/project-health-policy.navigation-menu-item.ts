import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import {
  PROJECT_HEALTH_POLICY_NAV_UID,
  PROJECT_HEALTH_POLICY_OBJECT_UID,
} from 'src/constants/m4-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: PROJECT_HEALTH_POLICY_NAV_UID,
  position: 16,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: PROJECT_HEALTH_POLICY_OBJECT_UID,
});
