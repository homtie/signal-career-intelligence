import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  Download,
  Upload,
  Save,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const {
    state,
    updateProfile,
    resetToDefaults,
    exportStateJson,
    importStateJson,
    clearAllNotifications,
    setIsOnboardingOpen,
    showToast,
  } = useApp();

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [headline, setHeadline] = useState(state.profile.headline);
  const [primaryGoal, setPrimaryGoal] = useState(state.profile.primaryGoal);
  const [currentFocus, setCurrentFocus] = useState(state.profile.currentFocus);
  const [targetRole, setTargetRole] = useState(state.profile.targetRole);
  const [dreamCompany, setDreamCompany] = useState(state.profile.dreamCompany);
  const [targetTimeline, setTargetTimeline] = useState(state.profile.targetTimeline);
  const [experienceLevel, setExperienceLevel] = useState(state.profile.experienceLevel);
  const [weeklyHours, setWeeklyHours] = useState(state.profile.weeklyHoursCommitment);

  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Sync form fields if state resets or imports
  useEffect(() => {
    setName(state.profile.name);
    setEmail(state.profile.email);
    setHeadline(state.profile.headline);
    setPrimaryGoal(state.profile.primaryGoal);
    setCurrentFocus(state.profile.currentFocus);
    setTargetRole(state.profile.targetRole);
    setDreamCompany(state.profile.dreamCompany);
    setTargetTimeline(state.profile.targetTimeline);
    setExperienceLevel(state.profile.experienceLevel);
    setWeeklyHours(state.profile.weeklyHoursCommitment);
  }, [state.profile]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      headline: headline.trim(),
      primaryGoal: primaryGoal.trim(),
      currentFocus: currentFocus.trim(),
      targetRole: targetRole.trim(),
      dreamCompany: dreamCompany.trim(),
      targetTimeline: targetTimeline.trim(),
      experienceLevel,
      weeklyHoursCommitment: Number(weeklyHours),
    });
  };

  const handleExportData = () => {
    const json = exportStateJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `signal-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported JSON backup', 'success');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result;
      if (typeof content === 'string') {
        setImportJsonText(content);
      }
    };
    reader.readAsText(file);
  };

  const handleImportDataSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importJsonText.trim()) return;
    const success = importStateJson(importJsonText);
    if (success) {
      setIsImportModalOpen(false);
      setImportJsonText('');
    }
  };

  const handleConfirmReset = () => {
    resetToDefaults();
    setIsResetConfirmOpen(false);
  };

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400 mb-1.5">
            Profile & LocalStorage Persistence
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink-primary">Settings</h1>
          <p className="text-sm text-ink-secondary mt-1 max-w-2xl">
            Manage your profile, learning focus, weekly sprint commitment, and JSON workspace backups.
          </p>
        </div>

        <button
          onClick={() => setIsOnboardingOpen(true)}
          className="px-3.5 py-2 rounded-md surface-elevated hover:border-hairline-strong text-xs font-medium text-ink-primary self-start sm:self-end transition-colors"
        >
          Open Setup Guide
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Form (8 cols) */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSaveProfile} className="surface-base rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-hairline">
              <h2 className="text-sm font-semibold text-ink-primary">Profile & Career Goals</h2>
              <span className="text-[11px] font-mono text-ink-muted">Saved in LocalStorage</span>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-lg bg-plum-900/70 border border-hairline">
              <div className="w-12 h-12 rounded-lg bg-plum-800 border border-hairline-strong flex items-center justify-center font-mono font-semibold text-base text-rose-300 shrink-0">
                {initials || 'LG'}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-ink-primary truncate">{name}</div>
                <div className="text-xs text-rose-300 truncate">{headline}</div>
                <div className="text-[11px] text-ink-muted truncate mt-0.5">
                  Goal: {primaryGoal} · Focus: {currentFocus}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-mono text-ink-secondary mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-mono text-ink-secondary mb-1">Role / Headline</label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-mono text-ink-secondary mb-1">Primary Goal</label>
                <input
                  type="text"
                  required
                  value={primaryGoal}
                  onChange={(e) => setPrimaryGoal(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">Target Role</label>
                <input
                  type="text"
                  required
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-mono text-ink-secondary mb-1">
                Current Learning Focus
              </label>
              <input
                type="text"
                required
                value={currentFocus}
                onChange={(e) => setCurrentFocus(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-mono text-ink-secondary mb-1">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                >
                  <option value="Engineering Student">Engineering Student</option>
                  <option value="New Graduate">New Graduate</option>
                  <option value="Junior Engineer">Junior Engineer</option>
                  <option value="Career Transitioner">Career Transitioner</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">Target Teams / Track</label>
                <input
                  type="text"
                  value={dreamCompany}
                  onChange={(e) => setDreamCompany(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                />
              </div>

              <div>
                <label className="block font-mono text-ink-secondary mb-1">
                  Weekly Hours Target
                </label>
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-mono text-ink-secondary mb-1">Target Timeframe</label>
              <input
                type="text"
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="pt-3 border-t border-hairline flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Profile</span>
              </button>
            </div>
          </form>
        </div>

        {/* Data Persistence & Reset (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          <div className="surface-base rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-ink-primary">Backup & Portability</h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Your profile, skill ratings, sprint tasks, proof entries, and interview notes stay on your device via browser LocalStorage.
            </p>
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleExportData}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-plum-850 hover:bg-plum-800 border border-hairline text-xs font-medium text-ink-primary transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-rose-400" />
                <span>Export Workspace JSON</span>
              </button>
              <button
                type="button"
                onClick={() => setIsImportModalOpen(true)}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-plum-850 hover:bg-plum-800 border border-hairline text-xs font-medium text-ink-primary transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-lavender-400" />
                <span>Import Workspace JSON</span>
              </button>
            </div>
          </div>

          <div className="surface-base rounded-xl p-5 space-y-3 border-rose-400/20">
            <h2 className="text-sm font-semibold text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Reset Workspace</span>
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Restore the default workspace state for Lavanya Gupta or clear notification alerts.
            </p>
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={clearAllNotifications}
                className="w-full py-2 rounded-md bg-plum-900 hover:bg-plum-850 border border-hairline text-xs text-ink-secondary transition-colors"
              >
                Clear Notifications
              </button>
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(true)}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-rose-900/35 hover:bg-rose-900/55 border border-rose-400/30 text-xs font-semibold text-rose-300 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Default Data</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-plum-950/85 backdrop-blur-sm">
          <div className="w-full max-w-md surface-elevated rounded-xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-serif text-xl text-ink-primary">Reset Workspace Data?</h3>
            </div>
            <p className="text-xs text-ink-secondary leading-relaxed">
              This restores the default profile, skills, sprint tasks, proof vault entries, and interview bank. Export a JSON backup first if you want to keep custom edits.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-3.5 py-2 rounded-md text-xs text-ink-muted hover:text-ink-primary"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import JSON Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-plum-950/85 backdrop-blur-sm">
          <div className="relative w-full max-w-lg surface-elevated rounded-xl shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setIsImportModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-ink-muted hover:text-ink-primary"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl text-ink-primary">Import JSON Backup</h3>
            <p className="text-xs text-ink-muted">
              Upload a previously exported `.json` file or paste its contents below.
            </p>

            <form onSubmit={handleImportDataSubmit} className="space-y-3 text-xs">
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="block w-full text-xs text-ink-secondary file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-hairline file:bg-plum-850 file:text-ink-primary hover:file:bg-plum-800"
              />
              <textarea
                rows={7}
                required
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder="Paste exported JSON..."
                className="w-full p-3 rounded-md bg-plum-900 border border-hairline text-ink-primary font-mono text-[11px] focus:outline-none focus:border-rose-400"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-3.5 py-2 rounded-md text-ink-muted hover:text-ink-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold"
                >
                  Restore Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
