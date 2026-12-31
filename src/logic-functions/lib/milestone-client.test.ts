import { describe, expect, it } from 'vitest';
import { resolveMilestoneTemplate } from 'src/logic-functions/lib/milestone-client';
import { PackageProjectType } from 'src/constants/m2-identifiers';

type T = { id: string; projectType: string; isActive: boolean };
type L = { name: string; percentage: number | null; trigger: string | null; sequence: number | null };

/** Minimal fake genql client that answers the two template reads the resolver makes. */
function makeClient(templates: T[], linesByTemplate: Record<string, L[]>) {
  return {
    query: async (q: any) => {
      if (q.milestoneTemplates) {
        const f = q.milestoneTemplates.__args.filter ?? {};
        let nodes = templates.filter((t) => t.isActive);
        if (f.projectType?.eq) nodes = nodes.filter((t) => t.projectType === f.projectType.eq);
        const first = q.milestoneTemplates.__args.first ?? nodes.length;
        return {
          milestoneTemplates: {
            edges: nodes.slice(0, first).map((n) => ({ node: { id: n.id, projectType: n.projectType } })),
          },
        };
      }
      if (q.milestoneTemplateLines) {
        const tid = q.milestoneTemplateLines.__args.filter.milestoneTemplateId.eq;
        const lines = linesByTemplate[tid] ?? [];
        return { milestoneTemplateLines: { edges: lines.map((l) => ({ node: l })) } };
      }
      return {};
    },
  } as any;
}

const LINES: L[] = [
  { name: 'Booking', percentage: 10, trigger: 'ON_BOOKING', sequence: 0 },
  { name: 'Handover', percentage: 90, trigger: 'ON_HANDOVER', sequence: 1 },
];

describe('resolveMilestoneTemplate', () => {
  it('skips a 0-line active template matching the type and uses the populated sibling', async () => {
    const client = makeClient(
      [
        { id: 'empty', projectType: PackageProjectType.FULL_HOME_INTERIOR, isActive: true },
        { id: 'std', projectType: PackageProjectType.FULL_HOME_INTERIOR, isActive: true },
      ],
      { empty: [], std: LINES },
    );
    const r = await resolveMilestoneTemplate(client, { projectType: PackageProjectType.FULL_HOME_INTERIOR });
    expect(r?.id).toBe('std');
    expect(r?.lines).toHaveLength(2);
  });

  it('returns null when every active template is empty', async () => {
    const client = makeClient(
      [{ id: 'empty', projectType: PackageProjectType.FULL_HOME_INTERIOR, isActive: true }],
      { empty: [] },
    );
    const r = await resolveMilestoneTemplate(client, { projectType: PackageProjectType.FULL_HOME_INTERIOR });
    expect(r).toBeNull();
  });

  it('falls back to the full-home default when no active template matches the type', async () => {
    const client = makeClient(
      [{ id: 'std', projectType: PackageProjectType.FULL_HOME_INTERIOR, isActive: true }],
      { std: LINES },
    );
    const r = await resolveMilestoneTemplate(client, { projectType: 'SOMETHING_ELSE' });
    expect(r?.id).toBe('std');
    expect(r?.lines).toHaveLength(2);
  });
});
