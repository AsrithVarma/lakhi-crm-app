import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  V_ADDRESS_FIELD_UID,
  V_GSTIN_FIELD_UID,
  V_IS_ACTIVE_FIELD_UID,
  V_NAME_FIELD_UID,
  V_NOTES_FIELD_UID,
  V_PHONE_FIELD_UID,
  V_RATING_FIELD_UID,
  V_TRADE_FIELD_UID,
  VENDOR_OBJECT_UID,
  VENDOR_RATING_OPTIONS,
  VENDOR_TRADE_OPTIONS,
} from 'src/constants/m3-vendor-identifiers';

/** A vendor (carpenter, factory, electrician, supplier, …). */
export default defineObject({
  universalIdentifier: VENDOR_OBJECT_UID,
  nameSingular: 'vendor',
  namePlural: 'vendors',
  labelSingular: 'Vendor',
  labelPlural: 'Vendors',
  description: 'A vendor / subcontractor / supplier',
  icon: 'IconTruck',
  labelIdentifierFieldMetadataUniversalIdentifier: V_NAME_FIELD_UID,
  fields: [
    { universalIdentifier: V_NAME_FIELD_UID, type: FieldType.TEXT, name: 'name', label: 'Name', icon: 'IconAbc' },
    { universalIdentifier: V_TRADE_FIELD_UID, type: FieldType.SELECT, name: 'trade', label: 'Trade', icon: 'IconTools', options: VENDOR_TRADE_OPTIONS, isNullable: true },
    { universalIdentifier: V_PHONE_FIELD_UID, type: FieldType.PHONES, name: 'phone', label: 'Phone', icon: 'IconPhone', isNullable: true },
    { universalIdentifier: V_GSTIN_FIELD_UID, type: FieldType.TEXT, name: 'gstin', label: 'GSTIN', icon: 'IconReceiptTax' },
    { universalIdentifier: V_ADDRESS_FIELD_UID, type: FieldType.TEXT, name: 'vendorAddress', label: 'Address', icon: 'IconMapPin' },
    { universalIdentifier: V_RATING_FIELD_UID, type: FieldType.RATING, name: 'rating', label: 'Rating', icon: 'IconStar', options: VENDOR_RATING_OPTIONS, isNullable: true },
    { universalIdentifier: V_NOTES_FIELD_UID, type: FieldType.TEXT, name: 'notes', label: 'Notes', icon: 'IconNotes' },
    { universalIdentifier: V_IS_ACTIVE_FIELD_UID, type: FieldType.BOOLEAN, name: 'isActive', label: 'Active', icon: 'IconCircleCheck', defaultValue: true },
  ],
});
