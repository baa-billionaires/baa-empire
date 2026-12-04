import React, { useState } from 'react';
import { AlertTriangle, Bot, CheckCircle2, Copy, Loader2, Send, ShieldAlert, Sparkles, X } from 'lucide-react';
import type { ExecutiveDeal } from '../../types/dealRoom';

interface AssistantReply {
  id: string;
  prompt: string;
  verifiedFacts: string[];
  aiRecommendations: string[];
  risksAndGaps: string[];
  draftOutput?: string;
  replyText: string;
  refusedAutonomousAction?: boolean;
}

interface ExecutiveAIAssistantDrawerProps {
  isOpen: boolean;
  aiConfigured: boolean;
  deals: ExecutiveDeal[];
  initialDealId?: string;
  onClose: () => void;
}

export const ExecutiveAIAssistantDrawer: React.FC<ExecutiveAIAssistantDrawerProps> = ({
  isOpen,
  aiConfigured,
  deals,
  initialDealId,
  onClose
}) => {
  const [selectedDealId, setSelectedDealId] = useState(initialDealId || '');
  const [mode, setMode] = useState<'summarize' | 'draft_outreach' | 'risk_check' | 'compare' | 'general'>('summarize');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<AssistantReply[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/deal-room/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          dealId: selectedDealId || undefined,
          mode
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Deal Room AI Assistant could not process the request.');
        return;
      }
      setHistory((prev) => [
        {
          id: `ai_${Date.now()}`,
          prompt: prompt.trim(),
          verifiedFacts: data.verifiedFacts || [],
          aiRecommendations: data.aiRecommendations || [],
          risksAndGaps: data.risksAndGaps || [],
          draftOutput: data.draftOutput || '',
          replyText: data.replyText || '',
          refusedAutonomousAction: data.refusedAutonomousAction
        },
        ...prev
      ]);
      setPrompt('');
    } catch {
      setErrorMsg('Network error reaching Deal Room AI Assistant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#081020] border-l border-slate-700 shadow-2xl flex flex-col">
      <div className="px-4 py-3.5 bg-[#0B152A] border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-[#D4AF37]" />
          <div>
            <h3 className="text-sm font-semibold text-white">Deal Room AI Assistant</h3>
            <p className="text-[10px] font-mono text-slate-400">Separates Verified Facts vs AI Recommendations</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {!aiConfigured && (
        <div className="m-4 p-3 rounded-lg bg-amber-950/30 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Server <code className="font-mono">GEMINI_API_KEY</code> is not configured. Configure it to enable live Deal Room analysis; autonomous approvals remain disabled by governance policy.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-4 border-b border-slate-800 space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <select
            value={selectedDealId}
            onChange={(e) => setSelectedDealId(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-[#0D1628] border border-slate-700 text-xs text-white"
          >
            <option value="">Entire Pipeline ({deals.length})</option>
            {deals.map((d) => (
              <option key={d.id} value={d.id}>
                {d.dealCode}: {d.title}
              </option>
            ))}
          </select>

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as typeof mode)}
            className="px-2.5 py-1.5 rounded-lg bg-[#0D1628] border border-slate-700 text-xs text-white"
          >
            <option value="summarize">Summarize Brief</option>
            <option value="draft_outreach">Draft Outreach</option>
            <option value="risk_check">Check Missing Docs / Risks</option>
            <option value="compare">Compare Deals</option>
            <option value="general">General Analysis</option>
          </select>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Summarize deal risks, draft partner letter..."
            className="flex-1 px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-3 py-2 rounded-lg bg-[#D4AF37] disabled:opacity-40 text-black text-xs font-bold flex items-center gap-1"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            'Summarize missing documents & deadlines',
            'Draft an executive introduction email',
            'List top risks before approval'
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setPrompt(preset)}
              className="px-2 py-1 rounded bg-[#0D1628] border border-slate-800 text-[10px] text-slate-300 hover:border-slate-600"
            >
              {preset}
            </button>
          ))}
        </div>
      </form>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/40 text-xs text-red-200">
            {errorMsg}
          </div>
        )}

        {history.length === 0 && !errorMsg && (
          <div className="p-5 rounded-xl bg-[#0D1628] border border-slate-800 text-xs text-slate-400 space-y-2">
            <div className="flex items-center gap-1.5 text-white font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Decision-Support Policy</span>
            </div>
            <p>
              This assistant inspects verified Deal Room records and distinguishes factual pipeline data from AI recommendations. It never approves deals or commits funds autonomously.
            </p>
          </div>
        )}

        {history.map((item) => (
          <div key={item.id} className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-3 text-xs">
            <div className="text-[11px] font-mono text-slate-400">Prompt: {item.prompt}</div>

            {item.refusedAutonomousAction && (
              <div className="p-2.5 rounded bg-amber-950/40 border border-amber-500/40 text-amber-200 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{item.replyText}</span>
              </div>
            )}

            {item.verifiedFacts.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase text-emerald-400 font-bold">Verified Facts (From Deal Records)</div>
                <ul className="space-y-1 text-slate-200 list-disc pl-4">
                  {item.verifiedFacts.map((f, idx) => (
                    <li key={idx}>{f}</li>
                  ))}
                </ul>
              </div>
            )}

            {item.aiRecommendations.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase text-[#D4AF37] font-bold">AI Recommendations</div>
                <ul className="space-y-1 text-slate-300 list-disc pl-4">
                  {item.aiRecommendations.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {item.risksAndGaps.length > 0 && (
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase text-red-400 font-bold">Risks &amp; Missing Information</div>
                <ul className="space-y-1 text-red-200 list-disc pl-4">
                  {item.risksAndGaps.map((g, idx) => (
                    <li key={idx}>{g}</li>
                  ))}
                </ul>
              </div>
            )}

            {item.draftOutput && (
              <div className="p-3 rounded-lg bg-[#081020] border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-cyan-300">Copy-Ready Outreach Draft</span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(item.draftOutput || '');
                      setCopiedId(item.id);
                      setTimeout(() => setCopiedId(null), 2000);
                    }}
                    className="text-[10px] font-mono text-slate-300 hover:text-white flex items-center gap-1"
                  >
                    {copiedId === item.id ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-slate-200 whitespace-pre-wrap">{item.draftOutput}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
export default ExecutiveAIAssistantDrawer;
