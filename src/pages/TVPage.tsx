import React, { useMemo, useState } from 'react';
import { INITIAL_TV_CHANNELS, INITIAL_TV_SHOWS, INITIAL_TV_SCHEDULE, TVShow, TVChannel } from '../lib/seed-tv';
import { useMediaRegistry } from '../context/MediaRegistryContext';
import {
  Tv,
  Play,
  Radio,
  Sparkles,
  Plus,
  Coins,
  Clock,
  Globe2,
  GraduationCap,
  Lightbulb,
  TrendingUp,
  Film,
  Users,
  Glasses,
  Upload
} from 'lucide-react';
import { MediaUploadModal } from '../components/media/MediaUploadModal';

interface TVPageProps {
  onWatchShow: (showId: string) => void;
  onOpenLive: () => void;
  onOpenStudio: () => void;
}

const CHANNEL_CATEGORY_META: Record<
  string,
  { categoryTitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  'chan-1': { categoryTitle: 'Business & Wealth Creation', icon: TrendingUp },
  'chan-2': { categoryTitle: 'Global News & Insights', icon: Globe2 },
  'chan-3': { categoryTitle: 'Entertainment & Lifestyle', icon: Film },
  'chan-4': { categoryTitle: 'Education & Learning', icon: GraduationCap },
  'chan-5': { categoryTitle: 'Innovation & Technology', icon: Lightbulb }
};

export const TVPage: React.FC<TVPageProps> = ({ onWatchShow, onOpenLive, onOpenStudio }) => {
  const { items: mediaItems, status: mediaStatus } = useMediaRegistry();
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [channels] = useState<TVChannel[]>(INITIAL_TV_CHANNELS);
  const [bannerError, setBannerError] = useState<boolean>(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  // Merge seed TV shows with dynamically uploaded/registered TV shows from the central Media Registry
  const shows = useMemo<TVShow[]>(() => {
    const seedIds = new Set(INITIAL_TV_SHOWS.map((s) => s.id));
    const seedMap = new Map(mediaItems.map((m) => [m.id, m]));

    const hydratedSeedShows = INITIAL_TV_SHOWS.map((s) => {
      const m = seedMap.get(s.id);
      return m
        ? {
            ...s,
            video_url: m.streamUrl || s.video_url,
            thumbnail_url: m.thumbnailUrl || s.thumbnail_url,
            views: m.analytics.plays
          }
        : s;
    });

    const dynamicTvShows: TVShow[] = mediaItems
      .filter((m) => m.moduleOrigin === 'tv' && m.processingStatus === 'ready' && !seedIds.has(m.id))
      .map((m) => ({
        id: m.id,
        channel_id: m.channelId || 'chan-1',
        title: m.title,
        description: m.description || m.subtitle || 'Broadcast from BAA AI TV Network.',
        video_url: m.streamUrl || m.externalUrl || '',
        thumbnail_url: m.thumbnailUrl || '/assets/aistudio/ai_tv_22777be1.png',
        type: 'education',
        creator_name: m.uploaderName || 'BAA Broadcaster',
        ai_generated: m.aiGenerated,
        duration_minutes: Math.max(1, Math.round((m.durationSeconds || 60) / 60)),
        views: m.analytics.plays,
        likes: 0,
        baacoin_earned: 0,
        status: m.isLive ? 'live' : 'published',
        created_at: m.createdAt
      }));

    return [...dynamicTvShows, ...hydratedSeedShows];
  }, [mediaItems]);

  const heroShow = shows[0] || INITIAL_TV_SHOWS[0];

  const filteredShows =
    selectedChannel === 'all' ? shows : shows.filter((s) => s.channel_id === selectedChannel);

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      {/* Top Broadcast Navigation & Live Controls */}
      <div className="max-w-7xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#1A2540] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500">
            <Tv className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-heading font-black text-white flex items-center gap-2">
              <span>AI TV NETWORK 24/7</span>
              <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-mono uppercase font-bold flex items-center gap-1 animate-pulse">
                <Radio className="w-3 h-3" /> LIVE
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Human + AI Autonomous Broadcast • 5 Powerful Channels • {mediaStatus.totalRecordedPlays.toLocaleString()} Recorded Plays
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenLive}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-heading font-black text-xs uppercase tracking-wider transition flex items-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
          >
            <Radio className="w-4 h-4 animate-spin-slow" />
            <span>Tune In Live 24/7</span>
          </button>

          <button
            onClick={() => setUploadOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#0B1224] hover:bg-[#121D38] border border-cyan-500/40 text-cyan-300 text-xs font-mono flex items-center gap-1.5 transition cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Episode</span>
          </button>

          <button
            onClick={onOpenStudio}
            className="px-4 py-2 rounded-xl bg-[#0B1224] hover:bg-[#121D38] border border-[#243254] text-white text-xs font-mono flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#FFD700]" />
            <span>Create AI Show</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-10">
        {/* Official AI TV Network 24/7 Hero Banner (Full-Width, Uncropped) */}
        <section className="rounded-3xl overflow-hidden border border-[#FFD700]/45 bg-gradient-to-b from-[#040B1F] via-[#030712] to-[#02050D] shadow-2xl shadow-[#00D4FF]/10">
          <div
            onClick={onOpenLive}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenLive();
              }
            }}
            aria-label="BAA AI TV Network 24/7 Live — Tune In Now"
            className="relative w-full bg-[#020614] border-b border-[#00D4FF]/25 cursor-pointer group"
          >
            {!bannerError ? (
              <img
                src="/assets/aistudio/ai_tv_22777be1.png"
                alt="BAA AI TV Network 24/7 Live — Human + AI Autonomous Broadcast, 5 Powerful Channels, 4D Experience, Earn BaaCoin per View"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-auto max-h-[720px] object-contain mx-auto block"
              />
            ) : (
              <div className="py-20 px-6 text-center bg-gradient-to-br from-[#06122c] to-black space-y-4">
                <Tv className="w-14 h-14 text-[#FFD700] mx-auto" />
                <h2 className="text-2xl sm:text-4xl font-heading font-black text-[#FFD700]">
                  BAA AI TV NETWORK 24/7 LIVE
                </h2>
                <p className="text-sm text-cyan-300">
                  Human + AI Autonomous Broadcast • 5 Channels • Earn BaaCoin per View
                </p>
              </div>
            )}
          </div>

          {/* Interactive Broadcast Action Bar & 4D Highlights Below Banner */}
          <div className="p-5 sm:p-7 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="text-[#FFD700] font-bold">WATCH · LEARN · INTERACT · EARN</span>
                  <span className="text-slate-600" aria-hidden="true">•</span>
                  <span className="text-[#00D4FF]">4D Broadcast Experience</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
                  Watch live Human + AI co-hosted programming across 5 sovereign channels, interact with AI hosts in real time, and stream verified episodes with Universal Video Player telemetry.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  onClick={onOpenLive}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD700] to-[#E5A800] text-black font-heading font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition shadow-lg shadow-[#FFD700]/25 flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-black" />
                  <span>Tune In Live 24/7</span>
                </button>
                <button
                  onClick={() => onWatchShow(heroShow.id)}
                  className="px-4 py-2.5 rounded-xl bg-[#0D162C] hover:bg-[#142244] border border-[#00D4FF]/40 text-white text-xs font-mono transition cursor-pointer"
                >
                  Watch Featured Episode
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2 border-t border-[#15203B] text-xs font-mono">
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#070E20] border border-[#172342]">
                <Tv className="w-4 h-4 text-[#FFD700] shrink-0" />
                <span className="text-slate-200 font-semibold">Live Streaming</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#070E20] border border-[#172342]">
                <Users className="w-4 h-4 text-[#00D4FF] shrink-0" />
                <span className="text-slate-200 font-semibold">Human + AI Co-Hosts</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#070E20] border border-[#172342]">
                <Globe2 className="w-4 h-4 text-[#FFD700] shrink-0" />
                <span className="text-slate-200 font-semibold">Global Audience</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#070E20] border border-[#172342]">
                <Coins className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-slate-200 font-semibold">BaaCoin Rewards</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#070E20] border border-[#172342] col-span-2 sm:col-span-1">
                <Glasses className="w-4 h-4 text-[#00D4FF] shrink-0" />
                <span className="text-slate-200 font-semibold">4D Immersion</span>
              </div>
            </div>
          </div>
        </section>

        {/* Live Featured Broadcast Card */}
        <div className="rounded-3xl overflow-hidden bg-[#070C1A] border border-[#1B2744] shadow-xl grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 relative aspect-video lg:aspect-auto lg:h-full min-h-[220px] bg-black">
            <img
              src={heroShow.thumbnail_url}
              alt={heroShow.title}
              className="w-full h-full object-cover opacity-85"
            />
            <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-red-600 text-white font-mono font-bold text-[10px] uppercase flex items-center gap-1">
              <Radio className="w-3 h-3" /> On Air Now
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-[#00D4FF] font-bold">BAA TV SOVEREIGN BROADCAST</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400 tabular-nums">{heroShow.views.toLocaleString()} plays</span>
              <span className="text-slate-500">•</span>
              <span className="text-[#FFD700]">{shows.length} Ready Episodes</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-heading font-black text-white leading-tight">
              {heroShow.title}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
              {heroShow.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onWatchShow(heroShow.id)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD700] to-[#E5A800] text-black font-heading font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition shadow-lg shadow-[#FFD700]/25 flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-black" />
                <span>Watch Broadcast Now</span>
              </button>

              <button
                onClick={onOpenLive}
                className="px-5 py-2.5 rounded-xl bg-[#0E172E] border border-[#243254] text-white text-xs font-mono hover:bg-[#14203F] transition cursor-pointer"
              >
                Open 24/7 Live Feed
              </button>
            </div>
          </div>
        </div>

        {/* 5 Powerful Sovereign Channels Row */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white font-heading">
                5 Powerful Sovereign TV Channels
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Select a channel to filter live &amp; on-demand Human + AI episodes
              </p>
            </div>
            <button
              onClick={() => setSelectedChannel('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition cursor-pointer ${
                selectedChannel === 'all'
                  ? 'bg-[#FFD700] text-black font-bold border-[#FFD700]'
                  : 'bg-[#091022] text-slate-300 border-[#1E2B4A] hover:border-[#FFD700]/60'
              }`}
            >
              All 5 Channels Combined ({shows.length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {channels.map((chan) => {
              const meta = CHANNEL_CATEGORY_META[chan.id];
              const ChanIcon = meta?.icon || Radio;
              const chanCount = shows.filter((s) => s.channel_id === chan.id).length;
              return (
                <button
                  key={chan.id}
                  onClick={() => setSelectedChannel(chan.id)}
                  className={`p-4 rounded-2xl border text-left transition relative overflow-hidden cursor-pointer ${
                    selectedChannel === chan.id
                      ? 'bg-[#0C162F] border-[#00D4FF] shadow-lg shadow-[#00D4FF]/15'
                      : 'bg-[#070C1A] border-[#1A2644] hover:border-[#2C3E6B]'
                  }`}
                >
                  {chan.is_live && (
                    <span className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded-full bg-red-600 text-[8px] font-mono text-white font-bold">
                      LIVE
                    </span>
                  )}
                  <div className="w-8 h-8 rounded-lg bg-[#00D4FF]/10 flex items-center justify-center text-[#00D4FF] mb-2.5">
                    <ChanIcon className="w-4 h-4" />
                  </div>
                  {meta && (
                    <div className="text-[10px] font-mono text-[#FFD700] font-semibold mb-0.5 truncate">
                      {meta.categoryTitle}
                    </div>
                  )}
                  <h4 className="text-xs font-bold text-white font-mono truncate">{chan.name}</h4>
                  <span className="text-[10px] text-slate-400 font-mono block mt-1 tabular-nums">
                    {chanCount} episodes
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Schedule Now / Next Bar */}
        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
          <div className="flex items-center gap-2 text-[#FFD700]">
            <Clock className="w-4 h-4" />
            <span className="font-bold">LIVE BROADCAST SCHEDULE:</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-zinc-300">
            {INITIAL_TV_SCHEDULE.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center gap-1.5">
                <span className="text-zinc-500">{item.time_slot}:</span>
                <span className="text-white font-medium">{item.show_title}</span>
                {item.is_ai_hosted && (
                  <span className="text-[9px] bg-[#00D4FF]/20 text-[#00D4FF] px-1 rounded">AI Host</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Shows Catalog Grid */}
        <div>
          <h3 className="text-lg font-bold text-white font-heading mb-4">Trending Shows &amp; Episodes</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredShows.map((show) => (
              <div
                key={show.id}
                onClick={() => onWatchShow(show.id)}
                className="group bg-zinc-950 rounded-2xl border border-zinc-800/80 hover:border-[#FFD700]/50 overflow-hidden cursor-pointer transition shadow-xl flex flex-col justify-between"
              >
                <div className="relative aspect-video bg-zinc-900 overflow-hidden">
                  <img
                    src={show.thumbnail_url}
                    alt={show.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-100"
                  />
                  <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-full border border-zinc-700 text-[10px] font-mono text-zinc-300 flex items-center gap-1">
                    {show.ai_generated ? <Sparkles className="w-3 h-3 text-[#FFD700]" /> : null}
                    <span>{show.ai_generated ? 'AI Broadcast' : 'Scholar Produced'}</span>
                  </div>

                  <div className="absolute bottom-3 right-3 bg-black/80 px-2 py-0.5 rounded font-mono text-[10px] text-white tabular-nums">
                    {show.views} plays
                  </div>

                  {show.status === 'live' && (
                    <div className="absolute top-3 right-3 bg-red-600 text-white px-2 py-0.5 rounded-full font-mono text-[9px] font-bold animate-pulse">
                      LIVE
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="font-heading font-bold text-white text-base leading-snug group-hover:text-[#FFD700] transition">
                      {show.title}
                    </h4>
                    <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                      {show.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-zinc-900 flex items-center justify-between text-xs font-mono text-zinc-400">
                    <span className="truncate max-w-[150px]">{show.creator_name}</span>
                    <span className="flex items-center gap-1 text-[#00D4FF]">
                      <Play className="w-3.5 h-3.5 fill-current" /> Watch Episode
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {uploadOpen && (
        <MediaUploadModal
          defaultModuleOrigin="tv"
          defaultChannelId={selectedChannel === 'all' ? 'chan-1' : selectedChannel}
          publishImmediately={true}
          onClose={() => setUploadOpen(false)}
          onUploaded={(item) => {
            setUploadOpen(false);
            onWatchShow(item.id);
          }}
        />
      )}
    </div>
  );
};
export default TVPage;
