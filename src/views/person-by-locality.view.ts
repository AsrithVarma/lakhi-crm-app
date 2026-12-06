import { defineView, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS, ViewType } from 'twenty-sdk/define';

import {
  PERSON_CLIENT_TYPE_FIELD_UID,
  PERSON_LEAD_SOURCE_FIELD_UID,
} from 'src/constants/m1-identifiers';
import {
  PERSON_BY_LOCALITY_VIEW_UID,
  PERSON_LOCALITY_RELATION_FIELD_UID,
} from 'src/constants/locality-identifiers';

const PERSON = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person;

/**
 * People organised by locality (community) rather than company — the way Lakhi
 * actually groups its work. Turn on "Group by Locality" in the view options to
 * collapse people under each community.
 */
export default defineView({
  universalIdentifier: PERSON_BY_LOCALITY_VIEW_UID,
  name: 'People by locality',
  objectUniversalIdentifier: PERSON.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconMapPin',
  position: 1,
  fields: [
    { universalIdentifier: '6d420d3f-a3d8-4d06-98aa-23430cfd0077', fieldMetadataUniversalIdentifier: PERSON.fields.name.universalIdentifier, position: 0, isVisible: true, size: 220 },
    { universalIdentifier: '6ecd973a-4e48-45bd-9d50-e737e427fcee', fieldMetadataUniversalIdentifier: PERSON_LOCALITY_RELATION_FIELD_UID, position: 1, isVisible: true, size: 200 },
    { universalIdentifier: '32041755-1251-4eb5-8ddf-6dbb0408d852', fieldMetadataUniversalIdentifier: PERSON.fields.phones.universalIdentifier, position: 2, isVisible: true, size: 180 },
    { universalIdentifier: '286fadef-cd66-4565-8991-e8f4d7bfb05d', fieldMetadataUniversalIdentifier: PERSON_CLIENT_TYPE_FIELD_UID, position: 3, isVisible: true, size: 150 },
    { universalIdentifier: 'dc0bf321-5bd9-4ffb-b05c-e17588b0b18c', fieldMetadataUniversalIdentifier: PERSON_LEAD_SOURCE_FIELD_UID, position: 4, isVisible: true, size: 150 },
  ],
});
