import { ProofItem, SkillItem } from '../types';
import { calculatePriority } from '../utils/skillHelpers';

export function makeSkill(overrides: Partial<SkillItem> = {}): SkillItem {
  const currentLevel = overrides.currentLevel ?? 2;
  const targetLevel = overrides.targetLevel ?? 4;
  const rawGap = targetLevel - currentLevel;

  return {
    id: overrides.id ?? 'skill-1',
    name: overrides.name ?? 'Transformers & Attention Mechanisms',
    category: overrides.category ?? 'Deep Learning & Architectures',
    currentLevel,
    targetLevel,
    gap: overrides.gap ?? Math.max(0, rawGap),
    priority: overrides.priority ?? calculatePriority(rawGap),
    verifiedEvidenceCount: overrides.verifiedEvidenceCount ?? 0,
    suggestedAction: overrides.suggestedAction ?? 'Implement attention from scratch.',
    ...overrides,
  };
}

export function makeProof(overrides: Partial<ProofItem> = {}): ProofItem {
  return {
    id: overrides.id ?? 'proof-1',
    title: overrides.title ?? 'Transformer Study Repo',
    type: overrides.type ?? 'GitHub Repository',
    description: overrides.description ?? 'Clean PyTorch implementation with ablations.',
    completionDate: overrides.completionDate ?? '2026-05-01',
    skillsLinked: overrides.skillsLinked ?? ['Transformers & Attention Mechanisms'],
    status: overrides.status ?? 'completed',
    featured: overrides.featured ?? false,
    ...overrides,
  };
}
