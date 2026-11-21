import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { VENDOR_BILL_NAV_UID, VENDOR_BILL_OBJECT_UID } from 'src/constants/m3-vendor-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: VENDOR_BILL_NAV_UID,
  position: 13,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: VENDOR_BILL_OBJECT_UID,
});
