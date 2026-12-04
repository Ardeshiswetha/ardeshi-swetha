import {useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  FolderGit2,
  Map,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';
import {
  computeModuleProgress,
  computeOpportunityFit,
  computeReadinessMetrics,
  getProactiveRecommendations,
} from '../lib/metrics';
import type {ModuleId} from '../types/career';
import {ProgressRing} from './ProgressRing';

const MODULE_META: Array<{
  id: Exclude<ModuleId, 'dashboard' | 'agent'>;
  title: string;
  subtitle: string;
  icon: typeof Compass;
}> = [
  {id: 'discover', title: 'Discover', subtitle: 'Career fit quiz', icon: Compass},
  {id: 'roadmap', title: 'Roadmap', subtitle: '6-week milestones', icon: Map},
  {id: 'upskill', title: 'Learn & Upskill', subtitle: 'Skill gap plan', icon: BookOpen},
  {id: 'showcase', title: 'Build & Showcase', subtitle: 'Portfolio projects', icon: FolderGit2},
  {id: 'opportunities', title: 'Opportunities', subtitle: 'Events & contests', icon: Calendar},
  {id: 'identity', title: 'Identity', subtitle: 'LinkedIn & resume', icon: UserCheck},
  {id: 'internships', title: 'Internships & Jobs', subtitle: 'Prep & tracker', icon: Briefcase},
];

export function DashboardView() {
  const {
    state,
    setActiveModule,
    setShowOnboarding,
    setAgentDrawerOpen,
    trackOpportunity,
  } = useCareerStore();
  const [imgError, setImgError] = useState(false);

  const chosenPath = state.careerPaths.find(
    (p) => p.id === state.selectedPathId,
  );
  const readiness = computeReadinessMetrics(state);
  const moduleProgress = computeModuleProgress(state);
  const recommendations = getProactiveRecommendations(state);

  const upcomingOpps = [...state.opportunities]
    .map((opp) => ({
      ...opp,
      fit: computeOpportunityFit(opp, state.profile, chosenPath),
    }))
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 3);

  const initials = state.profile.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-8">
      {/* Primary Hero Card: Student Profile + Career Readiness Score */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
              {!imgError && state.profile.avatarUrl ? (
                <img
                  src={state.profile.avatarUrl}
                  alt={state.profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display text-lg font-semibold text-slate-700">
                  {initials}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span>{state.profile.year}</span>
                <span aria-hidden="true">·</span>
                <span>{state.profile.branch}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {state.profile.hoursPerWeek} hrs/week
                </span>
              </div>
              <h1 className="text-2xl font-semibold text-slate-900 tracking-tight mt-0.5 truncate">
                {state.profile.name}
              </h1>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                Target Path:{' '}
                <span className="font-medium text-slate-900">
                  {chosenPath?.title ?? 'Select a path in Discover'}
                </span>{' '}
                — {state.profile.goals}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-6 shrink-0">
            <ProgressRing
              percent={readiness.total}
              size={76}
              strokeWidth={7}
              label={`${readiness.total}%`}
            />
            <div>
              <p className="text-xs font-medium text-slate-500">
                Career Readiness Score
              </p>
              <p className="text-2xl font-semibold text-slate-900 tabular-nums">
                {readiness.total} / 100
              </p>
              <button
                type="button"
                onClick={() => setShowOnboarding(true)}
                className="text-xs font-medium text-blue-600 hover:underline mt-0.5 whitespace-nowrap">
                Edit student profile
              </button>
            </div>
          </div>
        </div>

        {/* Readiness Breakdown Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 mt-5 border-t border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Skills Depth</p>
            <p className="text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              {readiness.skillsScore} / 25
            </p>
            <p className="text-xs text-slate-500 tabular-nums">
              {state.profile.skills.length} active skills
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Roadmap Progress</p>
            <p className="text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              {readiness.roadmapScore} / 30
            </p>
            <p className="text-xs text-slate-500 tabular-nums">
              {moduleProgress.roadmap.label}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Portfolio Proof</p>
            <p className="text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              {readiness.projectsScore} / 25
            </p>
            <p className="text-xs text-slate-500 tabular-nums">
              {state.projects.length} projects shipped
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pipeline & Prep</p>
            <p className="text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              {readiness.executionScore} / 20
            </p>
            <p className="text-xs text-slate-500 tabular-nums">
              {state.applications.length} tracked · {state.interviewSessions.length} mocks
            </p>
          </div>
        </div>
      </section>

      {/* Two-Column Split: Agent Top 3 Actions + Upcoming Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Today’s Top 3 Recommended Actions
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Synthesized live from your roadmap, skill gaps, and deadlines.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAgentDrawerOpen(true);
                  setActiveModule('agent');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Ask AI Agent
              </button>
            </div>

            <div className="divide-y divide-slate-200">
              {recommendations.map((rec, index) => (
                <div
                  key={rec.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="font-mono text-xs font-medium text-blue-600 tabular-nums mt-0.5 shrink-0">
                      0{index + 1}.
                    </span>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {rec.text}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule(rec.module)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 self-start sm:self-center">
                    {rec.actionLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Upcoming High-Fit Deadlines
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Matched to {state.profile.interests.slice(0, 2).join(' & ')}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('opportunities')}
                className="text-xs font-medium text-blue-600 hover:underline whitespace-nowrap shrink-0">
                View all
              </button>
            </div>

            <div className="divide-y divide-slate-200">
              {upcomingOpps.map((opp) => {
                const isTracked = state.applications.some(
                  (a) => a.opportunityId === opp.id,
                );
                return (
                  <div
                    key={opp.id}
                    className="py-3.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {opp.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 mt-0.5 tabular-nums">
                        <span>{opp.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Due {opp.deadline}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-emerald-700">
                          {opp.fit}% fit
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => trackOpportunity(opp.id)}
                      disabled={isTracked}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        isTracked
                          ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-default'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-600 hover:text-blue-600'
                      }`}>
                      {isTracked ? 'Tracked' : 'Track'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Progress Ring per Module */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Ecosystem Module Progress
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Jump directly into any stage — changes sync automatically across all modules.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 pt-5">
          {MODULE_META.map((mod) => {
            const Icon = mod.icon;
            const prog = moduleProgress[mod.id];
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod.id)}
                className="group flex items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 hover:border-blue-600 bg-white text-left transition-colors">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-slate-900">
                    <Icon className="w-4 h-4 text-slate-500 group-hover:text-blue-600 shrink-0" />
                    <span className="text-sm font-semibold truncate">
                      {mod.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    {mod.subtitle} · {prog.label}
                  </p>
                </div>
                <ProgressRing percent={prog.percent} size={46} strokeWidth={4} />
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setActiveModule('agent')}
            className="group flex items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 hover:border-blue-600 bg-slate-50 text-left transition-colors">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-slate-900">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-sm font-semibold truncate">
                  AI Career Agent
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 truncate">
                Full context · {state.agentMessages.length} notes
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
          </button>
        </div>
      </section>
    </div>
  );
}
