import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  AlertTriangle,
  Bell,
  ChevronRight,
  Compass,
  ExternalLink,
  Home,
  LogIn,
  LogOut,
  MessageCircle,
  Moon,
  MoonStar,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Search,
  Store,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { useUiStore } from '../../store/ui';
import { useAuthStore } from '../../store/auth';
import { HardCard } from '../brand/HardCard';
import { NightAtmosphere } from '../brand/NightAtmosphere';
import { PillButton } from '../brand/PillButton';
import { DemoPlayer } from '../demo/DemoPlayer';

const ALL_NAV_ITEMS = [
  { to: '/', key: 'nav.overview', icon: Home, roles: ['GUEST', 'BUYER', 'SELLER'] as const },
  { to: '/new-request', key: 'nav.findPart', icon: Search, roles: ['BUYER'] as const },
  { to: '/track', key: 'nav.requests', icon: Activity, roles: ['BUYER'] as const },
  { to: '/seller', key: 'nav.sellerDesk', icon: Store, roles: ['SELLER'] as const },
  { to: '/inventory', key: 'nav.inventory', icon: Package, roles: ['SELLER'] as const },
  { to: '/impact', key: 'nav.impact', icon: TrendingUp, roles: ['GUEST', 'BUYER', 'SELLER'] as const },
  { to: '/scale', key: 'nav.scalePlan', icon: Compass, roles: ['GUEST', 'BUYER', 'SELLER'] as const },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const {
    theme,
    toggleTheme,
    lang,
    setLang,
    demoRunning,
    setDemoRunning,
    afterHoursMode,
    toggleAfterHoursMode,
    sidebarCollapsed,
    toggleSidebar,
  } = useUiStore();
  const { user, logout } = useAuthStore();
  const [bannerOpen, setBannerOpen] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  const navigate = useNavigate();

  const currentRole: 'GUEST' | 'BUYER' | 'SELLER' = user?.role ?? 'GUEST';
  const navItems = ALL_NAV_ITEMS.filter((item) =>
    (item.roles as readonly string[]).includes(currentRole),
  );

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      <NightAtmosphere />
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex lg:shrink-0 lg:flex-col bg-surface border-r border-line justify-between sticky top-0 h-screen transition-[width,padding] duration-200 ease-in-out overflow-hidden',
          sidebarCollapsed ? 'lg:w-[84px] p-4' : 'lg:w-[320px] p-6',
        )}
      >
        <div>
          {/* Top-left minimize / expand control */}
          <div className={cn('flex items-center mb-5', sidebarCollapsed ? 'justify-center' : 'justify-start gap-3')}>
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Minimize sidebar'}
              aria-expanded={!sidebarCollapsed}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Minimize sidebar'}
              className="h-9 w-9 shrink-0 rounded-xl border border-line bg-surface hover:bg-sand text-ink-soft hover:text-ink flex items-center justify-center transition-colors"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
            {!sidebarCollapsed && (
              <button
                onClick={() => navigate('/scale')}
                className="text-xs font-medium text-muted hover:text-ink transition-colors inline-flex items-center gap-1 whitespace-nowrap"
              >
                ← All Clusters
              </button>
            )}
          </div>

          <div className={cn('mb-6', sidebarCollapsed && 'flex flex-col items-center')}>
            <div className="flex items-center gap-2.5" title={sidebarCollapsed ? 'PartLink · MIDC Hingna Pilot' : undefined}>
              <div className="h-9 w-9 shrink-0 rounded-xl bg-cta-bg text-cta-fg flex items-center justify-center font-display font-extrabold text-lg">
                P
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-lg leading-tight truncate">PartLink</div>
                  <div className="text-xs text-ink-soft truncate">MIDC Hingna Pilot</div>
                </div>
              )}
            </div>
            {sidebarCollapsed ? (
              <span
                className="mt-3 h-2 w-2 rounded-full bg-success"
                title="Live · 23 sellers online"
                aria-label="Live · 23 sellers online"
              />
            ) : (
              <div className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-ink-soft whitespace-nowrap">
                <span className="h-2 w-2 rounded-full bg-success shrink-0" />
                <span>Live · 23 sellers online</span>
              </div>
            )}
          </div>

          <div className="border-t border-line pt-5">
            {!sidebarCollapsed && (
              <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted mb-3 px-3">
                WORKSPACE
              </span>
            )}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    title={sidebarCollapsed ? t(item.key) : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center h-11 rounded-full text-sm font-semibold transition-colors',
                        sidebarCollapsed ? 'w-11 mx-auto justify-center px-0' : 'justify-between px-4',
                        isActive
                          ? 'bg-orchid text-on-accent'
                          : 'text-ink-soft hover:bg-sand hover:text-ink',
                      )
                    }
                  >
                    {({ isActive }) =>
                      sidebarCollapsed ? (
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      ) : (
                        <>
                          <span className="flex items-center gap-3 whitespace-nowrap">
                            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                            {t(item.key)}
                          </span>
                          {isActive && <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />}
                        </>
                      )
                    }
                  </NavLink>
                );
              })}
              <button
                onClick={() => setDemoRunning(true)}
                title={sidebarCollapsed ? 'Run 2-Min Demo' : undefined}
                aria-label={sidebarCollapsed ? 'Run 2-Min Demo' : undefined}
                className={cn(
                  'flex items-center h-11 rounded-full text-sm font-semibold text-indigo hover:bg-lavender/60 transition-colors',
                  sidebarCollapsed ? 'w-11 mx-auto justify-center px-0' : 'w-full justify-between px-4',
                )}
              >
                {sidebarCollapsed ? (
                  <Play className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                ) : (
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <Play className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    Run 2-Min Demo
                  </span>
                )}
              </button>
            </nav>
          </div>
        </div>

        <div className="border-t border-line pt-4 space-y-1">
          <NavLink
            to="/styleguide"
            title={sidebarCollapsed ? 'Design System' : undefined}
            aria-label={sidebarCollapsed ? 'Design System' : undefined}
            className={cn(
              'flex items-center h-10 rounded-full text-xs font-medium text-ink-soft hover:bg-sand',
              sidebarCollapsed ? 'w-10 mx-auto justify-center px-0' : 'justify-between px-4',
            )}
          >
            {!sidebarCollapsed && <span className="whitespace-nowrap">Design System</span>}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          </NavLink>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-12">
        {/* Top Strip */}
        <header className="flex items-center justify-between lg:justify-end gap-3 px-4 md:px-10 py-4 border-b border-line bg-surface/60">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="h-8 w-8 rounded-lg bg-cta-bg text-cta-fg flex items-center justify-center font-display font-extrabold">
              P
            </div>
            <span className="font-display font-extrabold text-base">PartLink</span>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {currentRole !== 'SELLER' && (
              <button
                type="button"
                onClick={toggleAfterHoursMode}
                aria-pressed={afterHoursMode}
                aria-label="Toggle Sunday 11 PM Night-Shift Mode"
                title="Twist S1: Sunday 11 PM Mode — Dealers closed & Stores In-Charge asleep"
                className={cn(
                  'h-10 px-3 rounded-full border text-xs font-mono font-bold inline-flex items-center gap-1.5 transition-colors',
                  afterHoursMode
                    ? 'bg-warning text-ink border-ink shadow-[2px_2px_0_0_var(--ink)]'
                    : 'bg-surface text-ink-soft border-line hover:text-ink',
                )}
              >
                <MoonStar className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span className="hidden sm:inline">{afterHoursMode ? '11 PM Sun ON' : '11 PM Sun'}</span>
              </button>
            )}
            <button
              aria-label="Notifications"
              className="h-10 w-10 rounded-full border border-line bg-surface flex items-center justify-center text-ink-soft hover:text-ink"
            >
              <Bell className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="h-10 w-10 rounded-full border border-line bg-surface flex items-center justify-center text-ink-soft hover:text-ink"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Sun className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
            <button
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="h-10 px-3 rounded-full border border-line bg-surface font-mono text-xs font-bold text-ink"
            >
              {lang === 'en' ? 'EN | हिं' : 'हिं | EN'}
            </button>
            {user ? (
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'hidden sm:inline-flex items-center h-8 px-2.5 rounded-full font-mono text-[10px] font-bold uppercase border',
                    user.role === 'SELLER'
                      ? 'bg-pink text-ink border-ink'
                      : 'bg-lavender text-ink border-ink',
                  )}
                >
                  {user.role}
                </span>
                <span className="hidden md:inline-flex items-center h-10 px-3 rounded-full border border-line bg-surface text-xs font-semibold text-ink max-w-[180px] truncate">
                  {user.company || user.name}
                </span>
                <button
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="h-10 px-3 rounded-full border border-line bg-surface hover:bg-sand text-xs font-semibold text-ink-soft hover:text-ink inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.75} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="h-10 px-4 rounded-full bg-orchid text-on-accent text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-95 transition-opacity"
              >
                <LogIn className="h-4 w-4" strokeWidth={1.75} />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </header>

        {/* Status Banner */}
        {(bannerOpen || afterHoursMode) && (
          <div
            className={cn(
              'border-b px-4 md:px-10 py-2.5 flex items-center justify-between text-xs md:text-sm font-medium text-ink',
              afterHoursMode ? 'bg-warning/20 border-warning/40' : 'bg-success/15 border-success/30',
            )}
          >
            <span>
              {afterHoursMode
                ? '☾ Sunday 11 PM Mode (Twist S1): Dealers are closed · Prioritizing 24×7 Night-Shift Factories & Gate-Bin Spares.'
                : '✓ Pilot live: 23 sellers across 4 MIDC areas are online.'}
            </span>
            {!afterHoursMode && (
              <button
                onClick={() => setBannerOpen(false)}
                aria-label="Dismiss banner"
                className="p-1 hover:bg-success/20 rounded-full"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
          </div>
        )}

        {/* Main Canvas */}
        <main className="flex-1 w-full max-w-[1500px] mx-auto px-4 md:px-10 py-6 md:py-8">
          {children}
        </main>
      </div>

      {/* Desktop Help Bubble */}
      <DemoPlayer />
      {!demoRunning && (
        <div className="hidden lg:block fixed bottom-6 right-6 z-40">
          {helpOpen && (
            <HardCard tone="surface" size="sm" className="w-72 mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-display font-bold text-base">Hi! How can we help?</span>
                <button onClick={() => setHelpOpen(false)} aria-label="Close help">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-ink-soft mb-3">
                PartLink matches broken-line part requests with nearby factories, dealers, and repair shops in minutes.
              </p>
              <div className="flex flex-col gap-2">
                {currentRole === 'SELLER' ? (
                  <PillButton variant="secondary" onClick={() => navigate('/seller')}>
                    Open Seller Desk
                  </PillButton>
                ) : (
                  <PillButton
                    variant="secondary"
                    onClick={() => navigate(user ? '/new-request' : '/login')}
                  >
                    {user ? 'Find a part now' : 'Sign in to get started'}
                  </PillButton>
                )}
                <PillButton variant="secondary" onClick={() => navigate('/scale')}>
                  How the pilot works
                </PillButton>
              </div>
            </HardCard>
          )}
          <button
            onClick={() => setHelpOpen((o) => !o)}
            aria-label="Help"
            className="relative h-14 w-14 rounded-full bg-violet text-white flex items-center justify-center shadow-[4px_4px_0_0_var(--ink)] border-2 border-ink hover:-translate-y-0.5 transition-transform ml-auto"
          >
            <MessageCircle className="h-6 w-6" strokeWidth={1.75} />
            <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-full bg-danger border-2 border-surface" />
          </button>
        </div>
      )}

      {/* Mobile Bottom Nav + SOS FAB (Buyer only) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-line px-2 py-2 flex items-center justify-around z-40">
        {(currentRole === 'SELLER'
          ? [
              { to: '/', label: 'Home', icon: Home },
              { to: '/seller', label: 'Seller', icon: Store },
              { to: '/inventory', label: 'Stock', icon: Package },
              { to: '/impact', label: 'Impact', icon: TrendingUp },
              { to: '/scale', label: 'Scale', icon: Compass },
            ]
          : currentRole === 'BUYER'
            ? [
                { to: '/', label: 'Home', icon: Home },
                { to: '/new-request', label: 'Find', icon: Search },
                { to: '/track', label: 'Requests', icon: Activity },
                { to: '/impact', label: 'Impact', icon: TrendingUp },
                { to: '/scale', label: 'Scale', icon: Compass },
              ]
            : [
                { to: '/', label: 'Home', icon: Home },
                { to: '/impact', label: 'Impact', icon: TrendingUp },
                { to: '/scale', label: 'Scale', icon: Compass },
                { to: '/login', label: 'Sign In', icon: LogIn },
              ]
        ).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center min-w-[56px] h-12 rounded-full px-3 text-[11px] font-semibold',
                  isActive ? 'bg-orchid text-white' : 'text-ink-soft',
                )
              }
            >
              <Icon className="h-4 w-4 mb-0.5" strokeWidth={1.75} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {currentRole === 'BUYER' && (
        <button
          onClick={() => navigate('/new-request')}
          aria-label="Line Down SOS"
          className="lg:hidden fixed bottom-20 right-4 z-40 h-14 px-4 rounded-full bg-danger text-white border-2 border-ink shadow-[4px_4px_0_0_var(--ink)] font-display font-bold text-sm flex items-center gap-2"
        >
          <AlertTriangle className="h-4 w-4" strokeWidth={2} />
          SOS
        </button>
      )}
    </div>
  );
}
