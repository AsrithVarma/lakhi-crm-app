import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
} from 'twenty-sdk/define';

import {
  LakhiStage,
  OPPORTUNITY_CALL_ATTEMPTS_FIELD_UID,
  OPPORTUNITY_FIRST_CALL_DUE_AT_FIELD_UID,
  OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
} from 'src/constants/m1-identifiers';

/** Fresh leads still to be called, soonest first-call-due first. */
export default defineView({
  universalIdentifier: '60d48fb3-2ce0-431b-8a4a-d29e52d2216b',
  name: 'Leads to call',
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconPhoneCall',
  position: 1,
  fields: [
    { universalIdentifier: '8322c6fd-5bb1-458e-8277-58aaeb196e2b', fieldMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.fields.name.universalIdentifier, position: 0, isVisible: true, size: 200 },
    { universalIdentifier: 'c07b6477-a187-4a76-b889-a329e0a91266', fieldMetadataUniversalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID, position: 1, isVisible: true, size: 150 },
    { universalIdentifier: '97eae2c6-6c7c-418f-9d88-efa6d5faa9f6', fieldMetadataUniversalIdentifier: OPPORTUNITY_FIRST_CALL_DUE_AT_FIELD_UID, position: 2, isVisible: true, size: 160 },
    { universalIdentifier: 'f1fc3a9b-164b-4e7b-9210-202a21673190', fieldMetadataUniversalIdentifier: OPPORTUNITY_CALL_ATTEMPTS_FIELD_UID, position: 3, isVisible: true, size: 120 },
    { universalIdentifier: '171308ce-4983-434f-abe5-ac781fc07b6c', fieldMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.fields.pointOfContact.universalIdentifier, position: 4, isVisible: true, size: 180 },
  ],
  filters: [
    {
      universalIdentifier: '0e6b7db0-6d66-4e80-9c53-85a81e855515',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_LAKHI_STAGE_FIELD_UID,
      operand: ViewFilterOperand.IS,
      value: [LakhiStage.NEW_LEAD, LakhiStage.COLD_CALL],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'da38aa1d-6fff-424c-8827-466a18903cc8',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_FIRST_CALL_DUE_AT_FIELD_UID,
      direction: ViewSortDirection.ASC,
    },
  ],
});
