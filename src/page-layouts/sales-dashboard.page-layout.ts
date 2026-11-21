import {
  AggregateOperations,
  definePageLayout,
  PageLayoutTabLayoutMode,
  PageLayoutType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  WidgetType,
} from 'twenty-sdk/define';

import {
  OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
  OPPORTUNITY_PROJECT_TYPE_FIELD_UID,
  PERSON_LEAD_SOURCE_FIELD_UID,
} from 'src/constants/m1-identifiers';
import {
  QUOTE_OBJECT_UID,
  QUOTE_STATUS_FIELD_UID,
} from 'src/constants/m2-quote-identifiers';

const OPP = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity;
const PERSON = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person;
const grid = PageLayoutTabLayoutMode.GRID;

/** Sales dashboard — leads, pipeline, mix and quotes, live from records. */
export default definePageLayout({
  universalIdentifier: 'd359515a-0993-4ef3-b6e0-6a248c9f63e7',
  name: 'Sales dashboard',
  type: PageLayoutType.STANDALONE_PAGE,
  tabs: [
    {
      universalIdentifier: '0cc340c2-9172-4b61-bd15-f8e9bff0a112',
      title: 'Overview',
      position: 0,
      layoutMode: grid,
      widgets: [
        {
          universalIdentifier: '43226213-5b17-489c-a2d3-ecc20f259fd2',
          title: 'Total leads',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: PERSON.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 0, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: PERSON_LEAD_SOURCE_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Total leads',
          },
        },
        {
          universalIdentifier: '1fc24887-02bb-4b5c-8ea8-6647c91e1621',
          title: 'Open opportunities',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 1, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Open opportunities',
          },
        },
        {
          universalIdentifier: '9b9a2951-1320-447e-8c0b-56c6a9395a2e',
          title: 'Pipeline value',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 2, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPP.fields.amount.universalIdentifier,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Pipeline value',
          },
        },
        {
          universalIdentifier: '44e3dc79-5b36-4b6f-b0ba-1453e93dbe6e',
          title: 'Quotes',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: QUOTE_OBJECT_UID,
          position: { layoutMode: grid, row: 0, column: 3, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: QUOTE_STATUS_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Quotes',
          },
        },
        {
          universalIdentifier: '348108e3-2afc-446d-8602-4159f860e3dc',
          title: 'Opportunities by stage',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 1, column: 0, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
            layout: 'VERTICAL',
          },
        },
        {
          universalIdentifier: '31c174d6-2d54-4eac-bf1e-9e6e2e6a0bb7',
          title: 'Leads by source',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: PERSON.universalIdentifier,
          position: { layoutMode: grid, row: 1, column: 2, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: PERSON_LEAD_SOURCE_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: PERSON_LEAD_SOURCE_FIELD_UID,
          },
        },
        {
          universalIdentifier: '5f569929-a580-4049-915e-f75c7ff578ec',
          title: 'Opportunities by project type',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 3, column: 0, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_PROJECT_TYPE_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: OPPORTUNITY_PROJECT_TYPE_FIELD_UID,
            layout: 'VERTICAL',
          },
        },
        {
          universalIdentifier: 'ba7fc97d-5e08-4fe8-9c85-95d5b01a1141',
          title: 'Quotes by status',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: QUOTE_OBJECT_UID,
          position: { layoutMode: grid, row: 3, column: 2, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: QUOTE_STATUS_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: QUOTE_STATUS_FIELD_UID,
          },
        },
      ],
    },
  ],
});
