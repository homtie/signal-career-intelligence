import React, { useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  Scan,
  FolderGit2,
  MessageSquare,
  CalendarCheck,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { SkillCategory } from '../types';
import { calculateSkillFulfillmentRatio, rankSkillGaps } from '../utils/skillHelpers';

export const DashboardPage: React.FC = () => {
  const {
    state,
    setCurrentPage,
    activeSprint,
    currentRole,
    skillsCoveragePercent,
    avgSkillFulfillmentPercent,
    criticalGapsCount,
    sprintCompletionPercent,
    totalSprintHoursCompleted,
    totalSprintHoursPlanned,
    toggleTask,
  } = useApp();

  const todayIso = new Date().toISOString().split('T')[0];

  const allSprintTasks = useMemo(
    () =>
      activeSprint?.phases.flatMap((p) =>
        p.tasks.map((t) => ({ ...t, phaseId: p.id, phaseName: p.name }))
      ) || [],
    [activeSprint]
  );

  const completedTasksCount = allSprintTasks.filter((t) => t.completed).length;

  // Today's priorities: tasks due today/overdue first, then high-priority pending tasks
  const priorityTasks = useMemo(() => {
    const pending = allSprintTasks.filter((t) => !t.completed);
    const dueOrToday = pending.filter((t) => t.dueDate <= todayIso);
    const remainingHigh = pending
      .filter((t) => t.dueDate > todayIso)
      .sort((a, b) => {
        const order = { High: 0, Medium: 1, Low: 2 };
        return order[a.priority] - order[b.priority] || a.dayNumber - b.dayNumber;
      });
    return [...dueOrToday, ...remainingHigh].slice(0, 4);
  }, [allSprintTasks, todayIso]);

  // Domain averages strictly from user's skills
  const domainSummary = useMemo(() => {
    const categories: SkillCategory[] = [
      'Deep Learning & Architectures',
      'Computer Vision & NLP',
      'ML Systems & Backend',
      'MLOps & Infrastructure',
      'Data & Algorithms',
      'Research & Communication',
    ];
    return categories
      .map((cat) => {
        const items = state.skills.filter((s) => s.category === cat);
        if (items.length === 0) return null;
        const avgCurrent =
          Math.round((items.reduce((acc, s) => acc + s.currentLevel, 0) / items.length) * 10) / 10;
        const avgTarget =
          Math.round((items.reduce((acc, s) => acc + s.targetLevel, 0) / items.length) * 10) / 10;
        return {
          domain: cat.split(' & ')[0],
          fullDomain: cat,
          current: avgCurrent,
          target: avgTarget,
        };
      })
      .filter(Boolean) as { domain: string; fullDomain: string; current: number; target: number }[];
  }, [state.skills]);

  // Top skills needing improvement
  const skillsToImprove = useMemo(
    () => rankSkillGaps(state.skills, currentRole).slice(0, 3),
    [state.skills, currentRole]
  );

  // Featured / recent proofs (Research AI, MEMOIR, InterviewAI)
  const featuredProofs = useMemo(() => {
    const sorted = [...state.proofs].sort((a, b) => Number(b.featured) - Number(a.featured));
    return sorted.slice(0, 3);
  }, [state.proofs]);

  // Grounded single Next Action based directly on current state
  const nextAction = useMemo(() => {
    const dueToday = allSprintTasks.find((t) => !t.completed && t.dueDate <= todayIso);
    if (dueToday) {
      return {
        label: 'Scheduled for Today',
        title: dueToday.title,
        detail: `${dueToday.estimatedHours}h · ${dueToday.priority} priority in ${activeSprint?.title || 'Sprint'}`,
        cta: 'Open Sprint Planner',
        target: 'sprint-planner' as const,
      };
    }
    const unbackedCritical = state.skills.find(
      (s) => s.priority === 'Critical' && s.verifiedEvidenceCount === 0
    );
    if (unbackedCritical) {
      return {
        label: 'Critical Gap Without Evidence',
        title: unbackedCritical.name,
        detail:
          unbackedCritical.suggestedAction ||
          'Build a small reproducible experiment and attach it in Proof Vault.',
        cta: 'Review in Skill Gap',
        target: 'skill-gap' as const,
      };
    }
    const unpracticedQ = state.questions.find((q) => q.practiceHistory.length === 0);
    if (unpracticedQ) {
      return {
        label: 'Unpracticed Interview Prompt',
        title: unpracticedQ.question.slice(0, 78) + (unpracticedQ.question.length > 78 ? '…' : ''),
        detail: `${unpracticedQ.roleCategory} · ${unpracticedQ.difficulty}`,
        cta: 'Practice in Interview Lab',
        target: 'interview-lab' as const,
      };
    }
    return {
      label: 'Role Calibration',
      title: 'Decode a new AI Engineer job description',
      detail: 'Compare parsed job requirements against your current Skill Matrix.',
      cta: 'Open Role Decoder',
      target: 'role-decoder' as const,
    };
  }, [allSprintTasks, todayIso, activeSprint, state.skills, state.questions]);

  const firstName = state.profile.name.split(' ')[0] || state.profile.name;

  return (
    <div className="space-y-8">
      {/* Editorial Welcome & Goal Overview */}
      <section className="border-b border-hairline pb-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400">
              {state.profile.headline}
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl text-ink-primary leading-[1.08]">
              Welcome back, <span className="italic text-rose-300">{firstName}</span>.
            </h1>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Your workspace for closing skill gaps, executing focused sprints, and organizing technical evidence toward becoming an AI Engineer.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setCurrentPage('role-decoder')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs transition-colors"
            >
              <Scan className="w-3.5 h-3.5" />
              <span>Decode Role</span>
            </button>
            <button
              onClick={() => setCurrentPage('sprint-planner')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md surface-elevated hover:border-hairline-strong text-ink-primary text-xs font-medium transition-colors"
            >
              <CalendarCheck className="w-3.5 h-3.5 text-rose-400" />
              <span>Sprint Tasks</span>
            </button>
            <button
              onClick={() => setCurrentPage('proof-vault')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md surface-elevated hover:border-hairline-strong text-ink-primary text-xs font-medium transition-colors"
            >
              <FolderGit2 className="w-3.5 h-3.5 text-lavender-400" />
              <span>Add Proof</span>
            </button>
          </div>
        </div>

        {/* Concise Goal & Focus Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-7 pt-6 border-t border-hairline">
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-ink-muted">
              Primary Goal
            </div>
            <div className="text-sm font-semibold text-ink-primary">{state.profile.primaryGoal}</div>
            <div className="text-xs text-ink-secondary">
              Target track: {currentRole?.title || state.profile.targetRole}
            </div>
          </div>

          <div className="space-y-1 md:border-l md:border-hairline md:pl-5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-ink-muted">
              Current Learning Focus
            </div>
            <div className="text-sm font-medium text-lavender-200 leading-snug">
              {state.profile.currentFocus}
            </div>
          </div>

          <div className="space-y-1 md:border-l md:border-hairline md:pl-5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-ink-muted">
              Matrix & Sprint Standing
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-lg font-mono font-semibold text-ink-primary">
                {avgSkillFulfillmentPercent}%
              </span>
              <span className="text-xs text-ink-secondary">
                skill fulfillment · {skillsCoveragePercent}% at target · {criticalGapsCount} critical
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetrical Main Workspace (8 cols / 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-8 space-y-8">
          {/* Today's Priorities & Active Sprint Progress */}
          <section className="surface-base rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-rose-400">
                    Active Sprint · {activeSprint?.duration || '30-day'}
                  </span>
                </div>
                <h2 className="font-serif text-2xl text-ink-primary mt-0.5">
                  {activeSprint?.title || 'No Active Sprint'}
                </h2>
              </div>

              <button
                onClick={() => setCurrentPage('sprint-planner')}
                className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200 font-medium self-start sm:self-center"
              >
                <span>Manage sprint</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Sprint Progress Bar */}
            {activeSprint && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-ink-secondary">
                    {completedTasksCount} of {allSprintTasks.length} tasks complete ({sprintCompletionPercent}%)
                  </span>
                  <span className="text-ink-muted">
                    {totalSprintHoursCompleted}h / {totalSprintHoursPlanned}h logged
                  </span>
                </div>
                <div className="w-full h-1.5 bg-plum-950 rounded-full overflow-hidden border border-hairline">
                  <div
                    className="h-full bg-rose-400 transition-all duration-300"
                    style={{ width: `${sprintCompletionPercent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Today's Priorities List */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-ink-muted">
                  Today’s & Upcoming Priorities
                </span>
                <span className="text-[11px] font-mono text-ink-muted">Click to mark done</span>
              </div>

              {priorityTasks.length === 0 ? (
                <div className="py-6 text-center text-xs text-ink-muted border border-dashed border-hairline rounded-lg">
                  All tasks in this sprint are complete. Generate a new sprint or add tasks in Sprint Planner.
                </div>
              ) : (
                <div className="divide-y divide-hairline border border-hairline rounded-lg bg-plum-950/40">
                  {priorityTasks.map((task) => {
                    const isDueToday = task.dueDate <= todayIso;
                    return (
                      <div
                        key={task.id}
                        onClick={() => toggleTask(task.phaseId, task.id)}
                        className="flex items-start gap-3.5 p-3.5 hover:bg-plum-850/60 cursor-pointer transition-colors group"
                      >
                        <button
                          type="button"
                          aria-label={`Toggle ${task.title}`}
                          className="mt-0.5 w-4 h-4 rounded border border-plum-600 group-hover:border-rose-400 flex items-center justify-center shrink-0 bg-plum-900"
                        >
                          {task.completed && <Check className="w-3 h-3 text-rose-400" />}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-ink-primary group-hover:text-rose-200 transition-colors">
                              {task.title}
                            </span>
                            <div className="flex items-center gap-2 shrink-0 text-[10px] font-mono">
                              <span
                                className={`px-1.5 py-0.5 rounded border ${
                                  task.priority === 'High'
                                    ? 'text-rose-300 border-rose-400/30 bg-rose-900/30'
                                    : task.priority === 'Medium'
                                    ? 'text-lavender-300 border-lavender-line bg-plum-850'
                                    : 'text-ink-muted border-hairline bg-plum-900'
                                }`}
                              >
                                {task.priority}
                              </span>
                              <span className={isDueToday ? 'text-rose-300' : 'text-ink-muted'}>
                                {isDueToday ? 'Due today' : task.dueDate} · {task.estimatedHours}h
                              </span>
                            </div>
                          </div>
                          <p className="text-[11px] text-ink-muted mt-0.5 line-clamp-1">
                            {task.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Recent Projects & Proof Vault Highlights */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl text-ink-primary">Projects & Proof</h2>
                <p className="text-xs text-ink-muted">
                  Recent work backing your AI Engineering profile in Proof Vault.
                </p>
              </div>
              <button
                onClick={() => setCurrentPage('proof-vault')}
                className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200 font-medium"
              >
                <span>View all ({state.proofs.length})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {featuredProofs.map((proof) => (
                <div
                  key={proof.id}
                  className="surface-base rounded-xl p-4 flex flex-col justify-between space-y-3 hover:border-hairline-strong transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted">
                      <span className="uppercase">{proof.type}</span>
                      <span
                        className={
                          proof.status === 'completed' ? 'text-sage-400' : 'text-ochre-400'
                        }
                      >
                        {proof.status === 'completed' ? 'Completed' : 'In Progress'}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-ink-primary">{proof.title}</h3>
                    <p className="text-xs text-ink-secondary leading-relaxed line-clamp-3">
                      {proof.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-hairline flex items-center justify-between text-[11px]">
                    <span className="font-mono text-ink-muted">
                      {proof.skillsLinked.length} skills backed
                    </span>
                    {(proof.repoUrl || proof.linkUrl) && (
                      <a
                        href={proof.repoUrl || proof.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-lavender-300 hover:text-rose-300"
                      >
                        <span>Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sidebar Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Clear Next Action */}
          <section className="surface-elevated rounded-xl p-5 space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400">
              Recommended Next Action
            </div>
            <div className="text-[11px] font-mono text-ink-muted">{nextAction.label}</div>
            <h3 className="text-base font-semibold text-ink-primary leading-snug">
              {nextAction.title}
            </h3>
            <p className="text-xs text-ink-secondary leading-relaxed">{nextAction.detail}</p>
            <button
              onClick={() => setCurrentPage(nextAction.target)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-md bg-plum-800 hover:bg-plum-750 border border-hairline-strong text-xs font-medium text-ink-primary transition-colors mt-1"
            >
              <span>{nextAction.cta}</span>
              <ArrowRight className="w-3.5 h-3.5 text-rose-400" />
            </button>
          </section>

          {/* Priority Skills to Improve */}
          <section className="surface-base rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-hairline">
              <h3 className="text-sm font-semibold text-ink-primary">Top Skills to Improve</h3>
              <button
                onClick={() => setCurrentPage('skill-gap')}
                className="text-xs text-rose-300 hover:text-rose-200"
              >
                Full matrix →
              </button>
            </div>

            <div className="space-y-3.5">
              {skillsToImprove.length === 0 ? (
                <p className="text-xs text-ink-muted">All tracked skills meet their target levels.</p>
              ) : (
                skillsToImprove.map((skill) => (
                  <div key={skill.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-ink-primary truncate">{skill.name}</span>
                      <span className="font-mono text-[11px] text-rose-300 shrink-0">
                        {skill.currentLevel}/{skill.targetLevel}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-plum-950 rounded-full overflow-hidden border border-hairline">
                      <div
                        className="h-full bg-lavender-400"
                        style={{
                          width: `${Math.round(
                            calculateSkillFulfillmentRatio(skill.currentLevel, skill.targetLevel) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-ink-muted line-clamp-1">
                      {skill.suggestedAction}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Real Domain Proficiency Chart */}
          <section className="surface-base rounded-xl p-5 space-y-3">
            <div className="pb-2 border-b border-hairline">
              <h3 className="text-sm font-semibold text-ink-primary">Domain Coverage (0–5)</h3>
              <p className="text-[11px] text-ink-muted">
                Mean self-assessed level vs target across your matrix.
              </p>
            </div>
            <div className="h-48 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={domainSummary}
                  layout="vertical"
                  margin={{ top: 0, right: 8, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#261f33" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 5]}
                    ticks={[0, 1, 2, 3, 4, 5]}
                    tick={{ fill: '#7f778a', fontSize: 10 }}
                  />
                  <YAxis
                    dataKey="domain"
                    type="category"
                    width={92}
                    tick={{ fill: '#b8b0be', fontSize: 10 }}
                  />
                  <Tooltip
                    content={({ payload }) => {
                      if (!payload || payload.length === 0) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="p-2.5 rounded-md surface-popover text-[11px] space-y-0.5">
                          <div className="font-semibold text-ink-primary">{d.fullDomain}</div>
                          <div className="text-rose-300 font-mono">Current avg: {d.current}/5</div>
                          <div className="text-lavender-300 font-mono">Target avg: {d.target}/5</div>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="current" fill="#d88c9a" radius={[0, 3, 3, 0]} barSize={8} />
                  <Bar dataKey="target" fill="#493c5f" radius={[0, 3, 3, 0]} barSize={8} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Recent Activity Log */}
          <section className="surface-base rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-hairline">
              <h3 className="text-sm font-semibold text-ink-primary">Recent Activity</h3>
              <button
                onClick={() => setCurrentPage('analytics')}
                className="text-xs text-ink-muted hover:text-rose-300"
              >
                Analytics →
              </button>
            </div>
            <div className="space-y-2.5">
              {state.activityLog.slice(0, 4).map((entry) => (
                <div key={entry.id} className="flex items-start gap-2.5 text-xs">
                  <Clock className="w-3.5 h-3.5 text-ink-muted shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-ink-secondary leading-snug">{entry.summary}</div>
                    <div className="text-[10px] font-mono text-ink-muted mt-0.5">{entry.date}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
