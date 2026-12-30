import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { REPORT_RUN_NAV_UID, REPORT_RUN_OBJECT_UID } from 'src/constants/m5-report-identifiers';

/** Surfaces the generated Reports (Report Run) in the navigation. */
export default defineNavigationMenuItem({
  universalIdentifier: REPORT_RUN_NAV_UID,
  position: 18,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: REPORT_RUN_OBJECT_UID,
});
