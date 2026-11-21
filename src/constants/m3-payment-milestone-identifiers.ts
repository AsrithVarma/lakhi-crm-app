/**
 * M3 — Payment Milestone identifiers. A project's milestones are created from
 * the matching Milestone Template on Won; each links to the invoice raised for
 * it. Money in INR. Fresh UUID v4 per id/option.
 */
import { MilestoneTrigger } from 'src/constants/m2-milestone-identifiers';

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

export const PAYMENT_MILESTONE_OBJECT_UID = 'fe82a340-bdea-4f13-8c58-d90a088cb79b';
export const PM_NAME_FIELD_UID = '343d13a0-2e77-4cf1-838c-d7ab1190f790';
export const PM_PERCENTAGE_FIELD_UID = '8e55dbc6-9b5d-4a43-88ac-3471f79f8398';
export const PM_AMOUNT_FIELD_UID = '5e508ad7-eea7-4de5-b5fc-a09a2b0f546f';
export const PM_TRIGGER_FIELD_UID = 'd09a5039-68fa-43da-8851-492dac7c6168';
export const PM_DUE_DATE_FIELD_UID = '572977e7-1f3b-471b-b645-c3d3922d0766';
export const PM_STATUS_FIELD_UID = '6a38b2f5-cb00-4ce9-9cac-e20e19473fd4';
export const PM_SEQUENCE_FIELD_UID = 'e825057f-77cc-43b8-bb14-0f8ef089089e';

export const PAYMENT_MILESTONE_TRIGGER_OPTIONS: SelectOption[] = [
  { id: '37643fa1-7197-4bda-b5c0-3f1caa0e4709', value: MilestoneTrigger.ON_BOOKING, label: 'On booking / advance', position: 0, color: 'blue' },
  { id: 'e516cec1-3f75-4627-850a-5383a60fa7d1', value: MilestoneTrigger.ON_DESIGN_SIGNOFF, label: 'On design sign-off / material order', position: 1, color: 'purple' },
  { id: '4cd25156-aed2-4e84-aeab-d7c9296da28a', value: MilestoneTrigger.ON_MATERIAL_ORDER, label: 'On material order', position: 2, color: 'orange' },
  { id: 'cee65491-0658-42ba-a5b6-850bc25760b8', value: MilestoneTrigger.ON_INSTALLATION, label: 'After installation', position: 3, color: 'turquoise' },
  { id: '95b84b4d-667b-414c-b6aa-d4dfa035d647', value: MilestoneTrigger.ON_HANDOVER, label: 'At handover', position: 4, color: 'green' },
];

export enum PaymentMilestoneStatus {
  PENDING = 'PENDING',
  DUE = 'DUE',
  INVOICED = 'INVOICED',
  PAID = 'PAID',
}

export const PAYMENT_MILESTONE_STATUS_OPTIONS: SelectOption[] = [
  { id: '5f264d7d-92c3-4651-a6bf-a411a31112cb', value: PaymentMilestoneStatus.PENDING, label: 'Pending', position: 0, color: 'gray' },
  { id: 'afc01255-b7bf-4701-b8b2-1528122f36f4', value: PaymentMilestoneStatus.DUE, label: 'Due', position: 1, color: 'orange' },
  { id: 'b8b867f2-8030-466e-ab17-d86f3085e08b', value: PaymentMilestoneStatus.INVOICED, label: 'Invoiced', position: 2, color: 'blue' },
  { id: '3390ae90-3976-43cd-9b03-a2dc9ab8a051', value: PaymentMilestoneStatus.PAID, label: 'Paid', position: 3, color: 'green' },
];

export const PM_OPPORTUNITY_FIELD_UID = '6e656f89-fb88-47b5-b581-f04150b38e52';
export const OPPORTUNITY_PAYMENT_MILESTONES_FIELD_UID = '88762ae5-ea6a-4f69-b009-f8836f0da605';
export const PM_INVOICE_FIELD_UID = '21446adb-f3b0-4635-a969-04ef8c40a3c2';
export const TAX_INVOICE_PAYMENT_MILESTONES_FIELD_UID = '1c8dc567-077b-4112-8d5c-52041b3a3e0b';

export const PAYMENT_MILESTONE_NAV_UID = '26c45241-a7ef-4240-8d45-ebe3aa10a7cf';
