import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider, useApp } from './AppContext';
import { defaultState } from '../data/initialData';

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
});
