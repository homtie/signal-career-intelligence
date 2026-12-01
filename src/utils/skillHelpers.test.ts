import { describe, expect, it } from 'vitest';
import { calculatePriority, recomputeEvidenceCounts } from './skillHelpers';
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
  });
});
