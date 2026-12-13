export type AcquisitionAgentId =
  | 'exhibitor-scout'
  | 'sponsor-magnet-acq'
  | 'participant-scout'
  | 'opportunity-curator'
  | 'relationship-builder'
  | 'expo-growth-sovereign';

export type AcquisitionProspectKind = 'exhibitor' | 'sponsor' | 'participant' | 'partner';

export type PipelineMainStage =
  | 'DISCOVERED'
  | 'RESEARCHED'
  | 'QUALIFIED'
  | 'APPROVAL_PENDING'
  | 'INVITATION_APPROVED'
  | 'INVITATION_SENT'
  | 'RESPONSE_RECEIVED'
  | 'INTERESTED'
  | 'APPLICATION_SUBMITTED'
  | 'VERIFICATION'
  | 'APPROVED'
  | 'REGISTERED'
  | 'CONFIRMED'
  | 'PARTICIPATED';

export type PipelineExceptionStage =
  | 'DECLINED'
  | 'UNRESPONSIVE'
  | 'OPTED_OUT'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'WITHDRAWN';

export type AcquisitionPipelineStage = PipelineMainStage | PipelineExceptionStage;

export type ProspectVerificationStatus =
  | 'unverified'
  | 'url_verified'
  | 'human_verified'
  | 'flagged_suspicious'
  | 'duplicate_merged'
  | 'appeal_pending'
  | 'rejected';

export type SponsorshipPackageType =
  | 'Title Sponsorship'
  | 'Platinum Sponsorship'
  | 'Gold Sponsorship'
  | 'Silver Sponsorship'
  | 'Technology Sponsorship'
  | 'Innovation Pavilion Sponsorship'
  | 'AI Stage Sponsorship'
  | 'Broadcast Sponsorship'
  | 'Education Sponsorship'
  | 'Strategic Institutional Partnership';

export type OutreachCommunicationType =
  | 'exhibitor_invitation'
  | 'sponsor_proposal'
  | 'speaker_invitation'
  | 'university_partnership'
  | 'institutional_collaboration'
  | 'delegate_invitation'
  | 'demonstrator_invitation';

export type ParticipantAudienceRole =
  | 'Visitor'
  | 'Delegate'
  | 'Student'
  | 'Educator'
  | 'Researcher'
  | 'Technology Professional'
  | 'Entrepreneur'
  | 'Startup Founder'
  | 'Investor'
  | 'Speaker'
  | 'Panelist'
  | 'Product Demonstrator'
  | 'Workshop Participant'
  | 'Government & Institutional Representative';

export type DiscoverySourceMethod =
  | 'gemini_web_search_grounding'
  | 'ssrf_public_url_inspection'
  | 'owner_verified_intake'
  | 'partner_directory_submission'
  | 'inbound_participant_registration';

export interface AcquisitionAgentProfile {
  id: AcquisitionAgentId;
  codeName: string;
  title: string;
  responsibilities: string[];
  permittedActions: string[];
  approvalRequirements: string;
  paused: boolean;
  healthStatus: 'healthy' | 'degraded' | 'paused';
  lastRunAt: string | null;
  nextRunAt: string | null;
  tasksCompleted: number;
  tasksFailed: number;
  pendingApprovals: number;
  totalApiCalls: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  trackedCostUsd: number;
  updatedAt: string;
}

export interface CurationScoreBreakdown {
  industryRelevance: number;
  productRelevance: number;
  innovationValue: number;
  institutionalCredibility: number;
  publicEvidenceQuality: number;
  geographicRelevance: number;
  potentialContribution: number;
  sponsorshipSuitability: number;
  riskOrConflictIndicators: number;
  overallScore: number;
  confidenceLevel: 'low' | 'medium' | 'high';
  rationale: string;
  flags: string[];
  scoredAt: string;
}

export interface AcquisitionProspect {
  id: string;
  prospectKind: AcquisitionProspectKind;
  organizationName: string;
  normalizedOrgKey: string;
  websiteUrl: string;
  normalizedDomain: string;
  country: string;
  cityOrLocation: string;
  industryOrCategory: string;
  productsOrServices: string;
  researchOrFocusArea: string;
  publicContactChannel: string;
  sourceUrls: string[];
  discoveryMethod: DiscoverySourceMethod;
  discoveredAt: string;
  matchedProgrammeSlugs: string[];
  suggestedBoothCategory: string;
  sponsorshipFitType: SponsorshipPackageType | '';
  suitabilityAssessment: string;
  verificationStatus: ProspectVerificationStatus;
  curationScores: CurationScoreBreakdown;
  pipelineStage: AcquisitionPipelineStage;
  duplicateOfProspectId: string | null;
  appealStatus: 'none' | 'requested' | 'upheld' | 'denied';
  appealNote: string;
  consentStatus: 'pending_outreach_consent' | 'consented' | 'opted_out' | 'legitimate_b2b_inquiry';
  retentionExpiresAt: string;
  createdByAgent: AcquisitionAgentId | 'owner' | 'public_intake';
  updatedAt: string;
}

export interface PipelineTransitionRecord {
  id: string;
  prospectId: string;
  fromStage: AcquisitionPipelineStage | 'NEW';
  toStage: AcquisitionPipelineStage;
  actor: string;
  actorType: 'owner' | 'agent' | 'system' | 'applicant';
  reason: string;
  createdAt: string;
}

export interface SponsorCommercialRecord {
  id: string;
  prospectId: string;
  organizationName: string;
  sponsorSectorCategory: string;
  recommendedTier: SponsorshipPackageType;
  targetProgrammeSlug: string;
  fitAssessment: string;
  proposedScopeSummary: string;
  approvalStatus: 'pending_owner' | 'approved_for_discussion' | 'rejected';
  agreementStatus: 'prospect_only' | 'proposal_drafted' | 'negotiation_meeting' | 'awaiting_signature' | 'signed_committed' | 'cancelled';
  invoiceStatus: 'not_issued' | 'invoiced_unpaid' | 'partially_paid' | 'paid_verified';
  contractedAmountUsd: number;
  paidAmountUsd: number;
  meetingScheduledAt: string | null;
  agreementReference: string;
  ownerNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ParticipantAcquisitionProfile {
  id: string;
  fullName: string;
  email: string;
  organizationName: string;
  country: string;
  audienceRole: ParticipantAudienceRole;
  interests: string[];
  recommendedProgrammeSlugs: string[];
  registrationTrack:
    | 'visitor_notice'
    | 'delegate_notice'
    | 'speaker_proposal'
    | 'demonstrator_proposal'
    | 'workshop_interest'
    | 'group_institutional_registration';
  groupSize: number;
  programmeStatusNotice: string;
  consentReminderEmails: boolean;
  optedOut: boolean;
  verifiedEmailNotice: string;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachDraftRecord {
  id: string;
  prospectId: string;
  recipientEmail: string;
  recipientOrg: string;
  communicationType: OutreachCommunicationType;
  programmeSlug: string;
  programmeTitle: string;
  subject: string;
  bodyText: string;
  rationale: string;
  consentBasis: string;
  complianceChecks: {
    hasPublicOrConsentedContact: boolean;
    notOnSuppressionList: boolean;
    notDuplicateRecentSend: boolean;
    withinRateCap: boolean;
    ownerApproved: boolean;
    passedAllPreSendChecks: boolean;
  };
  ownerApprovalStatus: 'pending_owner' | 'approved' | 'rejected';
  approvedBy: string | null;
  approvedAt: string | null;
  sendStatus: 'draft' | 'ready_to_send' | 'sent_via_resend' | 'blocked_compliance' | 'blocked_no_email_provider' | 'failed';
  sendProviderMessageId: string | null;
  sendError: string | null;
  createdByAgent: AcquisitionAgentId;
  createdAt: string;
  sentAt: string | null;
}

export interface ConsentSuppressionEntry {
  id: string;
  emailOrDomain: string;
  kind: 'email' | 'domain';
  reason: string;
  source: 'public_opt_out' | 'owner_suppression' | 'bounce_or_complaint' | 'gdpr_erasure';
  createdAt: string;
}

export interface AcquisitionCampaignPlan {
  id: string;
  title: string;
  programmeSlug: string;
  programmeTitle: string;
  targetKinds: AcquisitionProspectKind[];
  targetIndustries: string[];
  targetCountries: string[];
  targetSponsorTypes: SponsorshipPackageType[];
  targetParticipantRoles: ParticipantAudienceRole[];
  assignedAgents: AcquisitionAgentId[];
  rationale: string;
  recommendedDailyOutreachCap: number;
  status: 'recommended' | 'owner_approved' | 'active' | 'paused' | 'completed' | 'rejected';
  sovereignBoundaryNote: string;
  approvedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AcquisitionJobRun {
  id: string;
  agentId: AcquisitionAgentId;
  actionType: string;
  programmeSlug: string | null;
  campaignId: string | null;
  status: 'queued' | 'running' | 'completed' | 'failed';
  retryCount: number;
  maxRetries: number;
  nextRetryAt: string | null;
  apiCalls: number;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  requiresOwnerApproval: boolean;
  summary: string;
  resultJson: string;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface AcquisitionAuditEntry {
  id: string;
  actor: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface ProgrammeGapReportItem {
  programmeSlug: string;
  programmeNumber: number;
  programmeTitle: string;
  status: string;
  totalProspects: number;
  exhibitorProspects: number;
  sponsorProspects: number;
  participantLeads: number;
  signedSponsors: number;
  uncoveredIndustries: string[];
  missingSponsorCategories: string[];
  countriesCoveredCount: number;
  activeCampaignsCount: number;
}

export interface GlobalAcquisitionOverview {
  agents: AcquisitionAgentProfile[];
  prospects: AcquisitionProspect[];
  sponsorRecords: SponsorCommercialRecord[];
  participantProfiles: ParticipantAcquisitionProfile[];
  outreachDrafts: OutreachDraftRecord[];
  suppressionEntries: ConsentSuppressionEntry[];
  campaigns: AcquisitionCampaignPlan[];
  jobs: AcquisitionJobRun[];
  auditLogs: AcquisitionAuditEntry[];
  programmeGaps: ProgrammeGapReportItem[];
  coverageSummary: {
    totalCountriesCovered: number;
    countriesList: string[];
    totalIndustriesCovered: number;
    totalVerifiedExhibitorProspects: number;
    totalQualifiedSponsors: number;
    totalSignedSponsors: number;
    totalParticipantNoticeSubscribers: number;
    pendingOwnerApprovals: number;
    failedJobsCount: number;
    totalTrackedApiCostUsd: number;
  };
  commercialSummary: {
    verifiedExhibitorPaymentsCount: number;
    verifiedExhibitorRevenueNgn: number;
    verifiedExhibitorRevenueUsd: number;
    signedSponsorCommitmentsCount: number;
    contractedSponsorValueUsd: number;
    paidSponsorValueUsd: number;
    outstandingSponsorInvoicesUsd: number;
    trackedAcquisitionCostUsd: number;
  };
  capabilities: {
    geminiConfigured: boolean;
    resendConfigured: boolean;
    paystackConfigured: boolean;
    aegisConnected: boolean;
  };
}
