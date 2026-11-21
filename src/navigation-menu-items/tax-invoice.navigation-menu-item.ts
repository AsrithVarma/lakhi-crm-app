import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { TAX_INVOICE_NAV_UID, TAX_INVOICE_OBJECT_UID } from 'src/constants/m3-invoice-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: TAX_INVOICE_NAV_UID,
  position: 10,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
});
