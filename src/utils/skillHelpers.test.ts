import { describe, expect, it } from 'vitest';
import {
  calculateAverageFulfillmentPercent,
  calculatePriority,
  calculateSkillFulfillmentRatio,
  migrateProofSkillLinks,
  normalizeSkillName,
  rankSkillGaps,
  recomputeEvidenceCounts,
  resolveSkillRequirementPriority,
} from './skillHelpers';
import { decodeJobDescription } from '../services/jobDecoderEngine';
import { makeProof, makeSkill } from '../test/fixtures';

describe('skillHelpers', () => {
  describe('calculatePriority', () => {
    it('classifies gaps >= 2 as Critical', () => {
      expect(calculatePriority(2)).toBe('Critical');
      expect(calculatePriority(3)).toBe('Critical');
      expect(calculatePriority(5)).toBe('Critical');
    });

    it('classifies gap === 1 as Moderate', () => {
      expect(calculatePriority(1)).toBe('Moderate');
    });

    it('classifies gap === 0 as Aligned', () => {
      expect(calculatePriority(0)).toBe('Aligned');
    });

    it('classifies negative gaps as Strength', () => {
      expect(calculatePriority(-1)).toBe('Strength');
      expect(calculatePriority(-3)).toBe('Strength');
    });
  });

  describe('recomputeEvidenceCounts', () => {
    it('sets verifiedEvidenceCount to 0 when there are no proofs', () => {
      const skills = [
        makeSkill({ id: 's1', name: 'PyTorch', verifiedEvidenceCount: 3 }),
        makeSkill({ id: 's2', name: 'Docker', verifiedEvidenceCount: 1 }),
      ];

      const updated = recomputeEvidenceCounts(skills, []);

      expect(updated.map((s) => s.verifiedEvidenceCount)).toEqual([0, 0]);
      // Does not mutate original array items
      expect(skills[0].verifiedEvidenceCount).toBe(3);
    });

    it('counts one proof linked to one skill', () => {
      const skills = [makeSkill({ id: 's1', name: 'Transformers & Attention Mechanisms' })];
      const proofs = [
        makeProof({ id: 'p1', skillsLinked: ['Transformers & Attention Mechanisms'] }),
      ];

      const updated = recomputeEvidenceCounts(skills, proofs);

      expect(updated[0].verifiedEvidenceCount).toBe(1);
    });

    it('counts multiple proofs linked to the same skill', () => {
      const skills = [makeSkill({ id: 's1', name: 'LLM Fine-Tuning & RAG Pipelines' })];
      const proofs = [
        makeProof({ id: 'p1', title: 'Research AI', skillsLinked: ['LLM Fine-Tuning & RAG Pipelines'] }),
        makeProof({ id: 'p2', title: 'MEMOIR', skillsLinked: ['LLM Fine-Tuning & RAG Pipelines'] }),
        makeProof({ id: 'p3', title: 'Eval Suite', skillsLinked: ['LLM Fine-Tuning & RAG Pipelines'] }),
      ];

      const updated = recomputeEvidenceCounts(skills, proofs);

      expect(updated[0].verifiedEvidenceCount).toBe(3);
    });

    it('matches skill names case-insensitively', () => {
      const skills = [makeSkill({ id: 's1', name: 'PyTorch & Autograd Internals' })];
      const proofs = [
        makeProof({ id: 'p1', skillsLinked: ['pytorch & autograd internals'] }),
        makeProof({ id: 'p2', skillsLinked: ['PYTORCH & AUTOGRAD INTERNALS'] }),
      ];

      const updated = recomputeEvidenceCounts(skills, proofs);

      expect(updated[0].verifiedEvidenceCount).toBe(2);
    });

    it('leaves unlinked skills at 0 when proofs only reference other skills', () => {
      const skills = [
        makeSkill({ id: 's1', name: 'CUDA & ONNX' }),
        makeSkill({ id: 's2', name: 'Docker' }),
      ];
      const proofs = [makeProof({ id: 'p1', skillsLinked: ['Docker'] })];

      const updated = recomputeEvidenceCounts(skills, proofs);

      expect(updated[0].verifiedEvidenceCount).toBe(0);
      expect(updated[1].verifiedEvidenceCount).toBe(1);
    });

    it('recomputes counts accurately across multiple skills and multi-skill proofs', () => {
      const skills = [
        makeSkill({ id: 's1', name: 'Python' }),
        makeSkill({ id: 's2', name: 'FastAPI' }),
        makeSkill({ id: 's3', name: 'Docker' }),
        makeSkill({ id: 's4', name: 'CUDA' }),
      ];
      const proofs = [
        makeProof({ id: 'p1', skillsLinked: ['Python', 'FastAPI', 'Docker'] }),
        makeProof({ id: 'p2', skillsLinked: ['python', 'FastAPI'] }),
        makeProof({ id: 'p3', skillsLinked: ['Unlisted Skill'] }),
      ];

      const updated = recomputeEvidenceCounts(skills, proofs);

      expect(updated.map((s) => ({ id: s.id, count: s.verifiedEvidenceCount }))).toEqual([
        { id: 's1', count: 2 },
        { id: 's2', count: 2 },
        { id: 's3', count: 1 },
        { id: 's4', count: 0 },
      ]);
    });

    it('matches skill names regardless of surrounding or repeated whitespace', () => {
      const skills = [makeSkill({ id: 's1', name: 'Vision   Transformers (ViT)' })];
      const proofs = [makeProof({ id: 'p1', skillsLinked: ['  vision transformers (vit)  '] })];

      const updated = recomputeEvidenceCounts(skills, proofs);

      expect(normalizeSkillName('  Vision   Transformers  ')).toBe('vision transformers');
      expect(updated[0].verifiedEvidenceCount).toBe(1);
    });
  });

  describe('zero-target fulfillment calculations', () => {
    it('treats targetLevel === 0 and currentLevel >= 0 as 100% fulfilled without NaN', () => {
      expect(calculateSkillFulfillmentRatio(0, 0)).toBe(1);
      expect(calculateSkillFulfillmentRatio(3, 0)).toBe(1);
      expect(calculateSkillFulfillmentRatio(2, 4)).toBe(0.5);
      expect(calculateSkillFulfillmentRatio(5, 3)).toBe(1);
    });

    it('computes average matrix fulfillment accurately when zero-target skills are present', () => {
      expect(calculateAverageFulfillmentPercent([])).toBe(0);

      const onlyZeroTarget = [makeSkill({ id: 'z1', currentLevel: 0, targetLevel: 0, gap: 0 })];
      expect(calculateAverageFulfillmentPercent(onlyZeroTarget)).toBe(100);

      const mixed = [
        makeSkill({ id: 's1', currentLevel: 2, targetLevel: 4 }),
        makeSkill({ id: 'z1', currentLevel: 0, targetLevel: 0, gap: 0 }),
      ];
      // (2 + 1) / (4 + 1) = 60%
      expect(calculateAverageFulfillmentPercent(mixed)).toBe(60);
    });
  });

  describe('migrateProofSkillLinks', () => {
    it('renames matching proof links case-insensitively while preserving unrelated links', () => {
      const proofs = [
        makeProof({
          id: 'p1',
          skillsLinked: ['vision transformers', 'PyTorch & Autograd Internals'],
        }),
        makeProof({
          id: 'p2',
          skillsLinked: ['Docker & Containerized ML Workflows'],
        }),
      ];

      const migrated = migrateProofSkillLinks(proofs, 'Vision Transformers', 'ViT & Multimodal AI');

      expect(migrated[0].skillsLinked).toEqual([
        'ViT & Multimodal AI',
        'PyTorch & Autograd Internals',
      ]);
      expect(migrated[1].skillsLinked).toEqual(['Docker & Containerized ML Workflows']);
    });

    it('deduplicates proof links if the target skill name was already linked', () => {
      const proofs = [
        makeProof({
          id: 'p1',
          skillsLinked: ['PyTorch', 'pytorch internals'],
        }),
      ];

      const migrated = migrateProofSkillLinks(proofs, 'PyTorch', 'PyTorch Internals');

      expect(migrated[0].skillsLinked).toEqual(['PyTorch Internals']);
    });
  });

  describe('rankSkillGaps & requirement priority', () => {
    it('does not invent requirement priority for manual skills without roleRequirement or activeRole match', () => {
      const manual = makeSkill({ id: 'm1', name: 'Custom Rust Kernels' });
      const role = decodeJobDescription('ML', 'Lab', 'Junior', 'Requires PyTorch.', []);

      expect(resolveSkillRequirementPriority(manual, role)).toBeUndefined();
    });

    it('prioritizes required unbacked skills over preferred or well-evidenced larger gaps', () => {
      const requiredUnbacked = makeSkill({
        id: 'req-unbacked',
        name: 'PyTorch & Autograd Internals',
        currentLevel: 2,
        targetLevel: 4,
        gap: 2,
        verifiedEvidenceCount: 0,
        roleRequirement: 'required',
      });
      const preferredLargerGap = makeSkill({
        id: 'pref-large',
        name: 'GPU Acceleration, Quantization & ONNX',
        currentLevel: 1,
        targetLevel: 4,
        gap: 3,
        verifiedEvidenceCount: 0,
        roleRequirement: 'preferred',
      });
      const requiredWellEvidenced = makeSkill({
        id: 'req-evidenced',
        name: 'Transformers & Attention Mechanisms',
        currentLevel: 1,
        targetLevel: 4,
        gap: 3,
        verifiedEvidenceCount: 3,
        roleRequirement: 'required',
      });

      const ranked = rankSkillGaps([preferredLargerGap, requiredWellEvidenced, requiredUnbacked]);

      expect(ranked.map((s) => s.id)).toEqual([
        'req-unbacked',
        'req-evidenced',
        'pref-large',
      ]);
    });
  });
});
