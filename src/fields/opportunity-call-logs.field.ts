import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  CALL_LOG_OBJECT_UID,
  CALL_LOG_OPPORTUNITY_FIELD_UID,
  OPPORTUNITY_CALL_LOGS_FIELD_UID,
} from 'src/constants/m1-identifiers';

/** Inverse: call logs for this opportunity. */
export default defineField({
  universalIdentifier: OPPORTUNITY_CALL_LOGS_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'callLogs',
  label: 'Call Logs',
  icon: 'IconPhone',
  relationTargetObjectMetadataUniversalIdentifier: CALL_LOG_OBJECT_UID,
  relationTargetFieldMetadataUniversalIdentifier: CALL_LOG_OPPORTUNITY_FIELD_UID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
