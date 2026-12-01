import React, { useState, useEffect } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const OnboardingModal: React.FC = () => {
  const { state, isOnboardingOpen, setIsOnboardingOpen, updateProfile } = useApp();
  const [step, setStep] = useState(1);

  const [name, setName] = useState(state.profile.name);
  const [headline, setHeadline] = useState(state.profile.headline);
  const [primaryGoal, setPrimaryGoal] = useState(state.profile.primaryGoal);
  const [currentFocus, setCurrentFocus] = useState(state.profile.currentFocus);
  const [targetRole, setTargetRole] = useState(state.profile.targetRole);
  const [timeline, setTimeline] = useState(state.profile.targetTimeline);

  useEffect(() => {
    if (isOnboardingOpen) {
      setName(state.profile.name);
      setHeadline(state.profile.headline);
      setPrimaryGoal(state.profile.primaryGoal);
      setCurrentFocus(state.profile.currentFocus);
      setTargetRole(state.profile.targetRole);
      setTimeline(state.profile.targetTimeline);
      setStep(1);
    }
  }, [isOnboardingOpen, state.profile]);

  useEffect(() => {
    if (!isOnboardingOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOnboardingOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOnboardingOpen, setIsOnboardingOpen]);

  if (!isOnboardingOpen) return null;

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || state.profile.name,
      headline: headline.trim() || state.profile.headline,
      primaryGoal: primaryGoal.trim() || state.profile.primaryGoal,
      currentFocus: currentFocus.trim() || state.profile.currentFocus,
      targetRole: targetRole.trim() || state.profile.targetRole,
      targetTimeline: timeline,
      onboardingCompleted: true,
    });
    setIsOnboardingOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Workspace Setup Guide"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-plum-950/85 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-xl surface-elevated rounded-xl shadow-2xl overflow-hidden">
        <div className="h-0.5 w-full bg-rose-400/50" />

        <button
          onClick={() => setIsOnboardingOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded-md text-ink-muted hover:text-ink-primary hover:bg-plum-800 transition-colors"
          aria-label="Close onboarding"
        >
          <X className="w-4 h-4" />
        </button>

        <form onSubmit={handleFinish} className="p-7 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400 mb-2">
                  SIGNAL · Personal Career Workspace
                </div>
                <h2 className="font-serif text-3xl text-ink-primary leading-tight">
                  Make your next move count.
                </h2>
                <p className="text-ink-secondary text-sm leading-relaxed mt-2">
                  SIGNAL helps you translate job descriptions into clear skill targets, structure focused learning sprints, and organize project evidence in one local-first workspace.
                </p>
              </div>

              <div className="border-t border-b border-hairline py-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="font-semibold text-ink-primary">1. Decode Roles</div>
                  <p className="text-ink-muted mt-1 leading-relaxed">
                    Parse pasted job descriptions locally to surface core requirements.
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-ink-primary">2. Track Gaps & Sprint</div>
                  <p className="text-ink-muted mt-1 leading-relaxed">
                    Rate skills 0–5 and turn priorities into 7, 30, or 90-day tasks.
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-ink-primary">3. Document Proof</div>
                  <p className="text-ink-muted mt-1 leading-relaxed">
                    Back every capability with repositories, papers, and project milestones.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] font-mono text-ink-muted">Step 1 of 2</span>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs transition-colors"
                >
                  <span>Personalize Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-lavender-400 mb-1">
                  Profile & Focus Calibration
                </div>
                <h2 className="font-serif text-2xl text-ink-primary">
                  Confirm your current focus
                </h2>
                <p className="text-xs text-ink-muted mt-1">
                  Everything is saved locally in your browser and can be edited anytime in Settings.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                  />
                </div>
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Role / Title</label>
                  <input
                    type="text"
                    required
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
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
                <label className="block font-mono text-ink-secondary mb-1">Current Learning Focus</label>
                <input
                  type="text"
                  required
                  value={currentFocus}
                  onChange={(e) => setCurrentFocus(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="text-xs">
                <label className="block font-mono text-ink-secondary mb-1">Timeline</label>
                <select
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                >
                  <option value="7-Day Focused Build Sprint">7-Day Focused Build Sprint</option>
                  <option value="30-Day Competency Bridge">30-Day Competency Bridge</option>
                  <option value="90-Day AI Engineering Readiness Plan">90-Day AI Engineering Readiness Plan</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-ink-muted hover:text-ink-primary"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save & Open Workspace</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
