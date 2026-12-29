import { defineField, FieldType } from 'twenty-sdk/define';

import { QUOTE_OBJECT_UID } from 'src/constants/m2-quote-identifiers';
import { QUOTE_SEND_WHATSAPP_FIELD_UID } from 'src/constants/m6-automation-identifiers';

/**
 * Manual "send this quote on WhatsApp" trigger on the Quote record page. Staff
 * tick it to share the quote with the client over WhatsApp (client name, amount,
 * project scope and a one-click PDF download link, via the approved QUOTE_SENT
 * template). The quote-send-whatsapp logic function handles the box being ticked
 * and clears it once handled, so it is ready to tick again for a revised quote.
 * The send goes through the provider-agnostic messaging layer and is recorded in
 * Message Log; with no provider configured nothing is actually sent yet.
 */
export default defineField({
  universalIdentifier: QUOTE_SEND_WHATSAPP_FIELD_UID,
  objectUniversalIdentifier: QUOTE_OBJECT_UID,
  type: FieldType.BOOLEAN,
  name: 'sendOnWhatsapp',
  label: 'Send on WhatsApp',
  description:
    'Tick to send this quote to the client on WhatsApp (uses the approved Quote-sent template with a PDF link). Clears once sent; the send is recorded in Message Log.',
  icon: 'IconBrandWhatsapp',
  defaultValue: false,
});
