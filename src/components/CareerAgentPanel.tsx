import React, {useState} from 'react';
import {
  ArrowUpRight,
  Check,
  CheckSquare,
  Loader2,
  Plus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';
import {callCareerAI} from '../lib/ai';
import {getProactiveRecommendations} from '../lib/metrics';
import type {AgentAction} from '../types/career';
import {AIErrorBanner} from './AIErrorBanner';

interface AgentReplyPayload {
  reply: string;
  topActions?: string[];
  actions?: AgentAction[];
}

interface CareerAgentPanelProps {
  variant?: 'drawer' | 'full';
  onCloseDrawer?: () => void;
}

const QUICK_PROMPTS = [
  'What are my highest-impact steps today?',
  'Check my roadmap & recommend which hackathon to track',
  'What skill should I add next for my target path?',
];

export function CareerAgentPanel({
  variant = 'drawer',
  onCloseDrawer,
}: CareerAgentPanelProps) {
  const {
    state,
    appendAgentMessage,
    executeAgentAction,
    setActiveModule,
  } = useCareerStore();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFallback, setPendingFallback] =
    useState<AgentReplyPayload | null>(null);

  const proactive = getProactiveRecommendations(state);
  const chosenPath = state.careerPaths.find(
    (p) => p.id === state.selectedPathId,
  );

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;

    appendAgentMessage({role: 'user', content: clean});
    setInput('');
    setLoading(true);
    setError(null);
    setPendingFallback(null);

    const compactContext = {
      profile: state.profile,
      chosenPath,
      roadmap: state.roadmap,
      skillGaps: state.skillGaps.map((g) => ({
        skill: g.skill,
        priority: g.priority,
        status: g.status,
      })),
      projects: state.projects.map((p) => ({
        title: p.title,
        techStack: p.techStack,
      })),
      opportunities: state.opportunities.map((o) => ({
        id: o.id,
        title: o.title,
        category: o.category,
        deadline: o.deadline,
      })),
      applications: state.applications,
      interviewCount: state.interviewSessions.length,
    };

    const res = await callCareerAI<AgentReplyPayload>('agent_chat', {
      message: clean,
      context: compactContext,
    });

    setLoading(false);

    if (res.ok && res.data?.reply) {
      appendAgentMessage({
        role: 'agent',
        content: res.data.reply,
        topActions: res.data.topActions,
        actions: res.data.actions,
      });
    } else {
      setError(res.error ?? 'Could not reach AI Career Agent.');
      setPendingFallback(res.fallback);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const renderActionIcon = (type: AgentAction['type'], executed?: boolean) => {
    if (executed) return <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
    switch (type) {
      case 'tick_roadmap_item':
        return <CheckSquare className="w-3.5 h-3.5 text-blue-600 shrink-0" />;
      case 'add_skill':
        return <Plus className="w-3.5 h-3.5 text-blue-600 shrink-0" />;
      default:
        return <ArrowUpRight className="w-3.5 h-3.5 text-blue-600 shrink-0" />;
    }
  };

  return (
    <div
      className={`flex flex-col h-full bg-white ${
        variant === 'full'
          ? 'rounded-xl border border-slate-200 min-h-[72vh]'
          : 'border-l border-slate-200'
      }`}>
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-900 truncate">
              AI Career Agent
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            Connected to {state.profile.skills.length} skills · {state.projects.length} projects · {state.applications.length} tracked
          </p>
        </div>

        {variant === 'drawer' && onCloseDrawer && (
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Close AI Career Agent"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Proactive Next-Step Snapshot */}
      <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 shrink-0">
        <p className="text-xs font-semibold text-slate-700 mb-2">
          Live Proactive Cue
        </p>
        {proactive[0] && (
          <div className="flex items-start justify-between gap-2 text-xs text-slate-700">
            <p className="leading-relaxed">{proactive[0].text}</p>
            <button
              type="button"
              onClick={() => setActiveModule(proactive[0].module)}
              className="font-medium text-blue-600 hover:underline whitespace-nowrap shrink-0">
              Open
            </button>
          </div>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <AIErrorBanner
          error={error}
          onUseSample={
            pendingFallback
              ? () => {
                  appendAgentMessage({
                    role: 'agent',
                    content: pendingFallback.reply,
                    topActions: pendingFallback.topActions,
                    actions: pendingFallback.actions,
                  });
                  setError(null);
                  setPendingFallback(null);
                }
              : undefined
          }
          onDismiss={() => setError(null)}
        />

        {state.agentMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}>
            <div
              className={`max-w-[92%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-50 border border-slate-200 text-slate-800'
              }`}>
              <p>{msg.content}</p>

              {msg.topActions && msg.topActions.length > 0 && (
                <ul className="mt-2.5 pt-2.5 border-t border-slate-200 space-y-1 text-xs text-slate-600 list-disc list-inside">
                  {msg.topActions.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>

            {/* Executable Cross-Module Actions */}
            {msg.role === 'agent' && msg.actions && msg.actions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                {msg.actions.map((action, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={action.executed}
                    onClick={() => executeAgentAction(msg.id, idx, action)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      action.executed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800 cursor-default'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-blue-600 hover:text-blue-600'
                    }`}>
                    {renderActionIcon(action.type, action.executed)}
                    <span className="truncate max-w-[220px]">
                      {action.executed ? `Done: ${action.label}` : action.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
            <span>Syncing across your profile, roadmap & deadlines...</span>
          </div>
        )}
      </div>

      {/* Quick Prompts & Input */}
      <div className="p-4 border-t border-slate-200 bg-white space-y-3 shrink-0">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => void sendMessage(qp)}
              disabled={loading}
              className="px-2.5 py-1 text-xs rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors text-left">
              {qp}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask or command your CareerOS agent..."
            className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message to AI Career Agent"
            className="p-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shrink-0">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
