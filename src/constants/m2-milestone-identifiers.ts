/**
 * M2 — Payment Milestone Template identifiers. A template holds ordered lines
 * (name, %, trigger). On Won (M4) the project's payment milestones are created
 * from the matching template. Percentages/triggers are editable in-app data.
 */
import { PackageProjectType } from 'src/constants/m2-identifiers';

type TagColor =
  | 'red' | 'ruby' | 'crimson' | 'tomato' | 'orange' | 'amber' | 'yellow' | 'lime'
  | 'grass' | 'green' | 'jade' | 'mint' | 'turquoise' | 'cyan' | 'sky' | 'blue'
  | 'iris' | 'violet' | 'purple' | 'plum' | 'pink' | 'bronze' | 'gold' | 'brown' | 'gray';

type SelectOption = {
  id: string;
  value: string;
  label: string;
  position: number;
  color: TagColor;
};

/* ----------------------------------------------------------------------------
 * Milestone Template (new object — Lakhi Settings)
 * -------------------------------------------------------------------------- */
export const MILESTONE_TEMPLATE_OBJECT_UID = '3725afb4-879c-437a-ab81-7002f2e42a05';
export const MT_NAME_FIELD_UID = '97a178d4-7ccf-405d-b423-31a2e06c7472';
export const MT_PROJECT_TYPE_FIELD_UID = 'd0ca114e-9ba0-4529-bf7d-a2dfdce4ed0c';
export const MT_DESCRIPTION_FIELD_UID = 'dc09bae2-9c56-45e6-a457-f6033de7d3c1';
export const MT_IS_ACTIVE_FIELD_UID = 'ec5b8fbd-cc4f-45a6-b9ee-b64ba292b19b';
export const MT_LINES_FIELD_UID = '030dbc74-a397-4801-8a28-e3b32673003b';

export const MILESTONE_PROJECT_TYPE_OPTIONS: SelectOption[] = [
  { id: '1c0b27d4-ccc0-478c-92e7-f84dd59dadac', value: PackageProjectType.FULL_HOME_INTERIOR, label: 'Full home interior', position: 0, color: 'blue' },
  { id: '09f72149-5056-4f9b-bc3d-e04dca5c4a91', value: PackageProjectType.KITCHEN_ONLY, label: 'Kitchen only', position: 1, color: 'orange' },
  { id: 'fcbf31b3-fd6b-4f3c-84e5-9e4ae63585e3', value: PackageProjectType.RENTAL_MAKEOVER, label: 'Rental makeover', position: 2, color: 'green' },
  { id: '66080e88-1e6f-4676-a6e2-7bcafbf39f46', value: PackageProjectType.SINGLE_ROOM, label: 'Single room', position: 3, color: 'purple' },
  { id: '6a183d08-89c9-4565-9879-3481b4e90152', value: PackageProjectType.COMMERCIAL, label: 'Commercial', position: 4, color: 'gray' },
];

/* ----------------------------------------------------------------------------
 * Milestone Template Line (new object) — one ordered milestone in a template.
 * -------------------------------------------------------------------------- */
export const MILESTONE_TEMPLATE_LINE_OBJECT_UID = 'b3e81253-674b-4076-92b7-6dffa50a9bd4';
export const MTL_NAME_FIELD_UID = '9e82fcbc-2aba-4ad0-ad99-0308772b39ba';
export const MTL_PERCENTAGE_FIELD_UID = 'b7a0119f-4480-4a8a-9d3c-a01359518f93';
export const MTL_TRIGGER_FIELD_UID = '71c97d2a-3894-4404-9daa-226264562000';
export const MTL_SEQUENCE_FIELD_UID = '8a723497-232d-4a49-8baf-45acd3d616be';
export const MTL_TEMPLATE_FIELD_UID = '69f29885-ffb0-400a-bdc1-6b61dac7981c';

export enum MilestoneTrigger {
  ON_BOOKING = 'ON_BOOKING',
  ON_DESIGN_SIGNOFF = 'ON_DESIGN_SIGNOFF',
  ON_MATERIAL_ORDER = 'ON_MATERIAL_ORDER',
  ON_INSTALLATION = 'ON_INSTALLATION',
  ON_HANDOVER = 'ON_HANDOVER',
}

export const MILESTONE_TRIGGER_OPTIONS: SelectOption[] = [
  { id: 'fbcf7b51-0f22-4e34-ba9a-eb874a25ef3c', value: MilestoneTrigger.ON_BOOKING, label: 'On booking / advance', position: 0, color: 'blue' },
  { id: '59867b9c-5583-4ecf-b343-a274145c60ba', value: MilestoneTrigger.ON_DESIGN_SIGNOFF, label: 'On design sign-off / material order', position: 1, color: 'purple' },
  { id: 'e4f8f524-4b0b-4e8d-9f7e-9165480251c7', value: MilestoneTrigger.ON_MATERIAL_ORDER, label: 'On material order', position: 2, color: 'orange' },
  { id: '354f21bd-4c51-4a1e-9fc3-19081a8ad1d1', value: MilestoneTrigger.ON_INSTALLATION, label: 'After installation', position: 3, color: 'turquoise' },
  { id: '8ccbe27b-92c9-43d0-80cb-6e45bf8291a3', value: MilestoneTrigger.ON_HANDOVER, label: 'At handover', position: 4, color: 'green' },
];
