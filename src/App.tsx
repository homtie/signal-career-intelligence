import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Toast } from './components/Toast';
import { OnboardingModal } from './components/OnboardingModal';
import { DashboardPage } from './pages/DashboardPage';
import { RoleDecoderPage } from './pages/RoleDecoderPage';
import { SkillGapPage } from './pages/SkillGapPage';
import { SprintPlannerPage } from './pages/SprintPlannerPage';
import { ProofVaultPage } from './pages/ProofVaultPage';
import { InterviewLabPage } from './pages/InterviewLabPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

const PageContent: React.FC = () => {
  const { currentPage } = useApp();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 w-full">
      {currentPage === 'dashboard' && <DashboardPage />}
      {currentPage === 'role-decoder' && <RoleDecoderPage />}
      {currentPage === 'skill-gap' && <SkillGapPage />}
      {currentPage === 'sprint-planner' && <SprintPlannerPage />}
      {currentPage === 'proof-vault' && <ProofVaultPage />}
      {currentPage === 'interview-lab' && <InterviewLabPage />}
      {currentPage === 'analytics' && <AnalyticsPage />}
      {currentPage === 'settings' && <SettingsPage />}
    </main>
  );
};

const Footer: React.FC = () => {
  const { setCurrentPage } = useApp();

  return (
    <footer className="w-full border-t border-hairline bg-plum-950/90 mt-14 py-7 text-xs text-ink-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="font-serif text-base text-ink-primary tracking-wide">SIGNAL</span>
          <span className="text-ink-muted">·</span>
          <span>Make your next move count.</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5">
          <button onClick={() => setCurrentPage('dashboard')} className="hover:text-rose-300 transition-colors">
            Workspace
          </button>
          <button onClick={() => setCurrentPage('role-decoder')} className="hover:text-rose-300 transition-colors">
            Role Decoder
          </button>
          <button onClick={() => setCurrentPage('skill-gap')} className="hover:text-rose-300 transition-colors">
            Skill Gap
          </button>
          <button onClick={() => setCurrentPage('sprint-planner')} className="hover:text-rose-300 transition-colors">
            Sprint
          </button>
          <button onClick={() => setCurrentPage('proof-vault')} className="hover:text-rose-300 transition-colors">
            Proof Vault
          </button>
          <button onClick={() => setCurrentPage('interview-lab')} className="hover:text-rose-300 transition-colors">
            Interview Lab
          </button>
          <button onClick={() => setCurrentPage('analytics')} className="hover:text-rose-300 transition-colors">
            Analytics
          </button>
        </div>

        <div className="font-mono text-[11px] text-ink-muted">
          Local-first · Browser persisted
        </div>
      </div>
    </footer>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-workspace-canvas text-ink-primary">
        <Navbar />
        <PageContent />
        <Footer />
        <Toast />
        <OnboardingModal />
      </div>
    </AppProvider>
  );
};

export default App;
