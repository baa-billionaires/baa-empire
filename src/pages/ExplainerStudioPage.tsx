import React, { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  Compass,
  Film,
  History,
  Lock,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Upload,
  Users,
  X
} from 'lucide-react';
import { useExplainer } from '../context/ExplainerContext';
import { useMediaRegistry } from '../context/MediaRegistryContext';
import { useNavigation } from '../context/NavigationContext';
import type { ExplainerCategoryId, ExplainerVideo } from '../types/explainerVideo';
import type { MediaRegistryItem } from '../types/mediaRegistry';
import { UniversalVideoPlayer } from '../components/media/UniversalVideoPlayer';
import { MediaUploadModal } from '../components/media/MediaUploadModal';
import { MediaAdminConsole } from '../components/media/MediaAdminConsole';

interface CategoryOption {
  id: 'all' | ExplainerCategoryId;
  label: string;
}

const CATEGORIES: CategoryOption[] = [
  { id: 'all', label: 'All Explainers' },
  { id: 'featured', label: 'Featured' },
  { id: 'feature-walkthroughs', label: 'Feature Walkthroughs' },
  { id: 'uadc-tech', label: 'UADC Technology' },
  { id: 'academy-courses', label: 'Academy Courses' },
  { id: 'product-demos', label: 'Product Demos' },
  { id: 'monetization', label: 'Digital Economy & Utility' },
  { id: 'ai-presentations', label: 'Book-to-Video Films' },
  { id: 'interactive', label: 'Governance & Capital' }
];

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const ExplainerStudioPage: React.FC = () => {
  const {
    videos,
    presenters,
    playlists,
    pathways,
    viewerEngagement,
    systemStatus,
    hasAccess,
    openTheaterVideo,
    openCheckoutModal,
    recordAnalyticsEvent
  } = useExplainer();
  const {
    items: registryItems,
    personalPlaylists,
    watchlistIds,
    watchProgress,
    unlockedItemIds,
    status: mediaStatus,
    toggleWatchlist,
    createPersonalPlaylist
  } = useMediaRegistry();
  const { navigateTo } = useNavigation();

  const [selectedCategory, setSelectedCategory] = useState<'all' | ExplainerCategoryId>('all');
  const [selectedPresenterId, setSelectedPresenterId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'explore' | 'catalogue' | 'pathways' | 'playlists' | 'saved' | 'admin'>('explore');

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [activeRegistryMedia, setActiveRegistryMedia] = useState<{ item: MediaRegistryItem; startSec?: number } | null>(null);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [playlistFeedback, setPlaylistFeedback] = useState<string | null>(null);

  const filteredVideos = useMemo(() => {
    return videos.filter((v) => {
      if (selectedCategory !== 'all' && v.category !== selectedCategory) return false;
      if (selectedPresenterId !== 'all' && v.presenterId !== selectedPresenterId) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          v.title.toLowerCase().includes(q) ||
          v.subtitle.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [videos, selectedCategory, selectedPresenterId, searchQuery]);

  const filteredRegistryItems = useMemo(() => {
    if (!searchQuery.trim()) return registryItems;
    const q = searchQuery.toLowerCase();
    return registryItems.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.moduleOrigin.toLowerCase().includes(q)
    );
  }, [registryItems, searchQuery]);

  const featuredIntro = useMemo(
    () => videos.find((v) => v.id === 'vid-baa-intro') || videos[0] || null,
    [videos]
  );

  const recommendedVideos = useMemo(() => {
    const historyIds = new Set(viewerEngagement.watchHistory.map((h) => h.videoId));
    const unseen = videos.filter((v) => !historyIds.has(v.id) && v.isRecommended);
    return (unseen.length > 0 ? unseen : videos).slice(0, 3);
  }, [videos, viewerEngagement.watchHistory]);

  const continueWatchingList = useMemo(() => {
    return Object.values(watchProgress)
      .filter((wp) => !wp.completed && wp.lastPositionSec > 0.5)
      .sort((a, b) => new Date(b.lastWatchedAt).getTime() - new Date(a.lastWatchedAt).getTime())
      .map((wp) => ({
        progress: wp,
        item: registryItems.find((m) => m.id === wp.mediaId)
      }))
      .filter((entry): entry is { progress: typeof entry.progress; item: MediaRegistryItem } => Boolean(entry.item))
      .slice(0, 4);
  }, [watchProgress, registryItems]);

  const popularMediaItems = useMemo(() => {
    return [...registryItems]
      .sort((a, b) => b.analytics.plays - a.analytics.plays)
      .slice(0, 3);
  }, [registryItems]);

  const bookmarkedVideos = useMemo(
    () => videos.filter((v) => viewerEngagement.bookmarks.includes(v.id)),
    [videos, viewerEngagement.bookmarks]
  );

  const watchlistRegistryItems = useMemo(
    () => registryItems.filter((m) => watchlistIds.includes(m.id)),
    [registryItems, watchlistIds]
  );

  const recentWatchedVideos = useMemo(() => {
    return viewerEngagement.watchHistory
      .map((h) => ({
        history: h,
        video: videos.find((v) => v.id === h.videoId)
      }))
      .filter((item): item is { history: typeof item.history; video: ExplainerVideo } => Boolean(item.video));
  }, [videos, viewerEngagement.watchHistory]);

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistTitle.trim()) return;
    const res = await createPersonalPlaylist(newPlaylistTitle.trim(), newPlaylistDesc.trim());
    if (res.success) {
      setNewPlaylistTitle('');
      setNewPlaylistDesc('');
      setPlaylistFeedback('Personal playlist saved.');
      setTimeout(() => setPlaylistFeedback(null), 3000);
    } else {
      setPlaylistFeedback(res.error || 'Could not create playlist.');
    }
  };

  const renderRegistryCard = (item: MediaRegistryItem, startSec?: number) => {
    const progress = watchProgress[item.id];
    const inWatchlist = watchlistIds.includes(item.id);
    const unlocked = !item.isPaid || unlockedItemIds.includes(item.id) || hasAccess(item.id, item.isPaid);
    return (
      <article
        key={item.id}
        className="rounded-xl bg-[#0B101B] border border-slate-800 hover:border-slate-600 overflow-hidden flex flex-col justify-between transition"
      >
        <div>
          <button
            type="button"
            onClick={() => setActiveRegistryMedia({ item, startSec: startSec ?? progress?.lastPositionSec })}
            className="relative w-full aspect-video bg-black overflow-hidden block group text-left"
          >
            {item.thumbnailUrl ? (
              <img
                src={item.thumbnailUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-950">
                <Film className="w-10 h-10 text-slate-600" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center opacity-90 group-hover:opacity-100">
              <span className="w-11 h-11 rounded-full bg-[#FFD700] text-black flex items-center justify-center shadow">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </span>
            </div>
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-black/85 border border-slate-700 text-cyan-300 text-[10px] font-mono uppercase">
                {item.moduleOrigin}
              </span>
              {item.isPaid && !unlocked && (
                <span className="px-2 py-0.5 rounded bg-amber-950/90 border border-amber-500 text-amber-200 text-[10px] font-mono font-bold">
                  20s Preview · ${item.priceUsd}
                </span>
              )}
            </div>
            <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/85 border border-slate-700 text-[10px] font-mono text-white tabular-nums">
              {formatDuration(item.durationSeconds)}
            </span>
            {progress && progress.completionPercent > 0 && (
              <div className="absolute bottom-0 inset-x-0 h-1 bg-slate-800">
                <div
                  className="h-full bg-[#FFD700]"
                  style={{ width: `${Math.min(100, progress.completionPercent)}%` }}
                />
              </div>
            )}
          </button>
          <div className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>{item.uploaderName}</span>
              <span>{item.analytics.plays} plays · {item.analytics.completions} completed</span>
            </div>
            <h3 className="text-sm font-bold text-white line-clamp-2">{item.title}</h3>
            <p className="text-xs text-slate-400 line-clamp-2">{item.description || item.subtitle}</p>
          </div>
        </div>

        <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveRegistryMedia({ item, startSec: startSec ?? progress?.lastPositionSec })}
            className="px-3 py-1.5 rounded-lg bg-[#FFD700] hover:bg-yellow-400 text-black text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{progress && !progress.completed && progress.lastPositionSec > 1 ? 'Resume' : 'Play Video'}</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleWatchlist(item.id)}
            className={`p-1.5 rounded-lg border transition ${
              inWatchlist
                ? 'bg-amber-950/40 border-amber-500 text-amber-300'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Toggle watchlist"
          >
            <Bookmark className="w-3.5 h-3.5" />
          </button>
        </div>
      </article>
    );
  };

  const renderVideoCard = (video: ExplainerVideo) => {
    const unlocked = hasAccess(video.id, video.isPaid);
    const presenter = presenters.find((p) => p.id === video.presenterId);
    const isBookmarked = viewerEngagement.bookmarks.includes(video.id);

    return (
      <article
        key={video.id}
        className="rounded-xl bg-[#0B101B] border border-slate-800 hover:border-slate-600 overflow-hidden flex flex-col justify-between transition"
      >
        <div>
          <button
            type="button"
            onClick={() => openTheaterVideo(video)}
            className="relative w-full aspect-video bg-black overflow-hidden block group text-left"
          >
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center opacity-90 group-hover:opacity-100">
              <span className="w-12 h-12 rounded-full bg-[#FFD700] text-black flex items-center justify-center shadow">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </span>
            </div>

            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              {video.isPaid && !unlocked ? (
                <span className="px-2 py-0.5 rounded bg-amber-950/90 border border-amber-500 text-amber-200 text-[10px] font-mono font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Preview Only · ${video.priceUsd}
                </span>
              ) : video.isPaid && unlocked ? (
                <span className="px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-500 text-emerald-300 text-[10px] font-mono font-bold">
                  Unlocked Full Film
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-black/80 border border-slate-700 text-cyan-300 text-[10px] font-mono">
                  Free Explainer
                </span>
              )}
            </div>

            <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/85 border border-slate-700 text-[10px] font-mono text-white tabular-nums">
              {formatDuration(video.durationSeconds)}
            </span>
          </button>

          <div className="p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span className="truncate">{presenter?.name || 'BAA AI Presenter'}</span>
              <span className="tabular-nums shrink-0">{video.analytics.plays} plays</span>
            </div>

            <h3 className="text-sm font-bold text-white leading-snug line-clamp-2">
              {video.title}
            </h3>

            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
              {video.description}
            </p>
          </div>
        </div>

        <div className="px-4 pb-4 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openTheaterVideo(video)}
              className="px-3 py-1.5 rounded-lg bg-[#FFD700] hover:bg-yellow-400 text-black text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{video.isPaid && !unlocked ? 'Watch 20s Preview' : 'Watch & Ask AI'}</span>
            </button>

            {video.isPaid && !unlocked && (
              <button
                type="button"
                onClick={() =>
                  openCheckoutModal({
                    itemId: video.id,
                    itemType: 'film',
                    title: video.title,
                    subtitle: video.subtitle,
                    priceUsd: video.priceUsd,
                    thumbnailUrl: video.thumbnailUrl
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-500/60 text-amber-300 text-xs font-semibold transition"
              >
                Unlock
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => void recordAnalyticsEvent({ videoId: video.id, eventType: 'bookmark' })}
            className={`p-1.5 rounded-lg border transition ${
              isBookmarked
                ? 'bg-amber-950/40 border-amber-500 text-amber-300'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }`}
            aria-label="Bookmark video"
          >
            <Bookmark className="w-3.5 h-3.5" />
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100 pb-16">
      {/* Studio Hero Header */}
      <section className="border-b border-slate-800 bg-[#0A0E18]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
                <Film className="w-4 h-4 text-[#FFD700]" />
                <span>BAA Media &amp; AI Explainer Studio</span>
              </div>
              <h1
                className="text-3xl sm:text-4xl font-heading font-bold text-white tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                BAA AI EXPLAINER STUDIO
              </h1>
              <p className="text-sm sm:text-base text-[#FFD700] font-medium">
                Watch. Understand. Explore. Build. Become Future-Ready.
              </p>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Stream institutional films, UADC technical briefings, TV episodes, and Deal Room pitch decks with the Universal Video Player, real chunked MP4 uploads, watch-progress resumption, and an interactive AI Companion.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {featuredIntro && (
                <button
                  type="button"
                  onClick={() => openTheaterVideo(featuredIntro)}
                  className="px-4 py-2.5 rounded-xl bg-[#FFD700] hover:bg-yellow-400 text-black font-bold text-xs flex items-center gap-2 transition"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Watch Platform Intro</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setUploadModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 font-bold text-xs flex items-center gap-2 transition"
              >
                <Upload className="w-4 h-4" />
                <span>Upload / Link Video</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition"
              >
                <ShieldCheck className="w-4 h-4 text-[#FFD700]" />
                <span>Media Admin</span>
              </button>
            </div>
          </div>

          {/* Genuine Metric Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 tabular-nums">
            <div className="p-3.5 rounded-xl bg-[#07090F] border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">Ready Media Assets</div>
              <div className="text-xl font-bold text-white mt-0.5">{mediaStatus.readyCount}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#07090F] border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">Published Explainers</div>
              <div className="text-xl font-bold text-cyan-400 mt-0.5">{videos.length}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#07090F] border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">Learning Pathways</div>
              <div className="text-xl font-bold text-[#FFD700] mt-0.5">{pathways.length}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#07090F] border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">Recorded Plays / Completions</div>
              <div className="text-xl font-bold text-emerald-400 mt-0.5">
                {mediaStatus.totalRecordedPlays + systemStatus.totalPlays} / {mediaStatus.totalRecordedCompletions + systemStatus.totalCompletions}
              </div>
            </div>
          </div>

          {/* Top Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#07090F] border border-slate-800">
              {[
                { id: 'explore', label: 'Video Explainers', icon: Film },
                { id: 'catalogue', label: `All Media (${registryItems.length})`, icon: TrendingUp },
                { id: 'pathways', label: 'Learning Pathways', icon: Compass },
                { id: 'playlists', label: 'Playlists', icon: BookOpen },
                { id: 'saved', label: `Watchlist & History (${bookmarkedVideos.length + watchlistRegistryItems.length})`, icon: Bookmark },
                { id: 'admin', label: 'Admin Studio', icon: ShieldCheck }
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as typeof activeTab)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                      active ? 'bg-[#FFD700] text-black' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {(activeTab === 'explore' || activeTab === 'catalogue') && (
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search explainers, TV, films..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#07090F] border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Inline Media Registry Player Drawer */}
        {activeRegistryMedia && (
          <div className="rounded-2xl bg-[#0A0F1D] border border-slate-700 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-cyan-400">
                  Now Streaming · {activeRegistryMedia.item.moduleOrigin}
                </span>
                <h2 className="text-base font-bold text-white">{activeRegistryMedia.item.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveRegistryMedia(null)}
                className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <UniversalVideoPlayer
              media={activeRegistryMedia.item}
              initialSeekSec={activeRegistryMedia.startSec}
              autoPlay={true}
            />
          </div>
        )}

        {activeTab === 'explore' && (
          <>
            {/* Continue Watching Strip */}
            {continueWatchingList.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#FFD700]" />
                    <span>Continue Watching</span>
                  </h2>
                  <span className="text-xs font-mono text-slate-400">Resume where you paused</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {continueWatchingList.map(({ item, progress }) =>
                    renderRegistryCard(item, progress.lastPositionSec)
                  )}
                </div>
              </section>
            )}

            {/* Recommended Next Strip */}
            {recommendedVideos.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FFD700]" />
                    <span>Recommended Explainers</span>
                  </h2>
                  <span className="text-xs font-mono text-slate-400">
                    Synced with AI Companion Q&amp;A
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {recommendedVideos.map(renderVideoCard)}
                </div>
              </section>
            )}

            {/* Category & Presenter Filters */}
            <section className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                        selectedCategory === cat.id
                          ? 'bg-cyan-950/60 border-cyan-400 text-white'
                          : 'bg-[#0B101B] border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <select
                  value={selectedPresenterId}
                  onChange={(e) => setSelectedPresenterId(e.target.value)}
                  className="bg-[#0B101B] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                >
                  <option value="all">All Presenters ({presenters.length})</option>
                  {presenters.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {p.languageLabel}
                    </option>
                  ))}
                </select>
              </div>

              {filteredVideos.length === 0 ? (
                <div className="p-10 rounded-xl bg-[#0B101B] border border-slate-800 text-center space-y-2">
                  <p className="text-sm font-semibold text-white">No explainers match this filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSelectedPresenterId('all');
                      setSearchQuery('');
                    }}
                    className="text-xs text-cyan-400 hover:underline"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredVideos.map(renderVideoCard)}
                </div>
              )}
            </section>

            {/* AI Virtual Presenters Gallery */}
            <section className="pt-6 border-t border-slate-800 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-cyan-400" />
                  <span>Multilingual AI Virtual Presenters</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Every virtual presenter carries transparent Synthetic AI Presenter &amp; Narration disclosure and cultural regional styling.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {presenters.map((pres) => (
                  <div
                    key={pres.id}
                    className="p-4 rounded-xl bg-[#0B101B] border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={pres.avatarUrl}
                        alt={pres.name}
                        className="w-12 h-12 rounded-full object-cover border border-slate-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-white truncate">{pres.name}</h3>
                        <p className="text-[11px] text-cyan-400 truncate">{pres.languageLabel}</p>
                        <span className="inline-block mt-0.5 text-[9px] font-mono text-amber-300 bg-amber-950/40 border border-amber-700/50 px-1.5 py-0.5 rounded">
                          {pres.disclosureLabel}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{pres.bio}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activeTab === 'catalogue' && (
          <section className="space-y-8">
            {popularMediaItems.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#FFD700]" />
                  <span>Most Watched Across Platform</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {popularMediaItems.map((m) => renderRegistryCard(m))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white">Verified Media Registry Catalogue</h2>
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#FFD700] text-black text-xs font-bold flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Video
                </button>
              </div>
              {filteredRegistryItems.length === 0 ? (
                <div className="p-8 rounded-xl bg-[#0B101B] border border-slate-800 text-center text-xs text-slate-400">
                  No verified videos match your search.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredRegistryItems.map((m) => renderRegistryCard(m))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === 'pathways' && (
          <section className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white">Guided AI Video Learning Pathways</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Follow sequential explainer steps and verify completion milestones to earn pathway badges.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {pathways.map((pw) => {
                const doneSteps = viewerEngagement.completedPathwaySteps[pw.id] || [];
                const completedCount = pw.steps.filter((s) => doneSteps.includes(s.id)).length;
                const badgeUnlocked = completedCount >= pw.steps.length && pw.steps.length > 0;

                return (
                  <div
                    key={pw.id}
                    className="rounded-xl bg-[#0B101B] border border-slate-800 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-cyan-400">
                          <span>{pw.audience}</span>
                          <span className="tabular-nums text-[#FFD700]">
                            {completedCount}/{pw.steps.length} Complete
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white mt-1">{pw.title}</h3>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{pw.subtitle}</p>
                      </div>

                      <div className="space-y-2.5">
                        {pw.steps.map((step) => {
                          const isDone = doneSteps.includes(step.id);
                          const stepVideo = videos.find((v) => v.id === step.videoId);
                          return (
                            <div
                              key={step.id}
                              className={`p-3 rounded-lg border space-y-2 ${
                                isDone
                                  ? 'bg-emerald-950/20 border-emerald-700/60'
                                  : 'bg-[#080C15] border-slate-800'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-xs font-semibold text-white">{step.title}</div>
                                {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                              </div>
                              <p className="text-[11px] text-slate-400">{step.description}</p>
                              <div className="flex flex-wrap items-center gap-2">
                                {stepVideo && (
                                  <button
                                    type="button"
                                    onClick={() => openTheaterVideo(stepVideo)}
                                    className="px-2.5 py-1 rounded bg-[#FFD700] hover:bg-yellow-400 text-black text-[11px] font-bold flex items-center gap-1"
                                  >
                                    <Play className="w-3 h-3 fill-current" /> Watch Step
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    void recordAnalyticsEvent({
                                      videoId: step.videoId,
                                      eventType: 'pathway_step',
                                      pathwayId: pw.id,
                                      stepId: step.id
                                    })
                                  }
                                  className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 hover:border-emerald-400"
                                >
                                  {isDone ? 'Completed' : 'Verify & Mark Done'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => navigateTo(step.targetRoute)}
                                  className="text-[11px] font-mono text-cyan-400 hover:underline ml-auto"
                                >
                                  Open Hub →
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div
                      className={`p-3 rounded-lg border flex items-center gap-2.5 text-xs ${
                        badgeUnlocked
                          ? 'bg-amber-950/30 border-amber-500 text-amber-200'
                          : 'bg-[#080C15] border-slate-800 text-slate-400'
                      }`}
                    >
                      <Award className={`w-4 h-4 shrink-0 ${badgeUnlocked ? 'text-[#FFD700]' : 'text-slate-500'}`} />
                      <span>
                        {badgeUnlocked
                          ? `Badge Earned: ${pw.badgeTitle}`
                          : `Complete all ${pw.steps.length} milestones to unlock "${pw.badgeTitle}"`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === 'playlists' && (
          <section className="space-y-8">
            {/* Personal Playlists Creator */}
            <div className="p-5 rounded-xl bg-[#0B101B] border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">Your Personal Playlists</h2>
                  <p className="text-xs text-slate-400">Create custom study queues across BAA explainers, courses, and TV episodes.</p>
                </div>
                {playlistFeedback && (
                  <span className="text-xs font-mono text-emerald-400">{playlistFeedback}</span>
                )}
              </div>
              <form onSubmit={handleCreatePlaylist} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <input
                  type="text"
                  required
                  value={newPlaylistTitle}
                  onChange={(e) => setNewPlaylistTitle(e.target.value)}
                  placeholder="Playlist title (e.g., Weekend Compute Study)"
                  className="sm:col-span-4 px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
                />
                <input
                  type="text"
                  value={newPlaylistDesc}
                  onChange={(e) => setNewPlaylistDesc(e.target.value)}
                  placeholder="Short description..."
                  className="sm:col-span-6 px-3 py-2 rounded-lg bg-[#07090F] border border-slate-700 text-xs text-white"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 px-4 py-2 rounded-lg bg-[#FFD700] text-black text-xs font-bold hover:bg-yellow-400"
                >
                  Create Playlist
                </button>
              </form>
              {personalPlaylists.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  {personalPlaylists.map((ppl) => (
                    <div key={ppl.id} className="p-3.5 rounded-lg bg-[#07090F] border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{ppl.title}</span>
                        <span className="text-[11px] font-mono text-cyan-400 tabular-nums">{ppl.mediaIds.length} videos</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{ppl.description || 'Custom viewer queue'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {playlists.map((pl) => {
              const plVideos = pl.videoIds
                .map((id) => videos.find((v) => v.id === id))
                .filter((v): v is ExplainerVideo => Boolean(v));
              return (
                <div key={pl.id} className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                        {pl.categoryLabel}
                      </span>
                      <h3 className="text-lg font-bold text-white">{pl.title}</h3>
                      <p className="text-xs text-slate-400">{pl.description}</p>
                    </div>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      {plVideos.length} videos
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {plVideos.map(renderVideoCard)}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {activeTab === 'saved' && (
          <section className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#FFD700]" /> Saved Watchlist &amp; Bookmarks
              </h2>
              {bookmarkedVideos.length === 0 && watchlistRegistryItems.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#0B101B] border border-slate-800 text-xs text-slate-400">
                  No bookmarked explainers or saved videos yet. Click the bookmark icon on any card or player to save it here.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {bookmarkedVideos.map(renderVideoCard)}
                  {watchlistRegistryItems.map((m) => renderRegistryCard(m))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <History className="w-4 h-4 text-cyan-400" /> Watch History
              </h2>
              {recentWatchedVideos.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#0B101B] border border-slate-800 text-xs text-slate-400">
                  Your watch history will populate as soon as you stream an explainer or documentary preview.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recentWatchedVideos.map(({ video, history }) => (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => openTheaterVideo(video, history.lastPositionSec)}
                      className="p-3.5 rounded-xl bg-[#0B101B] border border-slate-800 hover:border-slate-600 flex items-center gap-3 text-left transition"
                    >
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-24 h-14 object-cover rounded shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-white truncate">{video.title}</h4>
                        <div className="text-[11px] font-mono text-slate-400 mt-1 flex items-center gap-2 tabular-nums">
                          <Clock className="w-3 h-3 text-cyan-400" />
                          <span>Paused at {formatDuration(history.lastPositionSec)}</span>
                          {history.completed && (
                            <span className="text-emerald-400 font-semibold">· Completed (90%+)</span>
                          )}
                        </div>
                      </div>
                      <Bot className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === 'admin' && <MediaAdminConsole />}
      </div>

      {uploadModalOpen && (
        <MediaUploadModal
          defaultModuleOrigin="explainer"
          publishImmediately={true}
          onClose={() => setUploadModalOpen(false)}
          onUploaded={(item) => {
            setUploadModalOpen(false);
            setActiveRegistryMedia({ item });
          }}
        />
      )}
    </div>
  );
};

export default ExplainerStudioPage;
