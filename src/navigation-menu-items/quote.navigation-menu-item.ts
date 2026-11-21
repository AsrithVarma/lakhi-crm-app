import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { QUOTE_OBJECT_UID } from 'src/constants/m2-quote-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: '1a9ee5d4-84d0-4045-9144-4ce1c2c52d23',
  position: 7,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: QUOTE_OBJECT_UID,
});
