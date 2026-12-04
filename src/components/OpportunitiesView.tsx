import {useMemo, useState} from 'react';
import {Check, ExternalLink, Search} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';
import {computeOpportunityFit} from '../lib/metrics';
import type {OpportunityCategory} from '../types/career';

const CATEGORIES: Array<'All' | OpportunityCategory> = [
  'All',
  'Hackathon',
  'Contest',
  'Workshop',
  'Fellowship',
];

export function OpportunitiesView() {
  const {state, trackOpportunity} = useCareerStore();
  const [category, setCategory] = useState<'All' | OpportunityCategory>('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'fit' | 'deadline'>('fit');

  const chosenPath = state.careerPaths.find(
    (p) => p.id === state.selectedPathId,
  );

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.opportunities
      .map((opp) => ({
        ...opp,
        fit: computeOpportunityFit(opp, state.profile, chosenPath),
        isTracked: state.applications.some((a) => a.opportunityId === opp.id),
      }))
      .filter((opp) => {
        if (category !== 'All' && opp.category !== category) return false;
        if (!q) return true;
        return (
          opp.title.toLowerCase().includes(q) ||
          opp.organizer.toLowerCase().includes(q) ||
          opp.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) =>
        sortBy === 'fit'
          ? b.fit - a.fit
          : a.deadline.localeCompare(b.deadline),
      );
  }, [
    state.opportunities,
    state.profile,
    state.applications,
    chosenPath,
    category,
    search,
    sortBy,
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
          05. Opportunities & Events
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Hackathons, contests, workshops, and fellowships scored live against your skills and interests.
        </p>
      </div>

      {/* Filter & Sort Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}>
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, organizer, skill..."
              className="w-full sm:w-60 pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setSortBy('fit')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                sortBy === 'fit'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}>
              Best Fit
            </button>
            <button
              type="button"
              onClick={() => setSortBy('deadline')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                sortBy === 'deadline'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}>
              Deadline
            </button>
          </div>
        </div>
      </section>

      {/* Opportunities List */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            No opportunities match your filter. Try switching back to All categories.
          </p>
        </div>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
          {items.map((opp) => (
            <article
              key={opp.id}
              className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                  <span className="font-medium text-slate-700">
                    {opp.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{opp.organizer}</span>
                  <span aria-hidden="true">·</span>
                  <span>{opp.mode}</span>
                  <span aria-hidden="true">·</span>
                  <span>Deadline {opp.deadline}</span>
                </div>

                <h2 className="text-base font-semibold text-slate-900">
                  {opp.title}
                </h2>

                <p className="text-sm text-slate-600">{opp.prizeOrOutcome}</p>

                <p className="text-xs text-slate-500">
                  Matched topics: {opp.tags.join(' · ')}
                </p>
              </div>

              <div className="flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
                <div className="text-left md:text-right">
                  <p className="text-xs text-slate-500">Fit for you</p>
                  <p
                    className={`font-mono text-lg font-semibold tabular-nums ${
                      opp.fit >= 80
                        ? 'text-emerald-700'
                        : opp.fit >= 70
                          ? 'text-blue-600'
                          : 'text-slate-700'
                    }`}>
                    {opp.fit}%
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={opp.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0">
                    Details
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <button
                    type="button"
                    onClick={() => trackOpportunity(opp.id)}
                    disabled={opp.isTracked}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      opp.isTracked
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 cursor-default'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}>
                    {opp.isTracked && <Check className="w-3.5 h-3.5" />}
                    {opp.isTracked ? 'Tracked' : 'Track in Pipeline'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
