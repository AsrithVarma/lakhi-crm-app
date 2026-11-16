import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { CALL_POLICY_OBJECT_UID } from 'src/constants/m1-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: '86e7bcac-6f4f-4370-a835-065f9910304c',
  position: 3,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: CALL_POLICY_OBJECT_UID,
});
