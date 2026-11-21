import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { PACKAGE_OBJECT_UID } from 'src/constants/m2-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: '4421e08f-726e-4e04-a7ac-57c7d683739d',
  position: 5,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: PACKAGE_OBJECT_UID,
});
