import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { OPPORTUNITY_INVOICED_TOTAL_FIELD_UID } from 'src/constants/m3-identifiers';

/** Total invoiced on this project (INR); maintained from tax invoices. */
export default defineField({
  universalIdentifier: OPPORTUNITY_INVOICED_TOTAL_FIELD_UID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'invoicedTotal',
  label: 'Invoiced total',
  icon: 'IconFileInvoice',
  isNullable: true,
});
