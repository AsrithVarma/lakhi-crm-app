/**
 * M4 — Twenty API helpers for project execution (auto-plan on Won).
 *
 * Thin genql-shaped wrappers, same style and app-role contract as twenty-client.ts.
 * The plan data lives in Project Plan Template / Project Plan Phase records; these
 * helpers read a template (with its ordered phases), create the project's tasks,
 * and seed the default templates when none exist.
 */

import { appClient, linkTask } from 'src/logic-functions/lib/twenty-client';
import type { PlanPhase } from 'src/logic-functions/lib/project-plan';
import { PhaseOwnerRole, PlanProjectType } from 'src/constants/m4-identifiers';

type GenqlClient = ReturnType<typeof appClient>;

export type ResolvedPlanTemplate = {
  id: string;
  name: string | null;
  durationDays: number | null;
  projectType: string | null;
  phases: PlanPhase[];
};

// Scalar-only selection. The restricted application role throws on relation
// sub-selects (e.g. `phases { edges { node } }`), so phases are fetched in a
// separate query filtered by the FK scalar — never via relation traversal.
const TEMPLATE_SCALAR_FIELDS = {
  id: true,
  name: true,
  durationDays: true,
  projectType: true,
  isActive: true,
} as const;

/** Fetch a template's phases by FK filter (no relation traversal). */
async function getPhasesForTemplate(client: GenqlClient, templateId: string): Promise<PlanPhase[]> {
  const res = await client.query({
    projectPlanPhases: {
      __args: { filter: { projectPlanTemplateId: { eq: templateId } }, first: 100 },
      edges: { node: { name: true, dayStart: true, dayEnd: true, sequence: true, ownerRole: true, checklist: true } },
    },
  });
  const edges = res?.projectPlanPhases?.edges ?? [];
  return edges
    .map((e: any) => e?.node)
    .filter(Boolean)
    .map((p: any) => ({
      name: String(p.name ?? ''),
      dayStart: p.dayStart ?? null,
      dayEnd: p.dayEnd ?? null,
      sequence: p.sequence ?? null,
      ownerRole: p.ownerRole ?? null,
      checklist: p.checklist ?? null,
    }));
}

async function toTemplate(client: GenqlClient, node: any): Promise<ResolvedPlanTemplate | null> {
  if (!node?.id) return null;
  return {
    id: String(node.id),
    name: node.name ?? null,
    durationDays: node.durationDays ?? null,
    projectType: node.projectType ?? null,
    phases: await getPhasesForTemplate(client, String(node.id)),
  };
}

/* -------------------------------------------------------------------------- */
/* Opportunity (M4 fields)                                                    */
/* -------------------------------------------------------------------------- */

export type OpportunityForPlan = {
  id: string;
  name: string | null;
  lakhiStage: string | null;
  projectType: string | null;
  plannedHandoverDate: string | null;
  currentPhase: string | null;
  planTemplateId: string | null;
};

export async function getOpportunityForPlan(
  client: GenqlClient,
  id: string,
): Promise<OpportunityForPlan | null> {
  // Keep this selection to scalar fields the app role can read (same shape as the
  // M1 getOpportunity read). Reading the projectPlanTemplate RELATION here makes
  // the whole record read return null under the restricted application role, so
  // the explicit manual link is resolved separately in resolvePlanTemplate.
  const res = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: id } } },
      id: true,
      name: true,
      lakhiStage: true,
      projectType: true,
      plannedHandoverDate: true,
    },
  });
  const o = res?.opportunity;
  if (!o?.id) return null;
  return {
    id: String(o.id),
    name: o.name ?? null,
    lakhiStage: o.lakhiStage ?? null,
    projectType: o.projectType ?? null,
    plannedHandoverDate: o.plannedHandoverDate ?? null,
    currentPhase: null,
    planTemplateId: null,
  };
}

/* -------------------------------------------------------------------------- */
/* Project Plan Template resolution                                           */
/* -------------------------------------------------------------------------- */

async function getPlanTemplateById(
  client: GenqlClient,
  id: string,
): Promise<ResolvedPlanTemplate | null> {
  const res = await client.query({
    projectPlanTemplate: { __args: { filter: { id: { eq: id } } }, ...TEMPLATE_SCALAR_FIELDS },
  });
  return toTemplate(client, res?.projectPlanTemplate);
}

async function findActivePlanTemplateByType(
  client: GenqlClient,
  projectType: string,
): Promise<ResolvedPlanTemplate | null> {
  const res = await client.query({
    projectPlanTemplates: {
      __args: { filter: { isActive: { eq: true }, projectType: { eq: projectType } }, first: 1 },
      edges: { node: TEMPLATE_SCALAR_FIELDS },
    },
  });
  return toTemplate(client, res?.projectPlanTemplates?.edges?.[0]?.node);
}

async function findAnyActivePlanTemplate(client: GenqlClient): Promise<ResolvedPlanTemplate | null> {
  const res = await client.query({
    projectPlanTemplates: {
      __args: { filter: { isActive: { eq: true } }, first: 20 },
      edges: { node: TEMPLATE_SCALAR_FIELDS },
    },
  });
  const nodes = (res?.projectPlanTemplates?.edges ?? []).map((e: any) => e?.node).filter(Boolean);
  // Prefer the general full-home plan as the default; else the first active one.
  const fullHome = nodes.find((n: any) => n.projectType === PlanProjectType.FULL_HOME);
  return toTemplate(client, fullHome ?? nodes[0] ?? null);
}

/**
 * Resolve the plan template for an opportunity:
 *   1. the explicitly linked template (manual override),
 *   2. else an active template matching the project type,
 *   3. else any active template (full-home default).
 * Only returns a template that actually has phases.
 */
export async function resolvePlanTemplate(
  client: GenqlClient,
  opts: { explicitId?: string | null; planProjectType?: string | null },
): Promise<ResolvedPlanTemplate | null> {
  if (opts.explicitId) {
    const t = await getPlanTemplateById(client, opts.explicitId);
    if (t && t.phases.length) return t;
  }
  if (opts.planProjectType) {
    const t = await findActivePlanTemplateByType(client, opts.planProjectType);
    if (t && t.phases.length) return t;
  }
  const any = await findAnyActivePlanTemplate(client);
  return any && any.phases.length ? any : null;
}

/* -------------------------------------------------------------------------- */
/* Project task creation                                                      */
/* -------------------------------------------------------------------------- */

/** Create one project-plan task (with phase + type) and link it to the opportunity. */
export async function createProjectPlanTask(
  client: GenqlClient,
  opportunityId: string,
  draft: { title: string; dueAt: string; phaseName: string; taskType: string },
): Promise<string | null> {
  const res = await client.mutation({
    createTask: {
      __args: {
        data: {
          status: 'TODO',
          title: draft.title,
          dueAt: draft.dueAt,
          phaseName: draft.phaseName,
          taskType: draft.taskType,
        },
      },
      id: true,
    },
  });
  const taskId = res?.createTask?.id ?? null;
  if (taskId) await linkTask(client, taskId, { opportunityId });
  return taskId;
}

/* -------------------------------------------------------------------------- */
/* Seeding the default plan templates                                         */
/* -------------------------------------------------------------------------- */

export async function countPlanTemplates(client: GenqlClient): Promise<number> {
  const res = await client.query({
    projectPlanTemplates: { __args: { first: 1 }, edges: { node: { id: true } } },
  });
  return res?.projectPlanTemplates?.edges?.length ?? 0;
}

export async function createPlanTemplate(
  client: GenqlClient,
  data: Record<string, unknown>,
): Promise<string | null> {
  const res = await client.mutation({
    createProjectPlanTemplate: { __args: { data }, id: true },
  });
  return res?.createProjectPlanTemplate?.id ?? null;
}

export async function createPlanPhase(
  client: GenqlClient,
  data: Record<string, unknown>,
): Promise<string | null> {
  const res = await client.mutation({
    createProjectPlanPhase: { __args: { data }, id: true },
  });
  return res?.createProjectPlanPhase?.id ?? null;
}

/**
 * Default Project Plan Templates (business rule = data). Mirrors
 * seed/project-plan-templates.json. Day offsets are days from kick-off (day 0).
 * Seeded once on install; Owner/Admin edit the phases/durations in-app thereafter.
 */
export const DEFAULT_PLAN_TEMPLATES = [
  {
    name: 'Standard 30-day full home',
    projectType: PlanProjectType.FULL_HOME,
    durationDays: 30,
    phases: [
      { sequence: 0, name: 'Advance & kick-off', dayStart: 0, dayEnd: 0, ownerRole: PhaseOwnerRole.ACCOUNTS, checklist: 'Booking advance received; project opened; kick-off call done' },
      { sequence: 1, name: 'Final measurements & design sign-off', dayStart: 1, dayEnd: 3, ownerRole: PhaseOwnerRole.DESIGNER, checklist: 'Site re-measured; final design & materials signed off by client' },
      { sequence: 2, name: 'Material order / factory', dayStart: 4, dayEnd: 10, ownerRole: PhaseOwnerRole.PROJECT_MANAGER, checklist: 'BOM finalised; modular order placed; PO to factory/vendors' },
      { sequence: 3, name: 'Civil / electrical / false ceiling', dayStart: 4, dayEnd: 12, ownerRole: PhaseOwnerRole.PROJECT_MANAGER, checklist: 'Civil changes, electrical points, plumbing, false ceiling done' },
      { sequence: 4, name: 'Installation', dayStart: 11, dayEnd: 25, ownerRole: PhaseOwnerRole.PROJECT_MANAGER, checklist: 'Modular units, wardrobes, kitchen installed on site' },
      { sequence: 5, name: 'Painting & cleaning', dayStart: 22, dayEnd: 28, ownerRole: PhaseOwnerRole.PROJECT_MANAGER, checklist: 'Painting, polishing, deep clean complete' },
      { sequence: 6, name: 'Snag list & handover', dayStart: 28, dayEnd: 30, ownerRole: PhaseOwnerRole.PROJECT_MANAGER, checklist: 'Snags closed; client walkthrough; handover & sign-off' },
    ],
  },
  {
    name: 'Kitchen only - 15 days',
    projectType: PlanProjectType.KITCHEN,
    durationDays: 15,
    phases: [
      { sequence: 0, name: 'Advance & kick-off', dayStart: 0, dayEnd: 0, ownerRole: PhaseOwnerRole.ACCOUNTS, checklist: 'Advance received; project opened' },
      { sequence: 1, name: 'Final measurements & design sign-off', dayStart: 1, dayEnd: 2, ownerRole: PhaseOwnerRole.DESIGNER, checklist: 'Kitchen re-measured; layout & finishes signed off' },
      { sequence: 2, name: 'Material order / factory', dayStart: 3, dayEnd: 6, ownerRole: PhaseOwnerRole.PROJECT_MANAGER, checklist: 'Modular kitchen order placed with factory' },
      { sequence: 3, name: 'Civil / electrical / plumbing', dayStart: 3, dayEnd: 7, ownerRole: PhaseOwnerRole.PROJECT_MANAGER, checklist: 'Points, plumbing and counter base ready' },
      { sequence: 4, name: 'Installation', dayStart: 7, dayEnd: 12, ownerRole: PhaseOwnerRole.PROJECT_MANAGER, checklist: 'Cabinets, counter, chimney/hob fitted' },
      { sequence: 5, name: 'Snag & handover', dayStart: 12, dayEnd: 15, ownerRole: PhaseOwnerRole.PROJECT_MANAGER, checklist: 'Snags closed; handover & sign-off' },
    ],
  },
] as const;

/** Seed the default plan templates once (idempotent). Returns a summary. */
export async function seedDefaultProjectPlans(
  client: GenqlClient,
): Promise<{ seeded: boolean; templates: number; phases: number; reason?: string }> {
  const existing = await countPlanTemplates(client);
  if (existing > 0) {
    return { seeded: false, templates: 0, phases: 0, reason: 'a Project Plan Template already exists' };
  }

  let templates = 0;
  let phases = 0;
  for (const t of DEFAULT_PLAN_TEMPLATES) {
    const templateId = await createPlanTemplate(client, {
      name: t.name,
      projectType: t.projectType,
      durationDays: t.durationDays,
      isActive: true,
    });
    if (!templateId) continue;
    templates += 1;
    for (const p of t.phases) {
      const id = await createPlanPhase(client, {
        name: p.name,
        dayStart: p.dayStart,
        dayEnd: p.dayEnd,
        sequence: p.sequence,
        ownerRole: p.ownerRole,
        checklist: p.checklist,
        projectPlanTemplateId: templateId,
      });
      if (id) phases += 1;
    }
  }
  return { seeded: templates > 0, templates, phases };
}

/* -------------------------------------------------------------------------- */
/* Idempotency: count live plan tasks                                         */
/* -------------------------------------------------------------------------- */

/**
 * Count the LIVE plan tasks linked to an opportunity — the durable idempotency
 * guard for auto-plan-on-won (replaces the old `plannedHandoverDate` flag so a
 * full delete + re-Won repairs, while a partial delete does not re-trigger).
 *
 * A plan task is a Task linked to the opportunity that carries a `taskType` (the
 * manager-escalation task has none, so it is not counted). Soft-deleted tasks are
 * excluded by Twenty's default query behaviour. Read via TaskTarget FK scalars —
 * the application role cannot traverse the relation (see project-health-client).
 */
export async function countPlanTasks(client: GenqlClient, opportunityId: string): Promise<number> {
  const links = await client.query({
    taskTargets: {
      __args: { filter: { targetOpportunityId: { eq: opportunityId } }, first: 200 },
      edges: { node: { taskId: true } },
    },
  });
  const taskIds = (links?.taskTargets?.edges ?? [])
    .map((e: any) => e?.node?.taskId)
    .filter(Boolean)
    .map((id: any) => String(id));
  if (taskIds.length === 0) return 0;

  const res = await client.query({
    tasks: {
      __args: { filter: { id: { in: taskIds } }, first: 200 },
      edges: { node: { id: true, taskType: true } },
    },
  });
  return (res?.tasks?.edges ?? [])
    .map((e: any) => e?.node)
    .filter((t: any) => t && t.taskType != null && t.taskType !== '').length;
}
