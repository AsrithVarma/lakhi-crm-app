import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { MESSAGE_LOG_NAV_UID, MESSAGE_LOG_OBJECT_UID } from 'src/constants/m6-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: MESSAGE_LOG_NAV_UID,
  position: 21,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: MESSAGE_LOG_OBJECT_UID,
});
