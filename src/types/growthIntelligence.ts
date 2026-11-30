export type GrowthModuleId =
  | 'm1-command'
  | 'm2-market-hunter'
  | 'm3-b2c-hunter'
  | 'm4-b2b-hunter'
  | 'm5-crm'
  | 'm6-outreach'
  | 'm7-marketing-factory'
  | 'm8-broadcasting'
  | 'm9-partnerships'
  | 'm10-strategies'
  | 'm11-revenue'
  | 'm12-course-factory'
  | 'm13-retention'
  | 'm14-chief-agent'
  | 'm15-autonomy'
  | 'm16-architecture';

export type AutonomyMode = 'manual' | 'approval_based' | 'limited_autonomous';
export type IntegrationConnectionStatus = 'connected' | 'not_configured' | 'demo_mode';
export type GenerationMode = 'ai_live' | 'structured_fallback';

export type MarketSegment =
  | 'Individual Students'
  | 'Universities'
  | 'Secondary Schools'
  | 'Primary Schools'
  | 'Vocational Institutions'
  | 'Training Centres'
  | 'Businesses'
  | 'Corporate Organisations'
  | 'NGOs & Education Programmes'
  | 'International Education Markets';

export interface GrowthIntegrationProbe {
  id: 'gemini' | 'paystack' | 'whatsapp' | 'email_smtp' | 'sms_twilio' | 'admin_auth';
  name: string;
  status: IntegrationConnectionStatus;
  detail: string;
  lastCheckedAt: string;
}

export interface GrowthControlPolicy {
  autonomyMode: AutonomyMode;
  emergencyPause: boolean;
  dailyCommLimit: number;
  dailyCommsUsedToday: number;
  marketingBudgetCapUsd: number;
  marketingBudgetCommittedUsd: number;
  geoRestrictions: string[];
  agentPermissions: Record<string, boolean>;
  requireHumanApprovalContracts: boolean;
  requireHumanApprovalCourses: boolean;
  requireHumanApprovalBroadcasts: boolean;
  suppressionList: string[];
  updatedBy: string;
  updatedAt: string;
}

export interface MarketOpportunity {
  id: string;
  segment: MarketSegment;
  geography: string;
  industry: string;
  targetProfile: string;
  demandScore: number;
  estimatedOpportunityUsd: number;
  emergingSkills: string[];
  competingCourses: string[];
  rationale: string;
  generationMode: GenerationMode;
  createdAt: string;
}

export interface GrowthCrmLead {
  id: string;
  leadCode: string;
  fullNameOrOrg: string;
  leadType: 'B2C' | 'B2B' | 'Institutional';
  sourceChannel: string;
  sourceProvenance: string;
  email: string | null;
  phoneWhatsapp: string | null;
  officialWebsite: string | null;
  geography: string;
  interest: string;
  recommendedOffer: string;
  leadScore: number;
  qualificationStatus:
    | 'discovered'
    | 'qualified'
    | 'nurturing'
    | 'proposal_sent'
    | 'negotiation'
    | 'converted'
    | 'suppressed';
  pipelineStage: string;
  estimatedValueUsd: number;
  consentStatus:
    | 'verified_opt_in'
    | 'public_business_contact'
    | 'voluntary_registration'
    | 'pending_opt_in'
    | 'opted_out';
  consentRecordedAt: string;
  assignedAgent: string;
  nextRecommendedAction: string;
  followUpAt: string | null;
  contactHistory: Array<{ timestamp: string; channel: string; summary: string; actor: string }>;
  isDuplicate: boolean;
  suppressed: boolean;
  createdAt: string;
}

export type OutreachChannel =
  | 'email'
  | 'whatsapp_business'
  | 'sms'
  | 'professional_network'
  | 'website_enquiry';

export interface GrowthOutreachItem {
  id: string;
  leadId: string;
  leadName: string;
  channel: OutreachChannel;
  subject: string;
  messageBody: string;
  approvalStatus: 'pending_approval' | 'approved' | 'dispatched' | 'blocked';
  deliveryMode: 'live_provider' | 'pending_provider_config' | 'simulated_sandbox';
  unsubscribeIncluded: boolean;
  stopCondition: string;
  createdAt: string;
  dispatchedAt: string | null;
}

export type MarketingAgentRole =
  | 'Marketing Strategist'
  | 'Trend Researcher'
  | 'Content Creator'
  | 'Video Script Generator'
  | 'Creative Director'
  | 'SEO Agent'
  | 'Social Media Agent'
  | 'Email Marketing Agent'
  | 'Campaign Manager'
  | 'Marketing Analyst';

export interface GrowthMarketingAsset {
  id: string;
  agentRole: MarketingAgentRole;
  assetType:
    | 'strategy'
    | 'calendar_30d'
    | 'blog_post'
    | 'ad_copy'
    | 'creative_brief'
    | 'video_script'
    | 'seo_cluster'
    | 'social_post'
    | 'email_sequence';
  title: string;
  channel: string;
  scheduledDay: number;
  contentBody: string;
  approvalStatus: 'pending_approval' | 'approved' | 'published';
  estimatedBudgetUsd: number;
  attributedRevenueUsd: number;
  generationMode: GenerationMode;
  createdAt: string;
}

export type BroadcastCampaignType =
  | 'student_announcement'
  | 'prospect_followup'
  | 'institutional_notice'
  | 'course_launch'
  | 'newsletter'
  | 'scholarship_campaign'
  | 'promotional_offer'
  | 'abandoned_checkout_recovery'
  | 'student_reengagement';

export interface GrowthBroadcastCampaign {
  id: string;
  campaignType: BroadcastCampaignType;
  title: string;
  channel: 'email' | 'whatsapp_business' | 'sms' | 'multi_channel';
  audienceSegment: string;
  recipientCount: number;
  suppressedCount: number;
  bouncedCount: number;
  optedOutCount: number;
  providerStatus: IntegrationConnectionStatus;
  approvalStatus: 'pending_approval' | 'approved';
  status: 'draft' | 'queued' | 'sent_live' | 'simulated_run' | 'blocked_paused';
  scheduledFor: string;
  executedAt: string | null;
}

export interface GrowthInstitutionalPartner {
  id: string;
  institutionName: string;
  institutionType:
    | 'University'
    | 'School'
    | 'Training Centre'
    | 'Corporate'
    | 'NGO'
    | 'Tech Hub'
    | 'Professional Dev Org';
  officialWebsite: string;
  officialContactChannel: string;
  departmentFocus: string;
  relevanceScore: number;
  demandScore: number;
  accessibilityScore: number;
  estimatedContractUsd: number;
  recommendedPackage: string;
  seatLicences: number;
  proposalSummary: string;
  negotiationStage:
    | 'Researched'
    | 'Qualified'
    | 'Proposal Drafted'
    | 'Meeting Scheduled'
    | 'Negotiation'
    | 'Contract Pending Human Approval'
    | 'Active Contract';
  humanContractApproved: boolean;
  approvedBy: string | null;
  meetingAt: string | null;
  createdAt: string;
}

export interface StrategicActionPlan {
  id: string;
  tier: 'Conservative' | 'Base Case' | 'Ambitious';
  aiRecommended: boolean;
  recommendedBudgetUsd: number;
  confidencePct: number;
  dailyActions: string[];
  weeklyTargets: string[];
  monthlyCampaigns: string[];
  expectedRevenueRange: string;
  riskNotes: string;
  generatedAt: string;
}

export interface RevenueTargetRecord {
  period: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual';
  b2cTargetUsd: number;
  b2bTargetUsd: number;
  institutionalTargetUsd: number;
  courseSalesTargetUsd: number;
  subscriptionTargetUsd: number;
  marketingSpendUsd: number;
}

export interface VerifiedRevenueTransaction {
  id: string;
  reference: string;
  sourceStream: 'b2c_course' | 'subscription' | 'b2b_licence' | 'institutional_contract';
  courseId?: string;
  buyerLabel: string;
  amountUsd: number;
  currency: string;
  verificationSource: 'paystack_webhook' | 'verified_internal_ledger' | 'signed_contract_invoice';
  verified: boolean;
  recordedAt: string;
}

export interface GrowthAiCourseDraft {
  id: string;
  title: string;
  targetSegment: string;
  demandSignal: string;
  suggestedPriceUsd: number;
  modules: Array<{ title: string; lessons: string[] }>;
  quizCount: number;
  assignmentSummary: string;
  videoScriptIntro: string;
  presentationOutline: string[];
  marketingDescription: string;
  reviewStatus: 'pending_human_review' | 'approved_for_catalog' | 'rejected';
  reviewedBy: string | null;
  publishedCourseId: string | null;
  generationMode: GenerationMode;
  createdAt: string;
}

export interface StudentRetentionRecord {
  id: string;
  studentLabel: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  progressPct: number;
  daysInactive: number;
  riskLevel: 'healthy' | 'watch' | 'at_risk';
  recommendedNextCourse: string;
  certificateStatus: 'in_progress' | 'eligible' | 'issued';
  alumniReferralCode: string;
  lastNudgeAt: string | null;
}

export interface GrowthBackgroundJob {
  id: string;
  jobType: string;
  assignedAgent: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  payloadSummary: string;
  resultSummary: string | null;
  retries: number;
  maxRetries: number;
  errorLog: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface ChiefGrowthReport {
  id: string;
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  executiveSummary: string;
  escalations: string[];
  agentEvaluation: Array<{ agent: string; tasksCompleted: number; qualityNote: string }>;
  recommendedAdjustments: string[];
  createdAt: string;
}

export interface GrowthAuditEntry {
  id: string;
  moduleId: string;
  actor: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface GrowthWebhookEvent {
  id: string;
  source: 'paystack' | 'whatsapp_cloud' | 'email_provider' | 'website_form';
  eventType: string;
  summary: string;
  verified: boolean;
  receivedAt: string;
}

export interface GrowthIntelligenceState {
  policy: GrowthControlPolicy;
  integrations: GrowthIntegrationProbe[];
  marketOpportunities: MarketOpportunity[];
  crmLeads: GrowthCrmLead[];
  outreachQueue: GrowthOutreachItem[];
  marketingAssets: GrowthMarketingAsset[];
  broadcastCampaigns: GrowthBroadcastCampaign[];
  institutionalPartners: GrowthInstitutionalPartner[];
  strategicPlans: StrategicActionPlan[];
  revenueTargets: RevenueTargetRecord[];
  verifiedTransactions: VerifiedRevenueTransaction[];
  courseDrafts: GrowthAiCourseDraft[];
  retentionRecords: StudentRetentionRecord[];
  backgroundJobs: GrowthBackgroundJob[];
  chiefReports: ChiefGrowthReport[];
  webhookEvents: GrowthWebhookEvent[];
  auditLogs: GrowthAuditEntry[];
  updatedAt: string;
}
