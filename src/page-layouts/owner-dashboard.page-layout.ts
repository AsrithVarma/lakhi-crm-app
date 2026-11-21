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
  PERSON_LEAD_SOURCE_FIELD_UID,
} from 'src/constants/m1-identifiers';
import { OPPORTUNITY_HEALTH_STATUS_FIELD_UID } from 'src/constants/m4-identifiers';
import {
  AD_AMOUNT_FIELD_UID,
  AD_CHANNEL_FIELD_UID,
  AD_SPEND_OBJECT_UID,
  GOAL_METRIC_FIELD_UID,
  GOAL_OBJECT_UID,
} from 'src/constants/m5-identifiers';

const OPP = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity;
const PERSON = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person;
const grid = PageLayoutTabLayoutMode.GRID;

/**
 * Owner dashboard — company-wide KPIs read live from records (no runtime
 * needed): pipeline, leads, goals, spend and project health.
 */
export default definePageLayout({
  universalIdentifier: 'e4db93da-0938-4450-b169-e4c71d30c3f9',
  name: 'Owner dashboard',
  type: PageLayoutType.STANDALONE_PAGE,
  tabs: [
    {
      universalIdentifier: '0b6d5e53-959e-4acf-959b-f20f34e6de37',
      title: 'Overview',
      position: 0,
      layoutMode: grid,
      widgets: [
        {
          universalIdentifier: '1018700e-5bdf-4228-bbd9-52aa31c9ee6d',
          title: 'Open opportunities',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 0, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Open opportunities',
          },
        },
        {
          universalIdentifier: 'a2821a37-3fab-4d64-8a1c-e90cd60dff14',
          title: 'Pipeline value',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 1, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPP.fields.amount.universalIdentifier,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Pipeline value',
          },
        },
        {
          universalIdentifier: '79e8ea06-8a1b-4c82-af2f-c64f674c521e',
          title: 'Total leads',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: PERSON.universalIdentifier,
          position: { layoutMode: grid, row: 0, column: 2, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: PERSON_LEAD_SOURCE_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Total leads',
          },
        },
        {
          universalIdentifier: '3b720012-a94c-42c0-94e6-ec896a1a3207',
          title: 'Goals set',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: GOAL_OBJECT_UID,
          position: { layoutMode: grid, row: 0, column: 3, rowSpan: 1, columnSpan: 1 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: GOAL_METRIC_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Goals set',
          },
        },
        {
          universalIdentifier: '26e86ad3-f911-4192-b34d-4a8ba061a489',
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
          universalIdentifier: 'ff16b5d1-715e-4cb5-ac6a-82bdd9226327',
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
          universalIdentifier: '5fdd2810-6267-45aa-a15e-e7279d10a351',
          title: 'Ad spend by channel',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: AD_SPEND_OBJECT_UID,
          position: { layoutMode: grid, row: 3, column: 0, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: AD_AMOUNT_FIELD_UID,
            aggregateOperation: AggregateOperations.SUM,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: AD_CHANNEL_FIELD_UID,
            layout: 'VERTICAL',
          },
        },
        {
          universalIdentifier: '72c4eb5a-9f15-4ee5-8334-0a36b1b64810',
          title: 'Project health',
          type: WidgetType.GRAPH,
          objectUniversalIdentifier: OPP.universalIdentifier,
          position: { layoutMode: grid, row: 3, column: 2, rowSpan: 2, columnSpan: 2 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OPPORTUNITY_HEALTH_STATUS_FIELD_UID,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: OPPORTUNITY_HEALTH_STATUS_FIELD_UID,
          },
        },
      ],
    },
  ],
});
