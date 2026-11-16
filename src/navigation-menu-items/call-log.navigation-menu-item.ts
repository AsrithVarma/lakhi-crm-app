import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { CALL_LOG_OBJECT_UID } from 'src/constants/m1-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: '4c89abdf-8969-41a5-a748-83652e0dc1e9',
  position: 2,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: CALL_LOG_OBJECT_UID,
});
