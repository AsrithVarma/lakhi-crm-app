import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import {
  PAYMENT_MILESTONE_NAV_UID,
  PAYMENT_MILESTONE_OBJECT_UID,
} from 'src/constants/m3-payment-milestone-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: PAYMENT_MILESTONE_NAV_UID,
  position: 14,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: PAYMENT_MILESTONE_OBJECT_UID,
});
