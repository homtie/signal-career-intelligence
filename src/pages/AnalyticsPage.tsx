import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ArrowUpRight, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SkillCategory } from '../types';

export const AnalyticsPage: React.FC = () => {
  const {
    state,
    activeSprint,
    avgSkillFulfillmentPercent,
    skillsCoveragePercent,
    evidenceBackedSkillsCount,
    sprintCompletionPercent,
    totalSprintHoursCompleted,
    totalSprintHoursPlanned,
    masteredQuestionsCount,
    setCurrentPage,
  } = useApp();

  // 1. Domain Mastery strictly from state.skills
  const domainChartData = useMemo(() => {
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
        const currentAvg =
          Math.round((items.reduce((acc, s) => acc + s.currentLevel, 0) / items.length) * 10) / 10;
        const targetAvg =
          Math.round((items.reduce((acc, s) => acc + s.targetLevel, 0) / items.length) * 10) / 10;
        return {
          category: cat.split(' & ')[0],
          fullCategory: cat,
          currentAvg,
          targetAvg,
        };
      })
      .filter(Boolean) as {
      category: string;
      fullCategory: string;
      currentAvg: number;
      targetAvg: number;
    }[];
  }, [state.skills]);

  // 2. Sprint Hours by Phase strictly from activeSprint
  const sprintPhaseData = useMemo(() => {
    if (!activeSprint) return [];
    return activeSprint.phases.map((phase, idx) => {
      const completedHours = phase.tasks
        .filter((t) => t.completed)
        .reduce((acc, t) => acc + t.estimatedHours, 0);
      const remainingHours = phase.tasks
        .filter((t) => !t.completed)
        .reduce((acc, t) => acc + t.estimatedHours, 0);
      return {
        phase: `Phase ${idx + 1}`,
        fullName: phase.name,
        completedHours,
        remainingHours,
      };
    });
  }, [activeSprint]);

  // 3. Proof Vault Composition strictly from state.proofs
  const proofDistribution = useMemo(() => {
    const palette = ['#d88c9a', '#b8a8d8', '#7cc4a0', '#ddb26b', '#9985c2', '#e6b1bc', '#5da883'];
    const counts = new Map<string, number>();
    for (const p of state.proofs) {
      counts.set(p.type, (counts.get(p.type) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value], idx) => ({
      name,
      value,
      color: palette[idx % palette.length],
    }));
  }, [state.proofs]);

  // 4. Interview Practice Metrics strictly from state.questions
  const { totalSessions, totalMinutesPracticed, avgSelfScore } = useMemo(() => {
    const allSessions = state.questions.flatMap((q) => q.practiceHistory || []);
    const secs = allSessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    const rated = state.questions.filter((q) => typeof q.rating === 'number');
    const avg =
      rated.length > 0
        ? Math.round((rated.reduce((acc, q) => acc + (q.rating || 0), 0) / rated.length) * 10) / 10
        : 0;
    return {
      totalSessions: allSessions.length,
      totalMinutesPracticed: Math.round(secs / 60),
      avgSelfScore: avg,
    };
  }, [state.questions]);

  const unbackedSkills = useMemo(
    () => state.skills.filter((s) => s.verifiedEvidenceCount === 0),
    [state.skills]
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400 mb-1.5">
            Derived Directly From Workspace Activity
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink-primary">Analytics</h1>
          <p className="text-sm text-ink-secondary mt-1 max-w-2xl">
            Transparent metrics calculated from your Skill Matrix, Sprint tasks, Proof Vault linkages, and logged Interview Lab practice runs.
          </p>
        </div>
      </div>

      {/* Real Activity KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-base rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-ink-muted">Sprint Execution</div>
          <div className="text-2xl font-mono font-semibold text-ink-primary">
            {totalSprintHoursCompleted}h / {totalSprintHoursPlanned}h
          </div>
          <div className="text-xs text-ink-muted">{sprintCompletionPercent}% of active sprint tasks</div>
        </div>

        <div className="surface-base rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-ink-muted">Skill Fulfillment</div>
          <div className="text-2xl font-mono font-semibold text-rose-300">
            {avgSkillFulfillmentPercent}%
          </div>
          <div className="text-xs text-ink-muted">{skillsCoveragePercent}% of skills at target level</div>
        </div>

        <div className="surface-base rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-ink-muted">Evidence Coverage</div>
          <div className="text-2xl font-mono font-semibold text-lavender-300">
            {evidenceBackedSkillsCount} / {state.skills.length}
          </div>
          <div className="text-xs text-ink-muted">
            Skills backed across {state.proofs.length} {state.proofs.length === 1 ? 'entry' : 'entries'}
          </div>
        </div>

        <div className="surface-base rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-ink-muted">Interview Practice</div>
          <div className="text-2xl font-mono font-semibold text-sage-400">
            {totalSessions} {totalSessions === 1 ? 'session' : 'sessions'}
          </div>
          <div className="text-xs text-ink-muted">
            {totalMinutesPracticed}m logged · {masteredQuestionsCount}/{state.questions.length} mastered
            {avgSelfScore > 0 ? ` · ${avgSelfScore}/5 avg` : ''}
          </div>
        </div>
      </div>

      {/* Charts Grid: Domain Mastery + Sprint Phase Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 surface-base rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-hairline">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">
                Domain Proficiency vs. Target
              </h2>
              <p className="text-xs text-ink-muted">
                Average self-assessed level compared to your target levels per domain.
              </p>
            </div>
            <button
              onClick={() => setCurrentPage('skill-gap')}
              className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200"
            >
              <span>Skill Matrix</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={domainChartData}
                margin={{ top: 8, right: 12, left: -22, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#251e33" vertical={false} />
                <XAxis dataKey="category" tick={{ fill: '#b8b0be', fontSize: 11 }} />
                <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fill: '#7f778a', fontSize: 10 }} />
                <Tooltip
                  content={({ payload }) => {
                    if (!payload || payload.length === 0) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="p-3 rounded-md surface-popover text-xs space-y-1">
                        <div className="font-semibold text-ink-primary">{item.fullCategory}</div>
                        <div className="text-rose-300 font-mono">Current: {item.currentAvg}/5</div>
                        <div className="text-lavender-300 font-mono">Target: {item.targetAvg}/5</div>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: 8, fontSize: 11 }} />
                <Bar dataKey="currentAvg" name="Current Avg" fill="#d88c9a" radius={[3, 3, 0, 0]} maxBarSize={26} />
                <Bar dataKey="targetAvg" name="Target Avg" fill="#7b67a8" radius={[3, 3, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active Sprint Hours by Phase */}
        <div className="lg:col-span-5 surface-base rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-hairline">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">
                Sprint Hours by Phase
              </h2>
              <p className="text-xs text-ink-muted">
                Completed vs. remaining estimated hours in {activeSprint?.duration || 'active'} sprint.
              </p>
            </div>
            <button
              onClick={() => setCurrentPage('sprint-planner')}
              className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200"
            >
              <span>Sprint</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full pt-2">
            {sprintPhaseData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-muted">
                No sprint phases found.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sprintPhaseData}
                  margin={{ top: 8, right: 10, left: -22, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#251e33" vertical={false} />
                  <XAxis dataKey="phase" tick={{ fill: '#b8b0be', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#7f778a', fontSize: 10 }} />
                  <Tooltip
                    content={({ payload }) => {
                      if (!payload || payload.length === 0) return null;
                      const item = payload[0].payload;
                      return (
                        <div className="p-3 rounded-md surface-popover text-xs space-y-1">
                          <div className="font-semibold text-ink-primary">{item.fullName}</div>
                          <div className="text-sage-400 font-mono">Completed: {item.completedHours}h</div>
                          <div className="text-ink-secondary font-mono">Remaining: {item.remainingHours}h</div>
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ paddingTop: 8, fontSize: 11 }} />
                  <Bar dataKey="completedHours" name="Completed (h)" stackId="a" fill="#7cc4a0" maxBarSize={32} />
                  <Bar dataKey="remainingHours" name="Remaining (h)" stackId="a" fill="#352b46" radius={[3, 3, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Proof Composition + Unbacked Skills + Real Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Proof Vault Composition */}
        <div className="lg:col-span-4 surface-base rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="pb-3 border-b border-hairline">
              <h2 className="text-sm font-semibold text-ink-primary">Proof Vault Breakdown</h2>
              <p className="text-xs text-ink-muted">Entries categorized by artifact type.</p>
            </div>

            {proofDistribution.length === 0 ? (
              <div className="py-10 text-center text-xs text-ink-muted">No proof entries yet.</div>
            ) : (
              <>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={proofDistribution}
                        innerRadius={44}
                        outerRadius={68}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {proofDistribution.map((entry, idx) => (
                          <Cell
                            key={`cell-${idx}`}
                            fill={entry.color}
                            stroke="#14101c"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ payload }) => {
                          if (!payload || payload.length === 0) return null;
                          const item = payload[0].payload;
                          return (
                            <div className="p-2 rounded-md surface-popover text-xs">
                              <span className="font-medium text-ink-primary">{item.name}: </span>
                              <span className="font-mono text-rose-300">
                                {item.value} {item.value === 1 ? 'item' : 'items'}
                              </span>
                            </div>
                          );
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1.5">
                  {proofDistribution.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-ink-secondary">{item.name}</span>
                      </div>
                      <span className="font-mono text-ink-muted">
                        {item.value} {item.value === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Skills Without Backing Evidence */}
        <div className="lg:col-span-4 surface-base rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="pb-3 border-b border-hairline">
              <h2 className="text-sm font-semibold text-ink-primary">
                Skills Without Linked Proof ({unbackedSkills.length})
              </h2>
              <p className="text-xs text-ink-muted">
                Skills in your matrix that do not yet have a project or writeup attached.
              </p>
            </div>

            {unbackedSkills.length === 0 ? (
              <div className="py-8 text-center text-xs text-sage-400">
                Every tracked skill has at least one piece of evidence in Proof Vault.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {unbackedSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="p-2.5 rounded-md bg-plum-900/60 border border-hairline flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-ink-primary truncate">{sk.name}</div>
                      <div className="text-[10px] font-mono text-ink-muted">
                        {sk.category} · {sk.priority}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-rose-300 shrink-0">
                      {sk.currentLevel}/{sk.targetLevel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setCurrentPage('proof-vault')}
            className="text-xs text-rose-300 hover:text-rose-200 font-medium text-left"
          >
            Attach evidence in Proof Vault →
          </button>
        </div>

        {/* Real Activity Log */}
        <div className="lg:col-span-4 surface-base rounded-xl p-5 space-y-3">
          <div className="pb-3 border-b border-hairline">
            <h2 className="text-sm font-semibold text-ink-primary">Activity Log</h2>
            <p className="text-xs text-ink-muted">Chronological record of actions in this workspace.</p>
          </div>

          {state.activityLog.length === 0 ? (
            <div className="py-8 text-center text-xs text-ink-muted">
              Complete a task, update a skill, or practice a prompt to record activity.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {state.activityLog.slice(0, 12).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start gap-2.5 text-xs pb-2 border-b border-hairline last:border-b-0"
                >
                  <Clock className="w-3.5 h-3.5 text-ink-muted shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-ink-secondary leading-snug">{entry.summary}</div>
                    <div className="text-[10px] font-mono text-ink-muted mt-0.5">
                      {entry.date}
                      {entry.hours ? ` · ${entry.hours}h` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
