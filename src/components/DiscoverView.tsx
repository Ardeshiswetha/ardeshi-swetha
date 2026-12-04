import {useState} from 'react';
import {Check, Compass, Loader2, ArrowRight} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';
import {callCareerAI} from '../lib/ai';
import type {CareerPath} from '../types/career';
import {AIErrorBanner} from './AIErrorBanner';

const PROBLEM_OPTIONS = [
  'Building intelligent user-facing web products',
  'Training models and analyzing complex datasets',
  'Designing scalable backend systems & APIs',
  'Securing networks and debugging infrastructure',
];

const BUILD_OPTIONS = [
  'End-to-end web apps powered by LLM APIs and clean UX',
  'Interactive visualizations, notebooks, and ML pipelines',
  'Developer tools, CLIs, and high-throughput APIs',
  'Mobile or cross-platform consumer products',
];

const WORK_STYLE_OPTIONS = [
  'Fast iteration in small cross-functional teams',
  'Deep research and algorithmic problem solving',
  'Structured engineering with clear specifications',
];

export function DiscoverView() {
  const {
    state,
    updateQuizAnswers,
    setCareerPaths,
    selectCareerPath,
    setActiveModule,
  } = useCareerStore();

  const [quiz, setQuiz] = useState(state.quizAnswers);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFallback, setPendingFallback] = useState<CareerPath[] | null>(
    null,
  );

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setPendingFallback(null);
    updateQuizAnswers(quiz);

    const res = await callCareerAI<{paths: CareerPath[]}>('discover', {
      profile: state.profile,
      quizAnswers: quiz,
    });

    setLoading(false);

    if (res.ok && res.data?.paths?.length) {
      setCareerPaths(res.data.paths, true);
    } else {
      setError(res.error ?? 'Could not generate career paths.');
      setPendingFallback(res.fallback.paths);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            01. Discover Your Best-Fit Paths
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Answer 4 quick questions to rank career directions matched to{' '}
            {state.profile.name}’s skills ({state.profile.skills.slice(0, 4).join(', ')}).
          </p>
        </div>
      </div>

      <AIErrorBanner
        error={error}
        onUseSample={
          pendingFallback
            ? () => {
                setCareerPaths(pendingFallback, true);
                setError(null);
                setPendingFallback(null);
              }
            : undefined
        }
        onDismiss={() => setError(null)}
      />

      {/* Quiz Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              1. What kind of problems excite you most?
            </span>
            <select
              value={quiz.problemType}
              onChange={(e) => setQuiz({...quiz, problemType: e.target.value})}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600">
              {PROBLEM_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              2. What do you enjoy building?
            </span>
            <select
              value={quiz.buildPreference}
              onChange={(e) =>
                setQuiz({...quiz, buildPreference: e.target.value})
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600">
              {BUILD_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              3. Preferred engineering pace & environment
            </span>
            <select
              value={quiz.workStyle}
              onChange={(e) => setQuiz({...quiz, workStyle: e.target.value})}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600">
              {WORK_STYLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              4. Specific domain focus
            </span>
            <input
              type="text"
              value={quiz.domainFocus}
              onChange={(e) => setQuiz({...quiz, domainFocus: e.target.value})}
              placeholder="e.g. AI Applications, FinTech, HealthTech"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            Uses your {state.profile.skills.length} skills & {state.profile.interests.length} interests automatically.
          </p>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0">
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Compass className="w-4 h-4" />
            )}
            {loading ? 'Analyzing Fit...' : 'Find My Top 3 Paths'}
          </button>
        </div>
      </section>

      {/* Ranked Career Paths */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Recommended Career Paths
          </h2>
          <span className="text-xs text-slate-500">
            Select a primary path to drive Roadmap & Upskill
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 rounded-xl border border-slate-200 bg-white p-5 animate-pulse space-y-3">
                <div className="h-4 w-24 bg-slate-200 rounded" />
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-12 w-full bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : state.careerPaths.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">
              Complete the quiz above and click “Find My Top 3 Paths” to see your personalized matches.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {state.careerPaths.map((path, idx) => {
              const selected = path.id === state.selectedPathId;
              return (
                <div
                  key={path.id}
                  className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50/40'
                      : 'border-slate-200 bg-white'
                  }`}>
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">
                        Option 0{idx + 1}
                      </span>
                      <span className="font-mono font-semibold text-blue-600 tabular-nums">
                        {path.matchScore}% match
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mt-2">
                      {path.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {path.reason}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-200">
                      <p className="text-xs font-medium text-slate-500 mb-1">
                        Core Skills Needed
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {path.keySkills.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => selectCareerPath(path.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-600'
                      }`}>
                      {selected && <Check className="w-3.5 h-3.5" />}
                      {selected ? 'Active Path' : 'Choose Path'}
                    </button>

                    {selected && (
                      <button
                        type="button"
                        onClick={() => setActiveModule('roadmap')}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline whitespace-nowrap shrink-0">
                        Go to Roadmap
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
