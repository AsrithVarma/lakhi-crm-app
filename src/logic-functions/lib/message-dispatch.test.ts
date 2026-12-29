import { describe, expect, it } from 'vitest';

import {
  MessageChannel,
  MessageLanguage,
  MessageLogStatus,
  MessageTrigger,
  MetaApprovalStatus,
} from 'src/constants/m6-identifiers';
import { dispatchTemplateMessage } from 'src/logic-functions/lib/message-dispatch';
import type { TemplateRecord } from 'src/logic-functions/lib/message-template-engine';
import type { MessagingProvider, OutboundMessage, SendResult } from 'src/logic-functions/lib/messaging-provider';

type ClientOpts = {
  dedupeStatuses?: string[];
  person?: any | null;
  templates?: TemplateRecord[];
};

function makeClient(opts: ClientOpts) {
  const created: any[] = [];
  const client = {
    query: async (req: any) => {
      if ('messageLogs' in req) {
        return { messageLogs: { edges: (opts.dedupeStatuses ?? []).map((status) => ({ node: { status } })) } };
      }
      if ('person' in req) return { person: opts.person ?? null };
      if ('messageTemplates' in req) {
        return { messageTemplates: { edges: (opts.templates ?? []).map((node) => ({ node })) } };
      }
      return {};
    },
    mutation: async (req: any) => {
      if ('createMessageLog' in req) {
        created.push(req.createMessageLog.__args.data);
        return { createMessageLog: { id: 'log1' } };
      }
      return {};
    },
  };
  return { client, created };
}

function recordingProvider(result: SendResult = { status: MessageLogStatus.SKIPPED }) {
  const sent: OutboundMessage[] = [];
  const provider: MessagingProvider = {
    name: 'fake',
    send: async (msg) => {
      sent.push(msg);
      return result;
    },
  };
  return { provider, sent };
}

const person = (over: Record<string, any> = {}) => ({
  id: 'p1',
  name: { firstName: 'Asha', lastName: 'Rao' },
  whatsappNumber: { primaryPhoneNumber: '9876543210', primaryPhoneCallingCode: '+91' },
  phones: null,
  preferredLanguage: 'ENGLISH',
  ...over,
});

const approvedTemplate: TemplateRecord = {
  id: 't1',
  trigger: MessageTrigger.LEAD_ACKNOWLEDGEMENT,
  channel: MessageChannel.WHATSAPP,
  language: MessageLanguage.EN,
  body: 'Hi {{clientName}}, thanks for reaching out to Lakhi Interiors!',
  metaTemplateName: 'lead_ack_en',
  metaApprovalStatus: MetaApprovalStatus.APPROVED,
  isActive: true,
};

const input = { trigger: MessageTrigger.LEAD_ACKNOWLEDGEMENT, personId: 'p1' };

describe('dispatchTemplateMessage', () => {
  it('skips as DUPLICATE when an effective send already exists', async () => {
    const { client, created } = makeClient({ dedupeStatuses: ['SENT'] });
    const { provider, sent } = recordingProvider();
    const res = await dispatchTemplateMessage(input, { client, provider });
    expect(res.outcome).toBe('DUPLICATE');
    expect(sent).toHaveLength(0);
    expect(created).toHaveLength(0);
  });

  it('a prior SKIPPED (log-only) row does NOT count as a duplicate', async () => {
    const { client } = makeClient({ dedupeStatuses: ['SKIPPED'], person: person(), templates: [approvedTemplate] });
    const { provider } = recordingProvider();
    const res = await dispatchTemplateMessage(input, { client, provider });
    expect(res.outcome).toBe('LOGGED');
  });

  it('returns NO_NUMBER when the person has no messaging number', async () => {
    const { client } = makeClient({ person: person({ whatsappNumber: null, phones: null }) });
    const { provider, sent } = recordingProvider();
    const res = await dispatchTemplateMessage(input, { client, provider });
    expect(res.outcome).toBe('NO_NUMBER');
    expect(sent).toHaveLength(0);
  });

  it('returns NO_TEMPLATE when no eligible template exists', async () => {
    const { client } = makeClient({ person: person(), templates: [] });
    const { provider } = recordingProvider();
    const res = await dispatchTemplateMessage(input, { client, provider });
    expect(res.outcome).toBe('NO_TEMPLATE');
  });

  it('renders the template, calls the provider, and logs the attempt', async () => {
    const { client, created } = makeClient({ person: person(), templates: [approvedTemplate] });
    const { provider, sent } = recordingProvider({ status: MessageLogStatus.SKIPPED });
    const now = () => new Date('2026-12-28T10:00:00.000Z');
    const res = await dispatchTemplateMessage(input, { client, provider, now, fromNumber: '+919000000000' });

    expect(res.outcome).toBe('LOGGED');
    expect(res.status).toBe(MessageLogStatus.SKIPPED);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('+919876543210');
    expect(sent[0].body).toBe('Hi Asha Rao, thanks for reaching out to Lakhi Interiors!');
    expect(sent[0].templateName).toBe('lead_ack_en');

    expect(created).toHaveLength(1);
    expect(created[0]).toMatchObject({
      direction: 'OUTBOUND',
      trigger: MessageTrigger.LEAD_ACKNOWLEDGEMENT,
      status: MessageLogStatus.SKIPPED,
      toNumber: '+919876543210',
      fromNumber: '+919000000000',
      dedupeKey: 'LEAD_ACKNOWLEDGEMENT:p1',
      personId: 'p1',
      sentAt: '2026-12-28T10:00:00.000Z',
    });
  });

  it('defaults clientName from the contact and keeps caller vars', async () => {
    const tmpl = { ...approvedTemplate, body: '{{clientName}} — {{extra}}' };
    const { client, created } = makeClient({ person: person(), templates: [tmpl] });
    const { provider } = recordingProvider();
    await dispatchTemplateMessage({ ...input, vars: { extra: 'welcome' } }, { client, provider });
    expect(created[0].body).toBe('Asha Rao — welcome');
  });
});
