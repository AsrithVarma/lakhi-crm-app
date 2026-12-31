/**
 * M3 — Twenty API helpers for creating payment milestones on Won.
 *
 * Thin genql-shaped wrappers, same style and app-role contract as
 * project-client.ts: scalar-only selections (the restricted application role
 * throws on relation sub-selects), child rows read by their FK scalar.
 */

import { PackageProjectType } from 'src/constants/m2-identifiers';
import type { ComposedMilestone, MilestoneTemplateLineInput } from 'src/logic-functions/lib/milestone-compose';
import { inrToMoney, moneyToInr } from 'src/logic-functions/lib/quote-client';
import type { appClient } from 'src/logic-functions/lib/twenty-client';

type GenqlClient = ReturnType<typeof appClient>;

/* -------------------------------------------------------------------------- */
/* Opportunity                                                                */
/* -------------------------------------------------------------------------- */

export type OpportunityForMilestones = {
  id: string;
  name: string | null;
  lakhiStage: string | null;
  projectType: string | null;
  wonValueInr: number | null;
};

export async function getOpportunityForMilestones(
  client: GenqlClient,
  id: string,
): Promise<OpportunityForMilestones | null> {
  const res = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: id } } },
      id: true,
      name: true,
      lakhiStage: true,
      projectType: true,
      wonValue: { amountMicros: true, currencyCode: true },
    },
  });
  const o = res?.opportunity;
  if (!o?.id) return null;
  return {
    id: String(o.id),
    name: o.name ?? null,
    lakhiStage: o.lakhiStage ?? null,
    projectType: o.projectType ?? null,
    wonValueInr: moneyToInr(o.wonValue),
  };
}

/* -------------------------------------------------------------------------- */
/* Payment milestones                                                         */
/* -------------------------------------------------------------------------- */

export async function countPaymentMilestones(client: GenqlClient, opportunityId: string): Promise<number> {
  const res = await client.query({
    paymentMilestones: {
      __args: { filter: { opportunityId: { eq: opportunityId } }, first: 100 },
      edges: { node: { id: true } },
    },
  });
  return res?.paymentMilestones?.edges?.length ?? 0;
}

/**
 * Create the whole schedule in one batch mutation, so it is all-or-nothing: a
 * partial schedule would be skipped by the count guard on retry. Returns the
 * number created.
 */
export async function createPaymentMilestones(
  client: GenqlClient,
  opportunityId: string,
  milestones: ComposedMilestone[],
): Promise<number> {
  if (milestones.length === 0) return 0;
  const res = await client.mutation({
    createPaymentMilestones: {
      __args: {
        data: milestones.map((m) => ({
          name: m.name,
          percentage: m.percentage,
          amount: inrToMoney(m.amountInr),
          trigger: m.trigger,
          status: m.status,
          sequence: m.sequence,
          opportunityId,
        })),
      },
      id: true,
    },
  });
  return res?.createPaymentMilestones?.length ?? 0;
}

/* -------------------------------------------------------------------------- */
/* Milestone Template resolution                                              */
/* -------------------------------------------------------------------------- */

export type ResolvedMilestoneTemplate = {
  id: string;
  lines: MilestoneTemplateLineInput[];
};

async function findActiveTemplateIdsByType(client: GenqlClient, projectType: string): Promise<string[]> {
  const res = await client.query({
    milestoneTemplates: {
      __args: { filter: { isActive: { eq: true }, projectType: { eq: projectType } }, first: 20 },
      edges: { node: { id: true } },
    },
  });
  return (res?.milestoneTemplates?.edges ?? [])
    .map((e: any) => e?.node?.id)
    .filter(Boolean)
    .map(String);
}

async function findDefaultTemplateIds(client: GenqlClient): Promise<string[]> {
  const res = await client.query({
    milestoneTemplates: {
      __args: { filter: { isActive: { eq: true } }, first: 20 },
      edges: { node: { id: true, projectType: true } },
    },
  });
  const nodes = (res?.milestoneTemplates?.edges ?? []).map((e: any) => e?.node).filter(Boolean);
  // Prefer the full-home schedule as the default, then any other active template.
  const fullHome = nodes.filter((n: any) => n.projectType === PackageProjectType.FULL_HOME_INTERIOR);
  const others = nodes.filter((n: any) => n.projectType !== PackageProjectType.FULL_HOME_INTERIOR);
  return [...fullHome, ...others].map((n: any) => String(n.id));
}

/** Fetch a template's lines by FK filter (no relation traversal). */
async function getLinesForTemplate(
  client: GenqlClient,
  templateId: string,
): Promise<MilestoneTemplateLineInput[]> {
  const res = await client.query({
    milestoneTemplateLines: {
      __args: { filter: { milestoneTemplateId: { eq: templateId } }, first: 100 },
      edges: { node: { name: true, percentage: true, trigger: true, sequence: true } },
    },
  });
  return (res?.milestoneTemplateLines?.edges ?? [])
    .map((e: any) => e?.node)
    .filter(Boolean)
    .map((l: any) => ({
      name: String(l.name ?? ''),
      percentage: l.percentage ?? null,
      trigger: l.trigger ?? null,
      sequence: l.sequence ?? null,
    }));
}

/**
 * Resolve the milestone template for a project: an active template matching the
 * project type, else the active full-home default (else any active template).
 *
 * Returns the first candidate that actually has lines, so an empty active
 * template (e.g. a half-set-up one) never shadows a populated schedule and
 * never yields a zero-milestone "success". Null when no active template has
 * any lines — the caller then warns and skips.
 */
export async function resolveMilestoneTemplate(
  client: GenqlClient,
  opts: { projectType: string | null },
): Promise<ResolvedMilestoneTemplate | null> {
  const seen = new Set<string>();
  const firstPopulated = async (ids: string[]): Promise<ResolvedMilestoneTemplate | null> => {
    for (const id of ids) {
      if (seen.has(id)) continue;
      seen.add(id);
      const lines = await getLinesForTemplate(client, id);
      if (lines.length > 0) return { id, lines };
    }
    return null;
  };

  const byType = opts.projectType ? await findActiveTemplateIdsByType(client, opts.projectType) : [];
  const fromType = await firstPopulated(byType);
  if (fromType) return fromType;

  return await firstPopulated(await findDefaultTemplateIds(client));
}
