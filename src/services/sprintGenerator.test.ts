import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { generateSprintPlanFromGaps } from './sprintGenerator';
import { decodeJobDescription } from './jobDecoderEngine';
import { makeSkill } from '../test/fixtures';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function daysBetween(startIso: string, endIso: string): number {
  const start = Date.parse(`${startIso}T00:00:00Z`);
  const end = Date.parse(`${endIso}T00:00:00Z`);
  return Math.round((end - start) / 86400000);
}

describe('sprintGenerator', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-15T10:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('generates a 7-day sprint with 2 phases, 4 tasks, and 7-day date boundaries', () => {
    const gaps = [
      makeSkill({ id: 's1', name: 'Vision Transformers (ViT)', currentLevel: 1, targetLevel: 4 }),
    ];

    const plan = generateSprintPlanFromGaps('AI Engineer', '7-day', gaps);

    expect(plan.duration).toBe('7-day');
    expect(plan.isActive).toBe(true);
    expect(plan.targetRole).toBe('AI Engineer');
    expect(plan.title).toContain('Vision Transformers (ViT)');
    expect(plan.startDate).toBe('2026-06-15');
    expect(plan.targetEndDate).toBe('2026-06-22');
    expect(daysBetween(plan.startDate, plan.targetEndDate)).toBe(7);

    expect(plan.phases).toHaveLength(2);
    const allTasks = plan.phases.flatMap((p) => p.tasks);
    expect(allTasks).toHaveLength(4);
    expect(allTasks.every((t) => ISO_DATE_RE.test(t.dueDate))).toBe(true);
    expect(allTasks.every((t) => !t.completed)).toBe(true);
  });

  it('generates a 30-day sprint with 4 weekly phases, 8 tasks, and 30-day date boundaries', () => {
    const gaps = [
      makeSkill({ id: 's1', name: 'CUDA Kernels', currentLevel: 1, targetLevel: 4 }),
      makeSkill({ id: 's2', name: 'FastAPI Serving', currentLevel: 2, targetLevel: 4 }),
    ];

    const plan = generateSprintPlanFromGaps('ML Systems Engineer', '30-day', gaps);

    expect(plan.duration).toBe('30-day');
    expect(plan.startDate).toBe('2026-06-15');
    expect(plan.targetEndDate).toBe('2026-07-15');
    expect(daysBetween(plan.startDate, plan.targetEndDate)).toBe(30);

    expect(plan.phases).toHaveLength(4);
    expect(plan.phases.map((p) => p.weekNumber)).toEqual([1, 2, 3, 4]);
    const allTasks = plan.phases.flatMap((p) => p.tasks);
    expect(allTasks).toHaveLength(8);
    expect(allTasks.every((t) => ISO_DATE_RE.test(t.dueDate))).toBe(true);
    expect(plan.description).toContain('CUDA Kernels');
    expect(plan.description).toContain('FastAPI Serving');
  });

  it('generates a 90-day sprint with 3 monthly phases, 6 tasks, and 90-day date boundaries', () => {
    const gaps = [
      makeSkill({ id: 's1', name: 'Transformers', currentLevel: 2, targetLevel: 5 }),
      makeSkill({ id: 's2', name: 'Docker & MLOps', currentLevel: 2, targetLevel: 4 }),
      makeSkill({ id: 's3', name: 'Vector Search', currentLevel: 3, targetLevel: 4 }),
    ];

    const plan = generateSprintPlanFromGaps('Applied AI Engineer', '90-day', gaps);

    expect(plan.duration).toBe('90-day');
    expect(plan.startDate).toBe('2026-06-15');
    expect(plan.targetEndDate).toBe('2026-09-13');
    expect(daysBetween(plan.startDate, plan.targetEndDate)).toBe(90);

    expect(plan.phases).toHaveLength(3);
    expect(plan.phases.map((p) => p.weekNumber)).toEqual([1, 5, 9]);
    const allTasks = plan.phases.flatMap((p) => p.tasks);
    expect(allTasks).toHaveLength(6);
    expect(allTasks.every((t) => ISO_DATE_RE.test(t.dueDate))).toBe(true);
    expect(plan.description).toContain('Transformers');
    expect(plan.description).toContain('Docker & MLOps');
    expect(plan.description).toContain('Vector Search');
  });

  it('prioritizes skills with the largest gap and ignores skills with zero gap', () => {
    const skills = [
      makeSkill({ id: 'aligned', name: 'Aligned Skill', currentLevel: 4, targetLevel: 4, gap: 0 }),
      makeSkill({ id: 'small', name: 'Small Gap Skill', currentLevel: 3, targetLevel: 4, gap: 1 }),
      makeSkill({ id: 'largest', name: 'Largest Gap Skill', currentLevel: 1, targetLevel: 5, gap: 4 }),
      makeSkill({ id: 'second', name: 'Second Gap Skill', currentLevel: 2, targetLevel: 5, gap: 3 }),
      makeSkill({ id: 'third', name: 'Third Gap Skill', currentLevel: 2, targetLevel: 4, gap: 2 }),
    ];

    const plan = generateSprintPlanFromGaps('AI Engineer', '90-day', skills);

    expect(plan.description).toContain('Largest Gap Skill');
    expect(plan.description).toContain('Second Gap Skill');
    expect(plan.description).toContain('Third Gap Skill');
    expect(plan.description).not.toContain('Aligned Skill');
    expect(plan.description).not.toContain('Small Gap Skill');

    const referencedSkillIds = plan.phases.flatMap((p) =>
      p.tasks.map((t) => t.skillRef).filter(Boolean)
    );
    expect(referencedSkillIds).toEqual(['largest', 'second', 'third']);
  });

  it('falls back to default focus skills when the matrix has no open gaps', () => {
    const noGaps = [
      makeSkill({ id: 'ok-1', name: 'Python', currentLevel: 5, targetLevel: 5, gap: 0 }),
      makeSkill({ id: 'ok-2', name: 'PyTorch', currentLevel: 4, targetLevel: 4, gap: 0 }),
    ];

    const planEmpty = generateSprintPlanFromGaps('AI Engineer', '30-day', []);
    const planAligned = generateSprintPlanFromGaps('AI Engineer', '30-day', noGaps);

    expect(planEmpty.title).toContain('Vision Transformers (ViT) & Attention');
    expect(planEmpty.description).toContain('Model Serving & Inference Optimization');
    expect(planAligned.title).toContain('Vision Transformers (ViT) & Attention');
    expect(planAligned.phases).toHaveLength(4);
  });

  it('considers requirement priority and evidence coverage when ranking sprint gaps', () => {
    const activeRole = decodeJobDescription(
      'AI Engineer',
      'Applied Lab',
      'Junior',
      'Build deep learning systems in PyTorch.\nPreferred: Familiarity with CUDA and ONNX.',
      []
    );

    const skills = [
      // Preferred skill with a larger raw gap (3)
      makeSkill({
        id: 'gpu',
        name: 'GPU Acceleration, Quantization & ONNX',
        currentLevel: 1,
        targetLevel: 4,
        gap: 3,
        verifiedEvidenceCount: 0,
      }),
      // Required skill with smaller gap (2) and no evidence -> should take priority
      makeSkill({
        id: 'pt',
        name: 'PyTorch & Autograd Internals',
        currentLevel: 2,
        targetLevel: 4,
        gap: 2,
        verifiedEvidenceCount: 0,
      }),
      // Manual skill with large gap (3) but already well-backed by 3 proofs
      makeSkill({
        id: 'manual-backed',
        name: 'Manual Backed Skill',
        currentLevel: 1,
        targetLevel: 4,
        gap: 3,
        verifiedEvidenceCount: 3,
      }),
    ];

    const plan = generateSprintPlanFromGaps('AI Engineer', '90-day', skills, activeRole);

    expect(plan.description).toContain('PyTorch & Autograd Internals');
    const referencedSkillIds = plan.phases.flatMap((p) =>
      p.tasks.map((t) => t.skillRef).filter(Boolean)
    );
    expect(referencedSkillIds[0]).toBe('pt');
    expect(referencedSkillIds.indexOf('pt')).toBeLessThan(referencedSkillIds.indexOf('gpu'));
    expect(referencedSkillIds.indexOf('gpu')).toBeLessThan(
      referencedSkillIds.indexOf('manual-backed')
    );
  });
});
