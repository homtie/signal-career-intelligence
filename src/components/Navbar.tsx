import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  Scan,
  Layers,
  CalendarCheck,
  FolderGit2,
  MessageSquare,
  BarChart2,
  Settings,
  Bell,
  ChevronDown,
  Menu,
  X,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavPage } from '../types';

export const Navbar: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    state,
    avgSkillFulfillmentPercent,
    setIsOnboardingOpen,
    markNotificationRead,
    clearAllNotifications,
    currentRole,
    setCurrentRoleId,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(event.target as Node)) {
        setRoleSwitcherOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: NavPage; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'dashboard', label: 'Workspace', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'role-decoder', label: 'Role Decoder', icon: <Scan className="w-3.5 h-3.5" /> },
    { id: 'skill-gap', label: 'Skill Gap', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'sprint-planner', label: 'Sprint', icon: <CalendarCheck className="w-3.5 h-3.5" /> },
    { id: 'proof-vault', label: 'Proof Vault', icon: <FolderGit2 className="w-3.5 h-3.5" />, count: state.proofs.length },
    { id: 'interview-lab', label: 'Interview Lab', icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart2 className="w-3.5 h-3.5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  const handleNav = (id: NavPage) => {
    setCurrentPage(id);
    setMobileMenuOpen(false);
  };

  const initials = state.profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-hairline bg-plum-950/92 backdrop-blur-md">
      {/* Subtle Context Strip */}
      <div className="border-b border-hairline bg-plum-900/70 py-1.5 px-4 sm:px-6 text-[11px] font-mono text-ink-muted">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0 pr-3">
            <span className="text-rose-400 uppercase tracking-wider shrink-0">Goal</span>
            <span className="text-ink-muted shrink-0">/</span>
            <span className="text-ink-secondary truncate">
              {state.profile.primaryGoal}
            </span>

            {/* Active Target Role Switcher */}
            <div className="relative hidden md:block ml-1" ref={roleRef}>
              <button
                onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-plum-850 hover:bg-plum-800 border border-hairline text-[11px] text-lavender-300 transition-colors whitespace-nowrap"
                title="Switch active target role benchmark"
              >
                <span className="max-w-[210px] truncate">
                  {currentRole ? currentRole.title : state.profile.targetRole}
                </span>
                <ChevronDown className="w-3 h-3 text-ink-muted shrink-0" />
              </button>

              {roleSwitcherOpen && (
                <div className="absolute left-0 mt-1.5 w-72 surface-popover rounded-lg shadow-xl p-1.5 z-50 font-sans">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted px-2.5 py-1">
                    Active Role Benchmark
                  </div>
                  <div className="space-y-0.5">
                    {state.decodedRoles.map((role) => (
                      <button
                        key={role.id}
                        onClick={() => {
                          setCurrentRoleId(role.id);
                          setRoleSwitcherOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left text-xs transition-colors ${
                          state.currentRoleId === role.id
                            ? 'bg-plum-800 text-ink-primary'
                            : 'text-ink-secondary hover:bg-plum-850'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-medium truncate">{role.title}</div>
                          <div className="text-[11px] text-ink-muted truncate">{role.company}</div>
                        </div>
                        {state.currentRoleId === role.id && (
                          <Check className="w-3.5 h-3.5 text-rose-400 shrink-0 ml-2" />
                        )}
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        setRoleSwitcherOpen(false);
                        handleNav('role-decoder');
                      }}
                      className="w-full text-left px-2.5 py-2 mt-1 border-t border-hairline text-xs text-rose-300 hover:bg-plum-850 rounded-b-md"
                    >
                      + Decode another job description
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="whitespace-nowrap">
              Matrix Fit:{' '}
              <span className="text-rose-300 font-medium">{avgSkillFulfillmentPercent}%</span>
            </span>
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="hidden sm:inline-block text-ink-secondary hover:text-rose-300 transition-colors whitespace-nowrap"
            >
              Setup Guide
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 gap-4">
          {/* Brand + Nav */}
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="flex items-center gap-2 text-left shrink-0 group"
            >
              <div className="w-7 h-7 rounded-md bg-plum-850 border border-hairline-strong flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-rose-400 group-hover:scale-110 transition-transform" />
              </div>
              <span className="font-serif text-xl tracking-wide text-ink-primary whitespace-nowrap">
                SIGNAL
              </span>
            </button>

            {/* Desktop Links */}
            <nav className="hidden lg:flex items-center gap-0.5">
              {navItems.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-ink-primary bg-plum-800 border border-hairline-strong'
                        : 'text-ink-secondary hover:text-ink-primary hover:bg-plum-850/70 border border-transparent'
                    }`}
                  >
                    <span className={isActive ? 'text-rose-400' : 'text-ink-muted'}>{item.icon}</span>
                    <span>{item.label}</span>
                    {item.count !== undefined && (
                      <span className="text-[10px] font-mono text-ink-muted ml-0.5">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-md text-ink-secondary hover:text-ink-primary hover:bg-plum-850 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-400" />
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-80 surface-popover rounded-lg shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-hairline">
                    <span className="text-xs font-semibold text-ink-primary">Workspace Notes</span>
                    {state.notifications.length > 0 && (
                      <button
                        onClick={clearAllNotifications}
                        className="text-[11px] text-ink-muted hover:text-rose-300"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="mt-2 space-y-1.5 max-h-64 overflow-y-auto">
                    {state.notifications.length === 0 ? (
                      <div className="py-5 text-center text-xs text-ink-muted">No pending alerts.</div>
                    ) : (
                      state.notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => markNotificationRead(notif.id)}
                          className={`p-2.5 rounded-md border text-xs cursor-pointer transition-colors ${
                            notif.read
                              ? 'bg-plum-900/40 border-hairline text-ink-muted'
                              : 'bg-plum-850 border-hairline-strong text-ink-secondary'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="font-medium text-ink-primary">{notif.title}</span>
                            <span className="text-[10px] font-mono text-ink-muted">{notif.time}</span>
                          </div>
                          <p className="text-[11px] leading-relaxed">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Initials Pill */}
            <button
              onClick={() => handleNav('settings')}
              className="flex items-center gap-2 pl-2 border-l border-hairline group"
              title="Open Profile & Settings"
            >
              <div className="w-7 h-7 rounded-md bg-plum-800 border border-hairline-strong flex items-center justify-center text-[11px] font-mono font-semibold text-rose-300 group-hover:border-rose-400/50 transition-colors">
                {initials || 'LG'}
              </div>
              <span className="hidden xl:inline text-xs font-medium text-ink-secondary group-hover:text-ink-primary whitespace-nowrap">
                {state.profile.name}
              </span>
            </button>

            {/* Mobile Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-md text-ink-secondary hover:text-ink-primary hover:bg-plum-850"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-hairline bg-plum-950 px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-plum-800 text-ink-primary border border-hairline-strong'
                    : 'text-ink-secondary hover:bg-plum-850'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={isActive ? 'text-rose-400' : 'text-ink-muted'}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span className="text-[11px] font-mono text-ink-muted">{item.count}</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
