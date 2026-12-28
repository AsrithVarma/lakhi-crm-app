/**
 * Call-outcome automation: when a Call Log is saved, apply the active Call
 * Policy to the lead — advance or lose the opportunity, bump the attempt count,
 * and schedule the next task (follow-up or next attempt). The WhatsApp nudge is
 * logged as due here; M6 wires the actual send.
 *
 * All decisions are made by the pure, unit-tested engine in lib/call-policy.ts.
 * Idempotent: a duplicate open task with the same title is not created twice.
 * Runs with the application role (see src/default-role.ts).
 */

import { defineLogicFunction } from 'twenty-sdk/define';
import type { DatabaseEventPayload, ObjectRecordCreateEvent } from 'twenty-sdk/logic-function';

import {
  CALL_LOG_SAVED_LOGIC_FUNCTION_UID,
  FOLLOW_UP_TASK_TITLE,
  NEXT_ATTEMPT_TASK_TITLE,
} from 'src/constants/m1-automation-identifiers';
import { CALL_LOG_OBJECT_UID, CallOutcome } from 'src/constants/m1-identifiers';
import { computeNextAttemptDueAt, decideCallOutcome, parseCallPolicy } from 'src/logic-functions/lib/call-policy';
import {
  appClient,
  createTaskForOpportunity,
  getActiveCallPolicy,
  getOpportunity,
  openTaskTitlesForOpportunity,
  updateOpportunity,
} from 'src/logic-functions/lib/twenty-client';

type CallLogCreated = {
  id?: string;
  opportunityId?: string | null;
  personId?: string | null;
  outcome?: string | null;
  attemptNumber?: number | null;
  calledAt?: string | null;
  nextActionAt?: string | null;
};

const VALID_OUTCOMES = new Set<string>(Object.values(CallOutcome));

export default defineLogicFunction({
  universalIdentifier: CALL_LOG_SAVED_LOGIC_FUNCTION_UID,
  name: 'call-log-saved',
  description: 'On a saved Call Log: advance/lose the lead, bump attempts and schedule the next task per the Call Policy.',
  timeoutSeconds: 15,
  eventTriggerSettings: {
    on: 'recordEvent',
    objectUniversalIdentifier: CALL_LOG_OBJECT_UID,
    action: 'created',
  },
  handler: async (event: DatabaseEventPayload<ObjectRecordCreateEvent<CallLogCreated>>) => {
    const after = event.properties?.after;
    const opportunityId = after?.opportunityId;
    const outcomeRaw = after?.outcome ?? null;
    if (!opportunityId) {
      return { skipped: 'call log not linked to an opportunity' };
    }
    if (!outcomeRaw || !VALID_OUTCOMES.has(outcomeRaw)) {
      return { skipped: `unknown call outcome: ${outcomeRaw}` };
    }

    const client = appClient();
    const opp = await getOpportunity(client, opportunityId);
    if (!opp) {
      return { skipped: 'opportunity not found' };
    }
    if (opp.lakhiStage === 'LOST' || opp.lakhiStage === 'WON') {
      return { skipped: `opportunity already ${opp.lakhiStage}` };
    }

    const policy = parseCallPolicy(await getActiveCallPolicy(client));
    const priorAttempts = typeof opp.callAttempts === 'number' ? opp.callAttempts : 0;
    const attemptNumber =
      typeof after?.attemptNumber === 'number' && after.attemptNumber > 0
        ? after.attemptNumber
        : priorAttempts + 1;

    const decision = decideCallOutcome({
      outcome: outcomeRaw as CallOutcome,
      attemptNumber,
      policy,
    });

    // Persist stage / lost reason / attempt count.
    const update: Record<string, unknown> = {};
    if (decision.setStage) update.lakhiStage = decision.setStage;
    if (decision.setLostReason) update.lostReason = decision.setLostReason;
    if (typeof decision.setCallAttempts === 'number') update.callAttempts = decision.setCallAttempts;
    if (Object.keys(update).length > 0) {
      await updateOpportunity(client, opportunityId, update);
    }

    // Schedule the next task, if any — idempotent by title.
    let createdTaskTitle: string | null = null;
    if (decision.task) {
      const title =
        decision.task.kind === 'FOLLOW_UP'
          ? FOLLOW_UP_TASK_TITLE
          : `${NEXT_ATTEMPT_TASK_TITLE} ${decision.task.attemptNumber}`;

      const existing = await openTaskTitlesForOpportunity(client, opportunityId);
      if (!existing.includes(title)) {
        let dueAt: string | undefined;
        if (decision.task.kind === 'NEXT_ATTEMPT' && decision.task.attemptNumber) {
          const leadCreatedAt = opp.createdAt ? new Date(opp.createdAt) : new Date();
          dueAt = computeNextAttemptDueAt(leadCreatedAt, decision.task.attemptNumber, policy).toISOString();
        } else if (after?.nextActionAt) {
          dueAt = new Date(after.nextActionAt).toISOString();
        }
        await createTaskForOpportunity(client, opportunityId, { title, dueAt });
        createdTaskTitle = title;
      }
    }

    if (decision.sendWhatsApp) {
      // Deferred to M6 (WhatsApp provider). Logged so the nudge is auditable now.
      console.log(`[lakhi] WhatsApp nudge due for opportunity ${opportunityId} after attempt ${attemptNumber}`);
    }

    return {
      opportunityId,
      attemptNumber,
      decision: decision.reason,
      stage: decision.setStage ?? null,
      taskCreated: createdTaskTitle,
      whatsAppDue: decision.sendWhatsApp,
    };
  },
});
