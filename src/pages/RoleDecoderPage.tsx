import React, { useState } from 'react';
import {
  Scan,
  ArrowRight,
  Download,
  Trash2,
  Copy,
  Check,
  Layers,
  Plus,
  X,
  CalendarCheck,
  FileText,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DecodedRole, ExtractedSkill, SkillCategory } from '../types';

export const RoleDecoderPage: React.FC = () => {
  const {
    state,
    decodeRole,
    updateDecodedRole,
    syncSkillsFromRole,
    setCurrentPage,
    setCurrentRoleId,
    currentRole,
    deleteDecodedRole,
    showToast,
  } = useApp();

  const activeRole = currentRole || state.decodedRoles[0];

  const [title, setTitle] = useState(
    activeRole?.title || 'AI Engineer — Deep Learning & Multimodal Systems'
  );
  const [company, setCompany] = useState(activeRole?.company || 'Applied AI Engineering Track');
  const [seniority, setSeniority] = useState<
    'Intern / Student' | 'Entry / New Grad' | 'Junior' | 'Mid-Level' | 'Senior'
  >(activeRole?.targetSeniority || 'Entry / New Grad');
  const [jdText, setJdText] = useState(activeRole?.rawText || '');
  const [isParsing, setIsParsing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Editable skill add state for active role
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<SkillCategory>('Deep Learning & Architectures');
  const [newSkillPriority, setNewSkillPriority] = useState<'required' | 'preferred'>('required');

  const presets = [
    {
      name: 'AI Engineer — Deep Learning & Multimodal',
      title: 'AI Engineer — Deep Learning & Multimodal Systems',
      company: 'Applied AI Engineering Track',
      seniority: 'Entry / New Grad' as const,
      text: `We are seeking an AI Engineer to build, evaluate, and deploy deep learning systems spanning computer vision and transformer-based reasoning workflows.

Responsibilities:
- Design, train, and evaluate deep learning architectures including CNNs, Transformers, and Vision Transformers (ViT) in PyTorch.
- Build reliable retrieval-augmented generation (RAG) pipelines and vector search systems with clear evaluation benchmarks.
- Wrap trained models in low-latency Python / FastAPI inference services and containerize workloads with Docker.
- Profile GPU inference bottlenecks, experiment with quantization / ONNX export, and track ablation results systematically.

Requirements:
- Pursuing or completed a B.S./M.S. in Computer Science, AI, or related engineering field.
- Strong foundation in Python, PyTorch, linear algebra, and deep learning optimization.
- Preferred: Familiarity with CUDA profiling, mixed precision training, and technical paper implementation.`,
    },
    {
      name: 'ML Engineer — Computer Vision & ViT',
      title: 'Machine Learning Engineer — Computer Vision',
      company: 'Vision Systems Group',
      seniority: 'Intern / Student' as const,
      text: `Join our Computer Vision team working on representation learning, object detection, and Vision Transformers.

Responsibilities:
- Implement and train CNN and Vision Transformer (ViT) backbones in PyTorch for high-resolution visual understanding.
- Conduct controlled ablation experiments, analyze failure cases, and optimize inference latency with ONNX and TensorRT.
- Collaborate with product engineers to deploy containerized inference endpoints using Docker and FastAPI.

Requirements:
- Strong knowledge of Deep Learning, Convolutional Neural Networks (CNNs), Transformers, and linear algebra.
- Proficiency in Python, NumPy, and PyTorch.
- Nice to have: Experience with Weights & Biases, dataset curation pipelines, and mixed-precision training.`,
    },
    {
      name: 'LLM & RAG Systems Engineer',
      title: 'Applied AI Engineer — Retrieval & Evaluation',
      company: 'Knowledge Systems Lab',
      seniority: 'Junior' as const,
      text: `Build grounded document synthesis tools, semantic vector search pipelines, and automated evaluation harnesses.

Responsibilities:
- Develop RAG pipelines combining vector databases (FAISS, pgvector) with reranking and citation tracing.
- Fine-tune transformer encoders and evaluate retrieval recall and faithfulness metrics.
- Ship clean APIs in FastAPI and responsive TypeScript / React interfaces.

Requirements:
- Experience with Python, Transformers, Hugging Face, Vector Databases, and SQL.
- Strong technical writing and experimental debugging skills.
- Preferred: Docker containerization and CI/CD evaluation pipelines.`,
    },
  ];

  const handleApplyPreset = (preset: (typeof presets)[0]) => {
    setTitle(preset.title);
    setCompany(preset.company);
    setSeniority(preset.seniority);
    setJdText(preset.text);
    showToast(`Loaded "${preset.name}" into editor`, 'info');
  };

  const handleRunAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jdText.trim()) {
      showToast('Paste a job description first', 'error');
      return;
    }

    setIsParsing(true);
    setTimeout(() => {
      decodeRole({
        title: title.trim() || 'Untitled Role',
        company: company.trim() || 'Target Team',
        seniority,
        text: jdText,
      });
      setIsParsing(false);
    }, 250);
  };

  const handleToggleSkillPriority = (role: DecodedRole, skillId: string) => {
    const updated = role.technicalSkills.map((s) =>
      s.id === skillId
        ? { ...s, priority: s.priority === 'required' ? ('preferred' as const) : ('required' as const) }
        : s
    );
    updateDecodedRole(role.id, { technicalSkills: updated });
  };

  const handleRemoveExtractedSkill = (role: DecodedRole, skillId: string) => {
    const updated = role.technicalSkills.filter((s) => s.id !== skillId);
    updateDecodedRole(role.id, { technicalSkills: updated });
  };

  const handleAddUserSkillToRole = (e: React.FormEvent, role: DecodedRole) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    const newItem: ExtractedSkill = {
      id: `user-ext-${Date.now().toString(36)}`,
      name: newSkillName.trim(),
      category: newSkillCategory,
      priority: newSkillPriority,
      frequency: 1,
      source: 'user',
    };

    updateDecodedRole(role.id, {
      technicalSkills: [...role.technicalSkills, newItem],
    });
    setNewSkillName('');
  };

  const handleExportDossier = (role: DecodedRole) => {
    const markdown = `# ${role.title} — ${role.company}
**Level:** ${role.targetSeniority}  
**Parsed Date:** ${role.decodedAt}  
**Local Matrix Keyword Overlap:** ${role.overlapPercent}%

## Skills (${role.technicalSkills.length})
${role.technicalSkills
  .map((s) => `- **${s.name}** (${s.category}) — ${s.priority.toUpperCase()} [${s.source === 'parsed' ? 'Parsed from JD' : 'Added by user'}]`)
  .join('\n')}

## Extracted Responsibilities
${role.responsibilities.map((r) => `- ${r}`).join('\n')}

## Extracted Qualifications
${role.qualifications.map((q) => `- ${q}`).join('\n')}

## Matrix Comparison
- Matched in matrix: ${role.localComparison.matchedSkills.join(', ') || 'None'}
- Skills to strengthen: ${role.localComparison.skillsToGrow.join(', ') || 'None'}
- Not yet in matrix: ${role.localComparison.untrackedSkills.join(', ') || 'None'}

## Notes
${role.userNotes || 'None'}
`;

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${role.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Markdown role breakdown', 'success');
  };

  const handleCopyBreakdown = (role: DecodedRole) => {
    const summary = `${role.title} (${role.company}) — Required: ${role.technicalSkills
      .filter((s) => s.priority === 'required')
      .map((s) => s.name)
      .join(', ')}`;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    showToast('Copied skill summary', 'info');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400 mb-1.5">
            Local Rule-Based Parser
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink-primary">
            Role Decoder
          </h1>
          <p className="text-sm text-ink-secondary mt-1 max-w-2xl">
            Paste a job description to extract technical skills, responsibilities, and qualifications using local keyword matching, then compare and edit against your Skill Matrix.
          </p>
        </div>

        {/* Saved Role History */}
        {state.decodedRoles.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-ink-muted mr-1">Saved:</span>
            {state.decodedRoles.map((role) => (
              <button
                key={role.id}
                onClick={() => {
                  setCurrentRoleId(role.id);
                  setTitle(role.title);
                  setCompany(role.company);
                  setSeniority(role.targetSeniority);
                  setJdText(role.rawText);
                }}
                className={`px-2.5 py-1 rounded-md text-xs transition-colors border ${
                  activeRole?.id === role.id
                    ? 'bg-plum-800 border-hairline-strong text-ink-primary font-medium'
                    : 'bg-plum-900 border-hairline text-ink-muted hover:text-ink-secondary'
                }`}
              >
                {role.title.split('—')[0].trim()}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: User-Provided Job Description & Presets (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="surface-base rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-ink-muted">
                Sample Role Presets
              </span>
              <span className="text-[10px] font-mono text-lavender-300">User Input</span>
            </div>
            <div className="space-y-1.5">
              {presets.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-md bg-plum-900/70 hover:bg-plum-850 border border-hairline text-left text-xs transition-colors group"
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-medium text-ink-primary group-hover:text-rose-300 truncate">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-ink-muted truncate">{p.company}</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-rose-300 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleRunAnalysis} className="surface-base rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-hairline">
              <h2 className="text-sm font-semibold text-ink-primary">Job Description Input</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-plum-850 text-ink-muted border border-hairline">
                User-provided
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-mono text-ink-secondary mb-1">Role Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AI Engineer — Deep Learning"
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Company / Track</label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Applied AI Team"
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                  />
                </div>
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Level</label>
                  <select
                    value={seniority}
                    onChange={(e) => setSeniority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                  >
                    <option value="Intern / Student">Intern / Student</option>
                    <option value="Entry / New Grad">Entry / New Grad</option>
                    <option value="Junior">Junior</option>
                    <option value="Mid-Level">Mid-Level</option>
                    <option value="Senior">Senior</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">
                  Pasted Job Description
                </label>
                <textarea
                  rows={9}
                  required
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste responsibilities, requirements, and preferred qualifications here..."
                  className="w-full p-3 rounded-md bg-plum-900 border border-hairline text-ink-primary text-xs focus:outline-none focus:border-rose-400 font-mono leading-relaxed"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isParsing}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs transition-colors disabled:opacity-50"
            >
              <Scan className="w-3.5 h-3.5" />
              <span>{isParsing ? 'Parsing Text…' : 'Parse & Compare with Matrix'}</span>
            </button>
          </form>
        </div>

        {/* Right: Structured Breakdown (7 cols) */}
        <div className="lg:col-span-7">
          {activeRole ? (
            <div className="surface-base rounded-xl p-6 space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-hairline">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-plum-850 text-lavender-300 border border-lavender-line">
                      {activeRole.targetSeniority}
                    </span>
                    <span className="text-[11px] font-mono text-ink-muted">
                      Parsed {activeRole.decodedAt}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-ink-primary">
                    {activeRole.title}
                  </h2>
                  <div className="text-xs text-ink-secondary">{activeRole.company}</div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleExportDossier(activeRole)}
                    className="p-2 rounded-md bg-plum-850 hover:bg-plum-800 text-ink-secondary hover:text-ink-primary border border-hairline transition-colors"
                    title="Export Markdown"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleCopyBreakdown(activeRole)}
                    className="p-2 rounded-md bg-plum-850 hover:bg-plum-800 text-ink-secondary hover:text-ink-primary border border-hairline transition-colors"
                    title="Copy Summary"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-sage-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {state.decodedRoles.length > 1 && (
                    <button
                      onClick={() => deleteDecodedRole(activeRole.id)}
                      className="p-2 rounded-md bg-plum-850 hover:bg-plum-800 text-ink-muted hover:text-rose-400 border border-hairline transition-colors"
                      title="Delete Role"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Honest Local Overlap Comparison Banner */}
              <div className="p-4 rounded-lg bg-plum-900/80 border border-hairline space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-ink-primary">
                      Local Matrix Overlap:
                    </span>
                    <span className="font-mono text-sm font-semibold text-rose-300">
                      {activeRole.overlapPercent}%
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-ink-muted">
                    Calculated locally vs. your self-assessed skills
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                  <div>
                    <div className="text-[10px] font-mono text-sage-400 uppercase mb-1">
                      At Target ({activeRole.localComparison.matchedSkills.length})
                    </div>
                    <div className="text-ink-secondary text-[11px] leading-relaxed">
                      {activeRole.localComparison.matchedSkills.join(', ') || 'None yet'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-mono text-ochre-400 uppercase mb-1">
                      In Matrix / Growing ({activeRole.localComparison.skillsToGrow.length})
                    </div>
                    <div className="text-ink-secondary text-[11px] leading-relaxed">
                      {activeRole.localComparison.skillsToGrow.join(', ') || 'None'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-mono text-rose-400 uppercase mb-1">
                      Untracked ({activeRole.localComparison.untrackedSkills.length})
                    </div>
                    <div className="text-ink-secondary text-[11px] leading-relaxed">
                      {activeRole.localComparison.untrackedSkills.join(', ') || 'All tracked'}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-1.5 pt-2 border-t border-hairline text-[11px] text-ink-muted">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{activeRole.localComparison.methodologyNote}</span>
                </div>
              </div>

              {/* Editable Extracted Skills */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-ink-primary">
                      Extracted & Custom Skills ({activeRole.technicalSkills.length})
                    </h3>
                    <p className="text-[11px] text-ink-muted">
                      Click priority badge to toggle Required / Preferred, or add missing skills manually.
                    </p>
                  </div>

                  <button
                    onClick={() => syncSkillsFromRole(activeRole)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-plum-850 hover:bg-plum-800 border border-hairline-strong text-xs text-rose-300 font-medium transition-colors"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Sync Missing to Skill Matrix</span>
                  </button>
                </div>

                <div className="divide-y divide-hairline border border-hairline rounded-lg bg-plum-950/35">
                  {activeRole.technicalSkills.length === 0 ? (
                    <div className="p-4 text-xs text-ink-muted text-center">
                      No keyword rules matched automatically. Add skills manually below.
                    </div>
                  ) : (
                    activeRole.technicalSkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-ink-primary truncate">
                              {skill.name}
                            </span>
                            <span className="text-[10px] font-mono text-ink-muted">
                              {skill.source === 'parsed' ? 'Parsed' : 'Added by you'}
                            </span>
                          </div>
                          <div className="text-[11px] text-ink-muted">
                            {skill.category}
                            {skill.contextSnippet ? ` · "${skill.contextSnippet}"` : ''}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleSkillPriority(activeRole, skill.id)}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border transition-colors ${
                              skill.priority === 'required'
                                ? 'bg-rose-900/40 text-rose-300 border-rose-400/30'
                                : 'bg-plum-850 text-ink-muted border-hairline'
                            }`}
                            title="Click to toggle Required / Preferred"
                          >
                            {skill.priority}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveExtractedSkill(activeRole, skill.id)}
                            className="p-1 text-ink-muted hover:text-rose-400"
                            title="Remove from role breakdown"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Add custom skill inline */}
                <form
                  onSubmit={(e) => handleAddUserSkillToRole(e, activeRole)}
                  className="flex flex-col sm:flex-row gap-2 pt-1 text-xs"
                >
                  <input
                    type="text"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="Add missed requirement (e.g. TensorRT, LoRA)..."
                    className="flex-1 px-3 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                  />
                  <select
                    value={newSkillCategory}
                    onChange={(e) => setNewSkillCategory(e.target.value as SkillCategory)}
                    className="px-2.5 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-secondary"
                  >
                    <option value="Deep Learning & Architectures">Deep Learning</option>
                    <option value="Computer Vision & NLP">CV & NLP</option>
                    <option value="ML Systems & Backend">ML Systems</option>
                    <option value="MLOps & Infrastructure">MLOps</option>
                    <option value="Data & Algorithms">Data & Algos</option>
                    <option value="Research & Communication">Research</option>
                  </select>
                  <select
                    value={newSkillPriority}
                    onChange={(e) => setNewSkillPriority(e.target.value as 'required' | 'preferred')}
                    className="px-2.5 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-secondary"
                  >
                    <option value="required">Required</option>
                    <option value="preferred">Preferred</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md bg-plum-800 hover:bg-plum-750 border border-hairline-strong text-ink-primary font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </form>
              </div>

              {/* Responsibilities & Qualifications (Parsed from JD) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-hairline text-xs">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-mono uppercase text-[11px] text-ink-muted">
                      Parsed Responsibilities
                    </h4>
                  </div>
                  {activeRole.responsibilities.length === 0 ? (
                    <p className="text-ink-muted italic">No bullet responsibilities detected.</p>
                  ) : (
                    <ul className="space-y-1.5 text-ink-secondary leading-relaxed">
                      {activeRole.responsibilities.map((r, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-rose-400">–</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-2">
                  <h4 className="font-mono uppercase text-[11px] text-ink-muted">
                    Parsed Qualifications & Keywords
                  </h4>
                  {activeRole.qualifications.length > 0 && (
                    <ul className="space-y-1.5 text-ink-secondary leading-relaxed">
                      {activeRole.qualifications.map((q, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-lavender-400">–</span>
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {activeRole.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {activeRole.keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-plum-900 text-lavender-300 border border-hairline"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Editable User Notes on Role */}
              <div className="pt-4 border-t border-hairline space-y-2">
                <label className="block text-[11px] font-mono uppercase text-ink-muted">
                  Your Role Notes (User-Provided)
                </label>
                <textarea
                  rows={2}
                  value={activeRole.userNotes || ''}
                  onChange={(e) => updateDecodedRole(activeRole.id, { userNotes: e.target.value })}
                  placeholder="Add personal observations, team focus, or questions for this role..."
                  className="w-full p-2.5 rounded-md bg-plum-900 border border-hairline text-xs text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              {/* Footer Action */}
              <div className="pt-4 border-t border-hairline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-xs text-ink-secondary">
                  Suggested next sprint focus:{' '}
                  <span className="text-ink-primary font-medium">
                    {activeRole.suggestedSprintGoal}
                  </span>
                </div>
                <button
                  onClick={() => setCurrentPage('sprint-planner')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs shrink-0 transition-colors"
                >
                  <CalendarCheck className="w-3.5 h-3.5" />
                  <span>Plan Sprint from Gaps</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="surface-base rounded-xl p-12 text-center space-y-3">
              <FileText className="w-8 h-8 text-ink-muted mx-auto" />
              <div className="text-sm font-medium text-ink-primary">No Role Selected</div>
              <p className="text-xs text-ink-muted">
                Paste a job description on the left or pick a sample preset to inspect requirements.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
