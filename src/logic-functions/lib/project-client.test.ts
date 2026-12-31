import { describe, expect, it } from 'vitest';

import { countPlanTasks } from 'src/logic-functions/lib/project-client';

/** Fake genql client answering the two scalar reads countPlanTasks makes. */
function makeClient(
  targets: { taskId: string }[],
  tasksById: Record<string, { taskType: string | null }>,
) {
  return {
    query: async (q: any) => {
      if (q.taskTargets) {
        const oppId = q.taskTargets.__args.filter.targetOpportunityId.eq;
        expect(oppId).toBe('opp1');
        return { taskTargets: { edges: targets.map((t) => ({ node: { taskId: t.taskId } })) } };
      }
      if (q.tasks) {
        const ids: string[] = q.tasks.__args.filter.id.in;
        return {
          tasks: {
            edges: ids
              .filter((id) => tasksById[id])
              .map((id) => ({ node: { id, taskType: tasksById[id].taskType } })),
          },
        };
      }
      return {};
    },
  } as any;
}

describe('countPlanTasks', () => {
  it('is 0 when the opportunity has no linked tasks', async () => {
    const client = makeClient([], {});
    expect(await countPlanTasks(client, 'opp1')).toBe(0);
  });

  it('counts only plan tasks (taskType set), ignoring a linked task with no type', async () => {
    // t3 is a manager-escalation task: linked to the opp but has NO taskType, so
    // it must not count as a plan task.
    const client = makeClient([{ taskId: 't1' }, { taskId: 't2' }, { taskId: 't3' }], {
      t1: { taskType: 'KICKOFF' },
      t2: { taskType: 'INSTALLATION' },
      t3: { taskType: null },
    });
    expect(await countPlanTasks(client, 'opp1')).toBe(2);
  });
});
