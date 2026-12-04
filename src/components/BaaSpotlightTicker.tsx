import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Newspaper, Pause, Play } from 'lucide-react';
import { useHomepageSpotlight } from '../context/HomepageSpotlightContext';

interface BaaSpotlightTickerProps {
  onOpenStory: (articleId?: string) => void;
}

export const BaaSpotlightTicker: React.FC<BaaSpotlightTickerProps> = ({ onOpenStory }) => {
  const { newsStories } = useHomepageSpotlight();
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const stories = useMemo(() => newsStories, [newsStories]);

  // Auto horizontal scroll using smooth incremental stepping when playing and not hovered
  useEffect(() => {
    if (!isPlaying || isHovered || prefersReducedMotion || stories.length === 0) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const stepScroll = (now: number) => {
      const container = trackRef.current;
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      if (container && container.scrollWidth > container.clientWidth + 4) {
        const halfWidth = container.scrollWidth / 2;
        container.scrollLeft += dt * 0.045;
        if (container.scrollLeft >= halfWidth) {
          container.scrollLeft -= halfWidth;
        }
      }

      rafId = window.requestAnimationFrame(stepScroll);
    };

    rafId = window.requestAnimationFrame(stepScroll);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, isHovered, prefersReducedMotion, stories.length]);

  const handleManualStep = (direction: -1 | 1) => {
    if (stories.length === 0) return;
    const nextIdx = (activeIndex + direction + stories.length) % stories.length;
    setActiveIndex(nextIdx);
    const container = trackRef.current;
    if (container) {
      const shift = direction * Math.max(260, Math.round(container.clientWidth * 0.45));
      container.scrollBy({ left: shift, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  if (stories.length === 0) {
    return null;
  }

  const loopItems = stories.length > 1 ? [...stories, ...stories] : stories;

  return (
    <section
      aria-label="BAA AI Spotlight Live News Ticker"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="w-full bg-[#090D16] border-b border-[#1A2233] text-slate-100"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-11 flex items-center gap-2.5">
        {/* Permanent Spotlight Heading */}
        <button
          type="button"
          onClick={() => onOpenStory()}
          className="shrink-0 flex items-center gap-2 pr-3 border-r border-[#1F293D] text-left cursor-pointer group"
          title="Open Full AI News Centre"
        >
          <span className="text-[11px] font-heading font-bold tracking-wide text-[#FFD700] group-hover:text-white transition whitespace-nowrap">
            🔴 BAA AI SPOTLIGHT
          </span>
          <span className="hidden xl:inline text-[10px] font-medium uppercase tracking-wider text-slate-400 whitespace-nowrap">
            — GLOBAL AI, BLOCKCHAIN &amp; INNOVATION NEWS
          </span>
        </button>

        {/* Horizontal Auto-Scrolling Headlines Track */}
        <div
          ref={trackRef}
          className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-5 py-1 scroll-smooth"
        >
          {loopItems.map((story, idx) => {
            const isBaa = story.storyKind === 'baa_announcement';
            return (
              <button
                key={`${story.id}-${idx}`}
                type="button"
                onClick={() => onOpenStory(story.id)}
                className="shrink-0 flex items-center gap-2 text-left group cursor-pointer px-2 py-1 rounded-md hover:bg-[#121A2B] transition"
              >
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0 ${
                    isBaa
                      ? 'bg-[#FFD700]/10 text-[#FFD700] border-[#FFD700]/30'
                      : 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/30'
                  }`}
                >
                  {isBaa ? 'BAA' : 'External'}
                </span>

                <span className="text-xs font-medium text-slate-100 group-hover:text-[#FFD700] transition whitespace-nowrap max-w-[340px] sm:max-w-none truncate">
                  {story.headline}
                </span>

                <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                  · {story.sourceName} ({story.publishedDate})
                </span>
              </button>
            );
          })}
        </div>

        {/* Manual Navigation & Play/Pause Controls */}
        <div className="shrink-0 flex items-center gap-1 pl-2 border-l border-[#1F293D]">
          <button
            type="button"
            onClick={() => handleManualStep(-1)}
            aria-label="Previous spotlight headline"
            className="w-7 h-7 rounded-md bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/60 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? 'Pause spotlight ticker' : 'Play spotlight ticker'}
            className="w-7 h-7 rounded-md bg-[#0E131F] border border-[#1E273B] hover:border-[#38BDF8]/60 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>

          <button
            type="button"
            onClick={() => handleManualStep(1)}
            aria-label="Next spotlight headline"
            className="w-7 h-7 rounded-md bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/60 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onOpenStory()}
            className="hidden sm:flex items-center gap-1.5 ml-1 px-2.5 h-7 rounded-md bg-[#0E131F] border border-[#243047] hover:border-[#FFD700] text-[11px] font-semibold text-slate-200 hover:text-[#FFD700] transition cursor-pointer whitespace-nowrap"
          >
            <Newspaper className="w-3 h-3 text-[#38BDF8]" />
            <span>News Centre</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default BaaSpotlightTicker;
