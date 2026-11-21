import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  PAYMENT_MILESTONE_OBJECT_UID,
  PAYMENT_MILESTONE_STATUS_OPTIONS,
  PAYMENT_MILESTONE_TRIGGER_OPTIONS,
  PaymentMilestoneStatus,
  PM_AMOUNT_FIELD_UID,
  PM_DUE_DATE_FIELD_UID,
  PM_NAME_FIELD_UID,
  PM_PERCENTAGE_FIELD_UID,
  PM_SEQUENCE_FIELD_UID,
  PM_STATUS_FIELD_UID,
  PM_TRIGGER_FIELD_UID,
} from 'src/constants/m3-payment-milestone-identifiers';

/**
 * Payment Milestone — a project's actual payment stage (created from the
 * Milestone Template on Won). Each is invoiced and tracked to Paid.
 */
export default defineObject({
  universalIdentifier: PAYMENT_MILESTONE_OBJECT_UID,
  nameSingular: 'paymentMilestone',
  namePlural: 'paymentMilestones',
  labelSingular: 'Payment Milestone',
  labelPlural: 'Payment Milestones',
  description: 'A project payment stage (%, trigger, amount, status)',
  icon: 'IconFlag',
  labelIdentifierFieldMetadataUniversalIdentifier: PM_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: PM_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', icon: 'IconAbc' },
    { universalIdentifier: PM_PERCENTAGE_FIELD_UID, type: FieldType.NUMBER, name: 'percentage', label: 'Percentage', icon: 'IconPercentage', isNullable: true },
    { universalIdentifier: PM_AMOUNT_FIELD_UID, type: FieldType.CURRENCY, name: 'amount', label: 'Amount', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: PM_TRIGGER_FIELD_UID, type: FieldType.SELECT, name: 'trigger', label: 'Trigger', icon: 'IconBolt', options: PAYMENT_MILESTONE_TRIGGER_OPTIONS, isNullable: true },
    { universalIdentifier: PM_DUE_DATE_FIELD_UID, type: FieldType.DATE_TIME, name: 'dueDate', label: 'Due date', icon: 'IconCalendarDue', isNullable: true },
    { universalIdentifier: PM_STATUS_FIELD_UID, type: FieldType.SELECT, name: 'status', label: 'Status', icon: 'IconProgress', options: PAYMENT_MILESTONE_STATUS_OPTIONS, defaultValue: `'${PaymentMilestoneStatus.PENDING}'` },
    { universalIdentifier: PM_SEQUENCE_FIELD_UID, type: FieldType.NUMBER, name: 'sequence', label: 'Sequence', icon: 'IconSortAscendingNumbers', isNullable: true },
  ],
});
