import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useEcosystem } from './EcosystemContext';
import { useHomepageSpotlight } from './HomepageSpotlightContext';
import type {
  AdminMediaRegistryPayload,
  MediaAccessTier,
  MediaApprovalStatus,
  MediaFailureReport,
  MediaModuleOrigin,
  MediaPlaylistRecord,
  MediaRegistryItem,
  MediaStorageStatusSummary,
  MediaUploadSessionRecord,
  MediaWatchProgressRecord,
  PublicMediaRegistryPayload
} from '../types/mediaRegistry';

export interface UploadVideoOptions {
  file: File;
  title: string;
  subtitle?: string;
  description?: string;
  moduleOrigin: MediaModuleOrigin;
  category?: string;
  accessTier?: MediaAccessTier;
  isPaid?: boolean;
  priceUsd?: number;
  channelId?: string;
  courseId?: string;
  dealId?: string;
  publishImmediately?: boolean;
  onProgress?: (pct: number, stageLabel: string) => void;
}

export interface RegisterExternalUrlOptions {
  url: string;
  title: string;
  subtitle?: string;
  description?: string;
  moduleOrigin: MediaModuleOrigin;
  category?: string;
  isLive?: boolean;
  thumbnailUrl?: string;
  dealId?: string;
  channelId?: string;
  courseId?: string;
  publishImmediately?: boolean;
}

interface MediaRegistryContextValue {
  items: MediaRegistryItem[];
  playlists: MediaPlaylistRecord[];
  personalPlaylists: MediaPlaylistRecord[];
  watchlistIds: string[];
  watchProgress: Record<string, MediaWatchProgressRecord>;
  unlockedItemIds: string[];
  status: MediaStorageStatusSummary;
  loading: boolean;
  refreshMedia: () => Promise<void>;

  // Admin slice
  adminAllItems: MediaRegistryItem[];
  adminUploadSessions: MediaUploadSessionRecord[];
  adminFailureReports: MediaFailureReport[];
  refreshAdminMedia: () => Promise<void>;

  // Upload & URL registration
  uploadVideoFile: (opts: UploadVideoOptions) => Promise<{ success: boolean; item?: MediaRegistryItem; error?: string }>;
  registerExternalVideoUrl: (opts: RegisterExternalUrlOptions) => Promise<{ success: boolean; item?: MediaRegistryItem; error?: string }>;

  // Watch & telemetry actions
  recordPlay: (mediaId: string) => Promise<void>;
  recordWatchProgress: (params: {
    mediaId: string;
    positionSec: number;
    durationSec: number;
    watchedDeltaSec?: number;
  }) => Promise<void>;
  reportPlaybackFailure: (mediaId: string, errorCode: string, errorDetail: string) => Promise<void>;
  toggleWatchlist: (mediaId: string) => Promise<void>;
  createPersonalPlaylist: (title: string, description: string, mediaIds?: string[]) => Promise<{ success: boolean; error?: string }>;
  updatePlaylistItem: (playlistId: string, mediaId: string, action: 'add' | 'remove') => Promise<void>;
  markItemUnlockedInMedia: (mediaId: string) => Promise<void>;

  // Admin moderation & metadata actions
  updateMediaMetadata: (id: string, patch: Partial<MediaRegistryItem>) => Promise<{ success: boolean; error?: string }>;
  decideMediaApproval: (id: string, decision: MediaApprovalStatus) => Promise<{ success: boolean; error?: string }>;
  deleteMediaItem: (id: string) => Promise<{ success: boolean; error?: string }>;
  resolveMediaByIdOrSlug: (idOrSlug: string) => MediaRegistryItem | undefined;
}

const DEFAULT_STATUS: MediaStorageStatusSummary = {
  totalMediaItems: 0,
  readyCount: 0,
  processingCount: 0,
  failedCount: 0,
  publishedCount: 0,
  diskUsedBytes: 0,
  totalRecordedPlays: 0,
  totalRecordedCompletions: 0,
  totalRecordedFailures: 0,
  ffmpegAvailable: false,
  geminiConfigured: false,
  externalVideoSynthesisConfigured: false,
  externalVideoSynthesisNote: 'Checking provider configuration...'
};

const MediaRegistryContext = createContext<MediaRegistryContextValue | undefined>(undefined);

export const MediaRegistryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile } = useEcosystem();
  const { adminToken } = useHomepageSpotlight();
  const viewerId = profile?.id || 'guest';

  const [sessionId] = useState(() => `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const [items, setItems] = useState<MediaRegistryItem[]>([]);
  const [playlists, setPlaylists] = useState<MediaPlaylistRecord[]>([]);
  const [personalPlaylists, setPersonalPlaylists] = useState<MediaPlaylistRecord[]>([]);
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);
  const [watchProgress, setWatchProgress] = useState<Record<string, MediaWatchProgressRecord>>({});
  const [unlockedItemIds, setUnlockedItemIds] = useState<string[]>([]);
  const [status, setStatus] = useState<MediaStorageStatusSummary>(DEFAULT_STATUS);
  const [loading, setLoading] = useState(true);

  const [adminAllItems, setAdminAllItems] = useState<MediaRegistryItem[]>([]);
  const [adminUploadSessions, setAdminUploadSessions] = useState<MediaUploadSessionRecord[]>([]);
  const [adminFailureReports, setAdminFailureReports] = useState<MediaFailureReport[]>([]);

  const applyPublic = useCallback((data: PublicMediaRegistryPayload) => {
    if (Array.isArray(data.items)) setItems(data.items);
    if (Array.isArray(data.playlists)) setPlaylists(data.playlists);
    if (Array.isArray(data.personalPlaylists)) setPersonalPlaylists(data.personalPlaylists);
    if (Array.isArray(data.watchlistIds)) setWatchlistIds(data.watchlistIds);
    if (data.watchProgress) setWatchProgress(data.watchProgress);
    if (Array.isArray(data.unlockedItemIds)) setUnlockedItemIds(data.unlockedItemIds);
    if (data.status) setStatus(data.status);
  }, []);

  const applyAdmin = useCallback(
    (data: AdminMediaRegistryPayload) => {
      applyPublic(data);
      if (Array.isArray(data.allItems)) setAdminAllItems(data.allItems);
      if (Array.isArray(data.uploadSessions)) setAdminUploadSessions(data.uploadSessions);
      if (Array.isArray(data.failureReports)) setAdminFailureReports(data.failureReports);
    },
    [applyPublic]
  );

  const refreshMedia = useCallback(async () => {
    try {
      const res = await fetch(`/api/media/public?viewerId=${encodeURIComponent(viewerId)}`);
      if (!res.ok) return;
      const data = (await res.json()) as PublicMediaRegistryPayload;
      applyPublic(data);
    } catch {
      // Retain existing state if network drops temporarily
    } finally {
      setLoading(false);
    }
  }, [viewerId, applyPublic]);

  const refreshAdminMedia = useCallback(async () => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/media/admin/state?viewerId=${encodeURIComponent(viewerId)}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (!res.ok) return;
      const data = (await res.json()) as AdminMediaRegistryPayload;
      applyAdmin(data);
    } catch {
      // Ignore transient failure
    }
  }, [adminToken, viewerId, applyAdmin]);

  useEffect(() => {
    void refreshMedia();
  }, [refreshMedia]);

  useEffect(() => {
    if (adminToken) {
      void refreshAdminMedia();
    }
  }, [adminToken, refreshAdminMedia]);

  const uploadVideoFile = useCallback(
    async (opts: UploadVideoOptions) => {
      const { file, onProgress } = opts;
      const CHUNK_SIZE = 2 * 1024 * 1024; // 2MB chunks
      const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;

      try {
        onProgress?.(5, 'Initializing upload session...');
        const initRes = await fetch('/api/media/upload/init', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type || 'video/mp4',
            fileSizeBytes: file.size,
            totalChunks,
            title: opts.title,
            subtitle: opts.subtitle,
            description: opts.description,
            moduleOrigin: opts.moduleOrigin,
            category: opts.category,
            accessTier: opts.accessTier,
            isPaid: opts.isPaid,
            priceUsd: opts.priceUsd,
            channelId: opts.channelId,
            courseId: opts.courseId,
            dealId: opts.dealId,
            publishImmediately: opts.publishImmediately,
            uploaderId: viewerId,
            uploaderName: profile?.full_name || 'BAA Creator'
          })
        });
        const initData = await initRes.json();
        if (!initRes.ok || !initData.uploadId) {
          return { success: false, error: initData.error || 'Could not start video upload.' };
        }

        const uploadId = initData.uploadId as string;

        for (let i = 0; i < totalChunks; i++) {
          const start = i * CHUNK_SIZE;
          const end = Math.min(file.size, start + CHUNK_SIZE);
          const slice = await file.slice(start, end).arrayBuffer();
          const chunkPct = 10 + Math.round(((i + 1) / totalChunks) * 70);
          onProgress?.(chunkPct, `Uploading chunk ${i + 1} of ${totalChunks}...`);

          const chunkRes = await fetch(`/api/media/upload/chunk/${encodeURIComponent(uploadId)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/octet-stream' },
            body: slice
          });
          if (!chunkRes.ok) {
            const errJson = await chunkRes.json().catch(() => ({}));
            return { success: false, error: errJson.error || `Chunk ${i + 1} upload failed.` };
          }
        }

        onProgress?.(88, 'Verifying codec signature, duration & extracting poster frame...');
        const compRes = await fetch(`/api/media/upload/${encodeURIComponent(uploadId)}/complete`, {
          method: 'POST',
          headers
        });
        const compData = await compRes.json();
        if (!compRes.ok || !compData.item) {
          await refreshMedia();
          if (adminToken) await refreshAdminMedia();
          return { success: false, error: compData.error || 'Video verification failed.' };
        }

        onProgress?.(100, 'Ready to watch');
        await refreshMedia();
        if (adminToken) await refreshAdminMedia();
        return { success: true, item: compData.item as MediaRegistryItem };
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Network error during video upload.'
        };
      }
    },
    [adminToken, viewerId, profile?.full_name, refreshMedia, refreshAdminMedia]
  );

  const registerExternalVideoUrl = useCallback(
    async (opts: RegisterExternalUrlOptions) => {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      try {
        const res = await fetch('/api/media/register-url', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            ...opts,
            uploaderId: viewerId,
            uploaderName: profile?.full_name || 'BAA Contributor'
          })
        });
        const data = await res.json();
        await refreshMedia();
        if (adminToken) await refreshAdminMedia();
        if (!res.ok) {
          return { success: false, item: data.item, error: data.error || 'External video verification failed.' };
        }
        return { success: true, item: data.item as MediaRegistryItem };
      } catch {
        return { success: false, error: 'Failed to reach Media Registry.' };
      }
    },
    [adminToken, viewerId, profile?.full_name, refreshMedia, refreshAdminMedia]
  );

  const recordPlay = useCallback(
    async (mediaId: string) => {
      try {
        const res = await fetch('/api/media/analytics/play', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mediaId, viewerId, sessionId })
        });
        const data = await res.json();
        if (res.ok && data.analytics) {
          setItems((prev) => prev.map((m) => (m.id === mediaId ? { ...m, analytics: data.analytics } : m)));
        }
      } catch {
        // Non-blocking telemetry
      }
    },
    [viewerId, sessionId]
  );

  const recordWatchProgress = useCallback(
    async (params: { mediaId: string; positionSec: number; durationSec: number; watchedDeltaSec?: number }) => {
      try {
        const res = await fetch('/api/media/watch/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ viewerId, ...params })
        });
        const data = await res.json();
        if (res.ok && data.progress) {
          setWatchProgress((prev) => ({
            ...prev,
            [params.mediaId]: data.progress
          }));
        }
        if (res.ok && data.analytics) {
          setItems((prev) =>
            prev.map((m) => (m.id === params.mediaId ? { ...m, analytics: data.analytics } : m))
          );
        }
      } catch {
        // Non-blocking progress update
      }
    },
    [viewerId]
  );

  const reportPlaybackFailure = useCallback(
    async (mediaId: string, errorCode: string, errorDetail: string) => {
      try {
        await fetch('/api/media/analytics/failure', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mediaId, viewerId, errorCode, errorDetail })
        });
      } catch {
        // Non-blocking failure telemetry
      }
    },
    [viewerId]
  );

  const toggleWatchlist = useCallback(
    async (mediaId: string) => {
      try {
        const res = await fetch('/api/media/watchlist/toggle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ viewerId, mediaId })
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.watchlistIds)) {
          setWatchlistIds(data.watchlistIds);
        }
      } catch {
        // Ignore
      }
    },
    [viewerId]
  );

  const createPersonalPlaylist = useCallback(
    async (title: string, description: string, mediaIds: string[] = []) => {
      try {
        const res = await fetch('/api/media/playlists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ viewerId, title, description, mediaIds })
        });
        const data = await res.json();
        if (!res.ok) return { success: false, error: data.error || 'Could not create playlist.' };
        if (Array.isArray(data.personalPlaylists)) setPersonalPlaylists(data.personalPlaylists);
        return { success: true };
      } catch {
        return { success: false, error: 'Network error creating playlist.' };
      }
    },
    [viewerId]
  );

  const updatePlaylistItem = useCallback(
    async (playlistId: string, mediaId: string, action: 'add' | 'remove') => {
      try {
        const res = await fetch(`/api/media/playlists/${encodeURIComponent(playlistId)}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ viewerId, mediaId, action })
        });
        const data = await res.json();
        if (res.ok && data.playlist) {
          setPersonalPlaylists((prev) =>
            prev.map((p) => (p.id === playlistId ? data.playlist : p))
          );
        }
      } catch {
        // Ignore
      }
    },
    [viewerId]
  );

  const markItemUnlockedInMedia = useCallback(
    async (mediaId: string) => {
      try {
        const res = await fetch('/api/media/unlock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ viewerId, mediaId })
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.unlockedItemIds)) {
          setUnlockedItemIds(data.unlockedItemIds);
        }
      } catch {
        // Ignore
      }
    },
    [viewerId]
  );

  const updateMediaMetadata = useCallback(
    async (id: string, patch: Partial<MediaRegistryItem>) => {
      if (!adminToken) return { success: false, error: 'Admin sign-in required.' };
      const res = await fetch(`/api/media/admin/items/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify(patch)
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Update failed.' };
      applyAdmin(data as AdminMediaRegistryPayload);
      return { success: true };
    },
    [adminToken, applyAdmin]
  );

  const decideMediaApproval = useCallback(
    async (id: string, decision: MediaApprovalStatus) => {
      if (!adminToken) return { success: false, error: 'Admin sign-in required.' };
      const res = await fetch(`/api/media/admin/items/${encodeURIComponent(id)}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ decision })
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Approval update failed.' };
      applyAdmin(data as AdminMediaRegistryPayload);
      return { success: true };
    },
    [adminToken, applyAdmin]
  );

  const deleteMediaItem = useCallback(
    async (id: string) => {
      if (!adminToken) return { success: false, error: 'Admin sign-in required.' };
      const res = await fetch(`/api/media/admin/items/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Delete failed.' };
      applyAdmin(data as AdminMediaRegistryPayload);
      return { success: true };
    },
    [adminToken, applyAdmin]
  );

  const resolveMediaByIdOrSlug = useCallback(
    (idOrSlug: string) => {
      return (
        items.find((m) => m.id === idOrSlug || m.slug === idOrSlug) ||
        adminAllItems.find((m) => m.id === idOrSlug || m.slug === idOrSlug)
      );
    },
    [items, adminAllItems]
  );

  return (
    <MediaRegistryContext.Provider
      value={{
        items,
        playlists,
        personalPlaylists,
        watchlistIds,
        watchProgress,
        unlockedItemIds,
        status,
        loading,
        refreshMedia,
        adminAllItems,
        adminUploadSessions,
        adminFailureReports,
        refreshAdminMedia,
        uploadVideoFile,
        registerExternalVideoUrl,
        recordPlay,
        recordWatchProgress,
        reportPlaybackFailure,
        toggleWatchlist,
        createPersonalPlaylist,
        updatePlaylistItem,
        markItemUnlockedInMedia,
        updateMediaMetadata,
        decideMediaApproval,
        deleteMediaItem,
        resolveMediaByIdOrSlug
      }}
    >
      {children}
    </MediaRegistryContext.Provider>
  );
};

export function useMediaRegistry(): MediaRegistryContextValue {
  const ctx = useContext(MediaRegistryContext);
  if (!ctx) {
    throw new Error('useMediaRegistry must be used within MediaRegistryProvider');
  }
  return ctx;
}
