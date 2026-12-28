/**
 * M4 — Project execution identifiers.
 *
 * Project Plan Template (Lakhi Settings) + ordered Project Plan Phases drive the
 * per-project task plan created on Won (automation deferred to the logic-function
 * runtime). Opportunity gains execution/health fields; standard Task gains
 * priority, type, phase and escalation. Fresh UUID v4 per id/option.
 */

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
 * Project Plan Template (new object) — a named, reusable project plan by type.
 * -------------------------------------------------------------------------- */
export const PROJECT_PLAN_TEMPLATE_OBJECT_UID = '9248d490-a595-4e8d-9c8b-2e2da8583325';
export const PPT_NAME_FIELD_UID = '655ba7f4-1bb7-4c99-91fa-0b6c36aa915a';
export const PPT_PROJECT_TYPE_FIELD_UID = '3c11b9bc-b3e7-4ac8-beaa-7296a9a3f652';
export const PPT_DURATION_DAYS_FIELD_UID = '90011437-905c-494d-9271-fcdc363d7cb1';
export const PPT_DESCRIPTION_FIELD_UID = '34defc36-ba63-4056-ad12-790da5a3e172';
export const PPT_IS_ACTIVE_FIELD_UID = 'f2b9eec4-f8c0-424f-b264-50a4e260ab3d';
/** Inverse (template -> phases). */
export const PPT_PHASES_FIELD_UID = 'e2074edb-f928-4c23-87cf-2476dfd3d5ee';

export enum PlanProjectType {
  FULL_HOME = 'FULL_HOME',
  KITCHEN = 'KITCHEN',
  WARDROBE = 'WARDROBE',
  LIVING = 'LIVING',
  COMMERCIAL = 'COMMERCIAL',
}

export const PLAN_PROJECT_TYPE_OPTIONS: SelectOption[] = [
  { id: '0edf5bba-58c9-4c65-9c55-ebaf8bbeeb64', value: PlanProjectType.FULL_HOME, label: 'Full home', position: 0, color: 'blue' },
  { id: '8516ce4d-e7a0-44d9-aaa6-3df192be44cf', value: PlanProjectType.KITCHEN, label: 'Kitchen only', position: 1, color: 'orange' },
  { id: '2b4a0d11-443f-4d61-9316-12844fac493f', value: PlanProjectType.WARDROBE, label: 'Wardrobe only', position: 2, color: 'purple' },
  { id: '1260931b-25af-46e0-ae20-f405120c1d65', value: PlanProjectType.LIVING, label: 'Living / other room', position: 3, color: 'green' },
  { id: '6217c449-8dab-436e-8dc1-0fcb274df950', value: PlanProjectType.COMMERCIAL, label: 'Commercial', position: 4, color: 'bronze' },
];

/* ----------------------------------------------------------------------------
 * Project Plan Phase (new object) — one ordered phase inside a template.
 * -------------------------------------------------------------------------- */
export const PROJECT_PLAN_PHASE_OBJECT_UID = '620e908c-1f77-4284-8abd-619130c07d9e';
export const PPP_NAME_FIELD_UID = '4747181c-402d-45b7-b275-e008052bd9bb';
export const PPP_DAY_START_FIELD_UID = 'a66843a9-e578-4764-a4f3-dcf9e07c1660';
export const PPP_DAY_END_FIELD_UID = 'd104b040-6370-45d2-a5b2-551444b37600';
export const PPP_OWNER_ROLE_FIELD_UID = 'f0fe6932-2f41-4f71-839e-4244918c4ed2';
export const PPP_CHECKLIST_FIELD_UID = 'c7a46163-9756-436b-b76a-5627b4df43a2';
export const PPP_SEQUENCE_FIELD_UID = '8000f8d6-d851-4d7e-ab6b-f0e95181ee0a';
/** Forward (phase -> template). */
export const PPP_TEMPLATE_FIELD_UID = '83a1a03f-67ef-4159-8cbf-0982dd344147';

export enum PhaseOwnerRole {
  ACCOUNTS = 'ACCOUNTS',
  DESIGNER = 'DESIGNER',
  PROJECT_MANAGER = 'PROJECT_MANAGER',
  OWNER = 'OWNER',
}

export const PHASE_OWNER_ROLE_OPTIONS: SelectOption[] = [
  { id: '49e56cac-acf2-4606-b27e-3fb7e8279b26', value: PhaseOwnerRole.ACCOUNTS, label: 'Accounts', position: 0, color: 'green' },
  { id: '1d9f623a-2a2e-4c02-abd3-c4dbc7de2623', value: PhaseOwnerRole.DESIGNER, label: 'Designer', position: 1, color: 'violet' },
  { id: '14084edd-b859-463b-9b73-4667e759d370', value: PhaseOwnerRole.PROJECT_MANAGER, label: 'Project Manager', position: 2, color: 'blue' },
  { id: 'b0095971-7b93-4bd4-8861-9b3afcb447ea', value: PhaseOwnerRole.OWNER, label: 'Owner', position: 3, color: 'gray' },
];

/* ----------------------------------------------------------------------------
 * Opportunity — execution & health fields (one Opportunity carries the project).
 * -------------------------------------------------------------------------- */
export const OPPORTUNITY_CURRENT_PHASE_FIELD_UID = 'a17995ae-6c13-4427-9a61-905a6640f752';
export const OPPORTUNITY_PERCENT_COMPLETE_FIELD_UID = '55aa56a7-1bd0-4e5b-9809-c3d6b9fa983c';
export const OPPORTUNITY_DAYS_DELAYED_FIELD_UID = '94a9ab5b-8366-44fe-9245-929a6e87221c';
export const OPPORTUNITY_HEALTH_STATUS_FIELD_UID = '0e89bd2b-3a71-41d1-a03d-7b041405cd58';
export const OPPORTUNITY_PLANNED_HANDOVER_FIELD_UID = '5253d91f-db9d-463a-bab3-de42aa8a4a6f';
/** Forward (opportunity -> plan template). */
export const OPPORTUNITY_PLAN_TEMPLATE_FIELD_UID = '80402bc6-c067-44b3-8410-583eba558d78';
/** Inverse (template -> opportunities). */
export const PPT_OPPORTUNITIES_FIELD_UID = 'd4187209-ef02-4e47-895f-a71172a7c61e';

export enum ProjectHealthStatus {
  ON_TRACK = 'ON_TRACK',
  AT_RISK = 'AT_RISK',
  DELAYED = 'DELAYED',
}

export const PROJECT_HEALTH_STATUS_OPTIONS: SelectOption[] = [
  { id: '08506a77-76fb-4c74-990d-d266ca2369e8', value: ProjectHealthStatus.ON_TRACK, label: 'On track', position: 0, color: 'green' },
  { id: '4657bd21-f7d3-4edd-98d6-08a80593caeb', value: ProjectHealthStatus.AT_RISK, label: 'At risk', position: 1, color: 'yellow' },
  { id: '97eee95d-4895-436d-8a5d-76ed3d0c4499', value: ProjectHealthStatus.DELAYED, label: 'Delayed', position: 2, color: 'red' },
];

/* ----------------------------------------------------------------------------
 * Task (standard object) — priority, type, phase, escalation for project tasks.
 * -------------------------------------------------------------------------- */
export const TASK_PRIORITY_FIELD_UID = '7f935702-699d-4022-a768-8b581ec4f0a6';
export const TASK_TYPE_FIELD_UID = '5dfb53d1-4930-4213-bc8e-1baa8aa8973a';
export const TASK_PHASE_NAME_FIELD_UID = 'b3059306-b10c-4869-9b7e-f19e610b46ae';
export const TASK_ESCALATED_AT_FIELD_UID = 'c3df98fd-6c4d-4311-af36-ab59d15664d3';
// "Linked vendor": which vendor is carrying out this task (owning side on Task,
// inverse `tasks` on Vendor). Vendor object is M3; this relation is M4 execution.
export const TASK_VENDOR_FIELD_UID = 'b7fdd9e2-a49f-431a-837a-17a9c7a9f88f';
export const VENDOR_TASKS_FIELD_UID = '7556da17-5c46-483f-9129-7efc7093e398';

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export const TASK_PRIORITY_OPTIONS: SelectOption[] = [
  { id: '7d26c7d1-fd26-42f9-8994-93e04a318b35', value: TaskPriority.LOW, label: 'Low', position: 0, color: 'gray' },
  { id: '51277cc5-9e92-4a83-b947-daf0790f5cc2', value: TaskPriority.MEDIUM, label: 'Medium', position: 1, color: 'blue' },
  { id: '37cc3328-74a2-4863-894d-aed4a0c6a241', value: TaskPriority.HIGH, label: 'High', position: 2, color: 'orange' },
  { id: '51e0cb09-7474-43ff-abb0-e2a71fd0ff1c', value: TaskPriority.URGENT, label: 'Urgent', position: 3, color: 'red' },
];

export enum ProjectTaskType {
  KICKOFF = 'KICKOFF',
  MEASUREMENT = 'MEASUREMENT',
  DESIGN = 'DESIGN',
  MATERIAL_ORDER = 'MATERIAL_ORDER',
  CIVIL = 'CIVIL',
  INSTALLATION = 'INSTALLATION',
  PAINTING = 'PAINTING',
  SNAG = 'SNAG',
  HANDOVER = 'HANDOVER',
  OTHER = 'OTHER',
}

export const PROJECT_TASK_TYPE_OPTIONS: SelectOption[] = [
  { id: '5dfb53d1-4930-4213-bc8e-1baa8aa8974a', value: ProjectTaskType.KICKOFF, label: 'Kick-off', position: 0, color: 'green' },
  { id: 'b3059306-b10c-4869-9b7e-f19e610b46bf', value: ProjectTaskType.MEASUREMENT, label: 'Measurement', position: 1, color: 'sky' },
  { id: 'c3df98fd-6c4d-4311-af36-ab59d15665d4', value: ProjectTaskType.DESIGN, label: 'Design', position: 2, color: 'violet' },
  { id: 'daceb470-e858-4b78-923e-d5544a76614f', value: ProjectTaskType.MATERIAL_ORDER, label: 'Material order', position: 3, color: 'orange' },
  { id: 'bfe4eb4f-b781-4044-a0b7-8eba90f06603', value: ProjectTaskType.CIVIL, label: 'Civil / electrical', position: 4, color: 'brown' },
  { id: '3cef8c9a-e439-4e2d-b00d-9847ce28d553', value: ProjectTaskType.INSTALLATION, label: 'Installation', position: 5, color: 'blue' },
  { id: '96d53f01-c7ef-494c-b3cd-d78b394eb1c8', value: ProjectTaskType.PAINTING, label: 'Painting & cleaning', position: 6, color: 'cyan' },
  { id: 'd8d0bfbf-6056-47c8-a008-61f5a42a8e55', value: ProjectTaskType.SNAG, label: 'Snag list', position: 7, color: 'amber' },
  { id: 'ead0d2a6-c9c8-440f-b0d8-1b41209f1457', value: ProjectTaskType.HANDOVER, label: 'Handover', position: 8, color: 'purple' },
  { id: 'b5390192-cf55-4514-82e1-9a7d15d2d4a6', value: ProjectTaskType.OTHER, label: 'Other', position: 9, color: 'gray' },
];

/* ----------------------------------------------------------------------------
 * Project Health Policy (new settings object) — thresholds for the health
 * roll-up AS DATA, so Owner/Admin tune "at risk" / "delayed" in-app without a
 * developer. The health logic functions read the active record at run time.
 * -------------------------------------------------------------------------- */
export const PROJECT_HEALTH_POLICY_OBJECT_UID = '3beff641-efd6-4291-9e6f-00c71b7ccbc1';
export const PHP_NAME_FIELD_UID = '9c2c8d36-5ed3-4e42-a5e5-30ab719e64a9';
export const PHP_AT_RISK_WINDOW_DAYS_FIELD_UID = 'f3dd81e4-3d7d-4ce3-906e-4ac96a5c59a7';
export const PHP_DELAYED_THRESHOLD_DAYS_FIELD_UID = '0b4f83bc-65de-44dc-af80-bab65dcfbdc3';
// Overdue-task escalation thresholds (same settings record; read by overdue-tasks-daily).
export const PHP_REMINDER_AFTER_DAYS_FIELD_UID = 'f2d1b118-617b-47c8-9802-3794104c157e';
export const PHP_ESCALATE_AFTER_DAYS_FIELD_UID = '55dd3b08-462f-4994-8d44-94d9de1b451e';
export const PHP_IS_ACTIVE_FIELD_UID = '0622f69a-a5a2-4d69-9df0-74a163aa856d';

/* Nav items */
export const PROJECT_PLAN_TEMPLATE_NAV_UID = '1c79faac-e617-44c4-a4e3-2c94c33a6365';
export const PROJECT_HEALTH_POLICY_NAV_UID = '277e6610-645b-4c89-8820-3da32ea51397';
