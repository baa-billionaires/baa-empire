import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  PictureInPicture2,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Subtitles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useMediaRegistry } from '../../context/MediaRegistryContext';
import type {
  MediaChapterMarker,
  MediaQualityRendition,
  MediaRegistryItem,
  MediaSubtitleTrack
} from '../../types/mediaRegistry';
import type { VideoScene } from '../../types/explainerVideo';

export interface UniversalVideoPlayerProps {
  media?: MediaRegistryItem | null;
  videoId?: string;
  src?: string;
  audioUrl?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  poster?: string;
  durationSeconds?: number;
  qualities?: MediaQualityRendition[];
  chapters?: MediaChapterMarker[];
  subtitles?: MediaSubtitleTrack[];
  scenes?: VideoScene[]; // Storyboard fallback ONLY when video has explicitly completed AI storyboard+WAV generation
  presenterName?: string;
  presenterAvatarUrl?: string;
  isLive?: boolean;
  isPaid?: boolean;
  priceUsd?: number;
  previewLimitSeconds?: number;
  isUnlocked?: boolean;
  autoPlay?: boolean;
  initialSeekSec?: number;
  compact?: boolean;
  onUnlockClick?: () => void;
  onTimeUpdate?: (sec: number, duration: number) => void;
  onEnded?: () => void;
  onToggleBookmark?: () => void;
  isBookmarked?: boolean;
}

function formatMMSS(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds || 0));
  const hrs = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const UniversalVideoPlayer: React.FC<UniversalVideoPlayerProps> = ({
  media: propMedia,
  videoId,
  src,
  audioUrl,
  title,
  subtitle,
  description,
  poster,
  durationSeconds: propDuration,
  qualities: propQualities,
  chapters: propChapters,
  subtitles: propSubtitles,
  scenes,
  presenterName,
  presenterAvatarUrl,
  isLive: propIsLive,
  isPaid: propIsPaid,
  priceUsd: propPriceUsd,
  previewLimitSeconds: propPreviewLimit,
  isUnlocked: propIsUnlocked,
  autoPlay = false,
  initialSeekSec = 0,
  compact = false,
  onUnlockClick,
  onTimeUpdate,
  onEnded,
  onToggleBookmark,
  isBookmarked: propIsBookmarked
}) => {
  const {
    resolveMediaByIdOrSlug,
    watchProgress,
    watchlistIds,
    unlockedItemIds,
    recordPlay,
    recordWatchProgress,
    reportPlaybackFailure,
    toggleWatchlist
  } = useMediaRegistry();

  const registryMedia = useMemo(() => {
    if (propMedia) return propMedia;
    if (videoId) return resolveMediaByIdOrSlug(videoId) || null;
    return null;
  }, [propMedia, videoId, resolveMediaByIdOrSlug]);

  const effectiveId = registryMedia?.id || videoId || 'direct-video';
  const effectiveTitle = title || registryMedia?.title || 'Platform Video';
  const effectiveSubtitle = subtitle || registryMedia?.subtitle || '';
  const effectivePoster = poster || registryMedia?.thumbnailUrl || '/assets/explainers/explainer_baa_intro.jpg';
  const isLive = propIsLive ?? registryMedia?.isLive ?? false;
  const isPaid = propIsPaid ?? registryMedia?.isPaid ?? false;
  const priceUsd = propPriceUsd ?? registryMedia?.priceUsd ?? 19;
  const unlocked =
    propIsUnlocked !== undefined
      ? propIsUnlocked
      : !isPaid || unlockedItemIds.includes(effectiveId);

  const qualities = useMemo<MediaQualityRendition[]>(() => {
    if (propQualities && propQualities.length > 0) return propQualities;
    if (registryMedia?.qualities && registryMedia.qualities.length > 0) return registryMedia.qualities;
    const directUrl = src || registryMedia?.streamUrl || registryMedia?.externalUrl;
    if (directUrl) {
      return [{ label: 'Auto HD', url: directUrl, width: registryMedia?.width || 1280, height: registryMedia?.height || 720 }];
    }
    return [];
  }, [propQualities, registryMedia, src]);

  const chapters = useMemo(
    () => propChapters || registryMedia?.chapters || [],
    [propChapters, registryMedia]
  );

  const subtitles = useMemo(
    () => propSubtitles || registryMedia?.subtitles || [],
    [propSubtitles, registryMedia]
  );

  const isEmbedSource =
    registryMedia?.sourceType === 'youtube_embed' || registryMedia?.sourceType === 'vimeo_embed';

  const [selectedQualityIdx, setSelectedQualityIdx] = useState(0);
  const activeStreamUrl = useMemo(() => {
    if (qualities[selectedQualityIdx]?.url) return qualities[selectedQualityIdx].url;
    return src || registryMedia?.streamUrl || registryMedia?.externalUrl || '';
  }, [qualities, selectedQualityIdx, src, registryMedia]);

  const isProcessingState =
    registryMedia &&
    ['queued', 'uploading', 'processing'].includes(registryMedia.processingStatus);
  const isFailedState = registryMedia?.processingStatus === 'failed';
  const hasStoryboardFallback = !activeStreamUrl && Array.isArray(scenes) && scenes.length > 0;
  const isUnavailable = !isProcessingState && (isFailedState || (!activeStreamUrl && !hasStoryboardFallback));

  const savedProgress = watchProgress[effectiveId];
  const initialDuration = Math.max(
    1,
    propDuration || registryMedia?.durationSeconds || (hasStoryboardFallback ? 60 : 12)
  );
  const [duration, setDuration] = useState<number>(initialDuration);
  const maxAllowedSeconds = unlocked
    ? duration
    : Math.min(duration, propPreviewLimit || registryMedia?.previewDurationSeconds || 20);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(Math.min(initialSeekSec, maxAllowedSeconds));
  const [bufferedSec, setBufferedSec] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [subtitleLang, setSubtitleLang] = useState(subtitles[0]?.languageCode || 'en');
  const [isBuffering, setIsBuffering] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [previewLocked, setPreviewLocked] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showResumeBanner, setShowResumeBanner] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playLoggedRef = useRef(false);
  const lastProgressSyncSecRef = useRef(0);
  const hasCompletedRef = useRef(false);

  const bookmarked = propIsBookmarked ?? watchlistIds.includes(effectiveId);

  // Sync saved resume banner when opening an item with progress between 5s and 90%
  useEffect(() => {
    setDuration(initialDuration);
    setPlaybackError(null);
    setPreviewLocked(false);
    setIsPlaying(false);
    playLoggedRef.current = false;
    lastProgressSyncSecRef.current = 0;
    hasCompletedRef.current = Boolean(savedProgress?.completed);

    if (
      initialSeekSec === 0 &&
      savedProgress &&
      savedProgress.lastPositionSec >= 4 &&
      savedProgress.completionPercent < 90 &&
      (!isPaid || unlocked || savedProgress.lastPositionSec < maxAllowedSeconds - 2)
    ) {
      setShowResumeBanner(true);
      setCurrentSec(0);
    } else {
      setShowResumeBanner(false);
      setCurrentSec(Math.min(initialSeekSec, maxAllowedSeconds));
    }
  }, [effectiveId, initialDuration, initialSeekSec]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (unlocked) {
      setPreviewLocked(false);
    }
  }, [unlocked]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const syncProgressToServer = useCallback(
    (posSec: number, durSec: number, deltaSec: number) => {
      if (!effectiveId || effectiveId === 'direct-video') return;
      void recordWatchProgress({
        mediaId: effectiveId,
        positionSec: posSec,
        durationSec: durSec,
        watchedDeltaSec: deltaSec
      });
    },
    [effectiveId, recordWatchProgress]
  );

  // Storyboard timer fallback ONLY when no native stream URL exists and scenes are present
  useEffect(() => {
    if (!isPlaying || !hasStoryboardFallback) return;
    const tickMs = 250;
    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + (tickMs / 1000) * playbackRate;
        if (!unlocked && next >= maxAllowedSeconds) {
          setIsPlaying(false);
          setPreviewLocked(true);
          audioRef.current?.pause();
          return maxAllowedSeconds;
        }
        if (next >= duration) {
          setIsPlaying(false);
          audioRef.current?.pause();
          syncProgressToServer(duration, duration, 5);
          onEnded?.();
          return duration;
        }
        if (next - lastProgressSyncSecRef.current >= 5) {
          lastProgressSyncSecRef.current = next;
          syncProgressToServer(next, duration, 5);
        }
        return next;
      });
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, hasStoryboardFallback, playbackRate, unlocked, maxAllowedSeconds, duration, syncProgressToServer, onEnded]);

  useEffect(() => {
    onTimeUpdate?.(currentSec, duration);
  }, [currentSec, duration, onTimeUpdate]);

  const togglePlay = useCallback(() => {
    if (isUnavailable || isProcessingState) return;
    if (!unlocked && currentSec >= maxAllowedSeconds) {
      setPreviewLocked(true);
      return;
    }

    setShowResumeBanner(false);
    const nextPlay = !isPlaying;

    if (videoRef.current && !hasStoryboardFallback && !isEmbedSource) {
      const v = videoRef.current;
      v.playbackRate = playbackRate;
      v.muted = muted;
      v.volume = volume;
      if (nextPlay) {
        setIsBuffering(true);
        v.play()
          .then(() => {
            setIsBuffering(false);
            setIsPlaying(true);
            setPlaybackError(null);
            if (!playLoggedRef.current && effectiveId !== 'direct-video') {
              playLoggedRef.current = true;
              void recordPlay(effectiveId);
            }
          })
          .catch((err) => {
            setIsBuffering(false);
            setIsPlaying(false);
            const msg = err instanceof Error ? err.message : 'Unable to start video playback.';
            setPlaybackError(msg);
          });
      } else {
        v.pause();
        setIsPlaying(false);
      }
      return;
    }

    // Storyboard + audio mode
    setIsPlaying(nextPlay);
    if (nextPlay && !playLoggedRef.current && effectiveId !== 'direct-video') {
      playLoggedRef.current = true;
      void recordPlay(effectiveId);
    }
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.muted = muted;
      audioRef.current.volume = volume;
      if (nextPlay) {
        audioRef.current.currentTime = currentSec;
        void audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [
    isUnavailable,
    isProcessingState,
    unlocked,
    currentSec,
    maxAllowedSeconds,
    isPlaying,
    hasStoryboardFallback,
    isEmbedSource,
    playbackRate,
    muted,
    volume,
    effectiveId,
    recordPlay
  ]);

  const seekTo = useCallback(
    (targetSec: number) => {
      const clamped = Math.max(0, Math.min(targetSec, maxAllowedSeconds));
      setShowResumeBanner(false);
      if (!unlocked && targetSec > maxAllowedSeconds) {
        setPreviewLocked(true);
      } else {
        setPreviewLocked(false);
      }
      setCurrentSec(clamped);
      if (videoRef.current) videoRef.current.currentTime = clamped;
      if (audioRef.current) audioRef.current.currentTime = clamped;
    },
    [maxAllowedSeconds, unlocked]
  );

  const handleResumeSaved = () => {
    if (!savedProgress) return;
    setShowResumeBanner(false);
    seekTo(savedProgress.lastPositionSec);
    if (videoRef.current && !hasStoryboardFallback) {
      videoRef.current.currentTime = savedProgress.lastPositionSec;
      void videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      setIsPlaying(true);
    }
  };

  const handleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Browser policy fallback
    }
  };

  const handlePiP = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (videoRef.current && document.pictureInPictureEnabled) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch {
      // PiP not supported or declined
    }
  };

  const handleQualitySwitch = (idx: number) => {
    const resumeAt = videoRef.current?.currentTime || currentSec;
    const wasPlaying = isPlaying;
    setSelectedQualityIdx(idx);
    window.setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = resumeAt;
        if (wasPlaying) {
          void videoRef.current.play().catch(() => {});
        }
      }
    }, 80);
  };

  const activeScene = useMemo(() => {
    if (!scenes || scenes.length === 0) return null;
    return scenes.find((s) => currentSec >= s.startSec && currentSec < s.endSec) || scenes[scenes.length - 1];
  }, [scenes, currentSec]);

  const activeCueText = useMemo(() => {
    const track = subtitles.find((t) => t.languageCode === subtitleLang) || subtitles[0];
    const cue = track?.cues?.find((c) => currentSec >= c.startSec && currentSec <= c.endSec);
    return cue?.text || activeScene?.narrationText || '';
  }, [subtitles, subtitleLang, currentSec, activeScene]);

  const progressPct = duration > 0 ? Math.min(100, (currentSec / duration) * 100) : 0;
  const bufferedPct = duration > 0 ? Math.min(100, (bufferedSec / duration) * 100) : 0;
  const previewCapPct = duration > 0 ? Math.min(100, (maxAllowedSeconds / duration) * 100) : 100;

  return (
    <div
      ref={containerRef}
      className={`bg-[#090F1D] border border-slate-800 rounded-xl overflow-hidden flex flex-col ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''
      }`}
    >
      {/* Top Info & Status Header */}
      {!compact && (
        <div className="px-4 py-2.5 bg-[#060A14] border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {(presenterAvatarUrl || registryMedia?.presenterAvatarUrl) && (
              <img
                src={presenterAvatarUrl || registryMedia?.presenterAvatarUrl}
                alt={presenterName || registryMedia?.presenterName || 'Presenter'}
                className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
              />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-xs sm:text-sm font-semibold text-white truncate">{effectiveTitle}</h3>
                {isLive && (
                  <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-mono font-bold uppercase flex items-center gap-1 shrink-0">
                    <Radio className="w-2.5 h-2.5" /> LIVE
                  </span>
                )}
                {savedProgress?.completed && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Completed
                  </span>
                )}
              </div>
              {effectiveSubtitle && (
                <p className="text-[11px] text-slate-400 truncate">{effectiveSubtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isPaid && !unlocked && onUnlockClick && (
              <button
                type="button"
                onClick={onUnlockClick}
                className="px-2.5 py-1 rounded bg-[#D4AF37] hover:bg-amber-400 text-slate-950 text-[11px] font-bold flex items-center gap-1 transition"
              >
                <Lock className="w-3 h-3" />
                <span>Preview ({formatMMSS(maxAllowedSeconds)}) · Unlock ${priceUsd}</span>
              </button>
            )}
            {effectiveId !== 'direct-video' && (
              <button
                type="button"
                onClick={() => (onToggleBookmark ? onToggleBookmark() : void toggleWatchlist(effectiveId))}
                className={`p-1.5 rounded border text-xs transition ${
                  bookmarked
                    ? 'bg-amber-950/60 border-amber-500 text-amber-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
                title={bookmarked ? 'Remove from Watchlist' : 'Save to Watchlist'}
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Cinema Viewport */}
      <div className="relative aspect-video bg-black overflow-hidden select-none">
        {isProcessingState ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#070B14] space-y-3">
            <Loader2 className="w-9 h-9 text-cyan-400 animate-spin" />
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Status: {registryMedia?.processingStatus}
              </p>
              <p className="text-sm font-semibold text-white mt-1">
                Video is preparing for playback
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                Validating video container integrity, extracting metadata, and building stream segments. Playback activates automatically once ready.
              </p>
            </div>
          </div>
        ) : isUnavailable ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0A0E18] space-y-3">
            <AlertTriangle className="w-9 h-9 text-amber-400" />
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-amber-300">
                Video Unavailable
              </p>
              <p className="text-sm font-semibold text-white mt-1">
                {registryMedia?.processingError || 'No verified video stream is attached to this item.'}
              </p>
              {description && <p className="text-xs text-slate-400 mt-1 max-w-md">{description}</p>}
            </div>
          </div>
        ) : isEmbedSource && activeStreamUrl ? (
          <iframe
            src={activeStreamUrl}
            title={effectiveTitle}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : hasStoryboardFallback ? (
          <div className="relative w-full h-full">
            <img
              src={activeScene?.visualUrl || effectivePoster}
              alt={activeScene?.title || effectiveTitle}
              className={`w-full h-full object-cover transition-transform duration-700 ${
                isPlaying ? 'scale-105' : 'scale-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />
            {activeScene && (
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/75 border border-slate-700 text-[11px] font-mono text-cyan-300">
                Scene {activeScene.order} · {activeScene.title}
              </div>
            )}
            {!isPlaying && !previewLocked && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play video"
                className="absolute inset-0 flex items-center justify-center group"
              >
                <span className="w-16 h-16 rounded-full bg-[#D4AF37] group-hover:bg-amber-300 text-slate-950 flex items-center justify-center shadow-lg transition transform group-hover:scale-105">
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                </span>
              </button>
            )}
          </div>
        ) : (
          <>
            <video
              key={`${activeStreamUrl}-${reloadNonce}`}
              ref={videoRef}
              src={activeStreamUrl}
              poster={effectivePoster}
              preload="metadata"
              playsInline
              autoPlay={autoPlay}
              crossOrigin="anonymous"
              onClick={togglePlay}
              onLoadStart={() => setIsBuffering(true)}
              onCanPlay={() => setIsBuffering(false)}
              onWaiting={() => setIsBuffering(true)}
              onPlaying={() => {
                setIsBuffering(false);
                setIsPlaying(true);
                setPlaybackError(null);
                if (!playLoggedRef.current && effectiveId !== 'direct-video') {
                  playLoggedRef.current = true;
                  void recordPlay(effectiveId);
                }
              }}
              onPause={() => setIsPlaying(false)}
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                if (Number.isFinite(d) && d > 0) setDuration(d);
                e.currentTarget.volume = volume;
                e.currentTarget.muted = muted;
                e.currentTarget.playbackRate = playbackRate;
                if (initialSeekSec > 0) {
                  e.currentTarget.currentTime = Math.min(initialSeekSec, d || initialSeekSec);
                }
              }}
              onProgress={(e) => {
                const v = e.currentTarget;
                if (v.buffered.length > 0) {
                  setBufferedSec(v.buffered.end(v.buffered.length - 1));
                }
              }}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                const t = v.currentTime;
                const d = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : duration;

                if (!unlocked && t >= maxAllowedSeconds) {
                  v.pause();
                  v.currentTime = maxAllowedSeconds;
                  setIsPlaying(false);
                  setPreviewLocked(true);
                  setCurrentSec(maxAllowedSeconds);
                  return;
                }

                setCurrentSec(t);
                if (Math.abs(t - lastProgressSyncSecRef.current) >= 4) {
                  const delta = Math.max(1, Math.round(Math.abs(t - lastProgressSyncSecRef.current)));
                  lastProgressSyncSecRef.current = t;
                  syncProgressToServer(t, d, delta);
                }
                if (!hasCompletedRef.current && d > 0 && t / d >= 0.9) {
                  hasCompletedRef.current = true;
                  syncProgressToServer(t, d, 2);
                }
              }}
              onEnded={(e) => {
                setIsPlaying(false);
                const d = Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : duration;
                setCurrentSec(d);
                hasCompletedRef.current = true;
                syncProgressToServer(d, d, 2);
                onEnded?.();
              }}
              onError={(e) => {
                setIsBuffering(false);
                setIsPlaying(false);
                const code = e.currentTarget.error?.code;
                const detail = `Video stream failed to load (MediaError code ${code || 'unknown'}).`;
                setPlaybackError(detail);
                if (effectiveId !== 'direct-video') {
                  void reportPlaybackFailure(effectiveId, `MEDIA_ERR_${code || 'UNKNOWN'}`, detail);
                }
              }}
              className="w-full h-full object-contain bg-black cursor-pointer"
            >
              {subtitles.map((track) =>
                track.vttUrl ? (
                  <track
                    key={track.languageCode}
                    kind="subtitles"
                    src={track.vttUrl}
                    srcLang={track.languageCode}
                    label={track.languageLabel}
                    default={track.languageCode === subtitleLang}
                  />
                ) : null
              )}
            </video>

            {/* Center Play Button Overlay when paused cleanly */}
            {!isPlaying && !isBuffering && !playbackError && !previewLocked && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play video"
                className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/15 transition group"
              >
                <span className="w-16 h-16 rounded-full bg-[#D4AF37] group-hover:bg-amber-300 text-slate-950 flex items-center justify-center shadow-xl transition transform group-hover:scale-105">
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                </span>
              </button>
            )}

            {/* Real Buffering Spinner */}
            {isBuffering && !playbackError && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/45 pointer-events-none">
                <div className="px-3.5 py-2 rounded-lg bg-slate-950/90 border border-slate-700 flex items-center gap-2 text-xs font-mono text-slate-200">
                  <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                  <span>Loading stream...</span>
                </div>
              </div>
            )}

            {/* Resume Prompt Pill */}
            {showResumeBanner && savedProgress && !playbackError && (
              <div className="absolute top-3 left-3 right-3 flex justify-center z-10">
                <div className="px-3 py-1.5 rounded-lg bg-[#081020]/95 border border-amber-500/60 flex items-center gap-2.5 text-xs shadow-lg">
                  <span className="text-slate-200">
                    Saved progress at <strong className="font-mono text-amber-300">{formatMMSS(savedProgress.lastPositionSec)}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleResumeSaved}
                    className="px-2.5 py-1 rounded bg-[#D4AF37] text-slate-950 font-bold text-[11px] hover:bg-amber-300"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResumeBanner(false)}
                    className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[11px] hover:text-white"
                  >
                    Start Over
                  </button>
                </div>
              </div>
            )}

            {/* Playback Error Recovery Banner */}
            {playbackError && (
              <div className="absolute inset-0 bg-black/90 flex items-center justify-center p-5 z-20">
                <div className="max-w-md w-full bg-[#0E1525] border border-red-500/50 rounded-xl p-5 text-center space-y-3">
                  <AlertTriangle className="w-8 h-8 text-red-400 mx-auto" />
                  <div>
                    <p className="text-xs font-mono uppercase text-red-300">Playback Error</p>
                    <p className="text-xs text-slate-300 mt-1">{playbackError}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackError(null);
                      setReloadNonce((n) => n + 1);
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Retry Stream
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Hidden Audio Track for Storyboard+WAV Presentations */}
        {audioUrl && <audio ref={audioRef} src={audioUrl} preload="metadata" />}

        {/* Subtitle Overlay */}
        {showCaptions && activeCueText && !previewLocked && !isUnavailable && !isProcessingState && !isEmbedSource && (
          <div className="absolute bottom-3 inset-x-4 flex justify-center pointer-events-none">
            <div className="max-w-2xl px-3.5 py-1.5 rounded-lg bg-black/85 border border-slate-700/80 text-center">
              <p className="text-xs sm:text-sm text-white leading-snug">{activeCueText}</p>
            </div>
          </div>
        )}

        {/* Strict 20s Preview Paywall Gate */}
        {previewLocked && !unlocked && (
          <div className="absolute inset-0 bg-black/92 flex items-center justify-center p-5 z-20">
            <div className="max-w-md w-full bg-[#0C1322] border border-amber-500/60 rounded-xl p-5 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                  Preview Limit ({formatMMSS(maxAllowedSeconds)} / {formatMMSS(duration)})
                </p>
                <h4 className="text-base font-bold text-white mt-1">Unlock Full Video</h4>
                <p className="text-xs text-slate-300 mt-1">
                  Continue watching the complete presentation, full chapters, and downloadable resources.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => seekTo(0)}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Replay Preview
                </button>
                {onUnlockClick && (
                  <button
                    type="button"
                    onClick={onUnlockClick}
                    className="px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Unlock Full Film · ${priceUsd}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Unified Controls Bar (Hidden when unavailable, processing, or external iframe handles own controls) */}
      {!isUnavailable && !isProcessingState && !isEmbedSource && (
        <div className="p-3 bg-[#060A14] border-t border-slate-800 space-y-2.5">
          {/* Interactive Timeline with Buffered Range & Chapter Markers */}
          <div
            role="slider"
            aria-label="Video timeline"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentSec)}
            tabIndex={0}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              seekTo(ratio * duration);
            }}
            className="relative h-2 bg-slate-800 rounded-full cursor-pointer overflow-hidden"
          >
            <div
              className="absolute inset-y-0 left-0 bg-slate-600/70"
              style={{ width: `${bufferedPct}%` }}
            />
            {isPaid && !unlocked && (
              <div
                className="absolute inset-y-0 right-0 bg-slate-950/85 border-l border-amber-500/80"
                style={{ width: `${Math.max(0, 100 - previewCapPct)}%` }}
              />
            )}
            <div
              className="relative h-full bg-[#D4AF37] transition-all duration-100"
              style={{ width: `${progressPct}%` }}
            />
            {chapters.map((ch) => {
              const leftPct = duration > 0 ? Math.min(98, (ch.timestampSec / duration) * 100) : 0;
              return (
                <span
                  key={ch.id}
                  title={`${ch.title} (${formatMMSS(ch.timestampSec)})`}
                  className="absolute top-0 bottom-0 w-0.5 bg-cyan-300/80"
                  style={{ left: `${leftPct}%` }}
                />
              );
            })}
          </div>

          {/* Primary Buttons Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-amber-300 text-slate-950 font-bold flex items-center gap-1.5 transition"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => seekTo(Math.max(0, currentSec - 10))}
                className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                title="Rewind 10s"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextMuted = !muted;
                    setMuted(nextMuted);
                    if (videoRef.current) videoRef.current.muted = nextMuted;
                    if (audioRef.current) audioRef.current.muted = nextMuted;
                  }}
                  className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                  title={muted ? 'Unmute' : 'Mute'}
                >
                  {muted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setVolume(v);
                    setMuted(v === 0);
                    if (videoRef.current) {
                      videoRef.current.volume = v;
                      videoRef.current.muted = v === 0;
                    }
                    if (audioRef.current) {
                      audioRef.current.volume = v;
                      audioRef.current.muted = v === 0;
                    }
                  }}
                  aria-label="Volume"
                  className="w-16 accent-[#D4AF37] cursor-pointer hidden sm:block"
                />
              </div>

              <span className="font-mono tabular-nums text-slate-300 text-[11px] pl-1">
                {formatMMSS(currentSec)} / {formatMMSS(duration)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Subtitles toggle & language picker */}
              {subtitles.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowCaptions((c) => !c)}
                    className={`px-2 py-1 rounded border text-[11px] font-mono flex items-center gap-1 ${
                      showCaptions
                        ? 'bg-cyan-950/50 border-cyan-500/60 text-cyan-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Subtitles className="w-3.5 h-3.5" />
                    CC
                  </button>
                  {subtitles.length > 1 && (
                    <select
                      value={subtitleLang}
                      onChange={(e) => setSubtitleLang(e.target.value)}
                      className="bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-mono rounded px-1.5 py-1"
                    >
                      {subtitles.map((s) => (
                        <option key={s.languageCode} value={s.languageCode}>
                          {s.languageCode.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  )}
                </>
              )}

              {/* Quality selector when multiple qualities exist */}
              {qualities.length > 1 && (
                <select
                  value={selectedQualityIdx}
                  onChange={(e) => handleQualitySwitch(Number(e.target.value))}
                  aria-label="Video quality"
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-mono rounded px-1.5 py-1"
                >
                  {qualities.map((q, idx) => (
                    <option key={q.label} value={idx}>
                      {q.label}
                    </option>
                  ))}
                </select>
              )}

              {/* Speed selector */}
              <select
                value={playbackRate}
                onChange={(e) => {
                  const r = Number(e.target.value);
                  setPlaybackRate(r);
                  if (videoRef.current) videoRef.current.playbackRate = r;
                  if (audioRef.current) audioRef.current.playbackRate = r;
                }}
                aria-label="Playback speed"
                className="bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-mono rounded px-1.5 py-1"
              >
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <option key={rate} value={rate}>
                    {rate}x
                  </option>
                ))}
              </select>

              {/* Picture in Picture */}
              {typeof document !== 'undefined' && document.pictureInPictureEnabled && !hasStoryboardFallback && (
                <button
                  type="button"
                  onClick={() => void handlePiP()}
                  className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                  title="Picture-in-Picture"
                >
                  <PictureInPicture2 className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Fullscreen */}
              <button
                type="button"
                onClick={() => void handleFullscreen()}
                className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Clickable Chapter Markers */}
          {chapters.length > 0 && !compact && (
            <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5">
              {chapters.map((ch) => {
                const locked = isPaid && !unlocked && ch.timestampSec >= maxAllowedSeconds;
                const active = currentSec >= ch.timestampSec && currentSec < ch.timestampSec + 30;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => seekTo(ch.timestampSec)}
                    className={`px-2.5 py-1 rounded text-[11px] border shrink-0 flex items-center gap-1.5 transition ${
                      active
                        ? 'bg-amber-950/50 border-amber-500 text-amber-200'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-cyan-400 tabular-nums">
                      {formatMMSS(ch.timestampSec)}
                    </span>
                    <span className="truncate max-w-[160px]">{ch.title}</span>
                    {locked && <Lock className="w-3 h-3 text-amber-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
