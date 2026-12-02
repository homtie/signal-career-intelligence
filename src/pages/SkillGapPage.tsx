import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Edit3,
  CalendarCheck,
  X,
  FolderGit2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { PriorityLevel, SkillCategory, SkillItem } from '../types';
import { calculateSkillFulfillmentRatio } from '../utils/skillHelpers';

export const SkillGapPage: React.FC = () => {
  const {
    state,
    updateSkill,
    addSkill,
    deleteSkill,
    setCurrentPage,
    avgSkillFulfillmentPercent,
    skillsCoveragePercent,
    criticalGapsCount,
  } = useApp();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'gap' | 'name' | 'evidence'>('gap');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);

  // Modal Form state
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<SkillCategory>('Deep Learning & Architectures');
  const [formCurrent, setFormCurrent] = useState(2);
  const [formTarget, setFormTarget] = useState(4);
  const [formAction, setFormAction] = useState('');

  const categories: ('All' | SkillCategory)[] = [
    'All',
    'Deep Learning & Architectures',
    'Computer Vision & NLP',
    'ML Systems & Backend',
    'MLOps & Infrastructure',
    'Data & Algorithms',
    'Research & Communication',
  ];

  const priorities: ('All' | PriorityLevel)[] = [
    'All',
    'Critical',
    'Moderate',
    'Aligned',
    'Strength',
  ];

  const priorityCounts = useMemo(() => {
    return {
      Critical: state.skills.filter((s) => s.priority === 'Critical').length,
      Moderate: state.skills.filter((s) => s.priority === 'Moderate').length,
      Aligned: state.skills.filter((s) => s.priority === 'Aligned').length,
      Strength: state.skills.filter((s) => s.priority === 'Strength').length,
    };
  }, [state.skills]);

  const filteredSkills = useMemo(() => {
    return state.skills
      .filter((skill) => {
        const q = search.toLowerCase();
        const matchesSearch =
          skill.name.toLowerCase().includes(q) ||
          (skill.suggestedAction || '').toLowerCase().includes(q);
        const matchesCategory =
          selectedCategory === 'All' || skill.category === selectedCategory;
        const matchesPriority =
          selectedPriority === 'All' || skill.priority === selectedPriority;
        return matchesSearch && matchesCategory && matchesPriority;
      })
      .sort((a, b) => {
        if (sortBy === 'gap') return b.gap - a.gap || a.name.localeCompare(b.name);
        if (sortBy === 'evidence') return a.verifiedEvidenceCount - b.verifiedEvidenceCount;
        return a.name.localeCompare(b.name);
      });
  }, [state.skills, search, selectedCategory, selectedPriority, sortBy]);

  // Domain comparison data for meaningful visualization
  const domainComparisonData = useMemo(() => {
    const cats = categories.filter((c) => c !== 'All') as SkillCategory[];
    return cats
      .map((cat) => {
        const items = state.skills.filter((s) => s.category === cat);
        if (items.length === 0) return null;
        const current =
          Math.round((items.reduce((acc, s) => acc + s.currentLevel, 0) / items.length) * 10) / 10;
        const required =
          Math.round((items.reduce((acc, s) => acc + s.targetLevel, 0) / items.length) * 10) / 10;
        return {
          name: cat.split(' & ')[0],
          fullCategory: cat,
          current,
          required,
          count: items.length,
        };
      })
      .filter(Boolean) as {
      name: string;
      fullCategory: string;
      current: number;
      required: number;
      count: number;
    }[];
  }, [state.skills]);

  const openAddModal = () => {
    setEditingSkill(null);
    setFormName('');
    setFormCategory('Deep Learning & Architectures');
    setFormCurrent(2);
    setFormTarget(4);
    setFormAction('');
    setIsModalOpen(true);
  };

  const openEditModal = (skill: SkillItem) => {
    setEditingSkill(skill);
    setFormName(skill.name);
    setFormCategory(skill.category);
    setFormCurrent(skill.currentLevel);
    setFormTarget(skill.targetLevel);
    setFormAction(skill.suggestedAction || '');
    setIsModalOpen(true);
  };

  const handleSaveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingSkill) {
      const saved = updateSkill(editingSkill.id, {
        name: formName.trim(),
        category: formCategory,
        currentLevel: formCurrent,
        targetLevel: formTarget,
        suggestedAction: formAction.trim(),
      });
      if (saved) setIsModalOpen(false);
    } else {
      const added = addSkill({
        name: formName.trim(),
        category: formCategory,
        currentLevel: formCurrent,
        targetLevel: formTarget,
        suggestedAction: formAction.trim(),
      });
      if (added) setIsModalOpen(false);
    }
  };

  const getPriorityStyle = (priority: PriorityLevel) => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-900/45 text-rose-300 border-rose-400/35';
      case 'Moderate':
        return 'bg-plum-850 text-ochre-400 border-ochre-400/30';
      case 'Aligned':
        return 'bg-plum-850 text-lavender-300 border-lavender-line';
      case 'Strength':
        return 'bg-plum-850 text-sage-400 border-sage-400/30';
    }
  };

  const skillsNeedingWork = state.skills.filter((s) => s.gap > 0).length;
  const skillsAtTarget = state.skills.filter((s) => s.currentLevel >= s.targetLevel).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400 mb-1.5">
            Self-Assessed Matrix (0–5 Scale)
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink-primary">
            Skill Gap Analysis
          </h1>
          <p className="text-sm text-ink-secondary mt-1 max-w-2xl">
            Compare required engineering capabilities against your current proficiency. Adjust ratings inline to prioritize your next sprint.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Skill</span>
          </button>
          <button
            onClick={() => setCurrentPage('sprint-planner')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md surface-elevated hover:border-hairline-strong text-ink-primary text-xs font-medium transition-colors"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-rose-400" />
            <span>Build Sprint from Gaps</span>
          </button>
        </div>
      </div>

      {/* Real Progress Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-base rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-ink-muted">Overall Fulfillment</div>
          <div className="text-2xl font-mono font-semibold text-ink-primary">
            {avgSkillFulfillmentPercent}%
          </div>
          <div className="w-full h-1 bg-plum-950 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-rose-400 transition-all"
              style={{ width: `${avgSkillFulfillmentPercent}%` }}
            />
          </div>
        </div>

        <div className="surface-base rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-ink-muted">At Target Level</div>
          <div className="text-2xl font-mono font-semibold text-sage-400">
            {skillsAtTarget} / {state.skills.length}
          </div>
          <div className="text-xs text-ink-muted">{skillsCoveragePercent}% of tracked skills</div>
        </div>

        <div className="surface-base rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-ink-muted">Skills to Improve</div>
          <div className="text-2xl font-mono font-semibold text-lavender-300">
            {skillsNeedingWork}
          </div>
          <div className="text-xs text-ink-muted">Below required bar</div>
        </div>

        <div className="surface-base rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-ink-muted">Critical Priority</div>
          <div className="text-2xl font-mono font-semibold text-rose-300">
            {criticalGapsCount}
          </div>
          <div className="text-xs text-ink-muted">Gap of 2+ levels</div>
        </div>
      </div>

      {/* Meaningful Visualizations: Domain Comparison + Priority Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 surface-base rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-hairline">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">
                Current vs. Required Level by Domain
              </h2>
              <p className="text-xs text-ink-muted">
                Mean proficiency across your skills on the 0–5 scale.
              </p>
            </div>
            <span className="text-[11px] font-mono text-ink-muted">0 None → 5 Expert</span>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={domainComparisonData}
                margin={{ top: 8, right: 12, left: -24, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#251e33" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#b8b0be', fontSize: 11 }} />
                <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fill: '#7f778a', fontSize: 10 }} />
                <Tooltip
                  content={({ payload }) => {
                    if (!payload || payload.length === 0) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="p-3 rounded-md surface-popover text-xs space-y-1">
                        <div className="font-semibold text-ink-primary">{item.fullCategory}</div>
                        <div className="font-mono text-rose-300">Current avg: {item.current} / 5</div>
                        <div className="font-mono text-lavender-300">Required avg: {item.required} / 5</div>
                        <div className="text-ink-muted">{item.count} skills in domain</div>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                <Bar dataKey="current" name="Current Level" fill="#d88c9a" radius={[3, 3, 0, 0]} maxBarSize={26} />
                <Bar dataKey="required" name="Required Level" fill="#7b67a8" radius={[3, 3, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Breakdown & Quick Filter */}
        <div className="lg:col-span-4 surface-base rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="pb-3 border-b border-hairline">
              <h2 className="text-sm font-semibold text-ink-primary">Priority Distribution</h2>
              <p className="text-xs text-ink-muted">Click any tier to filter the matrix below.</p>
            </div>

            <div className="space-y-3">
              {(['Critical', 'Moderate', 'Aligned', 'Strength'] as PriorityLevel[]).map((tier) => {
                const count = priorityCounts[tier];
                const pct =
                  state.skills.length > 0 ? Math.round((count / state.skills.length) * 100) : 0;
                const isSelected = selectedPriority === tier;

                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedPriority(isSelected ? 'All' : tier)}
                    className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-plum-800 border-hairline-strong'
                        : 'bg-plum-900/50 border-hairline hover:bg-plum-850'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-ink-primary">{tier}</span>
                      <span className="font-mono text-ink-secondary">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-plum-950 rounded-full overflow-hidden">
                      <div
                        className={
                          tier === 'Critical'
                            ? 'h-full bg-rose-400'
                            : tier === 'Moderate'
                            ? 'h-full bg-ochre-400'
                            : tier === 'Aligned'
                            ? 'h-full bg-lavender-400'
                            : 'h-full bg-sage-400'
                        }
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-hairline text-[11px] text-ink-muted">
            Tip: Link projects in Proof Vault to back skills with concrete evidence.
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter skills or suggested actions..."
            className="w-full pl-8 pr-3 py-1.5 rounded-md bg-plum-900 border border-hairline text-xs text-ink-primary focus:outline-none focus:border-rose-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-secondary"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Domains' : c}
              </option>
            ))}
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-2.5 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-secondary"
          >
            {priorities.map((p) => (
              <option key={p} value={p}>
                {p === 'All' ? 'All Priorities' : p}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-secondary"
          >
            <option value="gap">Sort: Largest Gap</option>
            <option value="evidence">Sort: Least Evidence</option>
            <option value="name">Sort: Name (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Structured Skill Gap Matrix */}
      <div className="surface-base rounded-xl overflow-hidden">
        {/* Desktop Header Row */}
        <div className="hidden lg:grid grid-cols-12 gap-4 px-5 py-3 border-b border-hairline bg-plum-900/70 text-[11px] font-mono uppercase tracking-wider text-ink-muted">
          <div className="col-span-4">Skill & Practical Next Step</div>
          <div className="col-span-2">Priority & Proof</div>
          <div className="col-span-3">Current Level (0–5)</div>
          <div className="col-span-2">Required Level (0–5)</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>

        {filteredSkills.length === 0 ? (
          <div className="p-10 text-center text-xs text-ink-muted">
            No skills match your active filters.
          </div>
        ) : (
          <div className="divide-y divide-hairline">
            {filteredSkills.map((skill) => {
              const progressPct = Math.round(
                calculateSkillFulfillmentRatio(skill.currentLevel, skill.targetLevel) * 100
              );

              return (
                <div
                  key={skill.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-plum-850/40 transition-colors"
                >
                  {/* Skill Name + Category + Practical Action */}
                  <div className="lg:col-span-4 space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink-primary">{skill.name}</span>
                    </div>
                    <div className="text-[11px] font-mono text-ink-muted">{skill.category}</div>
                    {skill.suggestedAction && (
                      <p className="text-xs text-ink-secondary leading-relaxed pt-0.5">
                        {skill.suggestedAction}
                      </p>
                    )}
                    {/* Inline Progress Indicator */}
                    <div className="flex items-center gap-2 pt-1 max-w-xs">
                      <div className="flex-1 h-1 bg-plum-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            skill.gap === 0 ? 'bg-sage-400' : 'bg-rose-400'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-ink-muted">
                        {skill.gap > 0 ? `-${skill.gap} gap` : 'On target'}
                      </span>
                    </div>
                  </div>

                  {/* Priority & Proof Count */}
                  <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono border ${getPriorityStyle(
                        skill.priority
                      )}`}
                    >
                      {skill.priority}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentPage('proof-vault')}
                      className="inline-flex items-center gap-1 text-[11px] text-ink-muted hover:text-lavender-300"
                    >
                      <FolderGit2 className="w-3 h-3" />
                      <span>
                        {skill.verifiedEvidenceCount}{' '}
                        {skill.verifiedEvidenceCount === 1 ? 'proof' : 'proofs'}
                      </span>
                    </button>
                  </div>

                  {/* Current Level Interactive Stepper */}
                  <div className="lg:col-span-3 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono lg:hidden">
                      <span className="text-ink-muted">Current Level</span>
                      <span className="text-rose-300">{skill.currentLevel}/5</span>
                    </div>
                    <div className="grid grid-cols-6 gap-1 max-w-[220px]">
                      {[0, 1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => updateSkill(skill.id, { currentLevel: lvl })}
                          className={`py-1 rounded text-[11px] font-mono transition-colors border ${
                            skill.currentLevel === lvl
                              ? 'bg-rose-500 text-plum-950 border-rose-400 font-semibold'
                              : lvl < skill.currentLevel
                              ? 'bg-rose-900/35 text-rose-200 border-rose-400/20'
                              : 'bg-plum-900 text-ink-muted border-hairline hover:text-ink-primary'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Required Level Interactive Stepper */}
                  <div className="lg:col-span-2 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono lg:hidden">
                      <span className="text-ink-muted">Required Level</span>
                      <span className="text-lavender-300">{skill.targetLevel}/5</span>
                    </div>
                    <div className="grid grid-cols-6 gap-1 max-w-[180px]">
                      {[0, 1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => updateSkill(skill.id, { targetLevel: lvl })}
                          className={`py-1 rounded text-[11px] font-mono transition-colors border ${
                            skill.targetLevel === lvl
                              ? 'bg-lavender-400 text-plum-950 border-lavender-300 font-semibold'
                              : lvl < skill.targetLevel
                              ? 'bg-lavender-900/50 text-lavender-200 border-lavender-line'
                              : 'bg-plum-900 text-ink-muted border-hairline hover:text-ink-primary'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Edit / Delete Actions */}
                  <div className="lg:col-span-1 flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(skill)}
                      className="p-1.5 rounded-md text-ink-muted hover:text-ink-primary hover:bg-plum-800"
                      title="Edit skill details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSkill(skill.id)}
                      className="p-1.5 rounded-md text-ink-muted hover:text-rose-400 hover:bg-plum-800"
                      title="Delete skill"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Skill Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-plum-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md surface-elevated rounded-xl shadow-2xl p-6">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-ink-muted hover:text-ink-primary"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl text-ink-primary mb-1">
              {editingSkill ? 'Edit Skill' : 'Add Skill to Matrix'}
            </h3>
            <p className="text-xs text-ink-muted mb-4">
              Set your current level, required level, and a practical next action.
            </p>

            <form onSubmit={handleSaveSkill} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-mono text-ink-secondary mb-1">Skill Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. FlashAttention & CUDA Kernels"
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">Domain</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as SkillCategory)}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                >
                  {categories
                    .filter((c) => c !== 'All')
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">
                    Current Level (0–5)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={formCurrent}
                    onChange={(e) => setFormCurrent(Math.min(5, Math.max(0, Number(e.target.value))))}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">
                    Required Level (0–5)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={formTarget}
                    onChange={(e) => setFormTarget(Math.min(5, Math.max(0, Number(e.target.value))))}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">
                  Suggested Practical Action
                </label>
                <textarea
                  rows={2}
                  value={formAction}
                  onChange={(e) => setFormAction(e.target.value)}
                  placeholder="Concrete step to close this gap..."
                  className="w-full p-2.5 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-md text-ink-muted hover:text-ink-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold"
                >
                  {editingSkill ? 'Save Changes' : 'Add Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
