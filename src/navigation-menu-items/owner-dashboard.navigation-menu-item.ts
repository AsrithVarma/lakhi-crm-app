import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

/** Surfaces the Owner dashboard page layout in the navigation. */
export default defineNavigationMenuItem({
  universalIdentifier: '3d453b08-6691-49e6-9869-2ea50456d36a',
  position: 20,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  name: 'Owner dashboard',
  icon: 'IconLayoutDashboard',
  pageLayoutUniversalIdentifier: 'e4db93da-0938-4450-b169-e4c71d30c3f9',
});
