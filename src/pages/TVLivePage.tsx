import React, { useEffect, useMemo, useState } from 'react';
import { INITIAL_TV_SHOWS } from '../lib/seed-tv';
import { useMediaRegistry } from '../context/MediaRegistryContext';
import { UniversalVideoPlayer } from '../components/media/UniversalVideoPlayer';
import { Radio, ArrowLeft, Tv, Coins } from 'lucide-react';

export const TVLivePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { items: mediaItems, resolveMediaByIdOrSlug } = useMediaRegistry();
  const [currentShowIdx, setCurrentShowIdx] = useState(0);

  const breakingNews = [
    "LIVE WIRE: Sovereign GPU clusters and African enterprise deployments reporting real-time telemetry.",
    "ECONOMY BRIEF: Global Solution Factory and Deal Room workspace synced across BAA institutions.",
    "ACADEMY UPDATE: 100 AI Masterclasses and interactive lectures active with real MP4 video streaming.",
    "BAA TV 24/7: Select any segment below or upload certified episodes directly in AI TV Studio."
  ];

  const [newsIdx, setNewsIdx] = useState(0);

  useEffect(() => {
    const nInterval = setInterval(() => {
      setNewsIdx((prev) => (prev + 1) % breakingNews.length);
    }, 7000);

    return () => clearInterval(nInterval);
  }, [breakingNews.length]);

  const streamShows = useMemo(() => {
    const tvReady = mediaItems.filter((m) => m.moduleOrigin === 'tv' && m.processingStatus === 'ready');
    if (tvReady.length > 0) {
      return tvReady.map((m) => ({
        id: m.id,
        title: m.title,
        creator_name: m.uploaderName || 'BAA TV Broadcast',
        video_url: m.streamUrl || m.externalUrl || '',
        plays: m.analytics.plays,
        media: m
      }));
    }
    return INITIAL_TV_SHOWS.map((s) => ({
      id: s.id,
      title: s.title,
      creator_name: s.creator_name,
      video_url: s.video_url,
      plays: s.views,
      media: resolveMediaByIdOrSlug(s.id) || null
    }));
  }, [mediaItems, resolveMediaByIdOrSlug]);

  const currentShow = streamShows[currentShowIdx % streamShows.length];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to AI TV Network</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/40 tabular-nums">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Active Broadcast Feed · {currentShow.plays.toLocaleString()} recorded plays</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto space-y-6">
        {/* Compact Official Network Banner Header */}
        <div className="rounded-2xl overflow-hidden border border-[#FFD700]/40 bg-[#020614] grid grid-cols-1 md:grid-cols-12 items-center">
          <div className="md:col-span-5 bg-[#020614] border-b md:border-b-0 md:border-r border-[#172546]">
            <img
              src="/assets/aistudio/ai_tv_22777be1.png"
              alt="BAA AI TV Network 24/7 Live"
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[210px] object-contain mx-auto block"
            />
          </div>
          <div className="md:col-span-7 p-4 sm:p-5 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded-full bg-red-600 text-white font-bold text-[10px] uppercase flex items-center gap-1">
                <Radio className="w-3 h-3" /> 24/7 LIVE
              </span>
              <span className="text-[#FFD700] font-bold flex items-center gap-1">
                <Tv className="w-3.5 h-3.5" /> Human + AI Autonomous Broadcast
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300">
              Watch Live · Interact with AI · Earn Rewards · Be Part of the Future across 5 Sovereign Channels.
            </p>
            <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-400">
              <Coins className="w-3.5 h-3.5 text-[#FFD700]" />
              <span>Real Universal Video Player with buffered byte-range streaming &amp; telemetry</span>
            </div>
          </div>
        </div>

        {/* Universal Live Stream Screen */}
        <div className="rounded-3xl overflow-hidden border border-red-600/50 shadow-2xl shadow-red-600/10 bg-black">
          <UniversalVideoPlayer
            media={currentShow.media}
            videoId={currentShow.id}
            src={currentShow.video_url}
            title={currentShow.title}
            subtitle={`Host: ${currentShow.creator_name} · 24/7 Broadcast Stream`}
            isLive={true}
            autoPlay={true}
            onEnded={() => setCurrentShowIdx((prev) => prev + 1)}
          />
        </div>

        {/* Breaking News Ticker */}
        <div className="bg-red-950/80 border border-red-500/50 rounded-2xl p-3 px-4 flex items-center gap-3 overflow-hidden shadow-lg">
          <span className="px-2.5 py-0.5 rounded bg-red-600 text-white font-mono text-[10px] font-black uppercase shrink-0">
            BREAKING
          </span>
          <div className="text-xs font-mono text-red-200 truncate">
            {breakingNews[newsIdx]}
          </div>
        </div>

        {/* Live Channel Details */}
        <div className="p-6 rounded-2xl bg-[#070C1A] border border-[#1B2744] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-heading font-black text-white">{currentShow.title}</h2>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              Host: {currentShow.creator_name} • Channel: BAA AI TV Network 24/7
            </p>
          </div>

          <button
            onClick={() => setCurrentShowIdx((prev) => prev + 1)}
            className="px-4 py-2 rounded-xl bg-[#0E172E] hover:bg-[#162344] border border-[#243254] text-xs font-mono text-slate-200 transition cursor-pointer"
          >
            Switch to Next Stream Segment ({(currentShowIdx % streamShows.length) + 1}/{streamShows.length})
          </button>
        </div>
      </div>
    </div>
  );
};
export default TVLivePage;
