import {
  AggregateOperations,
  definePageLayout,
  PageLayoutTabLayoutMode,
  PageLayoutType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  WidgetType,
} from 'twenty-sdk/define';

import { OPPORTUNITY_PROJECT_TYPE_FIELD_UID } from 'src/constants/m1-identifiers';
import {
  OPPORTUNITY_DAYS_DELAYED_FIELD_UID,
  OPPORTUNITY_HEALTH_STATUS_FIELD_UID,
  TASK_PRIORITY_FIELD_UID,
} from 'src/constants/m4-identifiers';

const OPP = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity;
const TASK = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task;
const grid = PageLayoutTabLayoutMode.GRID;

/** Projects dashboard — health, delays and tasks, live from records. */
export default definePageLayout({
  universalIdentifier: '09bc6159-5b34-4b29-b8cd-cb4c5c2e72ae',
  name: 'Projects dashboard',
  type: PageLayoutType.STANDALONE_PAGE,
  tabs: [
    {
      universalIdentifier: 'b81a1f9b-b322-4fab-b733-285620db4df7',
      title: 'Overview',
      position: 0,
      layoutMode: grid,
      widgets: [
        {
          universalIdentifier: '77200e6b-71b4-4651-aa65-3d1a060367e6',
          title: 'Active projects',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 0, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_HEALTH_STATUS_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Active projects',
          },
        },
        {
          universalIdentifier: 'c72f09a8-64bc-4b02-9c0f-8d2befc31d5e',
          title: 'Total days delayed',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 1, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_DAYS_DELAYED_FIELD_UID,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Total days delayed',
          },
        },
        {
          universalIdentifier: 'a26c1804-a383-47d4-b2c5-2e4be4d41c0f',
          title: 'Open tasks',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: TASK.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 2, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: TASK.fields.status.universalIdentifier,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Open tasks',
          },
        },
        {
          universalIdentifier: 'aaf5591f-21a5-44ef-b72f-795218e307a2',
          title: 'Projects',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 3, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_PROJECT_TYPE_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Projects',
          },
        },
        {
          universalIdentifier: '4687e551-ca15-4ead-a839-f10db997e996',
          title: 'Project health',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 1, column: 0, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_HEALTH_STATUS_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: OPPORTUNITY_HEALTH_STATUS_FIELD_UID,
          },
        },
        {
          universalIdentifier: '7f49d23b-6456-496c-be55-2ebd8d19c0f3',
          title: 'Tasks by priority',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: TASK.universalIdentifier,
          position: { layoutMode: grid, row: 1, column: 2, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: TASK_PRIORITY_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: TASK_PRIORITY_FIELD_UID,
          },
        },
        {
          universalIdentifier: '47661bb8-1d95-42bb-a4c1-72a260a0df4f',
          title: 'Tasks by status',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: TASK.universalIdentifier,
          position: { layoutMode: grid, row: 3, column: 0, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: TASK.fields.status.universalIdentifier,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: TASK.fields.status.universalIdentifier,
            layout: 'VERTICAL',
          },
        },
        {
          universalIdentifier: 'c63a6b6e-b1cd-4e81-ae92-e1b85f110022',
          title: 'Projects by type',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 3, column: 2, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_PROJECT_TYPE_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: OPPORTUNITY_PROJECT_TYPE_FIELD_UID,
            layout: 'VERTICAL',
          },
        },
      ],
    },
  ],
});
