import {useState} from 'react';
import {
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  FolderGit2,
  LayoutDashboard,
  Map,
  Menu,
  PanelRight,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {CareerStoreProvider, useCareerStore} from './context/CareerStore';
import {computeReadinessMetrics} from './lib/metrics';
import type {ModuleId} from './types/career';
import {CareerAgentPanel} from './components/CareerAgentPanel';
import {DashboardView} from './components/DashboardView';
import {DiscoverView} from './components/DiscoverView';
import {IdentityView} from './components/IdentityView';
import {InternshipsView} from './components/InternshipsView';
import {OnboardingModal} from './components/OnboardingModal';
import {OpportunitiesView} from './components/OpportunitiesView';
import {RoadmapView} from './components/RoadmapView';
import {ShowcaseView} from './components/ShowcaseView';
import {UpskillView} from './components/UpskillView';

const NAV_ITEMS: Array<{
  id: ModuleId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard},
  {id: 'discover', label: '01. Discover', icon: Compass},
  {id: 'roadmap', label: '02. Roadmap', icon: Map},
  {id: 'upskill', label: '03. Learn & Upskill', icon: BookOpen},
  {id: 'showcase', label: '04. Build & Showcase', icon: FolderGit2},
  {id: 'opportunities', label: '05. Opportunities', icon: Calendar},
  {id: 'identity', label: '06. Identity', icon: UserCheck},
  {id: 'internships', label: '07. Internships & Jobs', icon: Briefcase},
  {id: 'agent', label: '08. AI Career Agent', icon: Sparkles},
];

function CareerOSShell() {
  const {
    state,
    activeModule,
    setActiveModule,
    showOnboarding,
    setShowOnboarding,
    agentDrawerOpen,
    setAgentDrawerOpen,
    lastActionToast,
    dismissToast,
    resetDemo,
  } = useCareerStore();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const readiness = computeReadinessMetrics(state);
  const activeNav = NAV_ITEMS.find((n) => n.id === activeModule);

  const renderMainView = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardView />;
      case 'discover':
        return <DiscoverView />;
      case 'roadmap':
        return <RoadmapView />;
      case 'upskill':
        return <UpskillView />;
      case 'showcase':
        return <ShowcaseView />;
      case 'opportunities':
        return <OpportunitiesView />;
      case 'identity':
        return <IdentityView />;
      case 'internships':
        return <InternshipsView />;
      case 'agent':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
                08. Your AI Career Agent
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Ask for next steps or execute actions directly across your roadmap, skills, and opportunities.
              </p>
            </div>
            <CareerAgentPanel variant="full" />
          </div>
        );
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="px-5 h-16 border-b border-slate-200 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveModule('dashboard');
            setMobileNavOpen(false);
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
          CareerOS
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Student Mini Summary */}
      <div className="px-5 py-4 border-b border-slate-200">
        <p className="text-sm font-semibold text-slate-900 truncate">
          {state.profile.name}
        </p>
        <p className="text-xs text-slate-500 truncate mt-0.5">
          {state.profile.year} · {state.profile.branch}
        </p>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-slate-500">Readiness</span>
          <span className="font-mono font-semibold text-blue-600 tabular-nums">
            {readiness.total}%
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-100 mt-1.5 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{width: `${readiness.total}%`}}
          />
        </div>
      </div>

      {/* 8 Modules + Dashboard Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="CareerOS Modules">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveModule(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left whitespace-nowrap ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}>
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-blue-600' : 'text-slate-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Controls */}
      <div className="p-3 border-t border-slate-200 space-y-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            setShowOnboarding(true);
            setMobileNavOpen(false);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          Edit Onboarding Profile
        </button>
        <button
          type="button"
          onClick={() => {
            resetDemo();
            setMobileNavOpen(false);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap">
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          Reset Demo
        </button>
      </div>
    </div>
  );

  const showSideDrawer = agentDrawerOpen && activeModule !== 'agent';

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0">
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                CareerOS
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {activeNav?.label ?? 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0">
              Onboarding
            </button>

            {activeModule !== 'agent' && (
              <button
                type="button"
                onClick={() => setAgentDrawerOpen(!agentDrawerOpen)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  agentDrawerOpen
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}>
                <PanelRight className="w-3.5 h-3.5" />
                <span>AI Agent</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Scroll Viewport + Persistent Right Agent Drawer */}
        <div className="flex-1 flex min-w-0">
          <main className="flex-1 min-w-0 px-4 sm:px-8 py-8">
            <div className="max-w-5xl mx-auto">{renderMainView()}</div>
          </main>

          {/* Desktop Persistent Right AI Career Agent Panel */}
          {showSideDrawer && (
            <aside className="hidden xl:block w-[360px] shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
              <CareerAgentPanel
                variant="drawer"
                onCloseDrawer={() => setAgentDrawerOpen(false)}
              />
            </aside>
          )}
        </div>
      </div>

      {/* Tablet / Mobile Slide-Over AI Agent Drawer */}
      {showSideDrawer && (
        <div className="fixed inset-0 z-40 xl:hidden flex justify-end pointer-events-none">
          <div
            className="fixed inset-0 bg-slate-900/30 pointer-events-auto"
            onClick={() => setAgentDrawerOpen(false)}
          />
          <div className="relative w-full max-w-sm h-full z-10 pointer-events-auto">
            <CareerAgentPanel
              variant="drawer"
              onCloseDrawer={() => setAgentDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Cross-Module Action Toast */}
      {lastActionToast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-md">
          <span>{lastActionToast}</span>
          <button
            type="button"
            onClick={dismissToast}
            className="text-slate-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {showOnboarding && <OnboardingModal />}
    </div>
  );
}

export default function App() {
  return (
    <CareerStoreProvider>
      <CareerOSShell />
    </CareerStoreProvider>
  );
}
