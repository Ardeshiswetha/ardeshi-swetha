import {useState} from 'react';
import {Check, Copy, Loader2, RefreshCw} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';
import {callCareerAI} from '../lib/ai';
import type {ProfessionalIdentity} from '../types/career';
import {AIErrorBanner} from './AIErrorBanner';

type GeneratedIdentity = Omit<ProfessionalIdentity, 'updatedAt'>;

export function IdentityView() {
  const {state, updateIdentity} = useCareerStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFallback, setPendingFallback] =
    useState<GeneratedIdentity | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const chosenPath = state.careerPaths.find(
    (p) => p.id === state.selectedPathId,
  );

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setPendingFallback(null);

    const res = await callCareerAI<GeneratedIdentity>('identity', {
      profile: state.profile,
      chosenPath,
      projects: state.projects,
    });

    setLoading(false);

    if (res.ok && res.data?.linkedinHeadline) {
      updateIdentity(res.data);
    } else {
      setError(res.error ?? 'Could not regenerate professional identity.');
      setPendingFallback(res.fallback);
    }
  };

  const handleCopy = async (field: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard blocked in some contexts
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            06. Professional Identity
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Auto-synthesized from {state.profile.skills.length} skills,{' '}
            {state.projects.length} portfolio projects, and target path{' '}
            <span className="font-medium text-slate-900">
              {chosenPath?.title ?? 'Software Engineering'}
            </span>
            .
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
          {loading ? 'Writing Copy...' : 'Regenerate from Profile & Projects'}
        </button>
      </div>

      <AIErrorBanner
        error={error}
        onUseSample={
          pendingFallback
            ? () => {
                updateIdentity(pendingFallback);
                setError(null);
                setPendingFallback(null);
              }
            : undefined
        }
        onDismiss={() => setError(null)}
      />

      {/* LinkedIn Headline */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              LinkedIn Headline
            </h2>
            <p className="text-xs text-slate-500">
              Concise role signal + core stack for recruiter search.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              handleCopy('headline', state.identity.linkedinHeadline)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0">
            {copiedField === 'headline' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Headline
              </>
            )}
          </button>
        </div>

        <input
          type="text"
          value={state.identity.linkedinHeadline}
          onChange={(e) => updateIdentity({linkedinHeadline: e.target.value})}
          className="w-full px-3.5 py-2.5 text-sm font-medium rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
        />
      </section>

      {/* LinkedIn About Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              LinkedIn About Section
            </h2>
            <p className="text-xs text-slate-500">
              First-person narrative highlighting shipped proof and current focus.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('about', state.identity.linkedinAbout)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0">
            {copiedField === 'about' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy About
              </>
            )}
          </button>
        </div>

        <textarea
          rows={5}
          value={state.identity.linkedinAbout}
          onChange={(e) => updateIdentity({linkedinAbout: e.target.value})}
          className="w-full px-3.5 py-2.5 text-sm leading-relaxed rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
        />
      </section>

      {/* Resume Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Resume Profile Summary
            </h2>
            <p className="text-xs text-slate-500">
              3-sentence top-of-resume pitch aligned to your internship goal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('resume', state.identity.resumeSummary)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0">
            {copiedField === 'resume' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Summary
              </>
            )}
          </button>
        </div>

        <textarea
          rows={4}
          value={state.identity.resumeSummary}
          onChange={(e) => updateIdentity({resumeSummary: e.target.value})}
          className="w-full px-3.5 py-2.5 text-sm leading-relaxed rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
        />
        <p className="text-xs text-slate-400 tabular-nums">
          Last updated {state.identity.updatedAt}
        </p>
      </section>
    </div>
  );
}
