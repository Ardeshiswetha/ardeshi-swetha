import React, {useState} from 'react';
import {
  Briefcase,
  Loader2,
  MessageSquareCode,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';
import {callCareerAI} from '../lib/ai';
import type {ApplicationStatus, InterviewFeedback} from '../types/career';
import {AIErrorBanner} from './AIErrorBanner';

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Saved',
  'Applied',
  'Interview',
  'Offer',
];

interface GeneratedQuestion {
  question: string;
  category: string;
  keyPoints: string[];
}

export function InternshipsView() {
  const {
    state,
    addApplication,
    updateApplicationStatus,
    deleteApplication,
    addInterviewSession,
  } = useCareerStore();

  const [tab, setTab] = useState<'tracker' | 'interview'>('tracker');
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>(
    'All',
  );

  // Add application form
  const [showAddForm, setShowAddForm] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [appType, setAppType] = useState<'Internship' | 'Hackathon' | 'Fellowship'>(
    'Internship',
  );
  const [appStatus, setAppStatus] = useState<ApplicationStatus>('Applied');
  const [deadline, setDeadline] = useState('2026-12-30');
  const [notes, setNotes] = useState('');

  // Mock Interview Lab
  const chosenPath = state.careerPaths.find(
    (p) => p.id === state.selectedPathId,
  );
  const [targetRole, setTargetRole] = useState(
    chosenPath?.title ?? 'AI Product Engineer Intern',
  );
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [currentQuestion, setCurrentQuestion] =
    useState<GeneratedQuestion | null>(null);
  const [answer, setAnswer] = useState('');
  const [latestFeedback, setLatestFeedback] =
    useState<InterviewFeedback | null>(null);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingEval, setLoadingEval] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallbackAction, setFallbackAction] = useState<(() => void) | null>(
    null,
  );

  const handleAddApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    addApplication({
      company: company.trim(),
      role: role.trim(),
      type: appType,
      status: appStatus,
      deadline,
      notes: notes.trim(),
    });
    setCompany('');
    setRole('');
    setNotes('');
    setShowAddForm(false);
  };

  const handleGenerateQuestion = async () => {
    setLoadingQuestion(true);
    setError(null);
    setFallbackAction(null);
    setLatestFeedback(null);
    setAnswer('');

    const res = await callCareerAI<GeneratedQuestion>(
      'mock_interview_question',
      {
        role: targetRole,
        profile: state.profile,
        difficulty,
      },
    );

    setLoadingQuestion(false);
    if (res.ok && res.data?.question) {
      setCurrentQuestion(res.data);
    } else {
      setError(res.error ?? 'Could not generate interview question.');
      setFallbackAction(() => () => {
        setCurrentQuestion(res.fallback);
        setError(null);
        setFallbackAction(null);
      });
    }
  };

  const handleEvaluate = async () => {
    if (!currentQuestion || !answer.trim()) return;
    setLoadingEval(true);
    setError(null);
    setFallbackAction(null);

    const res = await callCareerAI<InterviewFeedback>(
      'mock_interview_evaluate',
      {
        role: targetRole,
        question: currentQuestion.question,
        answer,
        skills: state.profile.skills,
      },
    );

    setLoadingEval(false);
    if (res.ok && res.data?.score !== undefined) {
      setLatestFeedback(res.data);
      addInterviewSession({
        role: targetRole,
        category: currentQuestion.category,
        question: currentQuestion.question,
        answer,
        feedback: res.data,
      });
    } else {
      setError(res.error ?? 'Could not evaluate answer.');
      setFallbackAction(() => () => {
        setLatestFeedback(res.fallback);
        addInterviewSession({
          role: targetRole,
          category: currentQuestion.category,
          question: currentQuestion.question,
          answer,
          feedback: res.fallback,
        });
        setError(null);
        setFallbackAction(null);
      });
    }
  };

  const filteredApps = state.applications.filter(
    (a) => statusFilter === 'All' || a.status === statusFilter,
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            07. Internships & Selection Prep
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track internships and tracked events alongside role-specific AI mock interviews.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('tracker')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'tracker'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}>
            <Briefcase className="w-3.5 h-3.5" />
            Application Tracker ({state.applications.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('interview')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'interview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}>
            <MessageSquareCode className="w-3.5 h-3.5" />
            Mock Interview Lab
          </button>
        </div>
      </div>

      {tab === 'tracker' ? (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {(['All', ...STATUS_OPTIONS] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}>
                  {st}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto">
              <Plus className="w-4 h-4" />
              Log Application
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddApp}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-slate-900">
                Add Internship or Event Application
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 mb-1">
                    Company / Organizer
                  </span>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Stripe, Postman, DevFolio"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 mb-1">
                    Role / Program Title
                  </span>
                  <input
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. SWE Intern Summer 2027"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 mb-1">
                    Type
                  </span>
                  <select
                    value={appType}
                    onChange={(e) =>
                      setAppType(
                        e.target.value as 'Internship' | 'Hackathon' | 'Fellowship',
                      )
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600">
                    <option value="Internship">Internship</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Fellowship">Fellowship</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 mb-1">
                    Status
                  </span>
                  <select
                    value={appStatus}
                    onChange={(e) =>
                      setAppStatus(e.target.value as ApplicationStatus)
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600">
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 mb-1">
                    Deadline / Date
                  </span>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 mb-1">
                    Notes
                  </span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Referral, pitch idea, or next round"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700">
                  Save Application
                </button>
              </div>
            </form>
          )}

          {filteredApps.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-600">
                No applications in this stage yet. Track an opportunity or log a new internship application above.
              </p>
            </div>
          ) : (
            <section className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Organization & Role</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Deadline</th>
                    <th className="py-3 px-4">Stage</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-slate-900">
                          {app.role}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {app.company}
                          {app.notes ? ` · ${app.notes}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {app.type}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {app.deadline}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Status for ${app.role}`}
                          value={app.status}
                          onChange={(e) =>
                            updateApplicationStatus(
                              app.id,
                              e.target.value as ApplicationStatus,
                            )
                          }
                          className={`px-2.5 py-1 text-xs font-medium rounded-md border bg-white focus:outline-none ${
                            app.status === 'Offer'
                              ? 'border-emerald-300 text-emerald-800'
                              : app.status === 'Interview'
                                ? 'border-amber-300 text-amber-800'
                                : app.status === 'Applied'
                                  ? 'border-blue-300 text-blue-700'
                                  : 'border-slate-200 text-slate-700'
                          }`}>
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => deleteApplication(app.id)}
                          aria-label={`Remove ${app.role}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <AIErrorBanner
            error={error}
            onUseSample={fallbackAction ?? undefined}
            onDismiss={() => setError(null)}
          />

          {/* Interview Setup */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <label className="block sm:col-span-2">
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Target Internship / Role
                </span>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Difficulty
                </span>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600">
                  <option value="Beginner">Beginner (1st–2nd Year)</option>
                  <option value="Intermediate">Intermediate (Internship)</option>
                  <option value="Stretch">Stretch (Final Round)</option>
                </select>
              </label>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-500">
                Questions adapt to your skills ({state.profile.skills.slice(0, 4).join(', ')}).
              </p>
              <button
                type="button"
                onClick={handleGenerateQuestion}
                disabled={loadingQuestion}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0">
                {loadingQuestion ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MessageSquareCode className="w-4 h-4" />
                )}
                {loadingQuestion ? 'Preparing Question...' : 'New Mock Question'}
              </button>
            </div>
          </section>

          {/* Active Interview Prompt & Answer */}
          {currentQuestion && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-blue-600">
                  {currentQuestion.category} Question · {difficulty}
                </p>
                <h2 className="text-lg font-semibold text-slate-900 mt-1 leading-snug">
                  {currentQuestion.question}
                </h2>
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Your Spoken / Written Response
                </span>
                <textarea
                  rows={5}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Structure your answer clearly: problem framing, technical approach, trade-offs, and edge cases..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </label>

              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  Checklist hints: {currentQuestion.keyPoints.join(' · ')}
                </p>
                <button
                  type="button"
                  onClick={handleEvaluate}
                  disabled={loadingEval || !answer.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0">
                  {loadingEval ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {loadingEval ? 'Scoring...' : 'Score My Answer'}
                </button>
              </div>

              {latestFeedback && (
                <div className="pt-5 border-t border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-slate-900">
                      Interview Evaluation
                    </h3>
                    <span
                      className={`font-mono text-xl font-semibold tabular-nums ${
                        latestFeedback.score >= 80
                          ? 'text-emerald-700'
                          : latestFeedback.score >= 65
                            ? 'text-blue-600'
                            : 'text-amber-700'
                      }`}>
                      {latestFeedback.score} / 100
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-emerald-50/60 border border-emerald-200">
                      <p className="text-xs font-semibold text-emerald-900 mb-2">
                        What Worked Well
                      </p>
                      <ul className="space-y-1.5 text-sm text-emerald-950 list-disc list-inside">
                        {latestFeedback.strengths.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 rounded-lg bg-amber-50/60 border border-amber-200">
                      <p className="text-xs font-semibold text-amber-900 mb-2">
                        How to Level Up
                      </p>
                      <ul className="space-y-1.5 text-sm text-amber-950 list-disc list-inside">
                        {latestFeedback.improvements.map((imp, idx) => (
                          <li key={idx}>{imp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs font-semibold text-slate-700 mb-1">
                      Model Answer Reference
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {latestFeedback.sampleAnswer}
                    </p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Past Interview Log */}
          {state.interviewSessions.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-slate-900">
                Recent Practice Rounds ({state.interviewSessions.length})
              </h2>
              <div className="divide-y divide-slate-200">
                {state.interviewSessions.map((sess) => (
                  <div key={sess.id} className="py-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-slate-500 tabular-nums">
                        {sess.createdAt} · {sess.role} · {sess.category}
                      </p>
                      <span className="font-mono text-sm font-semibold text-blue-600 tabular-nums">
                        {sess.feedback.score}/100
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">
                      {sess.question}
                    </p>
                    <p className="text-xs text-slate-600">
                      Top improvement: {sess.feedback.improvements[0]}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
