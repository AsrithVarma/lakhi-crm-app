import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { MILESTONE_TEMPLATE_OBJECT_UID } from 'src/constants/m2-milestone-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: '03521536-54fb-47a5-82e4-836c285c6438',
  position: 8,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: MILESTONE_TEMPLATE_OBJECT_UID,
});
