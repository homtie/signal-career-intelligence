import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  ActivityLogEntry,
  AppState,
  DecodedRole,
  InterviewQuestion,
  NavPage,
  PracticeSession,
  ProofItem,
  SkillCategory,
  SkillItem,
  SprintPlan,
  SprintTask,
  UserProfile,
} from '../types';
import { defaultState } from '../data/initialData';
import { decodeJobDescription as runJobDecoderEngine, recomputeRoleOverlap } from '../services/jobDecoderEngine';
import {
  calculateAverageFulfillmentPercent,
  calculatePriority,
  cleanSkillName,
  migrateProofSkillLinks,
  normalizeSkillName,
  recomputeEvidenceCounts,
} from '../utils/skillHelpers';

const STORAGE_KEY = 'signal_app_state_v2';

interface ToastState {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextType {
  state: AppState;
  currentPage: NavPage;
  setCurrentPage: (page: NavPage) => void;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  toast: ToastState | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;

  // Profile
  updateProfile: (updates: Partial<UserProfile>) => void;

  // Skills
  addSkill: (skill: {
    name: string;
    category: SkillCategory;
    currentLevel: number;
    targetLevel: number;
    suggestedAction?: string;
    notes?: string;
  }) => boolean;
  updateSkill: (id: string, updates: Partial<SkillItem>) => boolean;
  deleteSkill: (id: string) => void;
  syncSkillsFromRole: (role: DecodedRole) => void;

  // Role Decoder
  decodeRole: (data: {
    title: string;
    company: string;
    seniority: 'Intern / Student' | 'Entry / New Grad' | 'Junior' | 'Mid-Level' | 'Senior';
    text: string;
  }) => DecodedRole;
  updateDecodedRole: (id: string, updates: Partial<DecodedRole>) => void;
  deleteDecodedRole: (id: string) => void;
  setCurrentRoleId: (id: string | null) => void;

  // Sprints
  createSprintPlan: (plan: SprintPlan) => void;
  setActiveSprintId: (id: string) => void;
  toggleTask: (phaseId: string, taskId: string) => void;
  addTaskToPhase: (phaseId: string, task: Omit<SprintTask, 'id' | 'completed'>) => void;
  updateTask: (phaseId: string, taskId: string, updates: Partial<SprintTask>) => void;
  deleteTask: (phaseId: string, taskId: string) => void;
  deleteSprint: (sprintId: string) => void;

  // Proof Vault
  addProofItem: (proof: Omit<ProofItem, 'id'>) => void;
  updateProofItem: (id: string, updates: Partial<ProofItem>) => void;
  deleteProofItem: (id: string) => void;

  // Interview Lab
  addQuestion: (question: Omit<InterviewQuestion, 'id' | 'practiceHistory'>) => void;
  updateQuestion: (id: string, updates: Partial<InterviewQuestion>) => void;
  deleteQuestion: (id: string) => void;
  logPracticeSession: (questionId: string, session: Omit<PracticeSession, 'id'>) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  // Persistence & Reset
  resetToDefaults: () => void;
  exportStateJson: () => string;
  importStateJson: (jsonString: string) => boolean;

  // Derived Real Metrics (100% computed from actual user state)
  activeSprint: SprintPlan | undefined;
  currentRole: DecodedRole | undefined;
  skillsCoveragePercent: number;
  avgSkillFulfillmentPercent: number;
  criticalGapsCount: number;
  evidenceBackedSkillsCount: number;
  sprintCompletionPercent: number;
  totalSprintHoursCompleted: number;
  totalSprintHoursPlanned: number;
  masteredQuestionsCount: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profile && Array.isArray(parsed.skills) && Array.isArray(parsed.decodedRoles)) {
          return {
            ...defaultState,
            ...parsed,
            activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : defaultState.activityLog,
          };
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved state from localStorage, falling back to defaults', e);
    }
    return defaultState;
  });

  const [currentPage, setCurrentPage] = useState<NavPage>('dashboard');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(() => !state.profile.onboardingCompleted);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
    }
  }, [state]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = Date.now().toString();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  };

  const appendActivity = (
    prevLog: ActivityLogEntry[],
    entry: Omit<ActivityLogEntry, 'id' | 'date'>
  ): ActivityLogEntry[] => {
    const newEntry: ActivityLogEntry = {
      ...entry,
      id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      date: new Date().toISOString().split('T')[0],
    };
    return [newEntry, ...prevLog].slice(0, 60);
  };

  // --- Profile ---
  const updateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
    showToast('Profile saved', 'success');
  };

  // --- Skills ---
  const addSkill = (skill: {
    name: string;
    category: SkillCategory;
    currentLevel: number;
    targetLevel: number;
    suggestedAction?: string;
    notes?: string;
  }): boolean => {
    const cleanedName = cleanSkillName(skill.name);
    if (!cleanedName) {
      showToast('Skill name cannot be empty', 'error');
      return false;
    }

    const normName = normalizeSkillName(cleanedName);
    if (state.skills.some((s) => normalizeSkillName(s.name) === normName)) {
      showToast(`"${cleanedName}" already exists in your Skill Matrix`, 'error');
      return false;
    }

    const today = new Date().toISOString().split('T')[0];
    const currentLevel = Math.min(5, Math.max(0, skill.currentLevel));
    const targetLevel = Math.min(5, Math.max(0, skill.targetLevel));
    const rawGap = targetLevel - currentLevel;
    const gap = Math.max(0, rawGap);
    const newSkill: SkillItem = {
      id: `skill-${Date.now().toString(36)}`,
      name: cleanedName,
      category: skill.category,
      currentLevel,
      targetLevel,
      gap,
      priority: calculatePriority(rawGap),
      verifiedEvidenceCount: 0,
      suggestedAction: skill.suggestedAction?.trim() || 'Define a concrete implementation or evaluation step.',
      notes: skill.notes,
      isCustom: true,
      lastUpdated: today,
    };

    setState((prev) => {
      if (prev.skills.some((s) => normalizeSkillName(s.name) === normName)) {
        return prev;
      }
      const nextSkills = recomputeEvidenceCounts([newSkill, ...prev.skills], prev.proofs);
      return {
        ...prev,
        skills: nextSkills,
        decodedRoles: prev.decodedRoles.map((r) => recomputeRoleOverlap(r, nextSkills)),
        activityLog: appendActivity(prev.activityLog, {
          type: 'skill_updated',
          summary: `Added skill: ${newSkill.name} (${newSkill.currentLevel}/${newSkill.targetLevel})`,
        }),
      };
    });
    showToast(`Added "${cleanedName}" to Skill Matrix`, 'success');
    return true;
  };

  const updateSkill = (id: string, updates: Partial<SkillItem>): boolean => {
    const existing = state.skills.find((s) => s.id === id);
    if (!existing) return false;

    const cleanedName = updates.name !== undefined ? cleanSkillName(updates.name) : undefined;
    if (updates.name !== undefined) {
      if (!cleanedName) {
        showToast('Skill name cannot be empty', 'error');
        return false;
      }
      const nextNorm = normalizeSkillName(cleanedName);
      if (state.skills.some((s) => s.id !== id && normalizeSkillName(s.name) === nextNorm)) {
        showToast(`"${cleanedName}" already exists in your Skill Matrix`, 'error');
        return false;
      }
    }

    const today = new Date().toISOString().split('T')[0];

    setState((prev) => {
      const targetSkill = prev.skills.find((s) => s.id === id);
      if (!targetSkill) return prev;

      if (cleanedName !== undefined) {
        const nextNorm = normalizeSkillName(cleanedName);
        if (prev.skills.some((s) => s.id !== id && normalizeSkillName(s.name) === nextNorm)) {
          return prev;
        }
      }

      const previousName = targetSkill.name;
      const nextName = cleanedName ?? previousName;
      const wasRenamed = cleanedName !== undefined && previousName !== nextName;

      const nextProofs = wasRenamed
        ? migrateProofSkillLinks(prev.proofs, previousName, nextName)
        : prev.proofs;

      let changeSummary = '';
      const mappedSkills = prev.skills.map((s) => {
        if (s.id !== id) return s;
        const currentLevel =
          updates.currentLevel !== undefined
            ? Math.min(5, Math.max(0, updates.currentLevel))
            : s.currentLevel;
        const targetLevel =
          updates.targetLevel !== undefined
            ? Math.min(5, Math.max(0, updates.targetLevel))
            : s.targetLevel;
        const rawGap = targetLevel - currentLevel;

        if (wasRenamed) {
          changeSummary = `Renamed skill: ${previousName} → ${nextName}`;
        } else if (updates.currentLevel !== undefined && currentLevel !== s.currentLevel) {
          changeSummary = `Updated ${nextName} proficiency: ${s.currentLevel} → ${currentLevel}`;
        }

        return {
          ...s,
          ...updates,
          name: nextName,
          currentLevel,
          targetLevel,
          gap: Math.max(0, rawGap),
          priority: calculatePriority(rawGap),
          lastUpdated: today,
        };
      });

      const nextSkills = recomputeEvidenceCounts(mappedSkills, nextProofs);

      return {
        ...prev,
        skills: nextSkills,
        proofs: nextProofs,
        decodedRoles: prev.decodedRoles.map((r) => recomputeRoleOverlap(r, nextSkills)),
        activityLog: changeSummary
          ? appendActivity(prev.activityLog, {
              type: 'skill_updated',
              summary: changeSummary,
            })
          : prev.activityLog,
      };
    });
    showToast('Skill matrix updated', 'info');
    return true;
  };

  const deleteSkill = (id: string) => {
    setState((prev) => {
      const nextSkills = prev.skills.filter((s) => s.id !== id);
      return {
        ...prev,
        skills: nextSkills,
        decodedRoles: prev.decodedRoles.map((r) => recomputeRoleOverlap(r, nextSkills)),
      };
    });
    showToast('Skill removed', 'info');
  };

  const syncSkillsFromRole = (role: DecodedRole) => {
    const today = new Date().toISOString().split('T')[0];
    const existingSet = new Set(state.skills.map((s) => normalizeSkillName(s.name)));
    const seenInRole = new Set<string>();
    const expectedAddedCount = role.technicalSkills.filter((req) => {
      const norm = normalizeSkillName(req.name);
      if (existingSet.has(norm) || seenInRole.has(norm)) return false;
      seenInRole.add(norm);
      return true;
    }).length;

    setState((prev) => {
      const existingNames = new Set(prev.skills.map((s) => normalizeSkillName(s.name)));
      const roleReqMap = new Map(
        role.technicalSkills.map((req) => [normalizeSkillName(req.name), req.priority] as const)
      );
      const addedNorms = new Set<string>();
      const newSkills: SkillItem[] = [];

      for (const req of role.technicalSkills) {
        const cleaned = cleanSkillName(req.name);
        const norm = normalizeSkillName(cleaned);
        if (!cleaned || existingNames.has(norm) || addedNorms.has(norm)) continue;
        addedNorms.add(norm);

        const targetLevel = req.priority === 'required' ? 4 : 3;
        const currentLevel = 1;
        const rawGap = targetLevel - currentLevel;
        newSkills.push({
          id: `skill-sync-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: cleaned,
          category: req.category,
          currentLevel,
          targetLevel,
          gap: Math.max(0, rawGap),
          priority: calculatePriority(rawGap),
          verifiedEvidenceCount: 0,
          roleRequirement: req.priority,
          suggestedAction: `Parsed from ${role.title}. Calibrate your current level and build supporting evidence.`,
          lastUpdated: today,
        });
      }

      const updatedExisting = prev.skills.map((s) => {
        const matchedPriority = roleReqMap.get(normalizeSkillName(s.name));
        return matchedPriority ? { ...s, roleRequirement: matchedPriority } : s;
      });

      const nextSkills = recomputeEvidenceCounts([...newSkills, ...updatedExisting], prev.proofs);
      return {
        ...prev,
        skills: nextSkills,
        decodedRoles: prev.decodedRoles.map((r) => recomputeRoleOverlap(r, nextSkills)),
        activityLog:
          newSkills.length > 0
            ? appendActivity(prev.activityLog, {
                type: 'skill_updated',
                summary: `Synced ${newSkills.length} skill(s) from ${role.title}`,
              })
            : prev.activityLog,
      };
    });

    if (expectedAddedCount > 0) {
      showToast(`Added ${expectedAddedCount} new skill(s) to Skill Gap matrix`, 'success');
    } else {
      showToast('All extracted skills are already in your matrix', 'info');
    }
  };

  // --- Role Decoder ---
  const decodeRole = (data: {
    title: string;
    company: string;
    seniority: 'Intern / Student' | 'Entry / New Grad' | 'Junior' | 'Mid-Level' | 'Senior';
    text: string;
  }): DecodedRole => {
    const result = runJobDecoderEngine(data.title, data.company, data.seniority, data.text, state.skills);
    setState((prev) => ({
      ...prev,
      decodedRoles: [result, ...prev.decodedRoles],
      currentRoleId: result.id,
      activityLog: appendActivity(prev.activityLog, {
        type: 'role_decoded',
        summary: `Decoded role: ${result.title} (${result.company})`,
      }),
    }));
    showToast(`Parsed ${result.technicalSkills.length} technical requirements`, 'success');
    return result;
  };

  const updateDecodedRole = (id: string, updates: Partial<DecodedRole>) => {
    setState((prev) => ({
      ...prev,
      decodedRoles: prev.decodedRoles.map((r) => {
        if (r.id !== id) return r;
        const merged = { ...r, ...updates };
        return recomputeRoleOverlap(merged, prev.skills);
      }),
    }));
    showToast('Role breakdown updated', 'info');
  };

  const deleteDecodedRole = (id: string) => {
    setState((prev) => {
      const remaining = prev.decodedRoles.filter((r) => r.id !== id);
      return {
        ...prev,
        decodedRoles: remaining,
        currentRoleId: prev.currentRoleId === id ? remaining[0]?.id || null : prev.currentRoleId,
      };
    });
    showToast('Role entry removed', 'info');
  };

  const setCurrentRoleId = (id: string | null) => {
    setState((prev) => ({ ...prev, currentRoleId: id }));
  };

  // --- Sprints ---
  const createSprintPlan = (plan: SprintPlan) => {
    setState((prev) => ({
      ...prev,
      sprints: [plan, ...prev.sprints.map((s) => ({ ...s, isActive: false }))],
      activeSprintId: plan.id,
    }));
    showToast(`Created sprint: "${plan.title}"`, 'success');
  };

  const setActiveSprintId = (id: string) => {
    setState((prev) => ({
      ...prev,
      sprints: prev.sprints.map((s) => ({ ...s, isActive: s.id === id })),
      activeSprintId: id,
    }));
  };

  const toggleTask = (phaseId: string, taskId: string) => {
    let completedTitle = '';
    let completedHours = 0;
    let markedDone = false;

    setState((prev) => {
      const active = prev.sprints.find((s) => s.id === prev.activeSprintId);
      if (!active) return prev;

      const today = new Date().toISOString().split('T')[0];

      const updatedPhases = active.phases.map((phase) => {
        if (phase.id !== phaseId) return phase;
        return {
          ...phase,
          tasks: phase.tasks.map((task) => {
            if (task.id !== taskId) return task;
            markedDone = !task.completed;
            completedTitle = task.title;
            completedHours = task.estimatedHours;
            return {
              ...task,
              completed: markedDone,
              completedAt: markedDone ? today : undefined,
            };
          }),
        };
      });

      const updatedSprints = prev.sprints.map((s) =>
        s.id === prev.activeSprintId ? { ...s, phases: updatedPhases } : s
      );

      return {
        ...prev,
        sprints: updatedSprints,
        activityLog: markedDone
          ? appendActivity(prev.activityLog, {
              type: 'task_completed',
              summary: `Completed: ${completedTitle}`,
              hours: completedHours,
            })
          : prev.activityLog,
      };
    });

    if (markedDone) {
      showToast('Task marked complete', 'success');
    }
  };

  const addTaskToPhase = (phaseId: string, task: Omit<SprintTask, 'id' | 'completed'>) => {
    const newTask: SprintTask = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      completed: false,
    };

    setState((prev) => ({
      ...prev,
      sprints: prev.sprints.map((sprint) => {
        if (sprint.id !== prev.activeSprintId) return sprint;
        return {
          ...sprint,
          phases: sprint.phases.map((p) =>
            p.id === phaseId ? { ...p, tasks: [...p.tasks, newTask] } : p
          ),
        };
      }),
    }));
    showToast('Task added to sprint', 'success');
  };

  const updateTask = (phaseId: string, taskId: string, updates: Partial<SprintTask>) => {
    setState((prev) => ({
      ...prev,
      sprints: prev.sprints.map((sprint) => {
        if (sprint.id !== prev.activeSprintId) return sprint;
        return {
          ...sprint,
          phases: sprint.phases.map((p) => {
            if (p.id !== phaseId) return p;
            return {
              ...p,
              tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
            };
          }),
        };
      }),
    }));
    showToast('Task updated', 'info');
  };

  const deleteTask = (phaseId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      sprints: prev.sprints.map((sprint) => {
        if (sprint.id !== prev.activeSprintId) return sprint;
        return {
          ...sprint,
          phases: sprint.phases.map((p) =>
            p.id === phaseId ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) } : p
          ),
        };
      }),
    }));
    showToast('Task removed', 'info');
  };

  const deleteSprint = (sprintId: string) => {
    setState((prev) => {
      const remaining = prev.sprints.filter((s) => s.id !== sprintId);
      return {
        ...prev,
        sprints: remaining,
        activeSprintId: prev.activeSprintId === sprintId ? remaining[0]?.id || null : prev.activeSprintId,
      };
    });
    showToast('Sprint deleted', 'info');
  };

  // --- Proof Vault ---
  const addProofItem = (proof: Omit<ProofItem, 'id'>) => {
    const newProof: ProofItem = {
      ...proof,
      id: `proof-${Date.now().toString(36)}`,
    };
    setState((prev) => {
      const nextProofs = [newProof, ...prev.proofs];
      return {
        ...prev,
        proofs: nextProofs,
        skills: recomputeEvidenceCounts(prev.skills, nextProofs),
        activityLog: appendActivity(prev.activityLog, {
          type: 'proof_added',
          summary: `Added ${proof.type}: ${proof.title}`,
        }),
      };
    });
    showToast(`Added "${proof.title}" to Proof Vault`, 'success');
  };

  const updateProofItem = (id: string, updates: Partial<ProofItem>) => {
    setState((prev) => {
      const nextProofs = prev.proofs.map((p) => (p.id === id ? { ...p, ...updates } : p));
      return {
        ...prev,
        proofs: nextProofs,
        skills: recomputeEvidenceCounts(prev.skills, nextProofs),
      };
    });
    showToast('Proof entry updated', 'info');
  };

  const deleteProofItem = (id: string) => {
    setState((prev) => {
      const nextProofs = prev.proofs.filter((p) => p.id !== id);
      return {
        ...prev,
        proofs: nextProofs,
        skills: recomputeEvidenceCounts(prev.skills, nextProofs),
      };
    });
    showToast('Proof entry removed', 'info');
  };

  // --- Interview Lab ---
  const addQuestion = (question: Omit<InterviewQuestion, 'id' | 'practiceHistory'>) => {
    const newQuestion: InterviewQuestion = {
      ...question,
      id: `q-${Date.now().toString(36)}`,
      practiceHistory: [],
    };
    setState((prev) => ({
      ...prev,
      questions: [newQuestion, ...prev.questions],
    }));
    showToast('Question added to Interview Lab', 'success');
  };

  const updateQuestion = (id: string, updates: Partial<InterviewQuestion>) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => (q.id === id ? { ...q, ...updates } : q)),
    }));
    showToast('Question updated', 'info');
  };

  const deleteQuestion = (id: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== id),
    }));
    showToast('Question removed', 'info');
  };

  const logPracticeSession = (questionId: string, session: Omit<PracticeSession, 'id'>) => {
    const newSession: PracticeSession = {
      ...session,
      id: `ps-${Date.now().toString(36)}`,
    };
    let qTitle = '';

    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => {
        if (q.id !== questionId) return q;
        qTitle = q.question.slice(0, 56);
        return {
          ...q,
          rating: session.selfScore,
          lastPracticed: session.date,
          status: q.status === 'saved' ? 'practicing' : q.status,
          practiceHistory: [newSession, ...(q.practiceHistory || [])],
        };
      }),
      activityLog: appendActivity(prev.activityLog, {
        type: 'interview_practiced',
        summary: `Practiced (${Math.max(1, Math.round(session.durationSeconds / 60))}m): ${qTitle}…`,
        hours: Math.round((session.durationSeconds / 3600) * 100) / 100,
      }),
    }));
    showToast('Practice session logged', 'success');
  };

  // --- Notifications ---
  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const clearAllNotifications = () => {
    setState((prev) => ({ ...prev, notifications: [] }));
    showToast('Notifications cleared', 'info');
  };

  // --- Persistence & Reset ---
  const resetToDefaults = () => {
    setState(defaultState);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Reset workspace to default Lavanya Gupta profile', 'info');
  };

  const exportStateJson = () => JSON.stringify(state, null, 2);

  const importStateJson = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.profile && Array.isArray(parsed.skills)) {
        setState({
          ...defaultState,
          ...parsed,
        });
        showToast('Workspace imported from JSON', 'success');
        return true;
      }
      showToast('JSON missing required profile or skills fields', 'error');
    } catch {
      showToast('Invalid JSON format', 'error');
    }
    return false;
  };

  // --- Derived Real Metrics ---
  const activeSprint = useMemo(
    () => state.sprints.find((s) => s.id === state.activeSprintId) || state.sprints[0],
    [state.sprints, state.activeSprintId]
  );

  const currentRole = useMemo(
    () => state.decodedRoles.find((r) => r.id === state.currentRoleId) || state.decodedRoles[0],
    [state.decodedRoles, state.currentRoleId]
  );

  const criticalGapsCount = useMemo(
    () => state.skills.filter((s) => s.priority === 'Critical').length,
    [state.skills]
  );

  const skillsCoveragePercent = useMemo(() => {
    if (state.skills.length === 0) return 0;
    const atTarget = state.skills.filter((s) => s.currentLevel >= s.targetLevel).length;
    return Math.round((atTarget / state.skills.length) * 100);
  }, [state.skills]);

  const avgSkillFulfillmentPercent = useMemo(
    () => calculateAverageFulfillmentPercent(state.skills),
    [state.skills]
  );

  const evidenceBackedSkillsCount = useMemo(
    () => state.skills.filter((s) => s.verifiedEvidenceCount > 0).length,
    [state.skills]
  );

  const { sprintCompletionPercent, totalSprintHoursCompleted, totalSprintHoursPlanned } = useMemo(() => {
    const tasks = activeSprint?.phases.flatMap((p) => p.tasks) || [];
    if (tasks.length === 0) {
      return { sprintCompletionPercent: 0, totalSprintHoursCompleted: 0, totalSprintHoursPlanned: 0 };
    }
    const done = tasks.filter((t) => t.completed);
    return {
      sprintCompletionPercent: Math.round((done.length / tasks.length) * 100),
      totalSprintHoursCompleted: done.reduce((acc, t) => acc + t.estimatedHours, 0),
      totalSprintHoursPlanned: tasks.reduce((acc, t) => acc + t.estimatedHours, 0),
    };
  }, [activeSprint]);

  const masteredQuestionsCount = useMemo(
    () => state.questions.filter((q) => q.status === 'mastered').length,
    [state.questions]
  );

  return (
    <AppContext.Provider
      value={{
        state,
        currentPage,
        setCurrentPage,
        isOnboardingOpen,
        setIsOnboardingOpen,
        toast,
        showToast,
        updateProfile,
        addSkill,
        updateSkill,
        deleteSkill,
        syncSkillsFromRole,
        decodeRole,
        updateDecodedRole,
        deleteDecodedRole,
        setCurrentRoleId,
        createSprintPlan,
        setActiveSprintId,
        toggleTask,
        addTaskToPhase,
        updateTask,
        deleteTask,
        deleteSprint,
        addProofItem,
        updateProofItem,
        deleteProofItem,
        addQuestion,
        updateQuestion,
        deleteQuestion,
        logPracticeSession,
        markNotificationRead,
        clearAllNotifications,
        resetToDefaults,
        exportStateJson,
        importStateJson,
        activeSprint,
        currentRole,
        skillsCoveragePercent,
        avgSkillFulfillmentPercent,
        criticalGapsCount,
        evidenceBackedSkillsCount,
        sprintCompletionPercent,
        totalSprintHoursCompleted,
        totalSprintHoursPlanned,
        masteredQuestionsCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
