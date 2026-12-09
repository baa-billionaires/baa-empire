import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getAdminAuthHeaders } from '../lib/adminSession';
import { useEcosystem } from './EcosystemContext';
import { useHomepageSpotlight } from './HomepageSpotlightContext';
import type {
  AdminExplainerPayload,
  ExplainerAuditLogEntry,
  ExplainerCategoryId,
  ExplainerVideo,
  FeatureDocumentationVersion,
  ProviderUsageRecord,
  PublicExplainerPayload,
  PurchaseReceipt,
  SupportedCurrency,
  VideoAccessTier,
  VideoGenerationJob,
  VideoKnowledgeAuditFinding,
  VideoLanguageCode,
  VideoLearningPathway,
  VideoPlaylist,
  VideoPresenter,
  VideoQuestionLog,
  ViewerEngagementState
} from '../types/explainerVideo';

export interface CheckoutItemRequest {
  itemId: string;
  itemType: 'ebook' | 'film' | 'video_package';
  title: string;
  subtitle?: string;
  priceUsd: number;
  thumbnailUrl?: string;
  onUnlocked?: (receipt: PurchaseReceipt) => void;
}

interface ExplainerContextValue {
  videos: ExplainerVideo[];
  presenters: VideoPresenter[];
  playlists: VideoPlaylist[];
  pathways: VideoLearningPathway[];
  documentationVersions: FeatureDocumentationVersion[];
  viewerEngagement: ViewerEngagementState;
  purchases: PurchaseReceipt[];
  systemStatus: PublicExplainerPayload['systemStatus'];
  loading: boolean;
  refreshPublic: () => Promise<void>;

  // Theater & Checkout Modals
  activeTheaterVideo: ExplainerVideo | null;
  initialTheaterSeekSec: number;
  openTheaterVideo: (videoIdOrObj: string | ExplainerVideo, seekSec?: number) => void;
  closeTheaterVideo: () => void;

  activeCheckoutItem: CheckoutItemRequest | null;
  openCheckoutModal: (item: CheckoutItemRequest) => void;
  closeCheckoutModal: () => void;
  completePurchase: (
    item: CheckoutItemRequest,
    currency: SupportedCurrency,
    paymentReference?: string
  ) => Promise<{ success: boolean; receipt?: PurchaseReceipt; error?: string }>;
  hasAccess: (itemId: string, isPaid?: boolean) => boolean;

  // Events & AI Companion
  recordAnalyticsEvent: (params: {
    videoId: string;
    eventType: 'play' | 'progress' | 'replay' | 'complete' | 'bookmark' | 'pathway_step';
    positionSec?: number;
    watchedDeltaSec?: number;
    segmentLabel?: string;
    pathwayId?: string;
    stepId?: string;
  }) => Promise<void>;
  askCompanion: (params: {
    videoId: string;
    question: string;
    currentTimestampSec?: number;
    languageCode?: string;
  }) => Promise<{
    success: boolean;
    answer: string;
    suggestedTimestampSec: number | null;
    targetRoute?: string;
    answered: boolean;
  }>;
  runStudyTool: (videoId: string, mode: 'summarize' | 'key_terms' | 'notes') => Promise<string>;
  getFeatureExplainers: (featureId: string) => ExplainerVideo[];

  // Admin State & Actions (reuses HomepageSpotlightContext adminToken automatically)
  isAdminAuthenticated: boolean;
  adminAllVideos: ExplainerVideo[];
  adminGenerationJobs: VideoGenerationJob[];
  adminKnowledgeFindings: VideoKnowledgeAuditFinding[];
  adminQuestionLogs: VideoQuestionLog[];
  adminProviderUsage: ProviderUsageRecord[];
  adminAuditLogs: ExplainerAuditLogEntry[];
  adminAllPurchases: PurchaseReceipt[];
  refreshAdminState: () => Promise<void>;
  uploadExplainerMedia: (
    dataUrl: string,
    kind: 'image' | 'video' | 'audio'
  ) => Promise<{ success: boolean; url?: string; error?: string }>;
  createExplainerVideo: (payload: Partial<ExplainerVideo>) => Promise<{ success: boolean; error?: string }>;
  updateExplainerVideo: (id: string, payload: Partial<ExplainerVideo>) => Promise<{ success: boolean; error?: string }>;
  deleteExplainerVideo: (id: string) => Promise<{ success: boolean; error?: string }>;
  decideExplainerVideo: (
    id: string,
    decision: 'approve_publish' | 'reject' | 'rollback',
    rollbackVersion?: number
  ) => Promise<{ success: boolean; error?: string }>;
  generateExplainerWithAI: (params: {
    topic: string;
    targetFeatureId: string;
    category: ExplainerCategoryId;
    presenterId: string;
    languageCode: VideoLanguageCode;
    accessTier: VideoAccessTier;
    priceUsd: number;
    generateVoiceoverAudio: boolean;
  }) => Promise<{ success: boolean; draftVideo?: ExplainerVideo; error?: string }>;
  runKnowledgeAudit: () => Promise<{ success: boolean; auditedCount?: number; error?: string }>;
  resolveKnowledgeFinding: (
    id: string,
    action: 'apply_draft' | 'dismiss'
  ) => Promise<{ success: boolean; error?: string }>;
}

const DEFAULT_ENGAGEMENT: ViewerEngagementState = {
  bookmarks: [],
  watchHistory: [],
  unlockedItemIds: [],
  completedPathwaySteps: {}
};

const DEFAULT_STATUS: PublicExplainerPayload['systemStatus'] = {
  geminiConfigured: false,
  externalVideoRendererConnected: false,
  externalVideoRendererName: 'No external MP4 avatar renderer connected',
  totalPublishedVideos: 0,
  totalPlays: 0,
  totalCompletions: 0,
  lastUpdatedAt: ''
};

const ExplainerContext = createContext<ExplainerContextValue | undefined>(undefined);

export const ExplainerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, updateProfile } = useEcosystem();
  const { adminToken } = useHomepageSpotlight();
  const viewerId = profile?.id || 'guest';

  const [videos, setVideos] = useState<ExplainerVideo[]>([]);
  const [presenters, setPresenters] = useState<VideoPresenter[]>([]);
  const [playlists, setPlaylists] = useState<VideoPlaylist[]>([]);
  const [pathways, setPathways] = useState<VideoLearningPathway[]>([]);
  const [documentationVersions, setDocumentationVersions] = useState<FeatureDocumentationVersion[]>([]);
  const [viewerEngagement, setViewerEngagement] = useState<ViewerEngagementState>(DEFAULT_ENGAGEMENT);
  const [purchases, setPurchases] = useState<PurchaseReceipt[]>([]);
  const [systemStatus, setSystemStatus] = useState<PublicExplainerPayload['systemStatus']>(DEFAULT_STATUS);
  const [loading, setLoading] = useState<boolean>(true);

  const [activeTheaterVideo, setActiveTheaterVideo] = useState<ExplainerVideo | null>(null);
  const [initialTheaterSeekSec, setInitialTheaterSeekSec] = useState<number>(0);
  const [activeCheckoutItem, setActiveCheckoutItem] = useState<CheckoutItemRequest | null>(null);

  // Admin slices
  const [adminAllVideos, setAdminAllVideos] = useState<ExplainerVideo[]>([]);
  const [adminGenerationJobs, setAdminGenerationJobs] = useState<VideoGenerationJob[]>([]);
  const [adminKnowledgeFindings, setAdminKnowledgeFindings] = useState<VideoKnowledgeAuditFinding[]>([]);
  const [adminQuestionLogs, setAdminQuestionLogs] = useState<VideoQuestionLog[]>([]);
  const [adminProviderUsage, setAdminProviderUsage] = useState<ProviderUsageRecord[]>([]);
  const [adminAuditLogs, setAdminAuditLogs] = useState<ExplainerAuditLogEntry[]>([]);
  const [adminAllPurchases, setAdminAllPurchases] = useState<PurchaseReceipt[]>([]);

  const applyPublicPayload = useCallback((data: PublicExplainerPayload) => {
    if (Array.isArray(data.videos)) setVideos(data.videos);
    if (Array.isArray(data.presenters)) setPresenters(data.presenters);
    if (Array.isArray(data.playlists)) setPlaylists(data.playlists);
    if (Array.isArray(data.pathways)) setPathways(data.pathways);
    if (Array.isArray(data.documentationVersions)) setDocumentationVersions(data.documentationVersions);
    if (data.viewerEngagement) setViewerEngagement(data.viewerEngagement);
    if (Array.isArray(data.purchases)) setPurchases(data.purchases);
    if (data.systemStatus) setSystemStatus(data.systemStatus);
  }, []);

  const applyAdminPayload = useCallback(
    (data: AdminExplainerPayload) => {
      applyPublicPayload(data);
      if (Array.isArray(data.allVideos)) setAdminAllVideos(data.allVideos);
      if (Array.isArray(data.generationJobs)) setAdminGenerationJobs(data.generationJobs);
      if (Array.isArray(data.knowledgeFindings)) setAdminKnowledgeFindings(data.knowledgeFindings);
      if (Array.isArray(data.questionLogs)) setAdminQuestionLogs(data.questionLogs);
      if (Array.isArray(data.providerUsage)) setAdminProviderUsage(data.providerUsage);
      if (Array.isArray(data.auditLogs)) setAdminAuditLogs(data.auditLogs);
      if (Array.isArray(data.allPurchases)) setAdminAllPurchases(data.allPurchases);
    },
    [applyPublicPayload]
  );

  const refreshPublic = useCallback(async () => {
    try {
      const res = await fetch(`/api/explainer/public?viewerId=${encodeURIComponent(viewerId)}`);
      if (!res.ok) return;
      const data = (await res.json()) as PublicExplainerPayload;
      applyPublicPayload(data);
    } catch {
      // Keep clean current state on transient interruption
    } finally {
      setLoading(false);
    }
  }, [viewerId, applyPublicPayload]);

  const refreshAdminState = useCallback(async () => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/explainer/admin/state?viewerId=${encodeURIComponent(viewerId)}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (!res.ok) return;
      const data = (await res.json()) as AdminExplainerPayload;
      applyAdminPayload(data);
    } catch {
      // Ignore transient network failure
    }
  }, [adminToken, viewerId, applyAdminPayload]);

  useEffect(() => {
    void refreshPublic();
  }, [refreshPublic]);

  useEffect(() => {
    if (adminToken) {
      void refreshAdminState();
    }
  }, [adminToken, refreshAdminState]);

  const openTheaterVideo = useCallback(
    (videoIdOrObj: string | ExplainerVideo, seekSec = 0) => {
      const found =
        typeof videoIdOrObj === 'string'
          ? videos.find((v) => v.id === videoIdOrObj) || adminAllVideos.find((v) => v.id === videoIdOrObj) || null
          : videoIdOrObj;
      if (found) {
        setInitialTheaterSeekSec(Math.max(0, seekSec));
        setActiveTheaterVideo(found);
      }
    },
    [videos, adminAllVideos]
  );

  const closeTheaterVideo = useCallback(() => {
    setActiveTheaterVideo(null);
    setInitialTheaterSeekSec(0);
  }, []);

  const openCheckoutModal = useCallback((item: CheckoutItemRequest) => {
    setActiveCheckoutItem(item);
  }, []);

  const closeCheckoutModal = useCallback(() => {
    setActiveCheckoutItem(null);
  }, []);

  const hasAccess = useCallback(
    (itemId: string, isPaid = true) => {
      if (!isPaid) return true;
      return viewerEngagement.unlockedItemIds.includes(itemId);
    },
    [viewerEngagement.unlockedItemIds]
  );

  const completePurchase = useCallback(
    async (item: CheckoutItemRequest, currency: SupportedCurrency, paymentReference?: string) => {
      if (currency === 'BAA') {
        const spendable = profile?.baacoin_balance ?? 0;
        if (spendable < item.priceUsd) {
          return {
            success: false,
            error: `Insufficient spendable BAA balance (${spendable.toFixed(2)} BAA available, ${item.priceUsd} BAA required).`
          };
        }
      }

      try {
        const res = await fetch('/api/explainer/purchases', {
          method: 'POST',
          headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            viewerId,
            itemId: item.itemId,
            itemType: item.itemType,
            title: item.title,
            priceUsd: item.priceUsd,
            currency,
            paymentReference: paymentReference?.trim() || undefined
          })
        });
        const data = await res.json();
        if (!res.ok || !data.receipt) {
          return { success: false, error: data.error || 'Checkout failed verification.' };
        }

        if (currency === 'BAA' && profile) {
          updateProfile({
            baacoin_balance: Math.max(0, Number((profile.baacoin_balance - item.priceUsd).toFixed(2)))
          });
        }

        setPurchases((prev) => [data.receipt, ...prev]);
        setViewerEngagement((prev) => ({
          ...prev,
          unlockedItemIds: Array.isArray(data.unlockedItemIds)
            ? data.unlockedItemIds
            : Array.from(new Set([...prev.unlockedItemIds, item.itemId]))
        }));

        // Sync unlock to Central Media Registry
        void fetch('/api/media/unlock', {
          method: 'POST',
          headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            viewerId,
            mediaId: item.itemId,
            paymentReference: paymentReference?.trim() || undefined
          })
        }).catch(() => {});

        if (item.onUnlocked) {
          item.onUnlocked(data.receipt);
        }

        return { success: true, receipt: data.receipt as PurchaseReceipt };
      } catch {
        return { success: false, error: 'Network error while completing checkout.' };
      }
    },
    [viewerId, profile, updateProfile]
  );

  const recordAnalyticsEvent = useCallback(
    async (params: {
      videoId: string;
      eventType: 'play' | 'progress' | 'replay' | 'complete' | 'bookmark' | 'pathway_step';
      positionSec?: number;
      watchedDeltaSec?: number;
      segmentLabel?: string;
      pathwayId?: string;
      stepId?: string;
    }) => {
      try {
        const res = await fetch('/api/explainer/analytics/event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ viewerId, ...params })
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.viewerEngagement) {
          setViewerEngagement(data.viewerEngagement);
        }
        if (data.analytics) {
          setVideos((prev) =>
            prev.map((v) => (v.id === params.videoId ? { ...v, analytics: data.analytics } : v))
          );
          setActiveTheaterVideo((prev) =>
            prev && prev.id === params.videoId ? { ...prev, analytics: data.analytics } : prev
          );
        }
      } catch {
        // Non-blocking telemetry ping
      }
    },
    [viewerId]
  );

  const askCompanion = useCallback(
    async (params: {
      videoId: string;
      question: string;
      currentTimestampSec?: number;
      languageCode?: string;
    }) => {
      try {
        const res = await fetch('/api/explainer/companion/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params)
        });
        const data = await res.json();
        if (!res.ok) {
          return {
            success: false,
            answer: data.error || 'Companion could not process that question.',
            suggestedTimestampSec: null,
            answered: false
          };
        }
        return {
          success: true,
          answer: String(data.answer || ''),
          suggestedTimestampSec:
            typeof data.suggestedTimestampSec === 'number' ? data.suggestedTimestampSec : null,
          targetRoute: data.targetRoute as string | undefined,
          answered: data.answered !== false
        };
      } catch {
        return {
          success: false,
          answer: 'Network error reaching the AI Video Companion.',
          suggestedTimestampSec: null,
          answered: false
        };
      }
    },
    []
  );

  const runStudyTool = useCallback(
    async (videoId: string, mode: 'summarize' | 'key_terms' | 'notes') => {
      try {
        const res = await fetch('/api/explainer/companion/study-tools', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ videoId, mode })
        });
        const data = await res.json();
        return String(data.content || 'No study notes generated.');
      } catch {
        return 'Unable to generate study notes right now.';
      }
    },
    []
  );

  const getFeatureExplainers = useCallback(
    (featureId: string) => {
      const target = featureId.toLowerCase();
      const matched = videos.filter(
        (v) =>
          v.featureIds.some((fid) => fid.toLowerCase() === target) ||
          v.primaryRoute.toLowerCase() === target
      );
      if (matched.length > 0) return matched;
      const fallback = videos.find((v) => v.id === 'vid-baa-intro');
      return fallback ? [fallback] : [];
    },
    [videos]
  );

  const adminFetch = useCallback(
    async (url: string, init: RequestInit) => {
      if (!adminToken) {
        return { ok: false, data: { error: 'Owner administrator sign-in required.' } };
      }
      const res = await fetch(url, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init.headers || {}),
          Authorization: `Bearer ${adminToken}`
        }
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, data };
    },
    [adminToken]
  );

  const uploadExplainerMedia = useCallback(
    async (dataUrl: string, kind: 'image' | 'video' | 'audio') => {
      const result = await adminFetch('/api/explainer/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl, kind })
      });
      if (!result.ok) return { success: false, error: result.data.error || 'Media upload failed.' };
      return { success: true, url: result.data.url as string };
    },
    [adminFetch]
  );

  const createExplainerVideo = useCallback(
    async (payload: Partial<ExplainerVideo>) => {
      const result = await adminFetch('/api/explainer/admin/videos', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (!result.ok) return { success: false, error: result.data.error || 'Failed to create video.' };
      applyAdminPayload(result.data as AdminExplainerPayload);
      return { success: true };
    },
    [adminFetch, applyAdminPayload]
  );

  const updateExplainerVideo = useCallback(
    async (id: string, payload: Partial<ExplainerVideo>) => {
      const result = await adminFetch(`/api/explainer/admin/videos/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      if (!result.ok) return { success: false, error: result.data.error || 'Failed to update video.' };
      applyAdminPayload(result.data as AdminExplainerPayload);
      return { success: true };
    },
    [adminFetch, applyAdminPayload]
  );

  const deleteExplainerVideo = useCallback(
    async (id: string) => {
      const result = await adminFetch(`/api/explainer/admin/videos/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
      if (!result.ok) return { success: false, error: result.data.error || 'Failed to delete video.' };
      applyAdminPayload(result.data as AdminExplainerPayload);
      return { success: true };
    },
    [adminFetch, applyAdminPayload]
  );

  const decideExplainerVideo = useCallback(
    async (
      id: string,
      decision: 'approve_publish' | 'reject' | 'rollback',
      rollbackVersion?: number
    ) => {
      const result = await adminFetch(`/api/explainer/admin/videos/${encodeURIComponent(id)}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision, rollbackVersion })
      });
      if (!result.ok) return { success: false, error: result.data.error || 'Action failed.' };
      applyAdminPayload(result.data as AdminExplainerPayload);
      return { success: true };
    },
    [adminFetch, applyAdminPayload]
  );

  const generateExplainerWithAI = useCallback(
    async (params: {
      topic: string;
      targetFeatureId: string;
      category: ExplainerCategoryId;
      presenterId: string;
      languageCode: VideoLanguageCode;
      accessTier: VideoAccessTier;
      priceUsd: number;
      generateVoiceoverAudio: boolean;
    }) => {
      const result = await adminFetch('/api/explainer/admin/generate', {
        method: 'POST',
        body: JSON.stringify(params)
      });
      if (!result.ok) return { success: false, error: result.data.error || 'AI generation failed.' };
      applyAdminPayload(result.data as AdminExplainerPayload);
      return { success: true, draftVideo: result.data.draftVideo as ExplainerVideo };
    },
    [adminFetch, applyAdminPayload]
  );

  const runKnowledgeAudit = useCallback(async () => {
    const result = await adminFetch('/api/explainer/admin/knowledge-agent/audit', {
      method: 'POST'
    });
    if (!result.ok) return { success: false, error: result.data.error || 'Audit failed.' };
    applyAdminPayload(result.data as AdminExplainerPayload);
    return { success: true, auditedCount: Number(result.data.auditedCount || 0) };
  }, [adminFetch, applyAdminPayload]);

  const resolveKnowledgeFinding = useCallback(
    async (id: string, action: 'apply_draft' | 'dismiss') => {
      const result = await adminFetch(
        `/api/explainer/admin/knowledge-agent/findings/${encodeURIComponent(id)}`,
        {
          method: 'POST',
          body: JSON.stringify({ action })
        }
      );
      if (!result.ok) return { success: false, error: result.data.error || 'Failed to resolve finding.' };
      applyAdminPayload(result.data as AdminExplainerPayload);
      return { success: true };
    },
    [adminFetch, applyAdminPayload]
  );

  return (
    <ExplainerContext.Provider
      value={{
        videos,
        presenters,
        playlists,
        pathways,
        documentationVersions,
        viewerEngagement,
        purchases,
        systemStatus,
        loading,
        refreshPublic,
        activeTheaterVideo,
        initialTheaterSeekSec,
        openTheaterVideo,
        closeTheaterVideo,
        activeCheckoutItem,
        openCheckoutModal,
        closeCheckoutModal,
        completePurchase,
        hasAccess,
        recordAnalyticsEvent,
        askCompanion,
        runStudyTool,
        getFeatureExplainers,
        isAdminAuthenticated: Boolean(adminToken),
        adminAllVideos,
        adminGenerationJobs,
        adminKnowledgeFindings,
        adminQuestionLogs,
        adminProviderUsage,
        adminAuditLogs,
        adminAllPurchases,
        refreshAdminState,
        uploadExplainerMedia,
        createExplainerVideo,
        updateExplainerVideo,
        deleteExplainerVideo,
        decideExplainerVideo,
        generateExplainerWithAI,
        runKnowledgeAudit,
        resolveKnowledgeFinding
      }}
    >
      {children}
    </ExplainerContext.Provider>
  );
};

export function useExplainer(): ExplainerContextValue {
  const ctx = useContext(ExplainerContext);
  if (!ctx) {
    throw new Error('useExplainer must be used within ExplainerProvider');
  }
  return ctx;
}
