import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { LOCALITY_OBJECT_UID } from 'src/constants/locality-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: 'da6b242c-c25d-40b1-911b-926f11801e95',
  position: 2,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: LOCALITY_OBJECT_UID,
});
