export type ExplainerCategoryId =
  | 'featured'
  | 'beginner'
  | 'feature-walkthroughs'
  | 'product-demos'
  | 'monetization'
  | 'uadc-tech'
  | 'academy-courses'
  | 'ai-presentations'
  | 'interactive';

export type VideoAccessTier = 'free_explainer' | 'paid_film' | 'paid_package';

export type VideoApprovalStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'published'
  | 'rejected';

export type VideoLanguageCode = 'en' | 'yo' | 'ig' | 'ha' | 'sw' | 'fr' | 'ar' | 'zh';

export type SupportedCurrency = 'USD' | 'NGN' | 'GBP' | 'EUR' | 'BTC' | 'ETH' | 'USDT' | 'BAA';

export interface VideoPresenter {
  id: string;
  name: string;
  title: string;
  languageCode: VideoLanguageCode;
  languageLabel: string;
  voiceName: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  avatarUrl: string;
  culturalAttire: string;
  bio: string;
  isSyntheticAI: boolean;
  disclosureLabel: string;
}

export interface VideoChapter {
  id: string;
  title: string;
  timestampSec: number;
  summary: string;
}

export interface VideoScene {
  id: string;
  order: number;
  startSec: number;
  endSec: number;
  title: string;
  narrationText: string;
  visualPrompt: string;
  visualUrl: string;
  callouts: string[];
  targetRoute?: string;
}

export interface VideoSubtitleCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface VideoFaqItem {
  question: string;
  answer: string;
}

export interface VideoVersionSnapshot {
  version: number;
  savedAt: string;
  savedBy: string;
  summary: string;
  scriptText: string;
  scenes: VideoScene[];
}

export interface VideoAnalyticsSummary {
  plays: number;
  completions: number;
  totalWatchSeconds: number;
  uniqueViewers: number;
  replayedSegments: Record<string, number>;
  lastViewedAt?: string;
}

export interface ExplainerVideo {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: ExplainerCategoryId;
  tags: string[];
  featureIds: string[];
  primaryRoute: string;
  presenterId: string;
  languageCode: VideoLanguageCode;
  durationSeconds: number;
  thumbnailUrl: string;
  videoUrl?: string;
  audioUrl?: string;
  accessTier: VideoAccessTier;
  isPaid: boolean;
  priceUsd: number;
  previewDurationSeconds: number;
  isFeatured: boolean;
  isRecommended: boolean;
  status: VideoApprovalStatus;
  scriptText: string;
  chapters: VideoChapter[];
  scenes: VideoScene[];
  subtitles: Partial<Record<VideoLanguageCode, VideoSubtitleCue[]>>;
  stepByStepWalkthrough: string[];
  faqs: VideoFaqItem[];
  riskDisclosure?: string;
  documentationVersion: string;
  version: number;
  versions: VideoVersionSnapshot[];
  aiGenerated: boolean;
  analytics: VideoAnalyticsSummary;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface VideoPlaylist {
  id: string;
  title: string;
  description: string;
  categoryLabel: string;
  videoIds: string[];
}

export interface PathwayStep {
  id: string;
  title: string;
  description: string;
  videoId: string;
  targetRoute: string;
  requiredWatchPercent: number;
}

export interface VideoLearningPathway {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  audience: string;
  badgeTitle: string;
  steps: PathwayStep[];
}

export interface VideoGenerationJob {
  id: string;
  topic: string;
  targetFeatureId: string;
  category: ExplainerCategoryId;
  presenterId: string;
  languageCode: VideoLanguageCode;
  accessTier: VideoAccessTier;
  priceUsd: number;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  videoRenderStatus: 'not_configured' | 'storyboard_wav_ready' | 'mp4_rendered';
  providerUsed: string;
  resultVideoId?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FeatureDocumentationVersion {
  featureId: string;
  featureName: string;
  version: string;
  lastVerifiedAt: string;
  approvedSummary: string;
  approvedFacts: string[];
  complianceNote?: string;
}

export interface VideoKnowledgeAuditFinding {
  id: string;
  videoId: string;
  videoTitle: string;
  featureId: string;
  severity: 'aligned' | 'needs_review' | 'outdated';
  summary: string;
  proposedScriptPatch?: string;
  status: 'open' | 'pending_review' | 'resolved' | 'dismissed';
  auditedAt: string;
}

export interface VideoQuestionLog {
  id: string;
  videoId: string;
  videoTitle: string;
  question: string;
  timestampSec?: number;
  answered: boolean;
  answerExcerpt?: string;
  askedAt: string;
}

export interface ProviderUsageRecord {
  id: string;
  provider: string;
  operation: string;
  model: string;
  status: 'succeeded' | 'failed' | 'not_configured';
  createdAt: string;
  details: string;
}

export interface PurchaseReceipt {
  id: string;
  viewerId: string;
  itemId: string;
  itemType: 'ebook' | 'film' | 'video_package';
  title: string;
  currency: SupportedCurrency;
  amountPaid: number;
  usdEquivalent: number;
  txReference: string;
  status: 'settled';
  createdAt: string;
}

export interface ExplainerAuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  targetId: string;
  summary: string;
}

export interface ViewerEngagementState {
  bookmarks: string[];
  watchHistory: Array<{
    videoId: string;
    lastPositionSec: number;
    completed: boolean;
    updatedAt: string;
  }>;
  unlockedItemIds: string[];
  completedPathwaySteps: Record<string, string[]>;
}

export interface PublicExplainerPayload {
  videos: ExplainerVideo[];
  presenters: VideoPresenter[];
  playlists: VideoPlaylist[];
  pathways: VideoLearningPathway[];
  documentationVersions: FeatureDocumentationVersion[];
  viewerEngagement: ViewerEngagementState;
  purchases: PurchaseReceipt[];
  systemStatus: {
    geminiConfigured: boolean;
    externalVideoRendererConnected: boolean;
    externalVideoRendererName: string;
    totalPublishedVideos: number;
    totalPlays: number;
    totalCompletions: number;
    lastUpdatedAt: string;
  };
}

export interface AdminExplainerPayload extends PublicExplainerPayload {
  allVideos: ExplainerVideo[];
  generationJobs: VideoGenerationJob[];
  knowledgeFindings: VideoKnowledgeAuditFinding[];
  questionLogs: VideoQuestionLog[];
  providerUsage: ProviderUsageRecord[];
  auditLogs: ExplainerAuditLogEntry[];
  allPurchases: PurchaseReceipt[];
}
