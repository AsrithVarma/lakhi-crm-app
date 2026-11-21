import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { VENDOR_NAV_UID, VENDOR_OBJECT_UID } from 'src/constants/m3-vendor-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: VENDOR_NAV_UID,
  position: 12,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: VENDOR_OBJECT_UID,
});
