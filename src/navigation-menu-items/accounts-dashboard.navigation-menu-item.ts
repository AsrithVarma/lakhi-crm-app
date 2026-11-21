import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

/** Surfaces the Accounts dashboard page layout in the navigation. */
export default defineNavigationMenuItem({
  universalIdentifier: '767dfc58-8828-4d2f-891e-14ff8dc3ebf2',
  position: 23,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  name: 'Accounts dashboard',
  icon: 'IconLayoutDashboard',
  pageLayoutUniversalIdentifier: 'dc6348c3-6687-453f-8c9c-2d433e9f408b',
});
