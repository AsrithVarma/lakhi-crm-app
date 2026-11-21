import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { KPI_SNAPSHOT_NAV_UID, KPI_SNAPSHOT_OBJECT_UID } from 'src/constants/m5-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: KPI_SNAPSHOT_NAV_UID,
  position: 17,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: KPI_SNAPSHOT_OBJECT_UID,
});
