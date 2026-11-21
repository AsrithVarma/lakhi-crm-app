import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { GST_SETTINGS_OBJECT_UID } from 'src/constants/m3-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: '056f08b9-c4fa-4216-ac66-3dd2ab702b8f',
  position: 9,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: GST_SETTINGS_OBJECT_UID,
});
