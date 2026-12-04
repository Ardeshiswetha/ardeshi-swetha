import {useState} from 'react';
import {CheckSquare, Loader2, RefreshCw, Square} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';
import {callCareerAI} from '../lib/ai';
import type {RoadmapWeek} from '../types/career';
import {AIErrorBanner} from './AIErrorBanner';

interface RawRoadmapWeek {
  weekNumber: number;
  theme: string;
  milestones: Array<{
    id: string;
    title: string;
    skillTag: string;
    estimatedHours: number;
  }>;
}

export function RoadmapView() {
  const {state, toggleMilestone, setRoadmap, setActiveModule} = useCareerStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFallback, setPendingFallback] = useState<RoadmapWeek[] | null>(
    null,
  );

  const chosenPath = state.careerPaths.find(
    (p) => p.id === state.selectedPathId,
  );

  const allMilestones = state.roadmap.flatMap((w) => w.milestones);
  const completedCount = allMilestones.filter((m) => m.completed).length;
  const totalCount = allMilestones.length;
  const percent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const mapRawWeeks = (raw: RawRoadmapWeek[]): RoadmapWeek[] =>
    raw.map((w) => ({
      weekNumber: w.weekNumber,
      theme: w.theme,
      milestones: w.milestones.map((m) => ({
        ...m,
        completed: false,
      })),
    }));

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setPendingFallback(null);

    const res = await callCareerAI<{weeks: RawRoadmapWeek[]}>('roadmap', {
      profile: state.profile,
      chosenPath,
    });

    setLoading(false);

    if (res.ok && res.data?.weeks?.length) {
      setRoadmap(mapRawWeeks(res.data.weeks));
    } else {
      setError(res.error ?? 'Could not regenerate roadmap.');
      setPendingFallback(mapRawWeeks(res.fallback.weeks));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            02. Week-by-Week Roadmap
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tailored for{' '}
            <span className="font-medium text-slate-900">
              {chosenPath?.title ?? 'your target path'}
            </span>{' '}
            at {state.profile.hoursPerWeek} hrs/week.{' '}
            <button
              type="button"
              onClick={() => setActiveModule('discover')}
              className="text-blue-600 hover:underline font-medium">
              Switch path
            </button>
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto">
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          {loading ? 'Building Roadmap...' : 'Regenerate for My Profile'}
        </button>
      </div>

      <AIErrorBanner
        error={error}
        onUseSample={
          pendingFallback
            ? () => {
                setRoadmap(pendingFallback);
                setError(null);
                setPendingFallback(null);
              }
            : undefined
        }
        onDismiss={() => setError(null)}
      />

      {/* Overall Progress Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Overall Execution Progress
            </p>
            <p className="text-xs text-slate-500 tabular-nums mt-0.5">
              {completedCount} of {totalCount} milestones completed
            </p>
          </div>
          <span className="font-mono text-xl font-semibold text-blue-600 tabular-nums">
            {percent}%
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{width: `${percent}%`}}
          />
        </div>
      </section>

      {/* Weeks List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 rounded-xl border border-slate-200 bg-white p-6 animate-pulse space-y-3">
              <div className="h-4 w-48 bg-slate-200 rounded" />
              <div className="h-4 w-full bg-slate-100 rounded" />
              <div className="h-4 w-3/4 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : state.roadmap.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600 mb-3">
            No roadmap milestones generated yet.
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700">
            Generate 6-Week Roadmap
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {state.roadmap.map((week) => {
            const weekDone = week.milestones.filter((m) => m.completed).length;
            const weekHours = week.milestones.reduce(
              (sum, m) => sum + m.estimatedHours,
              0,
            );
            return (
              <section
                key={week.weekNumber}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-4 bg-slate-50 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-medium text-blue-600 tabular-nums">
                      Week {String(week.weekNumber).padStart(2, '0')}
                    </span>
                    <h2 className="text-base font-semibold text-slate-900">
                      {week.theme}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                    <span>
                      {weekDone}/{week.milestones.length} done
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{weekHours} hrs planned</span>
                  </div>
                </div>

                <div className="divide-y divide-slate-200">
                  {week.milestones.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMilestone(m.id)}
                      className="w-full px-6 py-4 flex items-start justify-between gap-4 text-left hover:bg-slate-50 transition-colors">
                      <div className="flex items-start gap-3 min-w-0">
                        {m.completed ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium ${
                              m.completed
                                ? 'line-through text-slate-400'
                                : 'text-slate-900'
                            }`}>
                            {m.title}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 tabular-nums">
                            <span>Skill: {m.skillTag}</span>
                            <span aria-hidden="true">·</span>
                            <span>{m.estimatedHours} hrs</span>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-medium whitespace-nowrap shrink-0 mt-0.5 ${
                          m.completed ? 'text-emerald-700' : 'text-slate-500'
                        }`}>
                        {m.completed ? 'Completed' : 'Mark done'}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
