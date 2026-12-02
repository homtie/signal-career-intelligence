import React, { useState, useMemo } from 'react';
import {
  Plus,
  ExternalLink,
  Trash2,
  Edit3,
  Check,
  X,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DeliverableType, SkillCategory, SprintDuration, SprintTask, TaskPriority } from '../types';
import { generateSprintPlanFromGaps } from '../services/sprintGenerator';

export const SprintPlannerPage: React.FC = () => {
  const {
    state,
    activeSprint,
    createSprintPlan,
    setActiveSprintId,
    toggleTask,
    addTaskToPhase,
    updateTask,
    deleteTask,
    deleteSprint,
    currentRole,
    sprintCompletionPercent,
    totalSprintHoursCompleted,
    totalSprintHoursPlanned,
  } = useApp();

  const [filterMode, setFilterMode] = useState<'all' | 'today' | 'pending' | 'completed'>('all');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [activePhaseId, setActivePhaseId] = useState<string>('');
  const [editingTask, setEditingTask] = useState<SprintTask | null>(null);

  const todayIso = new Date().toISOString().split('T')[0];

  // Task Modal Form State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskCategory, setTaskCategory] = useState<SkillCategory>('Deep Learning & Architectures');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('High');
  const [taskDueDate, setTaskDueDate] = useState(todayIso);
  const [taskHours, setTaskHours] = useState(3);
  const [taskDay, setTaskDay] = useState(1);
  const [taskDeliverable, setTaskDeliverable] = useState<DeliverableType>('code');
  const [taskResource, setTaskResource] = useState('');

  const allTasks = useMemo(
    () => activeSprint?.phases.flatMap((p) => p.tasks) || [],
    [activeSprint]
  );
  const completedCount = allTasks.filter((t) => t.completed).length;
  const todayPendingCount = allTasks.filter((t) => !t.completed && t.dueDate <= todayIso).length;

  const handleGeneratePlan = (duration: SprintDuration) => {
    const targetRoleName = currentRole ? currentRole.title : state.profile.targetRole;
    const newPlan = generateSprintPlanFromGaps(targetRoleName, duration, state.skills, currentRole);
    createSprintPlan(newPlan);
  };

  const openAddTaskModal = (phaseId: string) => {
    setActivePhaseId(phaseId);
    setEditingTask(null);
    setTaskTitle('');
    setTaskDescription('');
    setTaskCategory('Deep Learning & Architectures');
    setTaskPriority('Medium');
    setTaskDueDate(todayIso);
    setTaskHours(3);
    setTaskDay(1);
    setTaskDeliverable('code');
    setTaskResource('');
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (phaseId: string, task: SprintTask) => {
    setActivePhaseId(phaseId);
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDescription(task.description);
    setTaskCategory(task.category);
    setTaskPriority(task.priority);
    setTaskDueDate(task.dueDate);
    setTaskHours(task.estimatedHours);
    setTaskDay(task.dayNumber);
    setTaskDeliverable(task.deliverableType);
    setTaskResource(task.resourceLink || '');
    setIsTaskModalOpen(true);
  };

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !activePhaseId) return;

    if (editingTask) {
      updateTask(activePhaseId, editingTask.id, {
        title: taskTitle.trim(),
        description: taskDescription.trim(),
        category: taskCategory,
        priority: taskPriority,
        dueDate: taskDueDate,
        estimatedHours: Number(taskHours),
        dayNumber: Number(taskDay),
        deliverableType: taskDeliverable,
        resourceLink: taskResource.trim() || undefined,
      });
    } else {
      addTaskToPhase(activePhaseId, {
        title: taskTitle.trim(),
        description: taskDescription.trim(),
        category: taskCategory,
        priority: taskPriority,
        dueDate: taskDueDate,
        estimatedHours: Number(taskHours),
        dayNumber: Number(taskDay),
        deliverableType: taskDeliverable,
        resourceLink: taskResource.trim() || undefined,
      });
    }

    setIsTaskModalOpen(false);
  };

  const filterTask = (task: SprintTask) => {
    if (filterMode === 'today') return !task.completed && task.dueDate <= todayIso;
    if (filterMode === 'pending') return !task.completed;
    if (filterMode === 'completed') return task.completed;
    return true;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400 mb-1.5">
            Actionable Milestone System
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink-primary">
            Sprint Planner
          </h1>
          <p className="text-sm text-ink-secondary mt-1 max-w-2xl">
            Generate structured 7-day, 30-day, or 90-day learning plans from your skill gaps, manage due dates and priorities, and track daily execution.
          </p>
        </div>

        {/* Sprint Duration Generator Controls */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-plum-900 border border-hairline self-start sm:self-end">
          {(['7-day', '30-day', '90-day'] as SprintDuration[]).map((d) => (
            <button
              key={d}
              onClick={() => handleGeneratePlan(d)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeSprint?.duration === d
                  ? 'bg-rose-500 text-plum-950 font-semibold'
                  : 'text-ink-secondary hover:text-ink-primary hover:bg-plum-850'
              }`}
              title={`Generate a new ${d} sprint from your current gaps`}
            >
              {d === '7-day' ? 'New 7-Day' : d === '30-day' ? 'New 30-Day' : 'New 90-Day'}
            </button>
          ))}
        </div>
      </div>

      {activeSprint ? (
        <div className="space-y-6">
          {/* Sprint Header & Real Metrics */}
          <div className="surface-base rounded-xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-ink-muted">
                  <span className="px-2 py-0.5 rounded bg-plum-850 text-rose-300 border border-hairline-strong uppercase">
                    {activeSprint.duration}
                  </span>
                  <span>
                    {activeSprint.startDate} → {activeSprint.targetEndDate}
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-ink-primary">
                  {activeSprint.title}
                </h2>
                <p className="text-xs text-ink-secondary max-w-2xl leading-relaxed">
                  {activeSprint.description}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start">
                {state.sprints.length > 1 && (
                  <select
                    value={activeSprint.id}
                    onChange={(e) => setActiveSprintId(e.target.value)}
                    className="px-2.5 py-1.5 rounded-md bg-plum-900 border border-hairline text-xs text-ink-secondary"
                  >
                    {state.sprints.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                )}
                {state.sprints.length > 1 && (
                  <button
                    onClick={() => deleteSprint(activeSprint.id)}
                    className="p-2 rounded-md bg-plum-900 hover:bg-plum-850 border border-hairline text-ink-muted hover:text-rose-400"
                    title="Delete sprint"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Real Computed Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-hairline">
              <div>
                <div className="text-[11px] font-mono uppercase text-ink-muted">Completion</div>
                <div className="text-xl font-mono font-semibold text-ink-primary mt-0.5">
                  {completedCount} / {allTasks.length} tasks
                </div>
                <div className="text-[11px] text-ink-muted">{sprintCompletionPercent}% done</div>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase text-ink-muted">Hours Logged</div>
                <div className="text-xl font-mono font-semibold text-rose-300 mt-0.5">
                  {totalSprintHoursCompleted}h / {totalSprintHoursPlanned}h
                </div>
                <div className="text-[11px] text-ink-muted">Estimated task effort</div>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase text-ink-muted">Today’s Queue</div>
                <div className="text-xl font-mono font-semibold text-lavender-300 mt-0.5">
                  {todayPendingCount} due
                </div>
                <div className="text-[11px] text-ink-muted">Due on or before {todayIso}</div>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase text-ink-muted">Structure</div>
                <div className="text-xl font-mono font-semibold text-ink-primary mt-0.5">
                  {activeSprint.phases.length} phases
                </div>
                <div className="text-[11px] text-ink-muted">Target: {activeSprint.targetRole}</div>
              </div>
            </div>

            <div className="w-full h-1.5 bg-plum-950 rounded-full overflow-hidden border border-hairline">
              <div
                className="h-full bg-rose-400 transition-all duration-300"
                style={{ width: `${sprintCompletionPercent}%` }}
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-plum-900 border border-hairline">
              {(
                [
                  { id: 'all', label: `All (${allTasks.length})` },
                  { id: 'today', label: `Today’s Focus (${todayPendingCount})` },
                  { id: 'pending', label: `Pending (${allTasks.length - completedCount})` },
                  { id: 'completed', label: `Completed (${completedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    filterMode === tab.id
                      ? 'bg-plum-800 text-ink-primary border border-hairline-strong'
                      : 'text-ink-muted hover:text-ink-secondary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Phases & Tasks */}
          <div className="space-y-5">
            {activeSprint.phases.map((phase, idx) => {
              const visibleTasks = phase.tasks.filter(filterTask);
              const phaseDone = phase.tasks.filter((t) => t.completed).length;

              return (
                <section key={phase.id} className="surface-base rounded-xl overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-hairline bg-plum-900/60">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-rose-400">
                          Phase {idx + 1}
                        </span>
                        <span className="text-[11px] font-mono text-ink-muted">
                          · {phaseDone}/{phase.tasks.length} complete
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-ink-primary mt-0.5">
                        {phase.name}
                      </h3>
                      <p className="text-xs text-ink-muted">{phase.description}</p>
                    </div>

                    <button
                      onClick={() => openAddTaskModal(phase.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-plum-850 hover:bg-plum-800 border border-hairline-strong text-xs text-ink-primary font-medium self-start sm:self-center shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5 text-rose-400" />
                      <span>Add Task</span>
                    </button>
                  </div>

                  {visibleTasks.length === 0 ? (
                    <div className="p-6 text-center text-xs text-ink-muted">
                      No tasks match the "{filterMode}" filter in this phase.
                    </div>
                  ) : (
                    <div className="divide-y divide-hairline">
                      {visibleTasks.map((task) => {
                        const isOverdueOrToday = !task.completed && task.dueDate <= todayIso;
                        return (
                          <div
                            key={task.id}
                            className={`flex items-start justify-between gap-4 px-5 py-4 transition-colors ${
                              task.completed ? 'bg-plum-950/30 opacity-75' : 'hover:bg-plum-850/35'
                            }`}
                          >
                            <div className="flex items-start gap-3.5 flex-1 min-w-0">
                              <button
                                type="button"
                                onClick={() => toggleTask(phase.id, task.id)}
                                className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                  task.completed
                                    ? 'bg-rose-500 border-rose-500 text-plum-950'
                                    : 'border-plum-600 hover:border-rose-400 bg-plum-900'
                                }`}
                                aria-label={`Mark ${task.title} complete`}
                              >
                                {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                              </button>

                              <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`text-sm font-medium ${
                                      task.completed
                                        ? 'line-through text-ink-muted'
                                        : 'text-ink-primary'
                                    }`}
                                  >
                                    {task.title}
                                  </span>

                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                                      task.priority === 'High'
                                        ? 'text-rose-300 border-rose-400/30 bg-rose-900/30'
                                        : task.priority === 'Medium'
                                        ? 'text-lavender-300 border-lavender-line bg-plum-850'
                                        : 'text-ink-muted border-hairline bg-plum-900'
                                    }`}
                                  >
                                    {task.priority}
                                  </span>

                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-plum-900 text-ink-muted border border-hairline capitalize">
                                    {task.deliverableType}
                                  </span>
                                </div>

                                <p className="text-xs text-ink-secondary leading-relaxed">
                                  {task.description}
                                </p>

                                <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] font-mono text-ink-muted">
                                  <span className={isOverdueOrToday ? 'text-rose-300' : ''}>
                                    Due: {task.dueDate}
                                  </span>
                                  <span>Est: {task.estimatedHours}h</span>
                                  <span>{task.category}</span>
                                  {task.resourceLink && (
                                    <a
                                      href={task.resourceLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-lavender-300 hover:text-rose-300"
                                    >
                                      <span>Reference</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => openEditTaskModal(phase.id, task)}
                                className="p-1.5 rounded-md text-ink-muted hover:text-ink-primary hover:bg-plum-800"
                                title="Edit task"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteTask(phase.id, task.id)}
                                className="p-1.5 rounded-md text-ink-muted hover:text-rose-400 hover:bg-plum-800"
                                title="Delete task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="surface-base rounded-xl p-12 text-center space-y-3">
          <Calendar className="w-8 h-8 text-ink-muted mx-auto" />
          <div className="text-sm font-semibold text-ink-primary">No Active Sprint</div>
          <p className="text-xs text-ink-muted">
            Select a duration above to generate a sprint plan from your skill gaps.
          </p>
        </div>
      )}

      {/* Add / Edit Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-plum-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md surface-elevated rounded-xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsTaskModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-ink-muted hover:text-ink-primary"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl text-ink-primary mb-1">
              {editingTask ? 'Edit Task' : 'Add Sprint Task'}
            </h3>
            <p className="text-xs text-ink-muted mb-4">
              Define concrete deliverables, priority, and due date.
            </p>

            <form onSubmit={handleTaskSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-mono text-ink-secondary mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Implement Swin Transformer shifted window block"
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">Description</label>
                <textarea
                  rows={2}
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Acceptance criteria, dataset split, or test cases..."
                  className="w-full p-2.5 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Due Date</label>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Domain</label>
                  <select
                    value={taskCategory}
                    onChange={(e) => setTaskCategory(e.target.value as SkillCategory)}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  >
                    <option value="Deep Learning & Architectures">Deep Learning</option>
                    <option value="Computer Vision & NLP">CV & NLP</option>
                    <option value="ML Systems & Backend">ML Systems</option>
                    <option value="MLOps & Infrastructure">MLOps</option>
                    <option value="Data & Algorithms">Data & Algos</option>
                    <option value="Research & Communication">Research</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Deliverable</label>
                  <select
                    value={taskDeliverable}
                    onChange={(e) => setTaskDeliverable(e.target.value as DeliverableType)}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  >
                    <option value="code">Code</option>
                    <option value="experiment">Experiment</option>
                    <option value="deployment">Deployment</option>
                    <option value="writeup">Writeup</option>
                    <option value="reading">Reading</option>
                    <option value="interview">Interview Drill</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Estimated Hours</label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={taskHours}
                    onChange={(e) => setTaskHours(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Sprint Day #</label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={taskDay}
                    onChange={(e) => setTaskDay(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">
                  Reference URL (optional)
                </label>
                <input
                  type="url"
                  value={taskResource}
                  onChange={(e) => setTaskResource(e.target.value)}
                  placeholder="https://arxiv.org/..."
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-3.5 py-2 rounded-md text-ink-muted hover:text-ink-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold"
                >
                  {editingTask ? 'Save Changes' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
