import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider, useApp } from './AppContext';
import { defaultState } from '../data/initialData';
import { decodeJobDescription } from '../services/jobDecoderEngine';

const STORAGE_KEY = 'signal_app_state_v2';

function createLocalStorageMock() {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => (key in store ? store[key] : null)),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
}

const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AppProvider>{children}</AppProvider>
);

describe('AppContext integration', () => {
  let storageMock: ReturnType<typeof createLocalStorageMock>;

  beforeEach(() => {
    storageMock = createLocalStorageMock();
    Object.defineProperty(window, 'localStorage', {
      value: storageMock,
      configurable: true,
    });
  });

  it('hydrates state from valid stored localStorage data', () => {
    const customState = {
      ...defaultState,
      profile: {
        ...defaultState.profile,
        name: 'Avery Chen',
        targetRole: 'ML Systems Engineer',
      },
      skills: [
        {
          ...defaultState.skills[0],
          id: 'custom-skill-1',
          name: 'Custom ML Systems',
          currentLevel: 3,
          targetLevel: 5,
          gap: 2,
          priority: 'Critical' as const,
        },
      ],
    };

    storageMock.setItem(STORAGE_KEY, JSON.stringify(customState));

    const { result } = renderHook(() => useApp(), { wrapper });

    expect(result.current.state.profile.name).toBe('Avery Chen');
    expect(result.current.state.profile.targetRole).toBe('ML Systems Engineer');
    expect(result.current.state.skills).toHaveLength(1);
    expect(result.current.state.skills[0].name).toBe('Custom ML Systems');
  });

  it('falls back to defaultState when localStorage contains malformed JSON or invalid shape', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    storageMock.setItem(STORAGE_KEY, '{not-valid-json');
    const { result: malformedResult } = renderHook(() => useApp(), { wrapper });
    expect(malformedResult.current.state.profile.name).toBe(defaultState.profile.name);
    expect(malformedResult.current.state.skills.length).toBe(defaultState.skills.length);
    expect(warnSpy).toHaveBeenCalled();

    storageMock.clear();
    storageMock.setItem(STORAGE_KEY, JSON.stringify({ profile: {}, skills: 'invalid' }));
    const { result: invalidShapeResult } = renderHook(() => useApp(), { wrapper });
    expect(invalidShapeResult.current.state.skills.length).toBe(defaultState.skills.length);
  });

  it('persists state changes to localStorage after context updates', () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    act(() => {
      result.current.updateProfile({ targetRole: 'Research Scientist' });
    });

    const savedRaw = storageMock.getItem(STORAGE_KEY);
    expect(savedRaw).not.toBeNull();
    const saved = JSON.parse(savedRaw as string);
    expect(saved.profile.targetRole).toBe('Research Scientist');
  });

  it('synchronizes skill verifiedEvidenceCount when Proof Vault items are added or deleted', () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    const targetSkillName = 'GPU Acceleration, Quantization & ONNX';
    const initialSkill = result.current.state.skills.find((s) => s.name === targetSkillName);
    expect(initialSkill?.verifiedEvidenceCount).toBe(0);

    act(() => {
      result.current.addProofItem({
        title: 'ONNX INT8 Benchmark',
        type: 'Project',
        description: 'Quantized ViT model exported to ONNX Runtime.',
        completionDate: '2026-06-01',
        skillsLinked: [targetSkillName.toLowerCase()],
        status: 'completed',
        featured: false,
      });
    });

    const afterAddSkill = result.current.state.skills.find((s) => s.name === targetSkillName);
    expect(afterAddSkill?.verifiedEvidenceCount).toBe(1);

    const addedProofId = result.current.state.proofs[0].id;
    act(() => {
      result.current.deleteProofItem(addedProofId);
    });

    const afterDeleteSkill = result.current.state.skills.find((s) => s.name === targetSkillName);
    expect(afterDeleteSkill?.verifiedEvidenceCount).toBe(0);
  });

  it('supports JSON export and import round-trip while rejecting invalid JSON', () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    act(() => {
      result.current.updateProfile({ name: 'Jordan Patel', weeklyHoursCommitment: 22 });
    });

    const exportedJson = result.current.exportStateJson();
    expect(JSON.parse(exportedJson).profile.name).toBe('Jordan Patel');

    act(() => {
      result.current.resetToDefaults();
    });
    expect(result.current.state.profile.name).toBe(defaultState.profile.name);

    let importSuccess = false;
    act(() => {
      importSuccess = result.current.importStateJson(exportedJson);
    });
    expect(importSuccess).toBe(true);
    expect(result.current.state.profile.name).toBe('Jordan Patel');
    expect(result.current.state.profile.weeklyHoursCommitment).toBe(22);

    let invalidResult = true;
    act(() => {
      invalidResult = result.current.importStateJson('{broken');
    });
    expect(invalidResult).toBe(false);
    // Preserves previous valid state
    expect(result.current.state.profile.name).toBe('Jordan Patel');
  });

  it('updates derived sprint metrics and persists when toggling sprint tasks', () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    const activePhase = result.current.activeSprint?.phases.find((p) =>
      p.tasks.some((t) => !t.completed)
    );
    const pendingTask = activePhase?.tasks.find((t) => !t.completed);
    expect(activePhase).toBeDefined();
    expect(pendingTask).toBeDefined();

    const beforeHours = result.current.totalSprintHoursCompleted;

    act(() => {
      result.current.toggleTask(activePhase!.id, pendingTask!.id);
    });

    expect(result.current.totalSprintHoursCompleted).toBe(
      beforeHours + pendingTask!.estimatedHours
    );
    const saved = JSON.parse(storageMock.getItem(STORAGE_KEY) as string);
    const savedSprint = saved.sprints.find(
      (s: { id: string }) => s.id === result.current.activeSprint?.id
    );
    const persistedTask = savedSprint.phases
      .find((p: { id: string }) => p.id === activePhase!.id)
      .tasks.find((t: { id: string }) => t.id === pendingTask!.id);
    expect(persistedTask.completed).toBe(true);
  });

  it('syncs missing decoded role requirements into Skill Matrix and updates overlap', () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    let decodedRoleId = '';
    act(() => {
      const decoded = result.current.decodeRole({
        title: 'Platform ML Engineer',
        company: 'Cloud AI',
        seniority: 'Junior',
        text: 'Requires Kubernetes, TensorFlow, and AWS SageMaker deployment experience.',
      });
      decodedRoleId = decoded.id;
    });

    const decodedBeforeSync = result.current.state.decodedRoles.find((r) => r.id === decodedRoleId);
    expect(decodedBeforeSync?.localComparison.untrackedSkills.length).toBeGreaterThan(0);

    const skillCountBefore = result.current.state.skills.length;
    act(() => {
      result.current.syncSkillsFromRole(decodedBeforeSync!);
    });

    expect(result.current.state.skills.length).toBeGreaterThan(skillCountBefore);
    const decodedAfterSync = result.current.state.decodedRoles.find((r) => r.id === decodedRoleId);
    expect(decodedAfterSync?.localComparison.untrackedSkills).toEqual([]);
  });

  it('classifies currentLevel > targetLevel consistently as Strength in both addSkill and updateSkill', () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    let added = false;
    act(() => {
      added = result.current.addSkill({
        name: 'Distributed Training',
        category: 'MLOps & Infrastructure',
        currentLevel: 5,
        targetLevel: 3,
      });
    });

    expect(added).toBe(true);
    const created = result.current.state.skills.find((s) => s.name === 'Distributed Training');
    expect(created?.priority).toBe('Strength');
    expect(created?.gap).toBe(0);

    const existing = result.current.state.skills.find(
      (s) => s.name === 'Deep Learning & Optimization Foundations'
    )!;
    act(() => {
      result.current.updateSkill(existing.id, { currentLevel: 5, targetLevel: 3 });
    });

    const updated = result.current.state.skills.find((s) => s.id === existing.id);
    expect(updated?.priority).toBe('Strength');
    expect(updated?.gap).toBe(0);
  });

  it('syncs existing Proof Vault evidence immediately during syncSkillsFromRole', () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    act(() => {
      result.current.addProofItem({
        title: 'Kubeflow Cluster Setup',
        type: 'Project',
        description: 'Automated Kubernetes training jobs.',
        completionDate: '2026-06-01',
        skillsLinked: ['docker & containerized ml workflows'],
        status: 'completed',
        featured: false,
      });
    });

    // Remove Docker skill so syncSkillsFromRole adds it fresh, and decode a role with both Kubernetes (Docker) and TensorFlow (no proof)
    const dockerSkill = result.current.state.skills.find(
      (s) => s.name === 'Docker & Containerized ML Workflows'
    )!;
    act(() => {
      result.current.deleteSkill(dockerSkill.id);
    });

    const role = decodeJobDescription(
      'ML Infra',
      'Cloud',
      'Junior',
      'Requires Docker containers.\nPreferred: Familiarity with TensorFlow.',
      result.current.state.skills
    );

    act(() => {
      result.current.syncSkillsFromRole(role);
    });

    const syncedDocker = result.current.state.skills.find(
      (s) => s.name === 'Docker & Containerized ML Workflows'
    );
    const syncedTf = result.current.state.skills.find(
      (s) => s.name === 'TensorFlow / JAX Modeling'
    );

    expect(syncedDocker?.verifiedEvidenceCount).toBe(2); // initial proof + newly added proof
    expect(syncedDocker?.roleRequirement).toBe('required');
    expect(syncedTf?.verifiedEvidenceCount).toBe(0);
    expect(syncedTf?.roleRequirement).toBe('preferred');
  });

  it('prevents duplicate skill names (case- and whitespace-insensitive) and migrates proof links on rename', () => {
    const { result } = renderHook(() => useApp(), { wrapper });
    const initialCount = result.current.state.skills.length;

    let duplicateAdded = true;
    act(() => {
      duplicateAdded = result.current.addSkill({
        name: '  pytorch  &  autograd internals ',
        category: 'Deep Learning & Architectures',
        currentLevel: 3,
        targetLevel: 4,
      });
    });

    expect(duplicateAdded).toBe(false);
    expect(result.current.state.skills).toHaveLength(initialCount);
    expect(result.current.toast?.type).toBe('error');

    const vitSkill = result.current.state.skills.find(
      (s) => s.name === 'Vision Transformers (ViT) & Multimodal AI'
    )!;
    expect(vitSkill.verifiedEvidenceCount).toBe(1);

    // Renaming to another existing skill should fail cleanly
    let duplicateRename = true;
    act(() => {
      duplicateRename = result.current.updateSkill(vitSkill.id, {
        name: '  PYTORCH & AUTOGRAD INTERNALS ',
      });
    });
    expect(duplicateRename).toBe(false);
    expect(result.current.state.skills.find((s) => s.id === vitSkill.id)?.name).toBe(
      'Vision Transformers (ViT) & Multimodal AI'
    );

    // Valid rename preserves ID, updates Proof Vault links, preserves unrelated links, and keeps evidence count
    let validRename = false;
    act(() => {
      validRename = result.current.updateSkill(vitSkill.id, {
        name: 'ViT & Multimodal Systems',
      });
    });

    expect(validRename).toBe(true);
    const renamedSkill = result.current.state.skills.find((s) => s.id === vitSkill.id)!;
    expect(renamedSkill.name).toBe('ViT & Multimodal Systems');
    expect(renamedSkill.verifiedEvidenceCount).toBe(1);

    const vitProof = result.current.state.proofs.find((p) => p.id === 'proof-vit-scratch');
    expect(vitProof?.skillsLinked).toContain('ViT & Multimodal Systems');
    expect(vitProof?.skillsLinked).not.toContain('Vision Transformers (ViT) & Multimodal AI');
    expect(vitProof?.skillsLinked).toContain('PyTorch & Autograd Internals');
  });

  it('computes 100% fulfillment for zero-target skills without NaN', () => {
    const zeroTargetState = {
      ...defaultState,
      skills: [
        {
          ...defaultState.skills[0],
          id: 'zero-only',
          name: 'Optional Baseline',
          currentLevel: 0,
          targetLevel: 0,
          gap: 0,
          priority: 'Aligned' as const,
        },
      ],
    };

    storageMock.setItem(STORAGE_KEY, JSON.stringify(zeroTargetState));
    const { result } = renderHook(() => useApp(), { wrapper });

    expect(result.current.avgSkillFulfillmentPercent).toBe(100);
    expect(result.current.skillsCoveragePercent).toBe(100);
    expect(Number.isNaN(result.current.avgSkillFulfillmentPercent)).toBe(false);
  });
});
