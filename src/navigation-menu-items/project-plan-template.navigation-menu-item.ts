import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import {
  PROJECT_PLAN_TEMPLATE_NAV_UID,
  PROJECT_PLAN_TEMPLATE_OBJECT_UID,
} from 'src/constants/m4-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: PROJECT_PLAN_TEMPLATE_NAV_UID,
  position: 15,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: PROJECT_PLAN_TEMPLATE_OBJECT_UID,
});
