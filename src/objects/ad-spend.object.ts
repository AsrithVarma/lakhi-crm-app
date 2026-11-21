import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  AD_AMOUNT_FIELD_UID,
  AD_CHANNEL_OPTIONS,
  AD_CHANNEL_FIELD_UID,
  AD_FY_FIELD_UID,
  AD_MONTH_FIELD_UID,
  AD_NAME_FIELD_UID,
  AD_NOTES_FIELD_UID,
  AD_SPEND_OBJECT_UID,
} from 'src/constants/m5-identifiers';

/**
 * Ad Spend — one monthly spend entry per channel. Accounts / Owner add these;
 * dashboards compare spend against leads/revenue for cost-per-lead and ROI.
 * Money in INR.
 */
export default defineObject({
  universalIdentifier: AD_SPEND_OBJECT_UID,
  nameSingular: 'adSpend',
  namePlural: 'adSpends',
  labelSingular: 'Ad Spend',
  labelPlural: 'Ad Spend',
  description: 'Monthly advertising spend by channel',
  icon: 'IconSpeakerphone',
  labelIdentifierFieldMetadataUniversalIdentifier: AD_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: AD_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', description: 'e.g. "Instagram/FB - Nov 2026"', icon: 'IconAbc' },
    { universalIdentifier: AD_CHANNEL_FIELD_UID, type: FieldType.SELECT, name: 'channel', label: 'Channel', icon: 'IconDeviceMobile', options: AD_CHANNEL_OPTIONS, isNullable: true },
    { universalIdentifier: AD_MONTH_FIELD_UID, type: FieldType.DATE_TIME, name: 'month', label: 'Month', description: 'First day of the spend month', icon: 'IconCalendar', isNullable: true },
    { universalIdentifier: AD_FY_FIELD_UID, type: FieldType.TEXT, name: 'financialYear', label: 'Financial year', description: 'Indian FY, e.g. "2026-27"', icon: 'IconCalendarStats', isNullable: true },
    { universalIdentifier: AD_AMOUNT_FIELD_UID, type: FieldType.CURRENCY, name: 'amount', label: 'Amount', icon: 'IconCurrencyRupee', isNullable: true },
    { universalIdentifier: AD_NOTES_FIELD_UID, type: FieldType.TEXT, name: 'notes', label: 'Notes', icon: 'IconNote', isNullable: true },
  ],
});
