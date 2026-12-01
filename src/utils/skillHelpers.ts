import { PriorityLevel, ProofItem, SkillItem } from '../types';

/**
 * Map a numeric skill gap (targetLevel - currentLevel) to a priority tier.
 */
export function calculatePriority(gap: number): PriorityLevel {
  if (gap >= 2) return 'Critical';
  if (gap === 1) return 'Moderate';
  if (gap === 0) return 'Aligned';
  return 'Strength';
}

/**
 * Recompute verifiedEvidenceCount on each skill from linked Proof Vault items.
 */
export function recomputeEvidenceCounts(skills: SkillItem[], proofs: ProofItem[]): SkillItem[] {
  return skills.map((skill) => {
    const count = proofs.filter((p) =>
      p.skillsLinked.some((linked) => linked.toLowerCase() === skill.name.toLowerCase())
    ).length;
    return { ...skill, verifiedEvidenceCount: count };
  });
}
