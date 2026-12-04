import React, { useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ListChecks,
  Play,
  Sparkles
} from 'lucide-react';
import { useExplainer } from '../../context/ExplainerContext';
import { useNavigation } from '../../context/NavigationContext';

interface FeatureExplainerWidgetProps {
  featureId: string;
  titleOverride?: string;
  compact?: boolean;
}

function formatMMSS(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const FeatureExplainerWidget: React.FC<FeatureExplainerWidgetProps> = ({
  featureId,
  titleOverride,
  compact = false
}) => {
  const { getFeatureExplainers, openTheaterVideo } = useExplainer();
  const { navigateTo } = useNavigation();
  const [expandedDetails, setExpandedDetails] = useState(false);

  const matched = getFeatureExplainers(featureId);
  const primaryVideo = matched[0];
  if (!primaryVideo) return null;

  return (
    <section
      aria-label={`Explainer guide for ${featureId}`}
      className="my-5 rounded-xl bg-[#0B101B] border border-slate-800 overflow-hidden"
    >
      <div className="p-4 flex flex-col md:flex-row md:items-center gap-4">
        {/* Thumbnail Trigger */}
        <button
          type="button"
          onClick={() => openTheaterVideo(primaryVideo)}
          className={`relative rounded-lg overflow-hidden border border-slate-700 group shrink-0 bg-black ${
            compact ? 'w-full md:w-52 aspect-video' : 'w-full md:w-64 aspect-video'
          }`}
        >
          <img
            src={primaryVideo.thumbnailUrl}
            alt={primaryVideo.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
            <span className="w-11 h-11 rounded-full bg-[#FFD700] group-hover:bg-yellow-300 text-black flex items-center justify-center shadow transition">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </span>
          </div>
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 border border-slate-700 text-[10px] font-mono text-white tabular-nums">
            {formatMMSS(primaryVideo.durationSeconds)}
          </span>
        </button>

        {/* Explainer Copy & Controls */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
              Watch How It Works · AI Video Guide
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Doc {primaryVideo.documentationVersion}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
            {titleOverride || primaryVideo.title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2">
            {primaryVideo.description}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => openTheaterVideo(primaryVideo)}
              className="px-3.5 py-2 rounded-lg bg-[#FFD700] hover:bg-yellow-400 text-black font-bold text-xs flex items-center gap-1.5 transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Watch How It Works</span>
            </button>

            <button
              type="button"
              onClick={() => openTheaterVideo(primaryVideo)}
              className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-semibold text-xs flex items-center gap-1.5 transition"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Ask AI About This Feature</span>
            </button>

            <button
              type="button"
              onClick={() => setExpandedDetails(!expandedDetails)}
              className="px-3 py-2 rounded-lg bg-transparent hover:bg-slate-900 border border-slate-800 text-slate-300 text-xs flex items-center gap-1 transition"
            >
              <span>{expandedDetails ? 'Hide Walkthrough & FAQ' : 'Step-by-Step & FAQ'}</span>
              {expandedDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('explainer-studio')}
              className="ml-auto text-[11px] font-mono text-slate-400 hover:text-[#FFD700] transition"
            >
              All Explainers →
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Walkthrough & Contextual FAQ */}
      {expandedDetails && (
        <div className="px-4 pb-4 pt-3 border-t border-slate-800 bg-[#080C15] grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <ListChecks className="w-3.5 h-3.5" /> Step-by-Step Demonstration
            </h4>
            <ol className="space-y-1.5">
              {primaryVideo.stepByStepWalkthrough.map((step, i) => (
                <li
                  key={i}
                  className="text-xs text-slate-300 flex items-start gap-2 bg-[#0B101B] border border-slate-800/80 rounded-lg px-2.5 py-2"
                >
                  <span className="font-mono text-[#FFD700] font-bold">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" /> Contextual FAQ
            </h4>
            {primaryVideo.faqs.length > 0 ? (
              <div className="space-y-2">
                {primaryVideo.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-[#0B101B] border border-slate-800/80 space-y-1"
                  >
                    <p className="text-xs font-semibold text-white">{faq.question}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Click &ldquo;Ask AI About This Feature&rdquo; above to explore live Q&amp;A synced to this explainer.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
