export type HeroAccentTheme = 'gold' | 'cyan' | 'emerald';
export type HeroFocalPoint = 'center' | 'top' | 'bottom' | 'left' | 'right';
export type HeroTransitionStyle = 'fade_zoom' | 'slide' | 'crossfade';

export interface HeroBannerSlide {
  id: string;
  themeLabel: string;
  title: string;
  subtitle: string;
  description: string;
  ctaLabel: string;
  destinationType: 'internal' | 'external';
  destinationTarget: string;
  desktopImageUrl: string;
  mobileImageUrl?: string;
  focalPoint: HeroFocalPoint;
  accentTheme: HeroAccentTheme;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HeroCarouselSettings {
  autoRotate: boolean;
  intervalMs: number;
  transitionDurationMs: number;
  transitionStyle: HeroTransitionStyle;
  pauseOnHover: boolean;
}

export type NewsCategory =
  | 'AI'
  | 'Blockchain'
  | 'Africa'
  | 'Education'
  | 'Business'
  | 'Innovation'
  | 'UADC'
  | 'BAA Announcement';

export type NewsStoryKind = 'baa_announcement' | 'external_news';

export type NewsSectionTag = 'featured' | 'latest' | 'trending' | 'africa' | 'uadc';

export type NewsModerationStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'scheduled'
  | 'published'
  | 'flagged'
  | 'rejected';

export interface NewsAiVerification {
  checkedAt?: string;
  sourceVerified: boolean;
  dateVerified: boolean;
  duplicateOfId?: string | null;
  duplicateReason?: string | null;
  flaggedClaims: string[];
  recommendationNote: string;
}

export interface SpotlightNewsStory {
  id: string;
  headline: string;
  summary: string;
  fullContent: string;
  storyKind: NewsStoryKind;
  category: NewsCategory;
  sectionTag: NewsSectionTag;
  sourceName: string;
  sourceUrl?: string;
  publishedDate: string;
  internalRoute?: string;
  internalActionLabel?: string;
  imageUrl?: string;
  status: NewsModerationStatus;
  scheduledFor?: string;
  isFeatured: boolean;
  aiVerification: NewsAiVerification;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface EditorialAuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  targetType: 'banner' | 'carousel_settings' | 'news_story' | 'ai_discovery' | 'auth';
  targetId: string;
  summary: string;
}

export interface PublicHomepagePayload {
  banners: HeroBannerSlide[];
  carouselSettings: HeroCarouselSettings;
  newsStories: SpotlightNewsStory[];
  systemStatus: {
    geminiConfigured: boolean;
    activeBannersCount: number;
    publishedStoriesCount: number;
    lastUpdatedAt: string;
  };
}

export interface AdminHomepagePayload {
  banners: HeroBannerSlide[];
  carouselSettings: HeroCarouselSettings;
  newsStories: SpotlightNewsStory[];
  auditLogs: EditorialAuditLogEntry[];
  systemStatus: {
    geminiConfigured: boolean;
    activeBannersCount: number;
    publishedStoriesCount: number;
    pendingReviewCount: number;
    flaggedCount: number;
    lastUpdatedAt: string;
  };
}
