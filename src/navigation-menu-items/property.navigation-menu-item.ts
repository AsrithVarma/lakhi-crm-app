import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { PROPERTY_OBJECT_UID } from 'src/constants/m1-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: '278511aa-1aac-45bd-9f9e-d2b0830ff840',
  position: 1,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: PROPERTY_OBJECT_UID,
});
