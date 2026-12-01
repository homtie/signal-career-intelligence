import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  ExternalLink,
  GitBranch,
  Trash2,
  Edit3,
  Copy,
  Check,
  Star,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProofItem, ProofType } from '../types';

export const ProofVaultPage: React.FC = () => {
  const {
    state,
    addProofItem,
    updateProofItem,
    deleteProofItem,
    evidenceBackedSkillsCount,
    showToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProofItem | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);

  // Modal Form State
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ProofType>('Project');
  const [description, setDescription] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [completionDate, setCompletionDate] = useState(new Date().toISOString().split('T')[0]);
  const [outcome, setOutcome] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [status, setStatus] = useState<'completed' | 'in_progress' | 'draft'>('completed');
  const [featured, setFeatured] = useState(false);

  const proofTypes: ('All' | ProofType)[] = [
    'All',
    'Project',
    'GitHub Repository',
    'Certificate',
    'Achievement',
    'Research',
    'Internship Work',
    'Technical Writeup',
  ];

  const filteredProofs = useMemo(() => {
    return state.proofs.filter((proof) => {
      const q = search.toLowerCase();
      const matchesSearch =
        proof.title.toLowerCase().includes(q) ||
        proof.description.toLowerCase().includes(q) ||
        (proof.outcome || '').toLowerCase().includes(q) ||
        proof.skillsLinked.some((s) => s.toLowerCase().includes(q));
      const matchesType = selectedType === 'All' || proof.type === selectedType;
      return matchesSearch && matchesType;
    });
  }, [state.proofs, search, selectedType]);

  const featuredProofs = filteredProofs.filter((p) => p.featured);
  const standardProofs = filteredProofs.filter((p) => !p.featured);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setTitle('');
    setType('Project');
    setDescription('');
    setLinkUrl('');
    setRepoUrl('');
    setCompletionDate(new Date().toISOString().split('T')[0]);
    setOutcome('');
    setSelectedSkills([]);
    setStatus('completed');
    setFeatured(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ProofItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setType(item.type);
    setDescription(item.description);
    setLinkUrl(item.linkUrl || '');
    setRepoUrl(item.repoUrl || '');
    setCompletionDate(item.completionDate);
    setOutcome(item.outcome || '');
    setSelectedSkills(item.skillsLinked);
    setStatus(item.status);
    setFeatured(item.featured);
    setIsModalOpen(true);
  };

  const handleSaveProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const payload = {
      title: title.trim(),
      type,
      description: description.trim(),
      linkUrl: linkUrl.trim() || undefined,
      repoUrl: repoUrl.trim() || undefined,
      completionDate,
      outcome: outcome.trim() || undefined,
      skillsLinked: selectedSkills,
      status,
      featured,
    };

    if (editingItem) {
      updateProofItem(editingItem.id, payload);
    } else {
      addProofItem(payload);
    }
    setIsModalOpen(false);
  };

  const handleCopyBrief = () => {
    const brief = `# Evidence Portfolio — ${state.profile.name}
Goal: ${state.profile.primaryGoal}
Focus: ${state.profile.currentFocus}

${state.proofs
  .map(
    (p) => `## ${p.title} (${p.type})
- Summary: ${p.description}
${p.outcome ? `- Outcome: ${p.outcome}` : ''}
- Skills: ${p.skillsLinked.join(', ') || 'General'}
${p.repoUrl ? `- GitHub: ${p.repoUrl}` : ''}${p.linkUrl ? `\n- Link: ${p.linkUrl}` : ''}`
  )
  .join('\n\n')}
`;
    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 1800);
    showToast('Copied Markdown portfolio summary', 'success');
  };

  const toggleSkillSelection = (skillName: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skillName) ? prev.filter((s) => s !== skillName) : [...prev, skillName]
    );
  };

  const renderProofCard = (proof: ProofItem, isFeaturedLayout: boolean) => (
    <article
      key={proof.id}
      className={`rounded-xl p-5 flex flex-col justify-between space-y-4 transition-colors ${
        isFeaturedLayout
          ? 'surface-elevated hover:border-rose-400/35'
          : 'surface-base hover:border-hairline-strong'
      }`}
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
          <div className="flex items-center gap-2 text-ink-muted uppercase">
            <span>{proof.type}</span>
            <span>·</span>
            <span>{proof.completionDate}</span>
          </div>

          <div className="flex items-center gap-1.5">
            {proof.featured && (
              <span title="Featured project" className="text-rose-300">
                <Star className="w-3.5 h-3.5 fill-rose-300" />
              </span>
            )}
            <span
              className={`px-2 py-0.5 rounded border capitalize ${
                proof.status === 'completed'
                  ? 'text-sage-400 border-sage-400/30 bg-plum-900'
                  : proof.status === 'in_progress'
                  ? 'text-ochre-400 border-ochre-400/30 bg-plum-900'
                  : 'text-ink-muted border-hairline bg-plum-900'
              }`}
            >
              {proof.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        <h3 className="font-serif text-2xl text-ink-primary leading-snug">{proof.title}</h3>

        <p className="text-xs text-ink-secondary leading-relaxed">{proof.description}</p>

        {proof.outcome && (
          <div className="p-2.5 rounded-md bg-plum-900/80 border border-hairline text-[11px] text-rose-200 leading-relaxed">
            <span className="font-mono text-[10px] uppercase text-ink-muted mr-1.5">Outcome:</span>
            {proof.outcome}
          </div>
        )}

        {proof.skillsLinked.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {proof.skillsLinked.map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded text-[10px] font-mono bg-plum-900 text-lavender-300 border border-hairline"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-hairline flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          {proof.repoUrl && (
            <a
              href={proof.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-plum-900 hover:bg-plum-800 border border-hairline text-[11px] text-ink-secondary hover:text-ink-primary transition-colors"
            >
              <GitBranch className="w-3 h-3" />
              <span>Repository</span>
            </a>
          )}
          {proof.linkUrl && (
            <a
              href={proof.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-plum-900 hover:bg-plum-800 border border-hairline text-[11px] text-rose-300 hover:text-rose-200 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Open</span>
            </a>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleOpenEdit(proof)}
            className="p-1.5 rounded-md text-ink-muted hover:text-ink-primary hover:bg-plum-800"
            title="Edit entry"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => deleteProofItem(proof.id)}
            className="p-1.5 rounded-md text-ink-muted hover:text-rose-400 hover:bg-plum-800"
            title="Delete entry"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400 mb-1.5">
            Personal Evidence Repository
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink-primary">Proof Vault</h1>
          <p className="text-sm text-ink-secondary mt-1 max-w-2xl">
            Document projects, repositories, research, certificates, and achievements, and link each entry directly to the technical skills it demonstrates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md surface-elevated hover:border-hairline-strong text-ink-primary text-xs font-medium transition-colors"
          >
            {copiedBrief ? (
              <Check className="w-3.5 h-3.5 text-sage-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-ink-muted" />
            )}
            <span>Copy Markdown Summary</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Evidence</span>
          </button>
        </div>
      </div>

      {/* Real Vault Counters */}
      <div className="grid grid-cols-3 gap-4 border-b border-hairline pb-6">
        <div>
          <div className="text-[11px] font-mono uppercase text-ink-muted">Total Entries</div>
          <div className="text-2xl font-mono font-semibold text-ink-primary mt-0.5">
            {state.proofs.length}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-mono uppercase text-ink-muted">Completed</div>
          <div className="text-2xl font-mono font-semibold text-sage-400 mt-0.5">
            {state.proofs.filter((p) => p.status === 'completed').length}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-mono uppercase text-ink-muted">Matrix Skills Backed</div>
          <div className="text-2xl font-mono font-semibold text-lavender-300 mt-0.5">
            {evidenceBackedSkillsCount} / {state.skills.length}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, research, skills..."
            className="w-full pl-8 pr-3 py-1.5 rounded-md bg-plum-900 border border-hairline text-xs text-ink-primary focus:outline-none focus:border-rose-400"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {proofTypes.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-2.5 py-1 rounded-md text-[11px] border transition-colors ${
                selectedType === t
                  ? 'bg-plum-800 border-hairline-strong text-ink-primary font-medium'
                  : 'bg-plum-900 border-hairline text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {filteredProofs.length === 0 ? (
        <div className="surface-base rounded-xl p-12 text-center text-xs text-ink-muted">
          No entries match your search or category filter.
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured Projects Section */}
          {featuredProofs.length > 0 && (
            <section className="space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400">
                Featured Projects & Evidence
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {featuredProofs.map((p) => renderProofCard(p, true))}
              </div>
            </section>
          )}

          {/* Supporting Repository */}
          {standardProofs.length > 0 && (
            <section className="space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-ink-muted">
                Additional Evidence & Write-ups
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {standardProofs.map((p) => renderProofCard(p, false))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Add / Edit Proof Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-plum-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg surface-elevated rounded-xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-ink-muted hover:text-ink-primary"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl text-ink-primary mb-1">
              {editingItem ? 'Edit Evidence Entry' : 'Add Evidence Entry'}
            </h3>
            <p className="text-xs text-ink-muted mb-4">
              Record a project, certificate, research writeup, or achievement and link supporting skills.
            </p>

            <form onSubmit={handleSaveProof} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-mono text-ink-secondary mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Research AI, Vision Transformer Experiment"
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ProofType)}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  >
                    <option value="Project">Project</option>
                    <option value="GitHub Repository">GitHub Repository</option>
                    <option value="Certificate">Certificate</option>
                    <option value="Achievement">Achievement</option>
                    <option value="Research">Research</option>
                    <option value="Internship Work">Internship Work</option>
                    <option value="Technical Writeup">Technical Writeup</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Date</label>
                  <input
                    type="date"
                    value={completionDate}
                    onChange={(e) => setCompletionDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What did you build or investigate? What technical decisions mattered?"
                  className="w-full p-2.5 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">
                  Outcome / Result (optional)
                </label>
                <input
                  type="text"
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  placeholder="Concrete result, benchmark, or learning takeaway"
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  />
                </div>
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Demo / Document URL</label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1.5">
                  Skills Backed by This Evidence
                </label>
                <div className="max-h-28 overflow-y-auto p-2 rounded-md bg-plum-900 border border-hairline flex flex-wrap gap-1.5">
                  {state.skills.map((skill) => {
                    const active = selectedSkills.includes(skill.name);
                    return (
                      <button
                        type="button"
                        key={skill.id}
                        onClick={() => toggleSkillSelection(skill.name)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors ${
                          active
                            ? 'bg-rose-500 text-plum-950 border-rose-400 font-semibold'
                            : 'bg-plum-850 text-ink-muted border-hairline hover:text-ink-primary'
                        }`}
                      >
                        {skill.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="rounded bg-plum-900 border-hairline text-rose-500 focus:ring-0"
                  />
                  <span>Feature on top of Proof Vault</span>
                </label>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="px-2.5 py-1 rounded-md bg-plum-900 border border-hairline text-ink-secondary"
                >
                  <option value="completed">Completed</option>
                  <option value="in_progress">In Progress</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="pt-3 border-t border-hairline flex justify-end gap-2">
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
                  {editingItem ? 'Save Changes' : 'Save Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
