import { defineField, FieldType } from 'twenty-sdk/define';

import { QUOTE_DOCUMENT_FIELD_UID, QUOTE_OBJECT_UID } from 'src/constants/m2-quote-identifiers';

/**
 * Clickable branded quote document on the Quote record page. Auto-filled by the
 * quote-document-link logic function on quote creation:
 *   - primary link  → open the document (view, then Save as PDF for email/WhatsApp)
 *   - secondary link → download it as a self-contained file
 * The document itself is served fresh by the quote-document-route HTTP route.
 */
export default defineField({
  universalIdentifier: QUOTE_DOCUMENT_FIELD_UID,
  objectUniversalIdentifier: QUOTE_OBJECT_UID,
  type: FieldType.LINKS,
  name: 'document',
  label: 'Document',
  description:
    'Branded, shareable quote document — Open to view / Save as PDF for email or WhatsApp, or Download the file.',
  icon: 'IconFileText',
});
