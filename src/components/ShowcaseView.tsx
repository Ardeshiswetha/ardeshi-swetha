import React, {useState} from 'react';
import {
  ExternalLink,
  FolderGit2,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';
import {callCareerAI} from '../lib/ai';
import type {ProjectIdea} from '../types/career';
import {AIErrorBanner} from './AIErrorBanner';

export function ShowcaseView() {
  const {state, setProjectIdeas, addProject, deleteProject} = useCareerStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techInput, setTechInput] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFallback, setPendingFallback] = useState<ProjectIdea[] | null>(
    null,
  );

  const chosenPath = state.careerPaths.find(
    (p) => p.id === state.selectedPathId,
  );

  const handleRefreshIdeas = async () => {
    setLoading(true);
    setError(null);
    setPendingFallback(null);

    const res = await callCareerAI<{ideas: ProjectIdea[]}>('project_ideas', {
      profile: state.profile,
      chosenPath,
      skillGaps: state.skillGaps,
    });

    setLoading(false);

    if (res.ok && res.data?.ideas?.length) {
      setProjectIdeas(res.data.ideas);
    } else {
      setError(res.error ?? 'Could not generate project ideas.');
      setPendingFallback(res.fallback.ideas);
    }
  };

  const prefillFromIdea = (idea: ProjectIdea) => {
    setTitle(idea.title);
    setDescription(idea.description);
    setTechInput(idea.techStack.join(', '));
    setGithubUrl(
      `https://github.com/${state.profile.name
        .toLowerCase()
        .replace(/\s+/g, '-')}/${idea.title
        .toLowerCase()
        .split(' ')[0]
        .replace(/[^a-z0-9]/g, '')}`,
    );
    setShowForm(true);
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    addProject({
      title: title.trim(),
      description: description.trim(),
      techStack: techInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      githubUrl: githubUrl.trim() || 'https://github.com',
      liveUrl: liveUrl.trim() || undefined,
    });
    setTitle('');
    setDescription('');
    setTechInput('');
    setGithubUrl('');
    setLiveUrl('');
    setShowForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            04. Build & Showcase
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Projects tailored to close your open skill gaps, plus your live portfolio gallery used by Identity.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefreshIdeas}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0">
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            Suggest Ideas
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0">
            <Plus className="w-4 h-4" />
            Add Project
          </button>
        </div>
      </div>

      <AIErrorBanner
        error={error}
        onUseSample={
          pendingFallback
            ? () => {
                setProjectIdeas(pendingFallback);
                setError(null);
                setPendingFallback(null);
              }
            : undefined
        }
        onDismiss={() => setError(null)}
      />

      {/* Add Project Form */}
      {showForm && (
        <form
          onSubmit={handleAddProject}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Add Portfolio Project
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Project Title
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. SyllabusRAG — Course PDF Q&A"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Tech Stack (comma separated)
              </span>
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="React, TypeScript, FastAPI"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                GitHub Repository URL
              </span>
              <input
                type="url"
                required
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username/repo"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Live Demo URL (optional)
              </span>
              <input
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://your-demo.vercel.app"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">
              What did you build & what problem does it solve?
            </span>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700">
              Save to Portfolio
            </button>
          </div>
        </form>
      )}

      {/* AI-Suggested Gap-Closing Ideas */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recommended Project Ideas (Matched to Your Skill Gaps)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Building these turns abstract gaps into recruiter-verifiable proof.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-52 rounded-xl border border-slate-200 bg-white p-5 animate-pulse space-y-3">
                <div className="h-4 w-28 bg-slate-200 rounded" />
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-14 w-full bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {state.projectIdeas.map((idea) => (
              <article
                key={idea.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                    <span className="font-medium text-blue-600">
                      Closes: {idea.targetGap}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{idea.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span>~{idea.estimatedHours}h</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mt-2">
                    {idea.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {idea.description}
                  </p>
                  <p className="text-xs text-slate-500 mt-3">
                    {idea.techStack.join(' · ')}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => prefillFromIdea(idea)}
                    className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-800 hover:border-blue-600 hover:text-blue-600 transition-colors">
                    Start & Add to Portfolio
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Portfolio Gallery */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Your Portfolio Gallery ({state.projects.length})
          </h2>
        </div>

        {state.projects.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <FolderGit2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-900">
              No projects showcased yet
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Start one of the gap-matched ideas above or log an existing GitHub repo.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700">
              Add First Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {state.projects.map((proj) => (
              <article
                key={proj.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Shipped {proj.createdAt} · {proj.techStack.join(' · ')}
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 mt-1">
                        {proj.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteProject(proj.id)}
                      aria-label={`Delete ${proj.title}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {proj.description}
                  </p>
                </div>

                <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-200">
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline">
                    GitHub Repo
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {proj.liveUrl && (
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:underline">
                      Live Demo
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
