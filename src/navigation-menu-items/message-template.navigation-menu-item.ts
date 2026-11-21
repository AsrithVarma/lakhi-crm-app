import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import {
  MESSAGE_TEMPLATE_NAV_UID,
  MESSAGE_TEMPLATE_OBJECT_UID,
} from 'src/constants/m6-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: MESSAGE_TEMPLATE_NAV_UID,
  position: 19,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: MESSAGE_TEMPLATE_OBJECT_UID,
});
