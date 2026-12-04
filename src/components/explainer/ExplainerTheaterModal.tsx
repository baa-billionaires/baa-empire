import React, { useState } from 'react';
import { Film, X } from 'lucide-react';
import { useExplainer } from '../../context/ExplainerContext';
import { useNavigation } from '../../context/NavigationContext';
import { ExplainerVideoPlayer } from './ExplainerVideoPlayer';
import { AIVideoCompanion } from './AIVideoCompanion';

export const ExplainerTheaterModal: React.FC = () => {
  const { activeTheaterVideo, initialTheaterSeekSec, closeTheaterVideo, openTheaterVideo } = useExplainer();
  const { navigateTo } = useNavigation();
  const [currentSec, setCurrentSec] = useState(initialTheaterSeekSec);

  if (!activeTheaterVideo) return null;

  const handleNavigateFeature = (route: string) => {
    closeTheaterVideo();
    navigateTo(route);
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black/85 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-6xl bg-[#07090F] border border-slate-700 rounded-xl overflow-hidden my-auto">
        {/* Top Theater Bar */}
        <div className="px-5 py-3.5 bg-[#0A0E18] border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Film className="w-4 h-4 text-[#FFD700] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {activeTheaterVideo.title}
              </h3>
              <p className="text-[11px] font-mono text-slate-400 truncate">
                BAA AI Explainer Theater · {activeTheaterVideo.subtitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                closeTheaterVideo();
                navigateTo('explainer-studio');
              }}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500 text-xs text-slate-200 transition"
            >
              Open Full Studio
            </button>
            <button
              type="button"
              onClick={closeTheaterVideo}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Close video theater"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Theater Split: Video Player + AI Companion */}
        <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 space-y-3">
            <ExplainerVideoPlayer
              video={activeTheaterVideo}
              initialSeekSec={currentSec}
              onTimeUpdate={setCurrentSec}
              onNavigateFeature={handleNavigateFeature}
            />

            {/* Step-by-step Walkthrough */}
            {activeTheaterVideo.stepByStepWalkthrough.length > 0 && (
              <div className="p-3.5 rounded-xl bg-[#0B101B] border border-slate-800 space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#FFD700]">
                  Step-by-Step Practical Walkthrough
                </h4>
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeTheaterVideo.stepByStepWalkthrough.map((step, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-slate-300 bg-[#080C15] border border-slate-800/80 rounded-lg px-3 py-2 flex items-start gap-2"
                    >
                      <span className="font-mono text-cyan-400 font-bold shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <AIVideoCompanion
              video={activeTheaterVideo}
              currentTimestampSec={currentSec}
              onJumpToTimestamp={(sec) => {
                setCurrentSec(sec);
                openTheaterVideo(activeTheaterVideo, sec);
              }}
              onNavigateFeature={handleNavigateFeature}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
