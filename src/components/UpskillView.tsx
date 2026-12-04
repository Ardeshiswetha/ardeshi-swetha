import {useState} from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';
import {callCareerAI} from '../lib/ai';
import type {SkillGap} from '../types/career';
import {AIErrorBanner} from './AIErrorBanner';

type RawSkillGap = Omit<SkillGap, 'status'>;

export function UpskillView() {
  const {
    state,
    setSkillGaps,
    updateSkillGapStatus,
    addSkillToProfile,
    removeSkillFromProfile,
  } = useCareerStore();

  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFallback, setPendingFallback] = useState<SkillGap[] | null>(
    null,
  );

  const chosenPath = state.careerPaths.find(
    (p) => p.id === state.selectedPathId,
  );

  const mapRawGaps = (raw: RawSkillGap[]): SkillGap[] =>
    raw.map((g) => ({
      ...g,
      priority:
        g.priority === 'High' ||
        g.priority === 'Medium' ||
        g.priority === 'Foundation'
          ? g.priority
          : 'Medium',
      status: 'gap',
    }));

  const handleAnalyzeGaps = async () => {
    setLoading(true);
    setError(null);
    setPendingFallback(null);

    const res = await callCareerAI<{gaps: RawSkillGap[]}>('upskill', {
      profile: state.profile,
      chosenPath,
    });

    setLoading(false);

    if (res.ok && res.data?.gaps?.length) {
      setSkillGaps(mapRawGaps(res.data.gaps));
    } else {
      setError(res.error ?? 'Could not analyze skill gaps.');
      setPendingFallback(mapRawGaps(res.fallback.gaps));
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    addSkillToProfile(newSkill);
    setNewSkill('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            03. Learn & Upskill
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Skill-gap comparison against{' '}
            <span className="font-medium text-slate-900">
              {chosenPath?.title ?? 'your target role'}
            </span>
            . Mastering a gap updates your shared student profile automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAnalyzeGaps}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto">
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          {loading ? 'Analyzing Gaps...' : 'Re-Analyze Skill Gaps'}
        </button>
      </div>

      <AIErrorBanner
        error={error}
        onUseSample={
          pendingFallback
            ? () => {
                setSkillGaps(pendingFallback);
                setError(null);
                setPendingFallback(null);
              }
            : undefined
        }
        onDismiss={() => setError(null)}
      />

      {/* Current Skills in Profile */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Skills in Your Profile ({state.profile.skills.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Used across Discover, Opportunities fit scores, Identity, and Mock Interviews.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              placeholder="Add skill (e.g. Docker)..."
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-4">
          {state.profile.skills.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => removeSkillFromProfile(skill)}
              title="Click to remove skill"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-slate-50 text-slate-800 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 transition-colors whitespace-nowrap shrink-0">
              <span>{skill}</span>
              <X className="w-3 h-3 text-slate-400" />
            </button>
          ))}
        </div>
      </section>

      {/* Skill Gaps & Free Resources */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Priority Skill Gaps & Free Curated Resources
        </h2>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-40 rounded-xl border border-slate-200 bg-white p-6 animate-pulse space-y-3">
                <div className="h-4 w-40 bg-slate-200 rounded" />
                <div className="h-4 w-full bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : state.skillGaps.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">
              No skill gaps listed. Click “Re-Analyze Skill Gaps” to scan your profile against your target path.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {state.skillGaps.map((gap) => (
              <article
                key={gap.id}
                className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span
                        className={`font-medium ${
                          gap.priority === 'High'
                            ? 'text-amber-700'
                            : 'text-slate-600'
                        }`}>
                        {gap.priority} Priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-medium ${
                          gap.status === 'mastered'
                            ? 'text-emerald-700'
                            : gap.status === 'learning'
                              ? 'text-blue-600'
                              : 'text-slate-500'
                        }`}>
                        {gap.status === 'mastered'
                          ? 'Mastered'
                          : gap.status === 'learning'
                            ? 'In Progress'
                            : 'Not Started'}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mt-1 flex items-center gap-2">
                      {gap.skill}
                      {gap.status === 'mastered' && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      {gap.whyItMatters}
                    </p>
                  </div>

                  {/* Interactive Status Selector */}
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start">
                    {(['gap', 'learning', 'mastered'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateSkillGapStatus(gap.id, st)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          gap.status === st
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}>
                        {st === 'gap'
                          ? 'To Learn'
                          : st === 'learning'
                            ? 'Learning'
                            : 'Mastered'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-slate-200 pt-2">
                  {gap.resources.map((res, idx) => (
                    <div
                      key={idx}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {res.title}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {res.provider} · Free · {res.duration}
                        </p>
                      </div>
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline whitespace-nowrap shrink-0">
                        Open Resource
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
