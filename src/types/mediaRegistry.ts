export type MediaModuleOrigin =
  | 'explainer'
  | 'tv'
  | 'academy'
  | 'uadc'
  | 'solution_factory'
  | 'deal_room'
  | 'library'
  | 'creator';

export type MediaSourceType =
  | 'uploaded_file'
  | 'external_url'
  | 'youtube_embed'
  | 'vimeo_embed'
  | 'live_stream'
  | 'ai_generated';

export type MediaProcessingStatus =
  | 'queued'
  | 'uploading'
  | 'processing'
  | 'ready'
  | 'failed';

export type MediaApprovalStatus =
  | 'draft'
  | 'pending_approval'
  | 'published'
  | 'rejected'
  | 'archived';

export type MediaAccessTier =
  | 'free_public'
  | 'member_only'
  | 'paid_film'
  | 'deal_room_restricted';

export interface MediaQualityRendition {
  label: string; // e.g. '1080p', '720p', '480p', 'Source'
  url: string;
  width?: number;
  height?: number;
  bitrateKbps?: number;
}

export interface MediaChapterMarker {
  id: string;
  title: string;
  timestampSec: number;
  summary?: string;
}

export interface MediaSubtitleCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface MediaSubtitleTrack {
  languageCode: string;
  languageLabel: string;
  vttUrl?: string;
  cues: MediaSubtitleCue[];
}

export interface MediaAnalyticsMetrics {
  plays: number;
  uniqueViewers: number;
  totalWatchSeconds: number;
  completions: number;
  failures: number;
  lastPlayedAt?: string;
}

export interface MediaRegistryItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  moduleOrigin: MediaModuleOrigin;
  category: string;
  tags: string[];
  sourceType: MediaSourceType;
  storagePath?: string;
  externalUrl?: string;
  streamUrl?: string;
  audioUrl?: string;
  thumbnailUrl: string;
  mimeType: string;
  fileSizeBytes: number;
  durationSeconds: number;
  width: number;
  height: number;
  qualities: MediaQualityRendition[];
  chapters: MediaChapterMarker[];
  subtitles: MediaSubtitleTrack[];
  processingStatus: MediaProcessingStatus;
  processingError?: string;
  approvalStatus: MediaApprovalStatus;
  accessTier: MediaAccessTier;
  isPaid: boolean;
  priceUsd: number;
  previewDurationSeconds: number;
  isFeatured: boolean;
  isLive: boolean;
  channelId?: string;
  courseId?: string;
  dealId?: string;
  presenterName?: string;
  presenterAvatarUrl?: string;
  uploaderId: string;
  uploaderName: string;
  aiGenerated: boolean;
  analytics: MediaAnalyticsMetrics;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface MediaWatchProgressRecord {
  viewerId: string;
  mediaId: string;
  lastPositionSec: number;
  totalWatchedSec: number;
  completionPercent: number;
  completed: boolean;
  lastWatchedAt: string;
}

export interface MediaPlaylistRecord {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  isSystem: boolean;
  mediaIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaFailureReport {
  id: string;
  mediaId: string;
  viewerId: string;
  errorCode: string;
  errorDetail: string;
  createdAt: string;
}

export interface MediaUploadSessionRecord {
  uploadId: string;
  mediaId: string;
  fileName: string;
  mimeType: string;
  expectedSizeBytes: number;
  receivedBytes: number;
  totalChunks: number;
  receivedChunks: number;
  status: MediaProcessingStatus;
  errorMessage?: string;
  uploaderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaStorageStatusSummary {
  totalMediaItems: number;
  readyCount: number;
  processingCount: number;
  failedCount: number;
  publishedCount: number;
  diskUsedBytes: number;
  totalRecordedPlays: number;
  totalRecordedCompletions: number;
  totalRecordedFailures: number;
  ffmpegAvailable: boolean;
  geminiConfigured: boolean;
  externalVideoSynthesisConfigured: boolean;
  externalVideoSynthesisNote: string;
}

export interface PublicMediaRegistryPayload {
  items: MediaRegistryItem[];
  playlists: MediaPlaylistRecord[];
  personalPlaylists: MediaPlaylistRecord[];
  watchlistIds: string[];
  watchProgress: Record<string, MediaWatchProgressRecord>;
  unlockedItemIds: string[];
  status: MediaStorageStatusSummary;
}

export interface AdminMediaRegistryPayload extends PublicMediaRegistryPayload {
  allItems: MediaRegistryItem[];
  uploadSessions: MediaUploadSessionRecord[];
  failureReports: MediaFailureReport[];
}
