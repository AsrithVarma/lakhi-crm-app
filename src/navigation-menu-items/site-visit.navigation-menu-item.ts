import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { SITE_VISIT_OBJECT_UID } from 'src/constants/m2-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: 'dd2c3a51-a3b7-4d3d-9e25-3f550901b9b2',
  position: 6,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: SITE_VISIT_OBJECT_UID,
});
