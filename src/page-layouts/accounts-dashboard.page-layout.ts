import {
  AggregateOperations,
  definePageLayout,
  PageLayoutTabLayoutMode,
  PageLayoutType,
  WidgetType,
} from 'twenty-sdk/define';

import {
  PAYMENT_RECEIVED_OBJECT_UID,
  PR_AMOUNT_FIELD_UID,
  PR_METHOD_FIELD_UID,
  TAX_INVOICE_OBJECT_UID,
  TI_GRAND_TOTAL_FIELD_UID,
  TI_STATUS_FIELD_UID,
} from 'src/constants/m3-invoice-identifiers';
import {
  VB_AMOUNT_FIELD_UID,
  VB_CATEGORY_FIELD_UID,
  VB_TOTAL_FIELD_UID,
  VENDOR_BILL_OBJECT_UID,
} from 'src/constants/m3-vendor-identifiers';
import {
  AD_AMOUNT_FIELD_UID,
  AD_CHANNEL_FIELD_UID,
  AD_SPEND_OBJECT_UID,
} from 'src/constants/m5-identifiers';

const grid = PageLayoutTabLayoutMode.GRID;

/** Accounts dashboard — invoiced, collected, spend and bills, live from records. */
export default definePageLayout({
  universalIdentifier: 'dc6348c3-6687-453f-8c9c-2d433e9f408b',
  name: 'Accounts dashboard',
  type: PageLayoutType.STANDALONE_PAGE,
  tabs: [
    {
      universalIdentifier: 'eb3b694b-a2e7-4f12-932d-3d983981c212',
      title: 'Overview',
      position: 0,
      layoutMode: grid,
      widgets: [
        {
          universalIdentifier: '079dd48e-2280-4b64-b899-e48ba6296760',
          title: 'Invoiced total',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
          position: { layoutMode: grid, row: 0, column: 0, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: TI_GRAND_TOTAL_FIELD_UID,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Invoiced total',
          },
        },
        {
          universalIdentifier: '9305265c-3c53-4a70-a570-1b1d5d40aaae',
          title: 'Collected',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: PAYMENT_RECEIVED_OBJECT_UID,
          position: { layoutMode: grid, row: 0, column: 1, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: PR_AMOUNT_FIELD_UID,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Collected',
          },
        },
        {
          universalIdentifier: 'd7465406-70a6-4ba4-be4d-d3c82773b2b0',
          title: 'Vendor bills',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: VENDOR_BILL_OBJECT_UID,
          position: { layoutMode: grid, row: 0, column: 2, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: VB_TOTAL_FIELD_UID,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Vendor bills',
          },
        },
        {
          universalIdentifier: 'b5551817-a2d4-4cb3-bfa4-3851014d4ca6',
          title: 'Ad spend',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: AD_SPEND_OBJECT_UID,
          position: { layoutMode: grid, row: 0, column: 3, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: AD_AMOUNT_FIELD_UID,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Ad spend',
          },
        },
        {
          universalIdentifier: '752da024-4aa4-4a73-a190-f54a24cca812',
          title: 'Invoices by status',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: TAX_INVOICE_OBJECT_UID,
          position: { layoutMode: grid, row: 1, column: 0, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: TI_STATUS_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: TI_STATUS_FIELD_UID,
          },
        },
        {
          universalIdentifier: '362020fd-20b6-43d6-bf5a-fdecd772d135',
          title: 'Ad spend by channel',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: AD_SPEND_OBJECT_UID,
          position: { layoutMode: grid, row: 1, column: 2, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: AD_AMOUNT_FIELD_UID,
            aggregateOperation: AggregateOperations.SUM,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: AD_CHANNEL_FIELD_UID,
            layout: 'VERTICAL',
          },
        },
        {
          universalIdentifier: 'ddd8a15b-95be-48be-8fdf-94ab09a7bfcb',
          title: 'Vendor bills by category',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: VENDOR_BILL_OBJECT_UID,
          position: { layoutMode: grid, row: 3, column: 0, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: VB_AMOUNT_FIELD_UID,
            aggregateOperation: AggregateOperations.SUM,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: VB_CATEGORY_FIELD_UID,
            layout: 'VERTICAL',
          },
        },
        {
          universalIdentifier: '5e39bcd5-1601-403b-92c9-61ac57802931',
          title: 'Payments by method',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: PAYMENT_RECEIVED_OBJECT_UID,
          position: { layoutMode: grid, row: 3, column: 2, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: PR_METHOD_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: PR_METHOD_FIELD_UID,
          },
        },
      ],
    },
  ],
});
