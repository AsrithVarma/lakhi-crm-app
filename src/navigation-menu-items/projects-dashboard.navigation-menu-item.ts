import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

/** Surfaces the Projects dashboard page layout in the navigation. */
export default defineNavigationMenuItem({
  universalIdentifier: '1b8f624e-553c-4214-a8cf-723dcceb1eed',
  position: 22,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  name: 'Projects dashboard',
  icon: 'IconLayoutDashboard',
  pageLayoutUniversalIdentifier: '09bc6159-5b34-4b29-b8cd-cb4c5c2e72ae',
});
