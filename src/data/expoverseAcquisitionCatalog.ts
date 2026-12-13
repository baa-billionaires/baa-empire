import type {
  AcquisitionAgentId,
  AcquisitionPipelineStage,
  OutreachCommunicationType,
  ParticipantAudienceRole,
  SponsorshipPackageType
} from '../types/expoverseAcquisition';

export const ACQUISITION_EXHIBITOR_INDUSTRIES = [
  'Artificial Intelligence',
  'Autonomous Agents',
  'Robotics & Automation',
  'Blockchain & Web3',
  'Digital Assets & Tokenisation',
  'Mining & Computing',
  'Data Centres & Cloud Infrastructure',
  'Semiconductor Technology',
  'Fintech & Digital Payments',
  'Renewable Energy & Batteries',
  'Education & Universities',
  'Biotechnology & Health Innovation',
  'Agriculture & Food Technology',
  'Manufacturing & Industry 5.0',
  'Aerospace & Satellite Systems',
  'Smart Cities & IoT',
  'Media & Creator Technology',
  'African Innovation Ventures',
  'Research Institutions'
] as const;

export const ACQUISITION_SPONSOR_SECTORS = [
  'Technology Companies',
  'Banks & Financial Institutions',
  'Telecommunications Providers',
  'Energy & Clean Power Companies',
  'Manufacturers & Industrial Leaders',
  'International Consumer & Enterprise Brands',
  'Universities & Education Groups',
  'Foundations & Philanthropic Trusts',
  'Development Organisations',
  'Industry Associations & Standards Bodies',
  'Global Media & Broadcast Organisations',
  'Corporate Innovation Programmes'
] as const;

export const SPONSORSHIP_PACKAGE_TYPES: SponsorshipPackageType[] = [
  'Title Sponsorship',
  'Platinum Sponsorship',
  'Gold Sponsorship',
  'Silver Sponsorship',
  'Technology Sponsorship',
  'Innovation Pavilion Sponsorship',
  'AI Stage Sponsorship',
  'Broadcast Sponsorship',
  'Education Sponsorship',
  'Strategic Institutional Partnership'
];

export const PARTICIPANT_AUDIENCE_ROLES: ParticipantAudienceRole[] = [
  'Visitor',
  'Delegate',
  'Student',
  'Educator',
  'Researcher',
  'Technology Professional',
  'Entrepreneur',
  'Startup Founder',
  'Investor',
  'Speaker',
  'Panelist',
  'Product Demonstrator',
  'Workshop Participant',
  'Government & Institutional Representative'
];

export const PIPELINE_MAIN_STAGES: Array<{ id: AcquisitionPipelineStage; label: string }> = [
  { id: 'DISCOVERED', label: '1. Discovered' },
  { id: 'RESEARCHED', label: '2. Researched' },
  { id: 'QUALIFIED', label: '3. Qualified' },
  { id: 'APPROVAL_PENDING', label: '4. Approval Pending' },
  { id: 'INVITATION_APPROVED', label: '5. Invitation Approved' },
  { id: 'INVITATION_SENT', label: '6. Invitation Sent' },
  { id: 'RESPONSE_RECEIVED', label: '7. Response Received' },
  { id: 'INTERESTED', label: '8. Interested' },
  { id: 'APPLICATION_SUBMITTED', label: '9. Application Submitted' },
  { id: 'VERIFICATION', label: '10. Verification' },
  { id: 'APPROVED', label: '11. Approved' },
  { id: 'REGISTERED', label: '12. Registered' },
  { id: 'CONFIRMED', label: '13. Confirmed' },
  { id: 'PARTICIPATED', label: '14. Participated' }
];

export const PIPELINE_EXCEPTION_STAGES: Array<{ id: AcquisitionPipelineStage; label: string }> = [
  { id: 'DECLINED', label: 'Declined' },
  { id: 'UNRESPONSIVE', label: 'Unresponsive' },
  { id: 'OPTED_OUT', label: 'Opted Out' },
  { id: 'REJECTED', label: 'Rejected' },
  { id: 'SUSPENDED', label: 'Suspended' },
  { id: 'WITHDRAWN', label: 'Withdrawn' }
];

export const OUTREACH_TYPE_LABELS: Record<OutreachCommunicationType, string> = {
  exhibitor_invitation: 'Exhibitor Invitation',
  sponsor_proposal: 'Sponsor Proposal',
  speaker_invitation: 'Speaker Invitation',
  university_partnership: 'University Partnership',
  institutional_collaboration: 'Institutional Collaboration',
  delegate_invitation: 'Delegate Invitation',
  demonstrator_invitation: 'Demonstrator Invitation'
};

export interface AcquisitionAgentSeed {
  id: AcquisitionAgentId;
  codeName: string;
  title: string;
  responsibilities: string[];
  permittedActions: string[];
  approvalRequirements: string;
}

export const SIX_ACQUISITION_AGENTS_SEED: AcquisitionAgentSeed[] = [
  {
    id: 'exhibitor-scout',
    codeName: 'EXHIBITOR SCOUT AI',
    title: 'Global Exhibitor & Technology Pavilion Scout',
    responsibilities: [
      'Discover legitimate businesses across 19 technology, industrial, academic, and African innovation sectors.',
      'Collect strictly public organization metadata (official website, public business channels, source URLs, product focus).',
      'Map candidate organizations to matching programmes among the 24 Coming Soon global exhibitions and booth categories.'
    ],
    permittedActions: [
      'gemini_google_search_discovery',
      'ssrf_safe_public_url_inspection',
      'register_public_prospect_candidate'
    ],
    approvalRequirements: 'Cannot issue binding commercial offers, discounts, or send unsolicited external mail without Owner approval.'
  },
  {
    id: 'sponsor-magnet-acq',
    codeName: 'SPONSOR MAGNET AI',
    title: 'Global Sponsor & Institutional Underwriting Intelligence',
    responsibilities: [
      'Identify sector-aligned corporate, financial, telecom, energy, university, foundation, and media sponsor prospects.',
      'Assess strategic sponsor fit and draft tailored proposals across 10 sponsorship categories.',
      'Track pending negotiations separately from Owner-verified signed commitments and verified invoices.'
    ],
    permittedActions: [
      'sponsor_sector_discovery',
      'prepare_sponsor_fit_assessment',
      'draft_sponsor_proposal_brief'
    ],
    approvalRequirements: 'Cannot sign contracts, promise exclusivity, override Owner pricing, or report a sponsor as secured without signed agreement.'
  },
  {
    id: 'participant-scout',
    codeName: 'GLOBAL PARTICIPANT SCOUT AI',
    title: 'Global Audience, Delegate & Speaker Acquisition Agent',
    responsibilities: [
      'Curate interest-matched pathways for 14 participant roles including visitors, founders, researchers, investors, and speakers.',
      'Recommend relevant programmes from the 24 Global Exhibition Programmes based on declared interests.',
      'Manage consented pre-launch alerts honestly as Coming Soon subscriptions rather than confirmed bookings.'
    ],
    permittedActions: [
      'compute_programme_recommendations',
      'analyze_audience_coverage_gaps',
      'prepare_participant_invitation_drafts'
    ],
    approvalRequirements: 'Must enforce explicit consent opt-in, honor immediate opt-out, and never label pre-launch subscribers as confirmed attendees.'
  },
  {
    id: 'opportunity-curator',
    codeName: 'OPPORTUNITY CURATOR AI',
    title: 'Multi-Factor Opportunity Scoring & Integrity Curation Engine',
    responsibilities: [
      'Evaluate every discovered prospect using transparent 9-dimension rubric plus risk/conflict detection.',
      'Detect duplicate organizations, matching domains, unverifiable URLs, and suspicious outreach risks.',
      'Recommend confidence levels while deferring final legitimacy determination to Owner human verification and appeals.'
    ],
    permittedActions: [
      'score_prospect_transparency_rubric',
      'detect_duplicate_organizations',
      'flag_unverifiable_or_suspicious_domains'
    ],
    approvalRequirements: 'Scores are advisory decision aids only; never act as autonomous legal verification or automatic rejection without appeal path.'
  },
  {
    id: 'relationship-builder',
    codeName: 'RELATIONSHIP BUILDER AI',
    title: 'Compliant Outreach Intelligence & 14-Stage Pipeline Steward',
    responsibilities: [
      'Generate tailored, factual invitations referencing exact programme names, sectors, and public evidence.',
      'Enforce mandatory consent, opt-out suppression, deduplication, and hourly frequency checks before any send.',
      'Maintain full immutable audit history across all 14 main stages and 6 terminal exception states.'
    ],
    permittedActions: [
      'compose_tailored_outreach_draft',
      'execute_pre_send_compliance_gate',
      'log_owner_approved_dispatch'
    ],
    approvalRequirements: 'Zero external message transmission without passing all 5 compliance gates and Owner approval (or explicit approved campaign policy).'
  },
  {
    id: 'expo-growth-sovereign',
    codeName: 'EXPO GROWTH SOVEREIGN AI',
    title: 'Autonomous 24-Programme Coverage & Campaign Strategist',
    responsibilities: [
      'Audit all 24 Coming Soon programmes continuously for uncovered industries, missing sponsor tiers, and geographic gaps.',
      'Formulate prioritized acquisition campaign blueprints with task assignments for the 5 specialist acquisition agents.',
      'Track real API usage, job failures, retries, and commercial ROI using only actual database records.'
    ],
    permittedActions: [
      'analyze_24_programme_coverage_gaps',
      'propose_campaign_plan_for_owner',
      'schedule_specialist_agent_tasks'
    ],
    approvalRequirements: 'Strictly prohibited from financial/legal commitments, changing Coming Soon status, overriding pricing, or acting outside Owner approval.'
  }
];
