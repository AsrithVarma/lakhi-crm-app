import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { GOAL_NAV_UID, GOAL_OBJECT_UID } from 'src/constants/m5-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: GOAL_NAV_UID,
  position: 16,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: GOAL_OBJECT_UID,
});
