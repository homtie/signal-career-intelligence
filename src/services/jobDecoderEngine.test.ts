import { describe, expect, it } from 'vitest';
import { decodeJobDescription, recomputeRoleOverlap } from './jobDecoderEngine';
import { makeSkill } from '../test/fixtures';

const SAMPLE_AI_JD = `We are looking for an AI Engineer to build and evaluate production LLM and computer vision systems.

Responsibilities:
- Design, train, and evaluate Vision Transformers (ViT) and CNN architectures in PyTorch.
- Develop retrieval-augmented generation (RAG) pipelines using FAISS vector search and FastAPI model serving.
- Containerize inference services with Docker and run systematic ablation benchmarks across datasets.

Requirements:
- Pursuing or completed a B.S. or M.S. in Computer Science, AI, or a related engineering discipline.
- Strong foundation in Python, NumPy, linear algebra, and deep learning optimization.
- Experience with cross-functional team collaboration and clear technical documentation.
- Preferred: Familiarity with CUDA profiling, quantization, and ONNX export for low-latency GPU inference.`;

describe('jobDecoderEngine', () => {
  describe('decodeJobDescription', () => {
    it('extracts known technical skills across domains from realistic JD text', () => {
      const result = decodeJobDescription(
        'AI Engineer',
        'Applied AI Lab',
        'Entry / New Grad',
        SAMPLE_AI_JD,
        []
      );

      const skillNames = result.technicalSkills.map((s) => s.name);

      expect(result.title).toBe('AI Engineer');
      expect(result.company).toBe('Applied AI Lab');
      expect(result.targetSeniority).toBe('Entry / New Grad');
      expect(result.decodedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(skillNames).toEqual(
        expect.arrayContaining([
          'PyTorch & Autograd Internals',
          'Deep Learning & Optimization Foundations',
          'LLM Fine-Tuning & RAG Pipelines',
          'Convolutional Neural Networks (CNNs)',
          'Vision Transformers (ViT) & Multimodal AI',
          'Python, NumPy & Scientific Computing',
          'Model Serving & Inference APIs (FastAPI / gRPC)',
          'Docker & Containerized ML Workflows',
          'GPU Acceleration, Quantization & ONNX',
          'Vector Search & Retrieval Systems (FAISS / pgvector)',
        ])
      );
      expect(result.keywords).toEqual(
        expect.arrayContaining(['PyTorch', 'FastAPI', 'Docker', 'FAISS', 'CUDA', 'ONNX'])
      );
    });

    it('handles empty and whitespace-only job descriptions gracefully', () => {
      const result = decodeJobDescription('Blank Role', 'Test Co', 'Junior', '   \n\t  ', []);

      expect(result.technicalSkills).toEqual([]);
      expect(result.softSkills).toEqual([]);
      expect(result.qualifications).toEqual([]);
      expect(result.responsibilities).toEqual([]);
      expect(result.keywords).toEqual([]);
      expect(result.overlapPercent).toBe(0);
      expect(result.localComparison.matchedSkills).toEqual([]);
      expect(result.localComparison.skillsToGrow).toEqual([]);
      expect(result.localComparison.untrackedSkills).toEqual([]);
    });

    it('detects soft skill cues from production, evaluation, collaboration, and ownership phrasing', () => {
      const jd = `
        Collaborate with cross-functional team members to deploy models into production.
        Run rigorous ablation evaluation benchmarks, maintain clear technical writing documentation,
        and take end-to-end ownership of iterative debugging.
      `;

      const result = decodeJobDescription('ML Engineer', 'Core AI', 'Mid-Level', jd, []);

      expect(result.softSkills).toEqual(
        expect.arrayContaining([
          'Research-to-Production Translation',
          'Experimental Rigor & Ablation Analysis',
          'Cross-Functional Collaboration',
          'Clear Technical Writing & Documentation',
          'Ownership & Iterative Debugging',
        ])
      );
    });

    it('classifies extracted skills as required or preferred based on matched sentence cues', () => {
      const jd = `
        Build scalable deep learning pipelines using PyTorch in production.
        Preferred: Familiarity with CUDA optimization and TensorRT quantization is a bonus.
      `;

      const result = decodeJobDescription('ML Engineer', 'Vision Co', 'Junior', jd, []);
      const byName = new Map(result.technicalSkills.map((s) => [s.name, s]));

      expect(byName.get('PyTorch & Autograd Internals')?.priority).toBe('required');
      expect(byName.get('GPU Acceleration, Quantization & ONNX')?.priority).toBe('preferred');
    });

    it('extracts qualifications and responsibilities while respecting length and item limits', () => {
      const jd = `
        Pursuing a bachelor degree in Computer Science with strong foundation in machine learning.
        Proficiency in Python and PyTorch for reproducible training experiments.
        Experience with distributed model training and inference profiling.
        Design modular training pipelines for multimodal transformer architectures.
        Implement low-latency serving endpoints with automated regression benchmarks.
        Optimize memory usage and evaluate quantization tradeoffs across test splits.
        Short line.
      `;

      const result = decodeJobDescription('AI Resident', 'Lab', 'Intern / Student', jd, []);

      expect(result.qualifications.length).toBeGreaterThanOrEqual(2);
      expect(result.qualifications.length).toBeLessThanOrEqual(5);
      expect(result.responsibilities.length).toBeGreaterThanOrEqual(2);
      expect(result.responsibilities.length).toBeLessThanOrEqual(5);
      expect(result.qualifications.some((q) => q.includes('bachelor'))).toBe(true);
      expect(result.responsibilities.some((r) => r.includes('Design modular training'))).toBe(true);
      expect(result.qualifications.concat(result.responsibilities)).not.toContain('Short line.');
    });

    it('computes overlapPercent across matched, growing, and untracked skills', () => {
      const jd = `
        Build PyTorch models, deploy FastAPI model serving APIs, and package containers with Docker.
      `;
      const userSkills = [
        makeSkill({
          id: 's1',
          name: 'PyTorch & Autograd Internals',
          currentLevel: 4,
          targetLevel: 4,
        }),
        makeSkill({
          id: 's2',
          name: 'Model Serving & Inference APIs (FastAPI / gRPC)',
          currentLevel: 2,
          targetLevel: 4,
        }),
        // Docker intentionally omitted -> untracked
      ];

      const result = decodeJobDescription('ML Systems', 'Infra', 'Junior', jd, userSkills);

      expect(result.localComparison.matchedSkills).toEqual(['PyTorch & Autograd Internals']);
      expect(result.localComparison.skillsToGrow).toEqual([
        'Model Serving & Inference APIs (FastAPI / gRPC)',
      ]);
      expect(result.localComparison.untrackedSkills).toEqual([
        'Docker & Containerized ML Workflows',
      ]);
      // (1 matched + 0.5 * 1 growing) / 3 extracted = 50%
      expect(result.overlapPercent).toBe(50);
    });
  });

  describe('recomputeRoleOverlap', () => {
    it('returns 0% overlap and all extracted skills as untracked when skill matrix is empty', () => {
      const decoded = decodeJobDescription(
        'CV Engineer',
        'Lab',
        'Junior',
        'Train CNNs in PyTorch and deploy with Docker.',
        []
      );

      expect(decoded.overlapPercent).toBe(0);
      expect(decoded.localComparison.matchedSkills).toEqual([]);
      expect(decoded.localComparison.skillsToGrow).toEqual([]);
      expect(decoded.localComparison.untrackedSkills.length).toBe(decoded.technicalSkills.length);
    });

    it('returns 0% overlap when a decoded role has no extracted technical skills', () => {
      const emptyRole = decodeJobDescription('Generalist', 'Lab', 'Junior', '', [
        makeSkill({ name: 'PyTorch & Autograd Internals', currentLevel: 5, targetLevel: 5 }),
      ]);

      const recomputed = recomputeRoleOverlap(emptyRole, [
        makeSkill({ name: 'PyTorch & Autograd Internals', currentLevel: 5, targetLevel: 5 }),
      ]);

      expect(recomputed.overlapPercent).toBe(0);
      expect(recomputed.localComparison.matchedSkills).toEqual([]);
      expect(recomputed.localComparison.skillsToGrow).toEqual([]);
      expect(recomputed.localComparison.untrackedSkills).toEqual([]);
    });

    it('returns 0% overlap when no matrix skills match and 100% when all match at target', () => {
      const baseRole = decodeJobDescription(
        'MLOps',
        'Platform',
        'Mid-Level',
        'Manage Docker containers and PyTorch training runs.',
        []
      );

      const zeroOverlap = recomputeRoleOverlap(baseRole, [
        makeSkill({
          id: 'unrelated',
          name: 'SQL & Relational Modeling',
          category: 'Data & Algorithms',
          currentLevel: 5,
          targetLevel: 5,
        }),
      ]);
      expect(zeroOverlap.overlapPercent).toBe(0);
      expect(zeroOverlap.localComparison.matchedSkills).toEqual([]);
      expect(zeroOverlap.localComparison.untrackedSkills).toEqual([
        'PyTorch & Autograd Internals',
        'Docker & Containerized ML Workflows',
      ]);

      const fullOverlap = recomputeRoleOverlap(baseRole, [
        makeSkill({
          id: 'pt',
          name: 'PyTorch & Autograd Internals',
          currentLevel: 4,
          targetLevel: 4,
        }),
        makeSkill({
          id: 'dk',
          name: 'Docker & Containerized ML Workflows',
          currentLevel: 4,
          targetLevel: 5, // currentLevel >= 4 still counts as matched per current engine logic
        }),
      ]);
      expect(fullOverlap.overlapPercent).toBe(100);
      expect(fullOverlap.localComparison.matchedSkills).toEqual([
        'PyTorch & Autograd Internals',
        'Docker & Containerized ML Workflows',
      ]);
      expect(fullOverlap.localComparison.skillsToGrow).toEqual([]);
      expect(fullOverlap.localComparison.untrackedSkills).toEqual([]);
    });

    it('gives required skills higher weight than preferred skills in overlapPercent and comparison order', () => {
      const jd = `
        Build scalable models in PyTorch.
        Preferred: Familiarity with CUDA profiling and ONNX export.
      `;

      const onlyRequiredMatched = decodeJobDescription('ML Engineer', 'Lab', 'Junior', jd, [
        makeSkill({
          id: 'pt',
          name: 'PyTorch & Autograd Internals',
          currentLevel: 4,
          targetLevel: 4,
        }),
      ]);

      const onlyPreferredMatched = decodeJobDescription('ML Engineer', 'Lab', 'Junior', jd, [
        makeSkill({
          id: 'gpu',
          name: 'GPU Acceleration, Quantization & ONNX',
          currentLevel: 4,
          targetLevel: 4,
        }),
      ]);

      // Required weight = 1, Preferred weight = 0.5 -> 1 / 1.5 = 67% vs 0.5 / 1.5 = 33%
      expect(onlyRequiredMatched.overlapPercent).toBe(67);
      expect(onlyPreferredMatched.overlapPercent).toBe(33);
      expect(onlyRequiredMatched.overlapPercent).toBeGreaterThan(onlyPreferredMatched.overlapPercent);

      const noneMatched = decodeJobDescription('ML Engineer', 'Lab', 'Junior', jd, []);
      expect(noneMatched.localComparison.untrackedSkills).toEqual([
        'PyTorch & Autograd Internals',
        'GPU Acceleration, Quantization & ONNX',
      ]);
    });
  });
});
