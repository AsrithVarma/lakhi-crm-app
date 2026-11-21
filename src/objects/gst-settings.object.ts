import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  GST_ADDRESS_FIELD_UID,
  GST_BANK_DETAILS_FIELD_UID,
  GST_DEFAULT_PERCENT_FIELD_UID,
  GST_FINANCIAL_YEAR_FIELD_UID,
  GST_GSTIN_FIELD_UID,
  GST_INTER_STATE_FIELD_UID,
  GST_INVOICE_FORMAT_FIELD_UID,
  GST_INVOICE_PREFIX_FIELD_UID,
  GST_IS_ACTIVE_FIELD_UID,
  GST_LEGAL_NAME_FIELD_UID,
  GST_NEXT_INVOICE_NUMBER_FIELD_UID,
  GST_SETTINGS_OBJECT_UID,
  GST_STATE_FIELD_UID,
} from 'src/constants/m3-identifiers';

/**
 * GST Settings (Lakhi Settings) — legal identity, invoice series/numbering and
 * GST defaults. The invoicing logic reads the active record at run time;
 * invoice numbers are sequential per FY and never reused. IGST is gated by
 * interStateEnabled (default off — CGST+SGST within Telangana).
 */
export default defineObject({
  universalIdentifier: GST_SETTINGS_OBJECT_UID,
  nameSingular: 'gstSettings',
  namePlural: 'gstSettingsList',
  labelSingular: 'GST Settings',
  labelPlural: 'GST Settings',
  description: 'GSTIN, legal name/address, invoice series and GST defaults',
  icon: 'IconReceiptTax',
  labelIdentifierFieldMetadataUniversalIdentifier: GST_LEGAL_NAME_FIELD_UID,
  fields: [
    {
      universalIdentifier: GST_LEGAL_NAME_FIELD_UID,
      type: FieldType.TEXT,
      name: 'legalName',
      label: 'Legal name',
      description: 'Registered business name shown on invoices',
      icon: 'IconBuilding',
    },
    {
      universalIdentifier: GST_GSTIN_FIELD_UID,
      type: FieldType.TEXT,
      name: 'gstin',
      label: 'GSTIN',
      icon: 'IconId',
    },
    {
      universalIdentifier: GST_ADDRESS_FIELD_UID,
      type: FieldType.ADDRESS,
      name: 'registeredAddress',
      label: 'Registered address',
      icon: 'IconMapPins',
    },
    {
      universalIdentifier: GST_STATE_FIELD_UID,
      type: FieldType.TEXT,
      name: 'state',
      label: 'State',
      description: 'Place of supply state (default Telangana)',
      icon: 'IconMapPin',
    },
    {
      universalIdentifier: GST_INVOICE_PREFIX_FIELD_UID,
      type: FieldType.TEXT,
      name: 'invoicePrefix',
      label: 'Invoice prefix',
      description: 'e.g. LAI',
      icon: 'IconHash',
    },
    {
      universalIdentifier: GST_FINANCIAL_YEAR_FIELD_UID,
      type: FieldType.TEXT,
      name: 'financialYear',
      label: 'Financial year',
      description: 'e.g. 26-27 (Apr–Mar); invoice series resets each FY',
      icon: 'IconCalendar',
    },
    {
      universalIdentifier: GST_NEXT_INVOICE_NUMBER_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'nextInvoiceNumber',
      label: 'Next invoice number',
      description: 'Next sequence number for this FY',
      icon: 'IconSortAscendingNumbers',
      defaultValue: 1,
    },
    {
      universalIdentifier: GST_INVOICE_FORMAT_FIELD_UID,
      type: FieldType.TEXT,
      name: 'invoiceNumberFormat',
      label: 'Invoice number format',
      description: 'Template, e.g. {PREFIX}/{FY}/{SEQ}',
      icon: 'IconFileText',
    },
    {
      universalIdentifier: GST_DEFAULT_PERCENT_FIELD_UID,
      type: FieldType.NUMBER,
      name: 'defaultGstPercent',
      label: 'Default GST %',
      description: 'Working default; CA confirms per SAC/HSN',
      icon: 'IconPercentage',
      defaultValue: 18,
    },
    {
      universalIdentifier: GST_INTER_STATE_FIELD_UID,
      type: FieldType.BOOLEAN,
      name: 'interStateEnabled',
      label: 'Inter-state (IGST) enabled',
      description: 'Off = CGST+SGST only (within Telangana)',
      icon: 'IconArrowsExchange',
      defaultValue: false,
    },
    {
      universalIdentifier: GST_BANK_DETAILS_FIELD_UID,
      type: FieldType.TEXT,
      name: 'bankDetails',
      label: 'Bank details',
      description: 'Shown on invoices for payment',
      icon: 'IconBuildingBank',
    },
    {
      universalIdentifier: GST_IS_ACTIVE_FIELD_UID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCircleCheck',
      defaultValue: true,
    },
  ],
});
