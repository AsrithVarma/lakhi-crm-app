import { describe, expect, it } from 'vitest';

import {
  MessageChannel,
  MessageLanguage,
  MessageTrigger,
  MetaApprovalStatus,
} from 'src/constants/m6-identifiers';
import {
  fillPlaceholders,
  mapPersonLanguage,
  missingPlaceholders,
  selectTemplate,
  type TemplateRecord,
} from 'src/logic-functions/lib/message-template-engine';

describe('mapPersonLanguage', () => {
  it('maps person language to template language, defaulting to English', () => {
    expect(mapPersonLanguage('TELUGU')).toBe(MessageLanguage.TE);
    expect(mapPersonLanguage('HINDI')).toBe(MessageLanguage.HI);
    expect(mapPersonLanguage('ENGLISH')).toBe(MessageLanguage.EN);
    expect(mapPersonLanguage(null)).toBe(MessageLanguage.EN);
    expect(mapPersonLanguage(undefined)).toBe(MessageLanguage.EN);
  });
});

describe('fillPlaceholders', () => {
  it('substitutes known keys and trims whitespace in the token', () => {
    expect(fillPlaceholders('Hi {{clientName}}, re {{ project }}.', { clientName: 'Asha', project: 'Kitchen' })).toBe(
      'Hi Asha, re Kitchen.',
    );
  });

  it('coerces numbers and renders null/undefined as empty', () => {
    expect(fillPlaceholders('₹{{amount}} due {{when}}', { amount: 25000, when: null })).toBe('₹25000 due ');
  });

  it('leaves unknown placeholders intact so missing data is visible', () => {
    expect(fillPlaceholders('Hi {{clientName}}, {{unknown}}', { clientName: 'Asha' })).toBe('Hi Asha, {{unknown}}');
  });

  it('returns the body unchanged when there are no placeholders, and handles empty', () => {
    expect(fillPlaceholders('No tokens here', {})).toBe('No tokens here');
    expect(fillPlaceholders('', { a: 1 })).toBe('');
  });
});

describe('missingPlaceholders', () => {
  it('lists unique keys the vars do not provide', () => {
    expect(missingPlaceholders('{{a}} {{b}} {{a}} {{c}}', { a: 1 }).sort()).toEqual(['b', 'c']);
  });

  it('is empty when all keys are provided', () => {
    expect(missingPlaceholders('{{a}}{{b}}', { a: 1, b: 2 })).toEqual([]);
  });
});

const tmpl = (over: Partial<TemplateRecord>): TemplateRecord => ({
  id: 'id',
  trigger: MessageTrigger.LEAD_ACKNOWLEDGEMENT,
  channel: MessageChannel.WHATSAPP,
  language: MessageLanguage.EN,
  body: 'hello',
  metaApprovalStatus: MetaApprovalStatus.APPROVED,
  isActive: true,
  ...over,
});

describe('selectTemplate', () => {
  const crit = { trigger: MessageTrigger.LEAD_ACKNOWLEDGEMENT, channel: MessageChannel.WHATSAPP };

  it('returns null when no template matches the trigger/channel', () => {
    expect(selectTemplate([tmpl({ trigger: MessageTrigger.QUOTE_SENT })], crit)).toBeNull();
    expect(selectTemplate([], crit)).toBeNull();
  });

  it('skips inactive templates', () => {
    expect(selectTemplate([tmpl({ isActive: false })], crit)).toBeNull();
  });

  it('requires Meta approval for WhatsApp but not for SMS', () => {
    expect(selectTemplate([tmpl({ metaApprovalStatus: MetaApprovalStatus.PENDING })], crit)).toBeNull();
    const sms = tmpl({ channel: MessageChannel.SMS, metaApprovalStatus: MetaApprovalStatus.NOT_SUBMITTED });
    expect(selectTemplate([sms], { trigger: MessageTrigger.LEAD_ACKNOWLEDGEMENT, channel: MessageChannel.SMS })?.id).toBe(
      'id',
    );
  });

  it('prefers the requested language, then English, then any match', () => {
    const en = tmpl({ id: 'en', language: MessageLanguage.EN });
    const te = tmpl({ id: 'te', language: MessageLanguage.TE });
    const hi = tmpl({ id: 'hi', language: MessageLanguage.HI });
    expect(selectTemplate([en, te, hi], { ...crit, language: MessageLanguage.TE })?.id).toBe('te');
    expect(selectTemplate([te, hi], { ...crit, language: MessageLanguage.EN })?.id).toBe('te'); // requested EN absent → first match
    expect(selectTemplate([hi, en], { ...crit, language: MessageLanguage.TE })?.id).toBe('en'); // no TE → EN fallback
  });
});
