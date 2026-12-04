import React, { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { useExplainer } from '../../context/ExplainerContext';
import { useMediaRegistry } from '../../context/MediaRegistryContext';
import { UniversalVideoPlayer } from '../media/UniversalVideoPlayer';
import type { ExplainerVideo } from '../../types/explainerVideo';
import type { MediaSubtitleTrack } from '../../types/mediaRegistry';

interface ExplainerVideoPlayerProps {
  video: ExplainerVideo;
  initialSeekSec?: number;
  onTimeUpdate?: (sec: number) => void;
  onNavigateFeature?: (route: string) => void;
}

const STREAM_ALIAS_MAP: Record<string, string> = {
  'vid-baa-intro': 'vid-baa-intro',
  'vid-uadc': 'vid-uadc-universe',
  'vid-uadc-universe': 'vid-uadc-universe',
  'vid-solution-factory': 'vid-solution-factory',
  'vid-academy': 'vid-academy-university',
  'vid-university': 'vid-academy-university',
  'vid-deal-governance': 'vid-deal-room-brief',
  'vid-sovereign-doc-film': 'vid-sovereign-doc-film'
};

export const ExplainerVideoPlayer: React.FC<ExplainerVideoPlayerProps> = ({
  video,
  initialSeekSec = 0,
  onTimeUpdate,
  onNavigateFeature
}) => {
  const {
    presenters,
    viewerEngagement,
    hasAccess,
    openCheckoutModal,
    recordAnalyticsEvent
  } = useExplainer();
  const { resolveMediaByIdOrSlug } = useMediaRegistry();

  const unlocked = hasAccess(video.id, video.isPaid);
  const isBookmarked = viewerEngagement.bookmarks.includes(video.id);

  const presenter = useMemo(
    () => presenters.find((p) => p.id === video.presenterId) || presenters[0],
    [presenters, video.presenterId]
  );

  const mappedMedia = useMemo(() => {
    const aliasId = STREAM_ALIAS_MAP[video.id] || video.id;
    return resolveMediaByIdOrSlug(aliasId) || resolveMediaByIdOrSlug(video.id) || null;
  }, [video.id, resolveMediaByIdOrSlug]);

  const subtitleTracks = useMemo<MediaSubtitleTrack[]>(() => {
    const entries = Object.entries(video.subtitles || {});
    if (entries.length > 0) {
      return entries.map(([lc, cues]) => ({
        languageCode: lc,
        languageLabel: lc.toUpperCase(),
        vttUrl: mappedMedia ? `/api/media/subtitles/${mappedMedia.id}/${lc}.vtt` : undefined,
        cues: cues || []
      }));
    }
    return mappedMedia?.subtitles || [];
  }, [video.subtitles, mappedMedia]);

  const resolvedSrc = video.videoUrl || mappedMedia?.streamUrl;

  return (
    <div className="space-y-2.5">
      <UniversalVideoPlayer
        media={mappedMedia}
        videoId={mappedMedia?.id || video.id}
        src={resolvedSrc}
        audioUrl={video.audioUrl}
        title={video.title}
        subtitle={`${presenter?.languageLabel || 'English'} · ${video.subtitle}`}
        description={video.description}
        poster={video.thumbnailUrl}
        durationSeconds={mappedMedia?.durationSeconds || video.durationSeconds}
        chapters={video.chapters?.length ? video.chapters : mappedMedia?.chapters}
        subtitles={subtitleTracks}
        scenes={!resolvedSrc ? video.scenes : undefined}
        presenterName={presenter?.name}
        presenterAvatarUrl={presenter?.avatarUrl}
        isPaid={video.isPaid}
        priceUsd={video.priceUsd || 19}
        previewLimitSeconds={video.previewDurationSeconds || 20}
        isUnlocked={unlocked}
        initialSeekSec={initialSeekSec}
        isBookmarked={isBookmarked}
        onTimeUpdate={(sec) => onTimeUpdate?.(sec)}
        onToggleBookmark={() =>
          void recordAnalyticsEvent({ videoId: video.id, eventType: 'bookmark' })
        }
        onUnlockClick={() =>
          openCheckoutModal({
            itemId: video.id,
            itemType: video.accessTier === 'paid_package' ? 'video_package' : 'film',
            title: video.title,
            subtitle: video.subtitle,
            priceUsd: video.priceUsd || 19,
            thumbnailUrl: video.thumbnailUrl
          })
        }
        onEnded={() =>
          void recordAnalyticsEvent({
            videoId: video.id,
            eventType: 'complete',
            positionSec: video.durationSeconds
          })
        }
      />

      {onNavigateFeature && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onNavigateFeature(video.primaryRoute)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1"
          >
            <span>Open Related Workspace</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
