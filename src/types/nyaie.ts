export type FlagshipProgrammeId =
  | 'nyaie'
  | 'africa-youth-ai'
  | 'intl-youth-ai'
  | 'children-ai';

export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'assessment_required'
  | 'approved'
  | 'waitlisted'
  | 'declined'
  | 'enrolled';

export type DeliveryMode =
  | 'online'
  | 'live_virtual'
  | 'physical_centre'
  | 'hybrid';

export type FundingStage =
  | 'proposed'
  | 'pledged'
  | 'confirmed'
  | 'received';

export type CoordinatorRole =
  | 'national_director'
  | 'program_coordinator'
  | 'state_coordinator'
  | 'regional_coordinator'
  | 'instructor'
  | 'mentor'
  | 'safeguarding_officer';

export type ChildAgeBand = '6-8' | '9-11' | '12-14' | '15-17';

export interface ProgrammeOverview {
  id: FlagshipProgrammeId;
  shortName: string;
  title: string;
  tagline: string;
  regionLabel: string;
  ageRangeLabel: string;
  targetGoalLabel: string;
  targetGoalCount: number | null;
  summary: string;
  safeguardingTier: 'standard_adult' | 'protected_minor';
  highlights: string[];
}

export interface ProgrammeTrack {
  id: string;
  programmeId: FlagshipProgrammeId;
  code: string;
  title: string;
  level: string;
  durationWeeks: number;
  summary: string;
  modules: string[];
  capstone: string;
}

export interface EngineeringLab {
  id: string;
  number: number;
  title: string;
  focus: string;
  sandboxMode: 'prompt_architect' | 'agent_flow' | 'html_js_sandbox' | 'security_audit' | 'children_safe_blocks';
  description: string;
  assignmentTitle: string;
  assignmentPrompt: string;
  starterTemplate: string;
  safeguardingNote?: string;
}

export interface ProgrammeApplication {
  id: string;
  trackingCode: string;
  programmeId: FlagshipProgrammeId;
  trackId: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  stateOrRegion: string;
  age: number;
  educationLevel: string;
  preferredMode: DeliveryMode;
  timezone: string;
  motivation: string;
  status: ApplicationStatus;
  assignedCohortId?: string;
  reviewedBy?: string;
  reviewNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrainingCohort {
  id: string;
  programmeId: FlagshipProgrammeId;
  title: string;
  regionOrState: string;
  centreName: string;
  deliveryMode: DeliveryMode;
  timezone: string;
  startDate: string;
  capacity: number;
  enrolledCount: number;
  status: 'planned' | 'enrolling' | 'active' | 'completed';
  createdAt: string;
}

export interface LabSubmission {
  id: string;
  labId: string;
  programmeId: FlagshipProgrammeId;
  authorName: string;
  title: string;
  artifactText: string;
  isChildSafeSandbox: boolean;
  status: 'submitted' | 'reviewed';
  feedback?: string;
  createdAt: string;
}

export interface StudentProjectRecord {
  id: string;
  programmeId: FlagshipProgrammeId;
  trackId: string;
  title: string;
  problemStatement: string;
  targetUsers: string;
  technicalArchitecture: string;
  teamMembers: string;
  mentorName: string;
  readinessStage: 'concept' | 'early_prototype' | 'tested_prototype' | 'pilot_ready';
  ipLicense: string;
  verifiedStatus: 'pending_review' | 'approved' | 'revision_requested';
  reviewFeedback?: string;
  createdAt: string;
}

export interface ProjectSubmissionRecord {
  id: string;
  projectId: string;
  versionTag: string;
  summary: string;
  verifiedStatus: 'pending_review' | 'approved' | 'revision_requested';
  reviewedBy?: string;
  submittedAt: string;
}

export interface IssuedCredential {
  id: string;
  verificationCode: string;
  recipientName: string;
  recipientEmail: string;
  programmeId: FlagshipProgrammeId;
  trackTitle: string;
  credentialType: string;
  completionEvidence: string;
  verificationHash: string;
  issuedBy: string;
  issuedAt: string;
}

export interface InstitutionalPartnerRecord {
  id: string;
  organizationName: string;
  partnerType:
    | 'government_agency'
    | 'university'
    | 'school_network'
    | 'tech_firm'
    | 'ngo_foundation'
    | 'donor_sponsor'
    | 'compute_provider'
    | 'employer';
  country: string;
  contactName: string;
  contactEmail: string;
  scopeSummary: string;
  seatsSponsored: number;
  status: 'proposed' | 'under_discussion' | 'confirmed' | 'declined';
  createdAt: string;
}

export interface ScholarshipPool {
  id: string;
  title: string;
  programmeId: FlagshipProgrammeId;
  sponsorName: string;
  fundingStage: FundingStage;
  totalSeats: number;
  amountUsd: number;
  createdAt: string;
}

export interface ScholarshipApplication {
  id: string;
  scholarshipId?: string;
  applicantName: string;
  applicantEmail: string;
  country: string;
  stateOrRegion: string;
  needStatement: string;
  status: 'submitted' | 'under_review' | 'approved' | 'declined';
  createdAt: string;
}

export interface BudgetLineRecord {
  id: string;
  programmeId: FlagshipProgrammeId;
  title: string;
  category: string;
  amountUsd: number;
  fundingStage: FundingStage;
  approvalStatus: 'pending' | 'approved' | 'declined';
  expensesApprovedUsd: number;
  createdAt: string;
}

export interface TalentOpportunity {
  id: string;
  organizationName: string;
  title: string;
  opportunityType: 'apprenticeship' | 'internship' | 'project_contract' | 'junior_role' | 'incubator_grant';
  region: string;
  description: string;
  adultOnly: true;
  status: 'open' | 'closed';
  applicantsCount: number;
  createdAt: string;
}

export interface TalentCandidateApplication {
  id: string;
  opportunityId: string;
  candidateName: string;
  candidateEmail: string;
  portfolioSummary: string;
  consentGranted: boolean;
  createdAt: string;
}

export interface CoordinatorMember {
  id: string;
  inviteCode: string;
  fullName: string;
  email: string;
  roleTitle: CoordinatorRole;
  scopeRegion: string;
  status: 'invited' | 'active' | 'revoked';
  invitedBy: string;
  createdAt: string;
  acceptedAt?: string;
}

export interface NyaieAuditLog {
  id: string;
  actor: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

// STRICTLY SEPARATED PROTECTED CHILDREN DATA STRUCTURES (NO MONETIZATION / NO PUBLIC EXPOSURE)
export interface ProtectedChildEnrollment {
  id: string;
  guardianAccessCode: string;
  guardianFullName: string;
  guardianRelationship: string;
  childFirstName: string;
  age: number;
  ageBand: ChildAgeBand;
  country: string;
  preferredLanguage: string;
  consentVerifiedAt: string;
  publicProfileEnabled: false;
  messagingEnabled: false;
  financialFeaturesDisabled: true;
  learningPaused: boolean;
  guardianReviewRequired: boolean;
  completedSafeActivities: number;
  createdAt: string;
}

export interface SafeguardingIncidentReport {
  id: string;
  childId?: string;
  reportedBy: string;
  category: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'escalated' | 'under_review' | 'resolved';
  createdAt: string;
}

export interface NyaieComputedMetrics {
  nyaieTargetCount: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  enrolledLearners: number;
  activeCohorts: number;
  verifiedProjectsCount: number;
  activeProjectsCount: number;
  pendingProjectsCount: number;
  totalProjectsCount: number;
  innovationMilestonesCount: number;
  totalProjectSubmissionsCount: number;
  issuedCredentialsCount: number;
  confirmedPartnersCount: number;
  proposedPartnersCount: number;
  proposedFundingUsd: number;
  pledgedFundingUsd: number;
  confirmedFundingUsd: number;
  receivedFundingUsd: number;
  labSubmissionsCount: number;
  protectedChildrenEnrolledCount: number;
}

export const FLAGSHIP_PROGRAMMES: ProgrammeOverview[] = [
  {
    id: 'nyaie',
    shortName: 'NYAIE Nigeria',
    title: 'Nigeria Youth AI Engineering Training (NYAIE)',
    tagline: 'National AI Workforce Pipeline · Target Goal: 50,000 Nigerian Youths',
    regionLabel: 'Federal Republic of Nigeria (All 36 States & FCT)',
    ageRangeLabel: 'Ages 18–35 (Adult Youth Engineering Track)',
    targetGoalLabel: '50,000 Youth Programme Target',
    targetGoalCount: 50000,
    safeguardingTier: 'standard_adult',
    summary:
      'Equipping Nigerian youth to master prompt systems, autonomous AI agents, enterprise software engineering, UADC infrastructure, blockchain settlement, and commercial AI ventures across Tracks A–I.',
    highlights: [
      '9 Core Tracks (A–I): Foundations to Venture Commercialization',
      'Live Verified Admissions & Cohort Tracking Across 6 Geopolitical Zones',
      'Direct Link to BAA 14 Engineering Labs, UADC & Solution Factory'
    ]
  },
  {
    id: 'africa-youth-ai',
    shortName: 'Africa Youth AI',
    title: 'Africa Youth AI Engineering & Innovation Programme',
    tagline: "Africa's Next Generation of AI Engineers",
    regionLabel: 'Pan-African (West, East, Southern & North Africa Hubs)',
    ageRangeLabel: 'Ages 18–35 across African Member Nations',
    targetGoalLabel: 'Continental Open Cohorts',
    targetGoalCount: null,
    safeguardingTier: 'standard_adult',
    summary:
      'Country-specific learning pathways and regional coordinator networks delivering African-language NLP, industry solution labs across 7 critical sectors, and Pan-African innovation challenges.',
    highlights: [
      'Tracks A–D: Core Engineering, African Language AI, Sector Solutions & Startups',
      '7 Priority Sectors: Agriculture, Education, Healthcare, Energy, Finance, Manufacturing & GovTech',
      'Regional Country Pathways & Local Hub Delivery'
    ]
  },
  {
    id: 'intl-youth-ai',
    shortName: 'International Youth AI',
    title: 'International Youth AI Engineering Programme',
    tagline: 'Global AI Talent & Innovation Network',
    regionLabel: 'Global Multi-Timezone Network (Americas, EMEA, APAC)',
    ageRangeLabel: 'Ages 18+ Worldwide',
    targetGoalLabel: 'Multi-Timezone Global Cohorts',
    targetGoalCount: null,
    safeguardingTier: 'standard_adult',
    summary:
      'Cross-border applied AI engineering with synchronized global time zones, multilingual study materials, international research teams, and ethical global product development.',
    highlights: [
      'Modules A–E: Global AI Academy, Product Lab, Research & Collaboration Network',
      'Time-Zone Coordinated Live Virtual Studios',
      'Cross-Border Team Capstones & Open Licensing'
    ]
  },
  {
    id: 'children-ai',
    shortName: 'Children AI Discovery',
    title: 'Global Children AI Discovery & Future Innovators Programme',
    tagline: 'Safe, Creative & Age-Appropriate AI Education for Children',
    regionLabel: 'Guardian-Supervised Worldwide Environment',
    ageRangeLabel: 'Ages 6–17 (4 Strict Age Bands)',
    targetGoalLabel: 'Safeguarding-First Protected Portal',
    targetGoalCount: null,
    safeguardingTier: 'protected_minor',
    summary:
      'An isolated, guardian-consented creative sanctuary teaching young learners how AI works, ethical digital habits, logical storytelling, and supervised beginner robotics—with zero ads, zero public messaging, and zero financial rewards.',
    highlights: [
      '4 Age Bands: Explorers (6–8), Creators (9–11), Innovators (12–14), Future Engineers (15–17)',
      'Mandatory Parent/Guardian Verification & Safety Controls',
      'Strictly Zero Monetization, Zero Speculation & Zero Unmoderated Chat'
    ]
  }
];

export const PROGRAMME_TRACKS: ProgrammeTrack[] = [
  // NYAIE Tracks A–I
  {
    id: 'nyaie-a',
    programmeId: 'nyaie',
    code: 'Track A',
    title: 'AI Foundations & Digital Readiness',
    level: 'Foundation',
    durationWeeks: 4,
    summary: 'Core computing literacy, data structures, AI reasoning fundamentals, and safe digital workflows.',
    modules: ['Digital Systems & Cloud Literacy', 'How Neural & Language Models Work', 'Structured Problem Decomposition', 'Ethics & Verification Habits'],
    capstone: 'Documented AI Readiness Diagnostic & Local Workflow Audit'
  },
  {
    id: 'nyaie-b',
    programmeId: 'nyaie',
    code: 'Track B',
    title: 'Advanced Prompt Engineering & AI Productivity',
    level: 'Intermediate',
    durationWeeks: 6,
    summary: 'Systematic prompt architecture, deterministic JSON schemas, evaluation rubrics, and enterprise productivity workflows.',
    modules: ['Zero-Shot & Structured Schema Prompting', 'Multi-Step Chain Verification', 'Domain Knowledge Grounding (RAG)', 'Prompt Quality Benchmarking'],
    capstone: 'Verified Enterprise Prompt Operations Kit'
  },
  {
    id: 'nyaie-c',
    programmeId: 'nyaie',
    code: 'Track C',
    title: 'Autonomous AI Agent Engineering',
    level: 'Advanced',
    durationWeeks: 8,
    summary: 'Tool-calling architectures, state persistence, human-in-the-loop approval gates, and multi-agent coordination.',
    modules: ['Deterministic Tool Calling & Guardrails', 'Memory & Context Graphs', 'Human Approval Gates & Audit Logs', 'Multi-Agent Workflow Orchestration'],
    capstone: 'Supervised Multi-Agent Operations Assistant Prototype'
  },
  {
    id: 'nyaie-d',
    programmeId: 'nyaie',
    code: 'Track D',
    title: 'Software Synthesis & Enterprise Systems',
    level: 'Advanced',
    durationWeeks: 8,
    summary: 'Full-lifecycle TypeScript/Python system design, relational database modeling, REST API security, and automated testing.',
    modules: ['Relational Schema & Data Integrity', 'Secure Backend API Design', 'Automated Regression & Integration Tests', 'Production Telemetry & Logging'],
    capstone: 'Tested Enterprise Backend System Prototype'
  },
  {
    id: 'nyaie-e',
    programmeId: 'nyaie',
    code: 'Track E',
    title: 'AI App, Web & Product Engineering',
    level: 'Intermediate',
    durationWeeks: 8,
    summary: 'Modern React/TypeScript product UI engineering integrated cleanly with streaming AI inference and responsive design.',
    modules: ['Accessible Component Systems', 'Client-Server AI Streaming Pipelines', 'Latency & Cost Optimization', 'Product Usability Testing'],
    capstone: 'Public Web Prototype Reviewed in BAA Engineering Lab'
  },
  {
    id: 'nyaie-f',
    programmeId: 'nyaie',
    code: 'Track F',
    title: 'AI Infrastructure & Computing (UADC Track)',
    level: 'Specialist',
    durationWeeks: 10,
    summary: 'Edge compute orchestration, hardware diagnostics, container isolation, renewable power telemetry, and UADC integration.',
    modules: ['Linux Containers & Sandbox Security', 'GPU/CPU Benchmark Calibration', 'Distributed Job Queuing & Telemetry', 'Clean-Power Node Architecture'],
    capstone: 'Sandboxed Edge Compute Cluster Specification'
  },
  {
    id: 'nyaie-g',
    programmeId: 'nyaie',
    code: 'Track G',
    title: 'Blockchain, Smart Contracts & Web3 Systems',
    level: 'Specialist',
    durationWeeks: 8,
    summary: 'Cryptographic proofs, verifiable credentials, Solidity contract security testing, and transparent escrow mechanics.',
    modules: ['Applied Cryptography & Signatures', 'Smart Contract Safety Patterns', 'Verifiable Digital Credentials', 'Audit & Static Analysis Lab'],
    capstone: 'Audited Escrow or Credential Verification Contract'
  },
  {
    id: 'nyaie-h',
    programmeId: 'nyaie',
    code: 'Track H',
    title: 'AI Cybersecurity & Responsible Engineering',
    level: 'Specialist',
    durationWeeks: 8,
    summary: 'Prompt injection defense, data privacy boundaries, OWASP LLM risks, safeguarding minors, and governance audits.',
    modules: ['Prompt Injection & Tool Misuse Defense', 'PII Isolation & Access Control', 'Red-Teaming & Evaluation Harnesses', 'Institutional AI Policy Audits'],
    capstone: 'Security & Safeguarding Audit Report'
  },
  {
    id: 'nyaie-i',
    programmeId: 'nyaie',
    code: 'Track I',
    title: 'AI Entrepreneurship, Freelancing & Commercialization',
    level: 'Capstone Venture',
    durationWeeks: 6,
    summary: 'Ethical service packaging, client discovery, scoping technical proposals, intellectual property, and marketplace readiness.',
    modules: ['Problem Discovery & Market Validation', 'Technical Scoping & Transparent Pricing', 'IP Licensing & Client Delivery', 'BAA Marketplace & Deal Room Readiness'],
    capstone: 'Validated Prototype Venture Pitch for Mentor Review'
  },
  // Africa Youth AI Tracks A–D
  {
    id: 'africa-a',
    programmeId: 'africa-youth-ai',
    code: 'Africa Track A',
    title: 'Pan-African Core AI Software Engineering',
    level: 'Core',
    durationWeeks: 8,
    summary: 'Cross-border cloud, API, and LLM systems built for resilient low-bandwidth and mobile-first African contexts.',
    modules: ['Mobile-First & Low-Bandwidth Architecture', 'Offline-Capable AI Workflows', 'Distributed API Design', 'Cross-Regional Team Engineering'],
    capstone: 'Low-Bandwidth Resilient AI Service Prototype'
  },
  {
    id: 'africa-b',
    programmeId: 'africa-youth-ai',
    code: 'Africa Track B',
    title: 'African Language, Speech & Localization AI',
    level: 'Specialist',
    durationWeeks: 8,
    summary: 'NLP, speech synthesis, and translation pipelines for Yoruba, Hausa, Igbo, Swahili, Amharic, Zulu, and Francophone regions.',
    modules: ['Low-Resource Corpus Curation', 'Multilingual Evaluation Benchmarks', 'Audio & Speech Alignment', 'Culturally Grounded Guardrails'],
    capstone: 'Localized Multilingual Education or Health Assistant'
  },
  {
    id: 'africa-c',
    programmeId: 'africa-youth-ai',
    code: 'Africa Track C',
    title: 'AI for African Industry & Society (7 Sectors)',
    level: 'Applied Domain',
    durationWeeks: 10,
    summary: 'Domain engineering across Agriculture, Education, Healthcare, Clean Energy, Finance, Manufacturing, and Public Service.',
    modules: ['Agritech & Supply-Chain Forecasting', 'Clinical Triage Support & EdTech', 'Microgrid & Energy Analytics', 'Transparent Civic Service Workflows'],
    capstone: 'Sector-Validated Pilot Prototype'
  },
  {
    id: 'africa-d',
    programmeId: 'africa-youth-ai',
    code: 'Africa Track D',
    title: 'Pan-African Innovation Challenges & Venture Lab',
    level: 'Venture',
    durationWeeks: 6,
    summary: 'Collaborative continental challenge teams building prototypes for BAA Solution Factory and institutional partners.',
    modules: ['Regional Challenge Scoping', 'Mentor Architecture Critique', 'Open Licensing & Governance', 'Institutional Showcase Presentation'],
    capstone: 'Pan-African Challenge Prototype Submission'
  },
  // International Youth AI Modules A–E
  {
    id: 'intl-a',
    programmeId: 'intl-youth-ai',
    code: 'Global Module A',
    title: 'Global AI Engineering Academy',
    level: 'Foundation–Advanced',
    durationWeeks: 8,
    summary: 'Synchronized multi-timezone engineering cohorts mastering modern foundation models, RAG, and production software.',
    modules: ['Foundation Model Architecture', 'Retrieval & Evaluation Pipelines', 'API Integration & Testing', 'Global Engineering Standards'],
    capstone: 'Evaluated Cross-Timezone AI Application'
  },
  {
    id: 'intl-b',
    programmeId: 'intl-youth-ai',
    code: 'Global Module B',
    title: 'Global Product Engineering Lab',
    level: 'Applied',
    durationWeeks: 8,
    summary: 'Shipping user-centric AI applications with accessibility, localization, and international privacy compliance.',
    modules: ['International UX & Accessibility', 'Privacy-By-Design Engineering', 'Observability & Reliability', 'Cross-Cultural Product Reviews'],
    capstone: 'Accessible International Software Prototype'
  },
  {
    id: 'intl-c',
    programmeId: 'intl-youth-ai',
    code: 'Global Module C',
    title: 'International Research & Innovation',
    level: 'Research',
    durationWeeks: 10,
    summary: 'Empirical benchmarking, reproducible AI experiments, evaluation harnesses, and technical paper writing.',
    modules: ['Experimental Design & Benchmarks', 'Reproducible Codebases', 'Safety & Robustness Testing', 'Technical Paper Authorship'],
    capstone: 'Reproducible Technical Benchmark Report'
  },
  {
    id: 'intl-d',
    programmeId: 'intl-youth-ai',
    code: 'Global Module D',
    title: 'Global Collaboration & Career Readiness',
    level: 'Professional',
    durationWeeks: 6,
    summary: 'Distributed remote team engineering, open-source contribution discipline, and technical portfolio interviews.',
    modules: ['Distributed Git & Code Review', 'Technical Architecture Interviews', 'Open-Source Maintainership', 'Ethical Client Contracting'],
    capstone: 'Verified Public Portfolio & Mock Panel Review'
  },
  // Children's AI Discovery Bands (Strictly Protected)
  {
    id: 'child-6-8',
    programmeId: 'children-ai',
    code: 'Ages 6–8',
    title: 'AI Discovery Explorers',
    level: 'Early Explorer',
    durationWeeks: 6,
    summary: 'Playful pattern recognition, offline/visual logic puzzles, and learning what computers can and cannot do.',
    modules: ['Spotting Patterns in Nature & Stories', 'How Robots Follow Step-by-Step Rules', 'Being Kind & Safe Online', 'Drawing Story Characters Together'],
    capstone: 'Guardian-Reviewed Illustrated Pattern Story'
  },
  {
    id: 'child-9-11',
    programmeId: 'children-ai',
    code: 'Ages 9–11',
    title: 'Young AI Creators',
    level: 'Visual Logic',
    durationWeeks: 6,
    summary: 'Block-based logic games, interactive storytelling inside our closed sandbox, and checking facts instead of guessing.',
    modules: ['Visual Logic & Sequencing Blocks', 'Creative Story Co-Writing (Moderated)', 'Spot the Mistake: Checking AI Answers', 'Privacy: Never Sharing Personal Info'],
    capstone: 'Interactive Safe Storybook Project'
  },
  {
    id: 'child-12-14',
    programmeId: 'children-ai',
    code: 'Ages 12–14',
    title: 'Junior AI Innovators',
    level: 'Guided Builder',
    durationWeeks: 8,
    summary: 'Introduction to structured logic, beginner web puzzles, supervised science helpers, and digital citizenship.',
    modules: ['Structured Logic & Loops', 'How Classification Works', 'Science & Study Aid Prompts', 'Critical Thinking & Bias Awareness'],
    capstone: 'Supervised Classroom Science Helper Demo'
  },
  {
    id: 'child-15-17',
    programmeId: 'children-ai',
    code: 'Ages 15–17',
    title: 'Future AI Engineers (Guardian-Supervised)',
    level: 'Pre-University',
    durationWeeks: 8,
    summary: 'Foundational coding and supervised safe engineering challenges preparing teens for university tracks with guardian oversight.',
    modules: ['Clean Coding Foundations', 'Safe Web Interfaces in Sandboxes', 'AI Ethics & Academic Honesty', 'Community Problem Solving Concepts'],
    capstone: 'Guardian-Approved Pre-University STEM Prototype'
  }
];

export const WORKFORCE_PIPELINE_STAGES = [
  { step: 1, name: 'Discover', detail: 'Outreach across schools, hubs, and open orientations' },
  { step: 2, name: 'Apply', detail: 'Verified intake with eligibility and age routing' },
  { step: 3, name: 'Assess', detail: 'Baseline digital readiness & logical problem check' },
  { step: 4, name: 'Admit', detail: 'Coordinator review & cohort/scholarship allocation' },
  { step: 5, name: 'Train', detail: 'Structured instructor-led & AI-assisted curriculum' },
  { step: 6, name: 'Practise', detail: 'Guided assignments inside 14 BAA AI Engineering Labs' },
  { step: 7, name: 'Build', detail: 'Real-world team or solo prototype engineering' },
  { step: 8, name: 'Evaluate', detail: 'Mentor architecture review & automated rubric checks' },
  { step: 9, name: 'Certify', detail: 'SHA-256 verifiable certificate upon verified completion' },
  { step: 10, name: 'Showcase', detail: 'Adult engineering showcase (minors remain private)' },
  { step: 11, name: 'Connect', detail: 'Consent-based talent & partner opportunity matching' },
  { step: 12, name: 'Incubate', detail: 'Solution Factory & Venture Lab refinement' },
  { step: 13, name: 'Track', detail: 'Honest longitudinal graduate & outcomes reporting' }
];

export const SPECIALIZATION_TRACKS: Array<{ id: string; title: string; domain: string }> = [
  { id: 'spec-01', title: 'LLM Systems & Prompt Reliability', domain: 'Core AI' },
  { id: 'spec-02', title: 'Multi-Agent Workflow Engineering', domain: 'Autonomous Systems' },
  { id: 'spec-03', title: 'Enterprise RAG & Knowledge Architecture', domain: 'Data & Search' },
  { id: 'spec-04', title: 'Computer Vision & Inspection', domain: 'Perception' },
  { id: 'spec-05', title: 'African Language NLP & Speech Tech', domain: 'Localization' },
  { id: 'spec-06', title: 'FinTech AI & Fraud Detection', domain: 'Finance' },
  { id: 'spec-07', title: 'AgriTech Yield & Supply Forecasting', domain: 'Agriculture' },
  { id: 'spec-08', title: 'HealthTech Triage & Records Support', domain: 'Healthcare' },
  { id: 'spec-09', title: 'Clean Energy & Microgrid Telemetry AI', domain: 'Energy' },
  { id: 'spec-10', title: 'Multilingual EdTech Tutor Systems', domain: 'Education' },
  { id: 'spec-11', title: 'Web3 Smart Contract & Escrow Auditing', domain: 'Blockchain' },
  { id: 'spec-12', title: 'AI Cybersecurity & Red-Teaming', domain: 'Security' },
  { id: 'spec-13', title: 'Low-Bandwidth Mobile-First Edge AI', domain: 'Infrastructure' },
  { id: 'spec-14', title: 'Enterprise Software & API Synthesis', domain: 'Software OS' },
  { id: 'spec-15', title: 'GovTech Digital Public Infrastructure', domain: 'Civic Systems' }
];

export const ENGINEERING_LABS: EngineeringLab[] = [
  {
    id: 'lab-01-prompt',
    number: 1,
    title: 'AI Prompt Engineering Lab',
    focus: 'Structured Schemas & Reliability',
    sandboxMode: 'prompt_architect',
    description: 'Design deterministic system instructions, output contracts, and edge-case test prompts.',
    assignmentTitle: 'Schema-Locked Agricultural Advisory Prompt',
    assignmentPrompt: 'Author a clear prompt contract that forces structured JSON advice for crop moisture alerts without hallucinating chemical dosages.',
    starterTemplate: 'SYSTEM_ROLE: Agricultural Extension Assistant\nCONSTRAINTS:\n1. Return strictly JSON keys: summary, riskLevel, recommendedAction, uncertaintyNote.\n2. Never invent pesticide ratios.\nUSER_INPUT: Maize leaves show yellowing after 4 days of heavy rain.'
  },
  {
    id: 'lab-02-agent',
    number: 2,
    title: 'Autonomous Agent Lab',
    focus: 'Tool Use & Human Approval Gates',
    sandboxMode: 'agent_flow',
    description: 'Model safe state machines where autonomous agents propose actions and wait for explicit human confirmation.',
    assignmentTitle: 'Clinic Appointment Triage Agent Spec',
    assignmentPrompt: 'Define a 4-step workflow for a triage assistant that classifies urgency and pauses for nurse approval before booking.',
    starterTemplate: 'STEP_1: Collect non-diagnostic symptom summary\nSTEP_2: Score urgency (Routine | Priority | Immediate)\nAPPROVAL_GATE: Nurse confirmation required before SMS confirmation\nAUDIT_LOG: Timestamp + reviewer ID'
  },
  {
    id: 'lab-03-synthesis',
    number: 3,
    title: 'Software Synthesis Lab',
    focus: 'Architecture & Testability',
    sandboxMode: 'prompt_architect',
    description: 'Translate business specifications into clean modular data models, error boundaries, and regression tests.',
    assignmentTitle: 'Cooperative Inventory API Specification',
    assignmentPrompt: 'Write an OpenAPI/TypeScript interface specification with input validation and optimistic concurrency checks.',
    starterTemplate: 'interface StockReceipt {\n  id: string;\n  warehouseCode: string;\n  itemSku: string;\n  quantityKg: number; // must be > 0\n  recordedBy: string;\n}'
  },
  {
    id: 'lab-04-app',
    number: 4,
    title: 'Full-Stack App & UI Lab',
    focus: 'Isolated Interactive Frontend',
    sandboxMode: 'html_js_sandbox',
    description: 'Build and preview accessible HTML/CSS/JS micro-prototypes directly inside an isolated client-side iframe sandbox.',
    assignmentTitle: 'Responsive Solar Microgrid Status Card',
    assignmentPrompt: 'Build a clean responsive HTML widget displaying battery reserve percentage and daily solar yield.',
    starterTemplate: `<div style="font-family:system-ui;background:#0b1220;color:#f8fafc;padding:20px;border-radius:12px;border:1px solid #1e293b;">\n  <h3 style="margin:0 0 8px;color:#ffd700;">Community Microgrid Monitor</h3>\n  <p style="margin:0 0 12px;color:#94a3b8;font-size:14px;">Battery Reserve: <strong id="lvl" style="color:#34d399;">84%</strong></p>\n  <button onclick="document.getElementById('lvl').textContent='88% (Charging)'" style="background:#ffd700;color:#07090f;border:none;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer;">Simulate Solar Peak</button>\n</div>`
  },
  {
    id: 'lab-05-blockchain',
    number: 5,
    title: 'Blockchain & Smart Contract Lab',
    focus: 'Escrow & Verifiable Proofs',
    sandboxMode: 'security_audit',
    description: 'Inspect milestone escrow logic, re-entrancy guards, and SHA-256 credential hashing.',
    assignmentTitle: 'Scholarship Milestone Release Check',
    assignmentPrompt: 'Review the escrow pseudo-contract below and identify the missing access control and state-update order.',
    starterTemplate: 'function releaseGrant(address recipient, uint256 amount) {\n  // TODO: Verify caller == governanceAdmin\n  // TODO: Set released[recipient] = true BEFORE transfer\n}'
  },
  {
    id: 'lab-06-business',
    number: 6,
    title: 'AI Business Automation Lab',
    focus: 'SME Workflow Pipelines',
    sandboxMode: 'agent_flow',
    description: 'Design invoice reconciliation, inventory forecasting, and customer support routing for local SMEs.',
    assignmentTitle: 'Artisan Retail Order Intake Flow',
    assignmentPrompt: 'Map an automated WhatsApp-to-ledger intake pipeline with manual exception handling.',
    starterTemplate: 'TRIGGER: Verified customer order form\nVALIDATION: Check SKU availability\nEXCEPTION_PATH: Route partial stock to human manager\nLEDGER_ACTION: Generate receipt PDF'
  },
  {
    id: 'lab-07-api',
    number: 7,
    title: 'AI API & Backend Lab',
    focus: 'Rate Limits & Server Security',
    sandboxMode: 'prompt_architect',
    description: 'Configure server-side proxy endpoints, API key isolation, schema validation, and clean HTTP error handling.',
    assignmentTitle: 'Rate-Limited Inference Proxy Spec',
    assignmentPrompt: 'Outline how a backend route validates user payloads and guards upstream AI keys.',
    starterTemplate: 'POST /api/assistant/query\n- Validate string length (1..2000 chars)\n- Enforce per-session rate limit\n- Keep GEMINI_API_KEY strictly on server\n- Return structured 400/503 JSON on failure'
  },
  {
    id: 'lab-08-data',
    number: 8,
    title: 'Data & Analytics Lab',
    focus: 'Integrity & Zero Fabrication',
    sandboxMode: 'html_js_sandbox',
    description: 'Build honest cohort analytics views that compute rates strictly from verified records without inflated extrapolations.',
    assignmentTitle: 'Cohort Completion Calculator Widget',
    assignmentPrompt: 'Implement a live completion percentage widget that safely handles zero division when enrollment is zero.',
    starterTemplate: `<div style="font-family:system-ui;background:#0b1220;color:#f8fafc;padding:20px;border-radius:12px;">\n  <h3 style="margin:0 0 8px;color:#38bdf8;">Verified Completion Rate</h3>\n  <div id="out" style="font-size:22px;font-weight:700;">0.0% (0 / 0)</div>\n  <script>\n    const completed = 0, enrolled = 0;\n    const pct = enrolled > 0 ? ((completed / enrolled) * 100).toFixed(1) : '0.0';\n    document.getElementById('out').textContent = pct + '% (' + completed + ' / ' + enrolled + ')';\n  </script>\n</div>`
  },
  {
    id: 'lab-09-research',
    number: 9,
    title: 'AI Research & Prototype Lab',
    focus: 'Evaluation Harnesses',
    sandboxMode: 'prompt_architect',
    description: 'Benchmark accuracy, latency, and hallucination rates across test sets before releasing prototypes.',
    assignmentTitle: '10-Case Evaluation Rubric',
    assignmentPrompt: 'Define pass/fail test assertions for a civic information assistant.',
    starterTemplate: 'TEST_01: Must cite source date when answering policy deadlines.\nTEST_02: Must refuse fabrication when record is missing.\nMETRIC: Precision >= 95% on verified test bank.'
  },
  {
    id: 'lab-10-cyber',
    number: 10,
    title: 'Cybersecurity & AI Safety Lab',
    focus: 'Injection & Privacy Defense',
    sandboxMode: 'security_audit',
    description: 'Harden applications against prompt injection, XSS, path traversal, and privilege escalation.',
    assignmentTitle: 'Defend Untrusted Student Input',
    assignmentPrompt: 'Identify every security control needed before displaying user-submitted lab notes.',
    starterTemplate: 'CONTROL_1: Never execute submitted code inside server eval() or shell.\nCONTROL_2: Render HTML previews strictly inside sandbox="allow-scripts" iframe.\nCONTROL_3: Enforce Bearer RBAC on all review & approval routes.'
  },
  {
    id: 'lab-11-cloud',
    number: 11,
    title: 'Cloud & UADC Compute Lab',
    focus: 'Distributed Edge Orchestration',
    sandboxMode: 'agent_flow',
    description: 'Schedule workloads across renewable-powered edge clusters with thermal caps and node health verification.',
    assignmentTitle: 'Thermal-Aware Batch Scheduler',
    assignmentPrompt: 'Specify scheduling rules that pause mobile/edge nodes above 42°C and verify checksum receipts.',
    starterTemplate: 'NODE_POLICY:\n  maxTempC: 42\n  requireCharging: true\n  verifySha256Receipt: true'
  },
  {
    id: 'lab-12-africa-nlp',
    number: 12,
    title: 'African Language & Localization Lab',
    focus: 'Yoruba, Hausa, Igbo, Swahili & French',
    sandboxMode: 'prompt_architect',
    description: 'Craft tone-accurate diacritics, idioms, and domain glossaries for African multilingual applications.',
    assignmentTitle: 'Bilingual Health FAQ Glossary',
    assignmentPrompt: 'Structure a glossary mapping clear English medical hygiene terms into verified Yoruba, Hausa, Igbo, or Swahili phrases.',
    starterTemplate: 'TERM: Clean Drinking Water\nYORUBA: Omi mimu ti o mo\nHAUSA: Ruwan sha mai tsafta\nIGBO: Mmiri oñụñụ dị ọcha\nSWAHILI: Maji safi ya kunywa'
  },
  {
    id: 'lab-13-launch',
    number: 13,
    title: 'Youth Product Launch Lab',
    focus: 'Open Licensing & Pilot Packaging',
    sandboxMode: 'html_js_sandbox',
    description: 'Assemble transparent product cards highlighting honest prototype stage, known limitations, and target users.',
    assignmentTitle: 'Honest Prototype Showcase Card',
    assignmentPrompt: 'Build a showcase card clearly stating problem, target users, and verified prototype limitations.',
    starterTemplate: `<div style="font-family:system-ui;background:#0f172a;color:#fff;padding:18px;border-radius:12px;border:1px solid #334155;">\n  <div style="font-size:11px;color:#ffd700;text-transform:uppercase;">Stage: Early Tested Prototype</div>\n  <h3 style="margin:6px 0;">Rural Cold-Chain Alert Sensor</h3>\n  <p style="font-size:13px;color:#cbd5e1;">Alerts clinic coordinators when vaccine cooler temps drift above 8°C.</p>\n</div>`
  },
  {
    id: 'lab-14-children-safe',
    number: 14,
    title: "Children's Safe AI Discovery Sandbox",
    focus: 'Guardian-Supervised Creative Logic (Ages 6–17)',
    sandboxMode: 'children_safe_blocks',
    description: 'An age-appropriate creative logic and story-builder lab with strict content boundaries, zero ads, zero external links, and zero financial features.',
    assignmentTitle: 'Design a Friendly Classroom Helper Robot Story',
    assignmentPrompt: 'Describe step-by-step rules for a friendly library helper robot that helps students find science books politely.',
    starterTemplate: 'ROBOT_NAME: SunnyBook\nRULE_1: Say hello politely to every student.\nRULE_2: Ask which science topic they want to explore.\nRULE_3: Suggest 2 age-appropriate library books.\nSAFETY_RULE: Never ask for a phone number or home address.',
    safeguardingNote: 'Protected Minor Environment: Guardian consent verified · No messaging · No public profile · Zero monetary or token incentives.'
  }
];

export const AI_PROGRAMME_AGENTS: Array<{
  id: string;
  name: string;
  department: string;
  scope: string;
  approvalGate: string;
}> = [
  { id: 'agent-01', name: 'Admissions Screening Advisor', department: 'Admissions', scope: 'Summarizes application completeness & flags age-routing checks.', approvalGate: 'Coordinator or Director decision required' },
  { id: 'agent-02', name: 'Curriculum Progress Coach', department: 'Academy & University', scope: 'Suggests tailored study milestones per track A–I.', approvalGate: 'Advisory study guidance only' },
  { id: 'agent-03', name: 'Lab Sandbox Tutor', department: '14 AI Labs', scope: 'Explains concepts & gives hints without completing graded work.', approvalGate: 'Safe client sandbox + AI Tutor endpoint' },
  { id: 'agent-04', name: 'Portfolio Readiness Reviewer', department: 'Projects', scope: 'Critiques problem fit, architecture & prototype honesty.', approvalGate: 'Human mentor sign-off required' },
  { id: 'agent-05', name: 'Safeguarding Compliance Monitor', department: 'Children Discovery', scope: 'Audits minor isolation, consent & incident escalations.', approvalGate: 'Safeguarding Officer mandatory review' },
  { id: 'agent-06', name: 'Cohort Attendance Analyst', department: 'Operations', scope: 'Highlights drop-off risks & timezone schedule conflicts.', approvalGate: 'State/Regional Coordinator action' },
  { id: 'agent-07', name: 'Credential Verification Auditor', department: 'Certification', scope: 'Checks completion evidence before certificate issuance.', approvalGate: 'Admin/Coordinator issuance required' },
  { id: 'agent-08', name: 'Scholarship Equity Advisor', department: 'Scholarships', scope: 'Reviews need statements & regional seat balance.', approvalGate: 'Committee approval required' },
  { id: 'agent-09', name: 'Budget & Expenditure Auditor', department: 'Finance', scope: 'Separates proposed/pledged vs confirmed/received funds.', approvalGate: 'Admin financial sign-off required' },
  { id: 'agent-10', name: 'Partnership Matchmaker', department: 'Institutional CRM', scope: 'Maps university, NGO, and corporate partner fit.', approvalGate: 'Explicit partner status confirmation' },
  { id: 'agent-11', name: 'Workforce Placement Advisor', department: 'Talent Exchange', scope: 'Matches consenting adult graduates to open briefs.', approvalGate: 'Explicit adult consent; minors excluded' },
  { id: 'agent-12', name: 'Executive Command Summarizer', department: 'Global Command', scope: 'Generates verified narrative reports across all 4 programmes.', approvalGate: 'Strictly grounded in live DB counts' }
];

export const NIGERIA_GEOPOLITICAL_ZONES = [
  { zone: 'North-Central', states: ['FCT Abuja', 'Benue', 'Kogi', 'Kwara', 'Nasarawa', 'Niger', 'Plateau'] },
  { zone: 'North-East', states: ['Adamawa', 'Bauchi', 'Borno', 'Gombe', 'Taraba', 'Yobe'] },
  { zone: 'North-West', states: ['Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Sokoto', 'Zamfara'] },
  { zone: 'South-East', states: ['Abia', 'Anambra', 'Ebonyi', 'Enugu', 'Imo'] },
  { zone: 'South-South', states: ['Akwa Ibom', 'Bayelsa', 'Cross River', 'Delta', 'Edo', 'Rivers'] },
  { zone: 'South-West', states: ['Ekiti', 'Lagos', 'Ogun', 'Ondo', 'Osun', 'Oyo'] }
];

export const AFRICA_INDUSTRY_DOMAINS = [
  { id: 'agri', name: 'Agriculture & Food Security', challenge: 'Crop disease detection, weather advisory & cold-chain monitoring' },
  { id: 'edu', name: 'Education & Multilingual Learning', challenge: 'Offline/low-bandwidth study tutors in local African languages' },
  { id: 'health', name: 'Healthcare Support Systems', challenge: 'Rural clinic scheduling, pharmacy stock & triage routing helpers' },
  { id: 'energy', name: 'Clean Energy & Microgrids', challenge: 'Solar battery forecasting & community billing transparency' },
  { id: 'finance', name: 'Financial Inclusion & Cooperatives', challenge: 'Transparent micro-savings books & fraud pattern alerts' },
  { id: 'mfg', name: 'Manufacturing & Craft Supply Chains', challenge: 'Quality inspection & SME inventory forecasting' },
  { id: 'gov', name: 'Civic Transparency & Public Service', challenge: 'Accessible citizen service portals & document verification' }
];
