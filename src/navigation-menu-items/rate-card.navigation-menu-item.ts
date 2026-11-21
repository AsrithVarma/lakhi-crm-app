import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { RATE_CARD_ITEM_OBJECT_UID } from 'src/constants/m2-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: 'c75e848d-d1cb-4e56-b77d-0a57f029155c',
  position: 4,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: RATE_CARD_ITEM_OBJECT_UID,
});
