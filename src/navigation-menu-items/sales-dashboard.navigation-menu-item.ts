import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

/** Surfaces the Sales dashboard page layout in the navigation. */
export default defineNavigationMenuItem({
  universalIdentifier: 'c9e69def-b83d-47b7-b77d-445738db0fc1',
  position: 21,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  name: 'Sales dashboard',
  icon: 'IconLayoutDashboard',
  pageLayoutUniversalIdentifier: 'd359515a-0993-4ef3-b6e0-6a248c9f63e7',
});
