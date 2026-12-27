import { describe, expect, it } from 'vitest';

import { ProjectType } from 'src/constants/m1-identifiers';
import { PlanProjectType, ProjectTaskType } from 'src/constants/m4-identifiers';

import {
  buildPlanTasks,
  computePlannedHandover,
  firstPhaseName,
  inferTaskType,
  mapToPlanProjectType,
  sortPhases,
  type PlanPhase,
} from './project-plan';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The seeded "Standard 30-day full home" phases (from project-plan-templates.json). */
const FULL_HOME_PHASES: PlanPhase[] = [
  { sequence: 0, name: 'Advance & kick-off', dayStart: 0, dayEnd: 0 },
  { sequence: 1, name: 'Final measurements & design sign-off', dayStart: 1, dayEnd: 3 },
  { sequence: 2, name: 'Material order / factory', dayStart: 4, dayEnd: 10 },
  { sequence: 3, name: 'Civil / electrical / false ceiling', dayStart: 4, dayEnd: 12 },
  { sequence: 4, name: 'Installation', dayStart: 11, dayEnd: 25 },
  { sequence: 5, name: 'Painting & cleaning', dayStart: 22, dayEnd: 28 },
  { sequence: 6, name: 'Snag list & handover', dayStart: 28, dayEnd: 30 },
];

describe('mapToPlanProjectType', () => {
  it('maps the known Opportunity project types to plan types', () => {
    expect(mapToPlanProjectType(ProjectType.FULL_HOME_INTERIOR)).toBe(PlanProjectType.FULL_HOME);
    expect(mapToPlanProjectType(ProjectType.KITCHEN_ONLY)).toBe(PlanProjectType.KITCHEN);
    expect(mapToPlanProjectType(ProjectType.SINGLE_ROOM)).toBe(PlanProjectType.LIVING);
    expect(mapToPlanProjectType(ProjectType.COMMERCIAL)).toBe(PlanProjectType.COMMERCIAL);
    expect(mapToPlanProjectType(ProjectType.RENTAL_MAKEOVER)).toBe(PlanProjectType.FULL_HOME);
  });

  it('returns null for unknown / missing project types (caller falls back to a default)', () => {
    expect(mapToPlanProjectType(undefined)).toBeNull();
    expect(mapToPlanProjectType(null)).toBeNull();
    expect(mapToPlanProjectType('SOMETHING_ELSE')).toBeNull();
  });
});

describe('inferTaskType', () => {
  it('classifies the standard phase names', () => {
    expect(inferTaskType('Advance & kick-off')).toBe(ProjectTaskType.KICKOFF);
    expect(inferTaskType('Final measurements & design sign-off')).toBe(ProjectTaskType.MEASUREMENT);
    expect(inferTaskType('Design concept')).toBe(ProjectTaskType.DESIGN);
    expect(inferTaskType('Material order / factory')).toBe(ProjectTaskType.MATERIAL_ORDER);
    expect(inferTaskType('Civil / electrical / false ceiling')).toBe(ProjectTaskType.CIVIL);
    expect(inferTaskType('Installation')).toBe(ProjectTaskType.INSTALLATION);
    expect(inferTaskType('Painting & cleaning')).toBe(ProjectTaskType.PAINTING);
  });

  it('prefers snag/handover over other keywords in combined phase names', () => {
    expect(inferTaskType('Snag list & handover')).toBe(ProjectTaskType.SNAG);
    expect(inferTaskType('Handover & sign-off')).toBe(ProjectTaskType.HANDOVER);
  });

  it('falls back to OTHER for unrecognised names', () => {
    expect(inferTaskType('Client coffee chat')).toBe(ProjectTaskType.OTHER);
    expect(inferTaskType('')).toBe(ProjectTaskType.OTHER);
  });
});

describe('sortPhases', () => {
  it('orders by sequence and does not mutate the input', () => {
    const input: PlanPhase[] = [
      { sequence: 2, name: 'B', dayEnd: 5 },
      { sequence: 0, name: 'A', dayEnd: 0 },
      { sequence: 1, name: 'C', dayEnd: 3 },
    ];
    const snapshot = JSON.stringify(input);
    expect(sortPhases(input).map((p) => p.name)).toEqual(['A', 'C', 'B']);
    expect(JSON.stringify(input)).toBe(snapshot);
  });
});

describe('buildPlanTasks', () => {
  const kickoff = new Date('2027-01-05T06:30:00.000Z'); // 12:00 IST, 05 Jan 2027

  it('builds one task per phase with due = kickoff + dayEnd days', () => {
    const tasks = buildPlanTasks({
      phases: FULL_HOME_PHASES,
      kickoff,
      opportunityName: 'Rao residence',
    });

    expect(tasks).toHaveLength(7);

    // kick-off task (dayEnd 0) due at the kick-off instant
    expect(tasks[0]).toMatchObject({
      title: 'Advance & kick-off — Rao residence',
      phaseName: 'Advance & kick-off',
      taskType: ProjectTaskType.KICKOFF,
      sequence: 0,
      dueAt: kickoff.toISOString(),
    });

    // installation (dayEnd 25) due 25 days later, same clock
    const install = tasks.find((t) => t.phaseName === 'Installation')!;
    expect(install.taskType).toBe(ProjectTaskType.INSTALLATION);
    expect(install.dueAt).toBe(new Date(kickoff.getTime() + 25 * DAY_MS).toISOString());

    // handover (dayEnd 30)
    const handover = tasks.find((t) => t.phaseName === 'Snag list & handover')!;
    expect(handover.dueAt).toBe(new Date(kickoff.getTime() + 30 * DAY_MS).toISOString());
  });

  it('sorts by sequence regardless of input order', () => {
    const shuffled = [...FULL_HOME_PHASES].reverse();
    const tasks = buildPlanTasks({ phases: shuffled, kickoff, opportunityName: 'X' });
    expect(tasks.map((t) => t.sequence)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('uses a generic label when the opportunity name is blank', () => {
    const tasks = buildPlanTasks({
      phases: [{ sequence: 0, name: 'Kick-off', dayEnd: 0 }],
      kickoff,
      opportunityName: '   ',
    });
    expect(tasks[0].title).toBe('Kick-off — Project');
  });
});

describe('computePlannedHandover', () => {
  const kickoff = new Date('2027-01-05T06:30:00.000Z');

  it('uses durationDays when present', () => {
    expect(
      computePlannedHandover({ kickoff, durationDays: 30, phases: FULL_HOME_PHASES }),
    ).toBe(new Date(kickoff.getTime() + 30 * DAY_MS).toISOString());
  });

  it('falls back to the largest phase dayEnd when durationDays is missing', () => {
    expect(computePlannedHandover({ kickoff, durationDays: null, phases: FULL_HOME_PHASES })).toBe(
      new Date(kickoff.getTime() + 30 * DAY_MS).toISOString(),
    );
    expect(computePlannedHandover({ kickoff, durationDays: 0, phases: FULL_HOME_PHASES })).toBe(
      new Date(kickoff.getTime() + 30 * DAY_MS).toISOString(),
    );
  });
});

describe('firstPhaseName', () => {
  it('returns the earliest phase name', () => {
    expect(firstPhaseName(FULL_HOME_PHASES)).toBe('Advance & kick-off');
    expect(firstPhaseName([...FULL_HOME_PHASES].reverse())).toBe('Advance & kick-off');
  });

  it('returns null for no phases', () => {
    expect(firstPhaseName([])).toBeNull();
  });
});
