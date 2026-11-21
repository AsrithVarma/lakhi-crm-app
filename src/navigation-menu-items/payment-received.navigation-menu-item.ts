import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import {
  PAYMENT_RECEIVED_NAV_UID,
  PAYMENT_RECEIVED_OBJECT_UID,
} from 'src/constants/m3-invoice-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: PAYMENT_RECEIVED_NAV_UID,
  position: 11,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: PAYMENT_RECEIVED_OBJECT_UID,
});
