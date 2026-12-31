import {
  definePageLayoutWidget,
  PageLayoutTabLayoutMode,
  STANDARD_PAGE_LAYOUT,
  WidgetType,
} from 'twenty-sdk/define';

import {
  QUOTE_FROM_PACKAGE_FRONT_COMPONENT_UID,
  QUOTE_FROM_PACKAGE_WIDGET_UID,
} from 'src/constants/m2-quote-identifiers';

/**
 * Additively pins the "Generate quote from package" front component onto the
 * STANDARD Opportunity record page's home tab, so it is visible to users
 * without each of them adding it from the record-page widget picker.
 *
 * This attaches a single widget to Twenty's own tab
 * (STANDARD_PAGE_LAYOUT.opportunityRecordPage.tabs.home) via the standalone
 * definePageLayoutWidget API — it does NOT redefine the page with
 * definePageLayout, so the stock Opportunity layout is preserved. The front
 * component itself (and its RECORD_PAGE widgetAvailability) is defined in
 * src/front-components/quote-from-package.tsx; this file only places it.
 */
export default definePageLayoutWidget({
  universalIdentifier: QUOTE_FROM_PACKAGE_WIDGET_UID,
  title: 'Generate quote from package',
  type: WidgetType.FRONT_COMPONENT,
  pageLayoutTabUniversalIdentifier:
    STANDARD_PAGE_LAYOUT.opportunityRecordPage.tabs.home.universalIdentifier,
  position: {
    layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
    index: 100,
  },
  configuration: {
    configurationType: 'FRONT_COMPONENT',
    frontComponentUniversalIdentifier: QUOTE_FROM_PACKAGE_FRONT_COMPONENT_UID,
  },
});
