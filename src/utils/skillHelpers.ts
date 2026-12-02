import { DecodedRole, PriorityLevel, ProofItem, SkillItem } from '../types';

/**
 * Normalize a skill name for case-insensitive, whitespace-insensitive comparisons.
 */
export function normalizeSkillName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Normalize display text for a skill name without altering casing.
 */
export function cleanSkillName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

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
    const normalizedSkill = normalizeSkillName(skill.name);
    const count = proofs.filter((p) =>
      p.skillsLinked.some((linked) => normalizeSkillName(linked) === normalizedSkill)
    ).length;
    return { ...skill, verifiedEvidenceCount: count };
  });
}

/**
 * Migrate Proof Vault skillsLinked entries when a skill is renamed, preserving unrelated links.
 */
export function migrateProofSkillLinks(
  proofs: ProofItem[],
  previousName: string,
  nextName: string
): ProofItem[] {
  const prevNorm = normalizeSkillName(previousName);
  const cleanedNext = cleanSkillName(nextName);
  const nextNorm = normalizeSkillName(cleanedNext);

  return proofs.map((proof) => {
    let changed = false;
    const seen = new Set<string>();
    const updatedLinks: string[] = [];

    for (const linked of proof.skillsLinked) {
      const linkedNorm = normalizeSkillName(linked);
      const targetValue = linkedNorm === prevNorm ? cleanedNext : linked;
      if (linkedNorm === prevNorm && linked !== cleanedNext) {
        changed = true;
      }
      const dedupeKey = linkedNorm === prevNorm ? nextNorm : linkedNorm;
      if (!seen.has(dedupeKey)) {
        seen.add(dedupeKey);
        updatedLinks.push(targetValue);
      } else {
        changed = true;
      }
    }

    return changed ? { ...proof, skillsLinked: updatedLinks } : proof;
  });
}

/**
 * Calculate fulfillment ratio in [0, 1] for a single skill.
 * A zero-target skill (targetLevel <= 0) is treated as 100% fulfilled when currentLevel >= 0.
 */
export function calculateSkillFulfillmentRatio(
  currentLevel: number,
  targetLevel: number
): number {
  if (targetLevel <= 0) {
    return currentLevel >= 0 ? 1 : 0;
  }
  const safeCurrent = Math.max(0, currentLevel);
  return Math.min(1, safeCurrent / targetLevel);
}

/**
 * Calculate overall skill fulfillment percentage (0-100) across a skill matrix.
 */
export function calculateAverageFulfillmentPercent(skills: SkillItem[]): number {
  if (skills.length === 0) return 0;

  let totalTarget = 0;
  let totalAchieved = 0;

  for (const skill of skills) {
    if (skill.targetLevel <= 0) {
      totalTarget += 1;
      totalAchieved += skill.currentLevel >= 0 ? 1 : 0;
    } else {
      totalTarget += skill.targetLevel;
      totalAchieved += Math.min(Math.max(0, skill.currentLevel), skill.targetLevel);
    }
  }

  if (totalTarget === 0) return 0;
  return Math.round((totalAchieved / totalTarget) * 100);
}

/**
 * Resolve requirement priority ('required' | 'preferred' | undefined) for a skill
 * from an optional active decoded role or the skill's stored roleRequirement.
 * Never invents a priority for manually added skills.
 */
export function resolveSkillRequirementPriority(
  skill: SkillItem,
  activeRole?: DecodedRole
): 'required' | 'preferred' | undefined {
  if (activeRole) {
    const skillNorm = normalizeSkillName(skill.name);
    const exactMatch = activeRole.technicalSkills.find(
      (req) => normalizeSkillName(req.name) === skillNorm
    );
    if (exactMatch) return exactMatch.priority;
  }
  return skill.roleRequirement;
}

/**
 * Score a skill gap deterministically using gap magnitude, evidence coverage,
 * and known role requirement priority (required > unspecified > preferred).
 */
export function computeSkillGapPriorityScore(
  skill: SkillItem,
  activeRole?: DecodedRole
): number {
  const gapScore = skill.gap * 10;

  let evidenceAdjustment = 0;
  if (skill.verifiedEvidenceCount === 0) {
    evidenceAdjustment = 12;
  } else if (skill.verifiedEvidenceCount === 1) {
    evidenceAdjustment = 4;
  } else {
    evidenceAdjustment = -12;
  }

  const reqPriority = resolveSkillRequirementPriority(skill, activeRole);
  const requirementAdjustment =
    reqPriority === 'required' ? 15 : reqPriority === 'preferred' ? -10 : 0;

  return gapScore + evidenceAdjustment + requirementAdjustment;
}

/**
 * Return skills with gap > 0 ranked deterministically by priority score, gap, evidence, and name.
 */
export function rankSkillGaps(skills: SkillItem[], activeRole?: DecodedRole): SkillItem[] {
  return skills
    .filter((s) => s.gap > 0)
    .sort((a, b) => {
      const scoreDiff =
        computeSkillGapPriorityScore(b, activeRole) -
        computeSkillGapPriorityScore(a, activeRole);
      if (scoreDiff !== 0) return scoreDiff;
      if (b.gap !== a.gap) return b.gap - a.gap;
      if (a.verifiedEvidenceCount !== b.verifiedEvidenceCount) {
        return a.verifiedEvidenceCount - b.verifiedEvidenceCount;
      }
      return a.name.localeCompare(b.name);
    });
}
