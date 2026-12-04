import React, { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Clock,
  FileText,
  ListChecks,
  Send,
  Sparkles
} from 'lucide-react';
import { useExplainer } from '../../context/ExplainerContext';
import type { ExplainerVideo } from '../../types/explainerVideo';

interface AIVideoCompanionProps {
  video: ExplainerVideo;
  currentTimestampSec: number;
  onJumpToTimestamp: (sec: number) => void;
  onNavigateFeature: (route: string) => void;
}

interface ChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestedTimestampSec?: number | null;
  targetRoute?: string;
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const AIVideoCompanion: React.FC<AIVideoCompanionProps> = ({
  video,
  currentTimestampSec,
  onJumpToTimestamp,
  onNavigateFeature
}) => {
  const { askCompanion, runStudyTool, videos, openTheaterVideo } = useExplainer();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [studyOutput, setStudyOutput] = useState<{ title: string; content: string } | null>(null);
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'init-welcome',
      role: 'assistant',
      text: `Ask anything about "${video.title}"—I answer strictly from this explainer's script, scenes, chapters, and official feature documentation.`
    }
  ]);

  const relatedVideos = videos
    .filter((v) => v.id !== video.id && (v.category === video.category || v.isFeatured))
    .slice(0, 2);

  const sendQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || loading) return;
    setInput('');
    const userMsg: ChatEntry = { id: `u-${Date.now()}`, role: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const res = await askCompanion({
      videoId: video.id,
      question: clean,
      currentTimestampSec,
      languageCode: video.languageCode
    });
    setLoading(false);

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.answer,
        suggestedTimestampSec: res.suggestedTimestampSec,
        targetRoute: res.targetRoute
      }
    ]);
  };

  const handleStudyTool = async (mode: 'summarize' | 'key_terms' | 'notes', label: string) => {
    setLoading(true);
    const content = await runStudyTool(video.id, mode);
    setLoading(false);
    setStudyOutput({ title: label, content });
  };

  return (
    <div className="bg-[#0B101B] border border-slate-800 rounded-xl flex flex-col h-full max-h-[620px]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-[#080C15] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-cyan-400" />
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              AI Video Companion
            </h4>
            <p className="text-[10px] font-mono text-slate-400 tabular-nums">
              Synced @ {formatSec(currentTimestampSec)} · Doc {video.documentationVersion}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigateFeature(video.primaryRoute)}
          className="px-2.5 py-1 rounded bg-cyan-950/50 border border-cyan-500/40 text-cyan-300 text-[11px] font-semibold flex items-center gap-1 hover:bg-cyan-900/40 transition"
        >
          <span>Take me to feature</span>
          <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>

      {/* Study Actions + Quick Prompts */}
      <div className="p-3 border-b border-slate-800/80 space-y-2 bg-[#090D16]">
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleStudyTool('summarize', 'Executive Summary')}
            className="px-2 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-200 flex items-center justify-center gap-1 transition"
          >
            <Sparkles className="w-3 h-3 text-[#FFD700]" />
            <span>Summarize</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleStudyTool('key_terms', 'Key Technical Terms')}
            className="px-2 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-200 flex items-center justify-center gap-1 transition"
          >
            <BookOpen className="w-3 h-3 text-cyan-400" />
            <span>Key Terms</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleStudyTool('notes', 'Study Notes & Steps')}
            className="px-2 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-200 flex items-center justify-center gap-1 transition"
          >
            <FileText className="w-3 h-3 text-emerald-400" />
            <span>Study Notes</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            'What does this mean?',
            'Explain simpler',
            'How do I get started?',
            'Benefits & risks',
            `Explain ${formatSec(currentTimestampSec)}`
          ].map((promptLabel) => (
            <button
              key={promptLabel}
              type="button"
              disabled={loading}
              onClick={() => void sendQuestion(promptLabel)}
              className="px-2 py-1 rounded bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-[10px] text-slate-300 transition"
            >
              {promptLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Conversation + Study Notes Output */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {studyOutput && (
          <div className="p-3 rounded-lg bg-[#080C15] border border-amber-500/40 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#FFD700] flex items-center gap-1.5">
                <ListChecks className="w-3.5 h-3.5" /> {studyOutput.title}
              </span>
              <button
                type="button"
                onClick={() => setStudyOutput(null)}
                className="text-[10px] text-slate-400 hover:text-white"
              >
                Dismiss
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 leading-relaxed">
              {studyOutput.content}
            </pre>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`p-3 rounded-lg border ${
              m.role === 'user'
                ? 'bg-slate-900 border-slate-700 text-white ml-6'
                : 'bg-[#080C15] border-slate-800 text-slate-200 mr-2'
            }`}
          >
            <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
            {m.role === 'assistant' && typeof m.suggestedTimestampSec === 'number' && (
              <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onJumpToTimestamp(m.suggestedTimestampSec!)}
                  className="px-2 py-0.5 rounded bg-cyan-950/50 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] flex items-center gap-1 hover:bg-cyan-900/40"
                >
                  <Clock className="w-3 h-3" /> Jump to {formatSec(m.suggestedTimestampSec)}
                </button>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="p-2.5 rounded-lg bg-[#080C15] border border-slate-800 text-slate-400 font-mono text-[11px]">
            Checking video transcript & documentation...
          </div>
        )}

        {video.riskDisclosure && (
          <div className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-700/40 text-[11px] text-amber-200/90">
            {video.riskDisclosure}
          </div>
        )}

        {relatedVideos.length > 0 && (
          <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Recommended Next
            </span>
            {relatedVideos.map((rv) => (
              <button
                key={rv.id}
                type="button"
                onClick={() => openTheaterVideo(rv)}
                className="w-full p-2 rounded-lg bg-[#080C15] border border-slate-800 hover:border-slate-600 text-left flex items-center gap-2.5 transition"
              >
                <img
                  src={rv.thumbnailUrl}
                  alt={rv.title}
                  className="w-12 h-8 object-cover rounded shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-white truncate">{rv.title}</div>
                  <div className="text-[10px] font-mono text-slate-400 tabular-nums">
                    {formatSec(rv.durationSeconds)} · {rv.isPaid ? `Preview ($${rv.priceUsd})` : 'Free Explainer'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(input);
        }}
        className="p-3 border-t border-slate-800 bg-[#080C15] flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask about ${formatSec(currentTimestampSec)} or how this works...`}
          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-black font-bold text-xs flex items-center gap-1 transition"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
