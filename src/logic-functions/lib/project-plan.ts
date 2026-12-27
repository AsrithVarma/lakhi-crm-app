/**
 * M4 — Project plan engine (pure).
 *
 * Turns a Project Plan Template's ordered phases into the per-project task plan
 * created when an Opportunity is Won. No I/O here — fully unit-testable.
 *
 * The plan CONTENT (phase names, day offsets, durations) is data read from the
 * Project Plan Template / Project Plan Phase records at run time. This module
 * only does the date arithmetic and the Opportunity→template matching, which are
 * structural (not business numbers hard-coded in logic).
 *
 * Day offsets are whole days from kick-off (day 0). India has no DST and these
 * are multi-day milestones, so a plain UTC day add is used (a half-day boundary
 * shift is immaterial for a 15–30 day plan); the task's time-of-day inherits the
 * kick-off instant.
 */

import { ProjectType } from 'src/constants/m1-identifiers';
import { PlanProjectType, ProjectTaskType } from 'src/constants/m4-identifiers';

const DAY_MS = 24 * 60 * 60 * 1000;

export type PlanPhase = {
  name: string;
  dayStart?: number | null;
  dayEnd?: number | null;
  sequence?: number | null;
  ownerRole?: string | null;
  checklist?: string | null;
};

export type PlanTaskDraft = {
  title: string;
  dueAt: string; // ISO
  phaseName: string;
  taskType: ProjectTaskType;
  sequence: number;
};

/**
 * Map an Opportunity's projectType (M1 enum) to the template projectType (M4 enum)
 * used to auto-select a Project Plan Template. This is a convenience fallback only:
 * an Opportunity's explicitly-set `projectPlanTemplate` relation always wins, and an
 * unmatched type falls back to any active template (preferring the full-home default).
 */
export function mapToPlanProjectType(
  opportunityProjectType?: string | null,
): PlanProjectType | null {
  switch (opportunityProjectType) {
    case ProjectType.FULL_HOME_INTERIOR:
      return PlanProjectType.FULL_HOME;
    case ProjectType.KITCHEN_ONLY:
      return PlanProjectType.KITCHEN;
    case ProjectType.SINGLE_ROOM:
      return PlanProjectType.LIVING;
    case ProjectType.COMMERCIAL:
      return PlanProjectType.COMMERCIAL;
    case ProjectType.RENTAL_MAKEOVER:
      return PlanProjectType.FULL_HOME; // closest general plan
    default:
      return null;
  }
}

/**
 * Infer a project task type from a phase name (keyword match; OTHER fallback).
 * Order matters: the first keyword that appears wins.
 */
export function inferTaskType(phaseName: string): ProjectTaskType {
  const n = (phaseName ?? '').toLowerCase();
  if (n.includes('snag')) return ProjectTaskType.SNAG;
  if (n.includes('handover')) return ProjectTaskType.HANDOVER;
  if (n.includes('kick') || n.includes('advance')) return ProjectTaskType.KICKOFF;
  if (n.includes('measure')) return ProjectTaskType.MEASUREMENT;
  if (n.includes('design')) return ProjectTaskType.DESIGN;
  if (n.includes('material') || n.includes('factory') || n.includes('order'))
    return ProjectTaskType.MATERIAL_ORDER;
  if (n.includes('civil') || n.includes('electric') || n.includes('ceiling') || n.includes('plumb'))
    return ProjectTaskType.CIVIL;
  if (n.includes('install')) return ProjectTaskType.INSTALLATION;
  if (n.includes('paint') || n.includes('clean')) return ProjectTaskType.PAINTING;
  return ProjectTaskType.OTHER;
}

/** Sort phases by sequence, then dayEnd, then dayStart (stable, non-mutating). */
export function sortPhases(phases: PlanPhase[]): PlanPhase[] {
  return [...phases].sort(
    (a, b) =>
      (a.sequence ?? 0) - (b.sequence ?? 0) ||
      (a.dayEnd ?? 0) - (b.dayEnd ?? 0) ||
      (a.dayStart ?? 0) - (b.dayStart ?? 0),
  );
}

/**
 * Build the project tasks from a template's phases.
 * Each task's due date = kick-off + the phase's dayEnd (falling back to dayStart, then 0).
 */
export function buildPlanTasks(args: {
  phases: PlanPhase[];
  kickoff: Date;
  opportunityName: string;
}): PlanTaskDraft[] {
  const { phases, kickoff, opportunityName } = args;
  const label = (opportunityName ?? '').trim() || 'Project';
  return sortPhases(phases).map((p, i) => {
    const offset = p.dayEnd ?? p.dayStart ?? 0;
    const dueAt = new Date(kickoff.getTime() + offset * DAY_MS).toISOString();
    return {
      title: `${p.name} — ${label}`,
      dueAt,
      phaseName: p.name,
      taskType: inferTaskType(p.name),
      sequence: p.sequence ?? i,
    };
  });
}

/**
 * Planned handover = kick-off + durationDays; if durationDays is missing/zero,
 * fall back to the largest phase dayEnd.
 */
export function computePlannedHandover(args: {
  kickoff: Date;
  durationDays?: number | null;
  phases?: PlanPhase[];
}): string {
  const { kickoff, durationDays, phases } = args;
  const maxDayEnd = (phases ?? []).reduce((m, p) => Math.max(m, p.dayEnd ?? 0), 0);
  const days = durationDays && durationDays > 0 ? durationDays : maxDayEnd;
  return new Date(kickoff.getTime() + days * DAY_MS).toISOString();
}

/** The first (earliest) phase name — set as the Opportunity's currentPhase. */
export function firstPhaseName(phases: PlanPhase[]): string | null {
  return sortPhases(phases)[0]?.name ?? null;
}
