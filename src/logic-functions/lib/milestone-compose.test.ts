import { describe, expect, it } from 'vitest';
import { composeMilestones, shouldCreateMilestones, type MilestoneTemplateLineInput } from 'src/logic-functions/lib/milestone-compose';
import { LakhiStage } from 'src/constants/m1-identifiers';

const STANDARD: MilestoneTemplateLineInput[] = [
  { name: 'Booking advance', percentage: 10, trigger: 'ON_BOOKING', sequence: 0 },
  { name: 'Design sign-off / material order', percentage: 50, trigger: 'ON_DESIGN_SIGNOFF', sequence: 1 },
  { name: 'After installation', percentage: 35, trigger: 'ON_INSTALLATION', sequence: 2 },
  { name: 'At handover', percentage: 5, trigger: 'ON_HANDOVER', sequence: 3 },
];
const RENTAL: MilestoneTemplateLineInput[] = [
  { name: 'Start', percentage: 50, trigger: 'ON_BOOKING', sequence: 0 },
  { name: 'Handover', percentage: 50, trigger: 'ON_HANDOVER', sequence: 1 },
];

describe('composeMilestones', () => {
  it('splits the Standard schedule and reconciles to the project value', () => {
    const r = composeMilestones(STANDARD, 1_000_000);
    expect(r.map((m) => m.amountInr)).toEqual([100_000, 500_000, 350_000, 50_000]);
    expect(r.reduce((s, m) => s + m.amountInr, 0)).toBe(1_000_000);
    expect(r[0]).toMatchObject({ name: 'Booking advance', trigger: 'ON_BOOKING', sequence: 0, status: 'PENDING' });
  });

  it('absorbs the rounding remainder in the last line for an odd value', () => {
    const r = composeMilestones(STANDARD, 1_234_567);
    expect(r.reduce((s, m) => s + m.amountInr, 0)).toBe(1_234_567);
  });

  it('handles the Rental 50/50 schedule', () => {
    const r = composeMilestones(RENTAL, 400_000);
    expect(r.map((m) => m.amountInr)).toEqual([200_000, 200_000]);
  });

  it('clamps a negative last-line amount to zero when template percentages exceed 100', () => {
    const over: MilestoneTemplateLineInput[] = [
      { name: 'A', percentage: 60, trigger: null, sequence: 0 },
      { name: 'B', percentage: 60, trigger: null, sequence: 1 },
      { name: 'C', percentage: 30, trigger: null, sequence: 2 },
    ];
    const r = composeMilestones(over, 100_000);
    expect(r.map((m) => m.amountInr)).toEqual([60_000, 60_000, 0]);
    expect(r.every((m) => m.amountInr >= 0)).toBe(true);
  });

  it('sorts by sequence (nulls last) and treats a null percentage as 0', () => {
    const lines: MilestoneTemplateLineInput[] = [
      { name: 'B', percentage: 60, trigger: null, sequence: 1 },
      { name: 'A', percentage: 40, trigger: null, sequence: 0 },
      { name: 'Z', percentage: null, trigger: null, sequence: null },
    ];
    const r = composeMilestones(lines, 100_000);
    expect(r.map((m) => m.name)).toEqual(['A', 'B', 'Z']);
    expect(r[2]).toMatchObject({ percentage: 0, status: 'PENDING' });
  });
});

describe('shouldCreateMilestones', () => {
  it('is true only for WON/EXECUTION with no existing milestones and a positive won value', () => {
    expect(shouldCreateMilestones({ stage: LakhiStage.WON, existingCount: 0, wonValueInr: 500_000 })).toBe(true);
    expect(shouldCreateMilestones({ stage: LakhiStage.EXECUTION, existingCount: 0, wonValueInr: 500_000 })).toBe(true);
    expect(shouldCreateMilestones({ stage: LakhiStage.WON, existingCount: 2, wonValueInr: 500_000 })).toBe(false);
    expect(shouldCreateMilestones({ stage: LakhiStage.WON, existingCount: 0, wonValueInr: null })).toBe(false);
    expect(shouldCreateMilestones({ stage: LakhiStage.WON, existingCount: 0, wonValueInr: 0 })).toBe(false);
    expect(shouldCreateMilestones({ stage: LakhiStage.NEW_LEAD, existingCount: 0, wonValueInr: 500_000 })).toBe(false);
  });
});
