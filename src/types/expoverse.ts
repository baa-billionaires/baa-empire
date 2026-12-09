export type CityCategoryId =
  | 'global-education'
  | 'ai-innovation'
  | 'blockchain-web3'
  | 'mining-autonomous-compute'
  | 'minting-digital-assets'
  | 'fintech-global-commerce'
  | 'robotics-iot'
  | 'green-technology'
  | 'african-innovation'
  | 'global-enterprise'
  | 'creator-economy'
  | 'science-future-research';

export type VisualStoryType =
  | 'generated_photo'
  | 'baa_archive_photo'
  | 'architectural_svg';

export interface ExpoverseVisualStory {
  id: string;
  storyNumber: number;
  title: string;
  purpose: string;
  cityId?: CityCategoryId;
  visualType: VisualStoryType;
  imageUrl?: string;
  svgSceneId?: string;
  altText: string;
  caption: string;
  aspectRatio: '16:9';
}

export interface ExhibitionCity {
  id: CityCategoryId;
  slug: string;
  orderIndex: number;
  name: string;
  subtitle: string;
  description: string;
  gatewayHeadline: string;
  categories: string[];
  featuredVisualUrl: string;
  svgSceneId: string;
  accentHex: string;
  baaIntegrationRoute: string;
  baaIntegrationLabel: string;
  tourHighlights: string[];
}

export interface ExhibitorPackage {
  id: string;
  slug: string;
  name: string;
  targetAudience: string;
  billingCycle: 'free' | 'monthly' | 'custom';
  priceNgn: number;
  priceUsd: number;
  currencyDisplay: 'NGN' | 'USD';
  maxProducts: number;
  maxMediaAssets: number;
  aiAmbassadorIncluded: boolean;
  featuredPlacement: boolean;
  customTerms: string;
  features: string[];
  active: boolean;
  updatedAt: string;
}

export type ExhibitorVerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';
export type BoothModerationStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'suspended';
export type EventDeliveryFormat = 'live_human' | 'prerecorded' | 'ai_guided';

export interface ExhibitorProfile {
  id: string;
  accountId: string;
  organizationName: string;
  contactName: string;
  contactEmail: string;
  country: string;
  citySlug: CityCategoryId;
  sector: string;
  websiteUrl: string;
  packageId: string;
  packageStatus: 'active' | 'pending_payment' | 'free';
  verificationStatus: ExhibitorVerificationStatus;
  isBaaAnchor: boolean;
  optOutMarketing: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BoothProduct {
  id: string;
  boothId: string;
  title: string;
  category: string;
  summary: string;
  priceLabel: string;
  ctaLabel: string;
  externalOrBaaRoute: string;
  createdAt: string;
}

export interface BoothMediaItem {
  id: string;
  boothId: string;
  title: string;
  mediaType: 'video_demo' | 'whitepaper' | 'interactive_tour' | 'dataset_sample';
  assetUrl: string;
  deliveryFormat: EventDeliveryFormat;
  durationLabel: string;
  createdAt: string;
}

export interface BoothAmbassadorConfig {
  enabled: boolean;
  ambassadorName: string;
  roleTitle: string;
  languages: string[];
  greeting: string;
  specialization: string;
  escalationEmail: string;
  disclosureText: string;
}

export interface ExhibitionBooth {
  id: string;
  exhibitorId: string;
  cityId: CityCategoryId;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  country: string;
  bannerUrl: string;
  demoVideoUrl: string;
  websiteUrl: string;
  baaModuleRoute?: string;
  moderationStatus: BoothModerationStatus;
  isPublished: boolean;
  isFeatured: boolean;
  isBaaOfficial: boolean;
  createdByForge: boolean;
  viewCount: number;
  enquiryCount: number;
  ambassador: BoothAmbassadorConfig;
  products?: BoothProduct[];
  media?: BoothMediaItem[];
  exhibitorName?: string;
  exhibitorVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VisitorEnquiry {
  id: string;
  boothId: string;
  boothName: string;
  cityId: CityCategoryId;
  visitorName: string;
  visitorEmail: string;
  visitorOrg: string;
  message: string;
  status: 'new' | 'responded' | 'escalated';
  createdAt: string;
}

export interface BoothMeetingBooking {
  id: string;
  boothId: string;
  boothName: string;
  visitorName: string;
  visitorEmail: string;
  visitorTimezone: string;
  preferredDate: string;
  preferredSlot: string;
  topic: string;
  status: 'requested' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface ExhibitionEvent {
  id: string;
  cityId: CityCategoryId;
  categoryName: string;
  title: string;
  description: string;
  speakerName: string;
  speakerRole: string;
  deliveryFormat: EventDeliveryFormat;
  startIso: string;
  timezone: string;
  durationMinutes: number;
  capacity: number;
  registeredCount: number;
  streamUrlOrRoute: string;
  status: 'scheduled' | 'live_now' | 'completed';
  createdAt: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeCountry: string;
  attendeeTimezone: string;
  registeredAt: string;
}

export interface SponsorshipTier {
  id: string;
  name: string;
  scope: string;
  priceUsd: number;
  priceNgn: number;
  slotsTotal: number;
  slotsCommitted: number;
  benefits: string[];
  active: boolean;
}

export interface SponsorshipProposal {
  id: string;
  tierId: string;
  tierName: string;
  organizationName: string;
  contactEmail: string;
  cityPreference: string;
  notes: string;
  approvalStatus: 'pending_owner' | 'approved' | 'rejected';
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type LegionId =
  | 'expo-sovereign'
  | 'exhibitor-hunter'
  | 'booth-forge'
  | 'avatar-ambassador'
  | 'blockchain-nexus'
  | 'mintverse'
  | 'mining-intelligence'
  | 'ai-innovation-legion'
  | 'eduworld'
  | 'fintech-frontier'
  | 'dealmaker-ai'
  | 'sponsor-magnet'
  | 'polyglot'
  | 'livecast'
  | 'revenue-catalyst';

export interface ExhibitionLegion {
  id: LegionId;
  codeName: string;
  title: string;
  mandate: string;
  safeguardRule: string;
  requiresHumanApproval: boolean;
  paused: boolean;
  lastRunAt: string | null;
  tasksCompleted: number;
  pendingApprovals: number;
}

export interface LegionTaskRecord {
  id: string;
  legionId: LegionId;
  actionType: string;
  summary: string;
  payloadJson: string;
  approvalStatus: 'not_required' | 'pending_owner' | 'approved' | 'rejected';
  aiProvider: 'gemini-4-hydrogen' | 'deterministic_catalog';
  createdBy: string;
  decidedBy?: string;
  createdAt: string;
  decidedAt?: string;
}

export interface ExpoversePaymentRecord {
  id: string;
  reference: string;
  exhibitorId: string;
  packageId: string;
  packageName: string;
  payerEmail: string;
  amountMinor: number;
  amountMajor: number;
  currency: string;
  provider: 'paystack';
  status: 'initialized' | 'verified' | 'failed';
  webhookEventId?: string;
  verifiedAt?: string;
  createdAt: string;
}

export interface ExpoverseAuditLog {
  id: string;
  actor: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export type GlobalProgrammeStatus =
  | 'coming_soon'
  | 'registration_opening_soon'
  | 'registration_open'
  | 'exhibitor_applications_open'
  | 'scheduled'
  | 'live'
  | 'completed'
  | 'postponed'
  | 'cancelled';

export type ProgrammeBannerStatus =
  | 'generated'
  | 'architectural_preview_pending_render'
  | 'custom_uploaded';

export type ProgrammeInterestType =
  | 'notify_registration'
  | 'exhibitor_application'
  | 'sponsor_interest'
  | 'institutional_interest'
  | 'speaker_demo_proposal'
  | 'partnership_request'
  | 'topic_submission';

export interface ProgrammePreviewZone {
  title: string;
  focus: string;
}

export interface ProgrammeCommercialPathway {
  title: string;
  description: string;
  activationState: 'locked_coming_soon' | 'ready_upon_owner_pricing';
}

export interface GlobalExhibitionProgramme {
  id: string;
  programmeNumber: number;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  status: GlobalProgrammeStatus;
  bannerUrl: string;
  bannerAssetStatus: ProgrammeBannerStatus;
  svgSceneId: string;
  connectedCityIds: CityCategoryId[];
  baaAcademyRoutes: Array<{ label: string; route: string }>;
  dealRoomFocus: string;
  previewZones: ProgrammePreviewZone[];
  commercialOpportunities: ProgrammeCommercialPathway[];
  commercialActivationEnabled: boolean;
  assignedLegions: LegionId[];
  officialNotice: string;
  interestCounts?: {
    total: number;
    notifyCount: number;
    exhibitorCount: number;
    sponsorCount: number;
    institutionalCount: number;
    speakerDemoCount: number;
    partnershipCount: number;
    topicCount: number;
    pendingApprovalCount: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ProgrammeInterestSubmission {
  id: string;
  programmeId: string;
  programmeSlug: string;
  programmeTitle: string;
  interestType: ProgrammeInterestType;
  fullName: string;
  email: string;
  organization: string;
  country: string;
  roleTitle: string;
  proposalTitle: string;
  notes: string;
  status: 'recorded' | 'under_review' | 'approved' | 'declined';
  confirmationSent: boolean;
  confirmationProviderNote: string;
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpoversePublicOverview {
  cities: ExhibitionCity[];
  packages: ExhibitorPackage[];
  booths: ExhibitionBooth[];
  events: ExhibitionEvent[];
  sponsorships: SponsorshipTier[];
  legions: ExhibitionLegion[];
  visualStories: ExpoverseVisualStory[];
  globalProgrammes: GlobalExhibitionProgramme[];
  stats: {
    citiesCount: number;
    publishedBoothsCount: number;
    verifiedExhibitorsCount: number;
    upcomingEventsCount: number;
    legionsCount: number;
    activeLegionsCount: number;
    programmesCount: number;
  };
  paystackConfigured: boolean;
  geminiConfigured: boolean;
  commsConfigured: boolean;
}
