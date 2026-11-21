import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { AD_SPEND_NAV_UID, AD_SPEND_OBJECT_UID } from 'src/constants/m5-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: AD_SPEND_NAV_UID,
  position: 18,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: AD_SPEND_OBJECT_UID,
});
