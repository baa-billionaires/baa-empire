export type GlobalRegionName =
  | 'Africa'
  | 'North America'
  | 'South America'
  | 'Europe'
  | 'Asia'
  | 'Middle East'
  | 'Oceania'
  | 'Other International';

export type DiscoveryDomainCode =
  | 'A_COMPUTE'
  | 'B_BUSINESS'
  | 'C_EDUCATION'
  | 'D_HEALTHCARE'
  | 'E_AGRICULTURE'
  | 'F_FINTECH'
  | 'G_ENERGY'
  | 'H_MANUFACTURING'
  | 'I_LOGISTICS'
  | 'J_CLIMATE'
  | 'K_GOVERNMENT'
  | 'L_CYBERSECURITY'
  | 'M_ROBOTICS'
  | 'N_EMPLOYMENT'
  | 'O_SCIENCE';

export type FindingClassification =
  | 'verified_finding'
  | 'ai_hypothesis'
  | 'estimate'
  | 'customer_submitted';

export type ConfidenceLevel = 'high' | 'medium' | 'exploratory';

export interface GlobalNeedDiscovery {
  id: string;
  region: GlobalRegionName;
  country: string;
  domainCode: DiscoveryDomainCode;
  domainLabel: string;
  problemTitle: string;
  summary: string;
  proposedSolutionDirection: string;
  sourceName: string;
  sourceUrl?: string;
  researchDate: string;
  confidenceLevel: ConfidenceLevel;
  findingClass: FindingClassification;
  evidenceRecord: string;
  infrastructureGaps: string[];
  targetCustomerSegments: string[];
  activeProposalsCount: number;
  qualifiedBuyersCount: number;
  confirmedCustomersCount: number;
  assignedAgentId: string;
  linkedProjectId?: string;
}

export type ResearchAgentId =
  | 'world_scout'
  | 'market_intel'
  | 'country_intel'
  | 'industry_intel'
  | 'problem_analyst'
  | 'research_scientist'
  | 'inventor'
  | 'solution_architect'
  | 'product_builder'
  | 'quality_assurance'
  | 'commercial_strategist'
  | 'global_sales'
  | 'impact_analyst';

export interface ResearchAgentProfile {
  id: ResearchAgentId;
  name: string;
  mandate: string;
  permissions: string[];
  autonomyMode: 'autonomous' | 'human_approval_required';
  status: 'active' | 'paused' | 'escalated';
  taskQueue: Array<{ id: string; title: string; priority: 'high' | 'normal'; createdAt: string }>;
  activeAssignments: string[];
  researchHistory: Array<{ timestamp: string; note: string; citation?: string }>;
  performanceMetrics: {
    tasksCompleted: number;
    citationsVerified: number;
    avgCycleMinutes: number;
  };
  auditRecords: Array<{ timestamp: string; actor: string; action: string }>;
  humanEscalated: boolean;
}

export interface AgentDelegationMessage {
  id: string;
  fromAgentId: ResearchAgentId;
  toAgentId: ResearchAgentId;
  subject: string;
  payload: string;
  relatedDiscoveryId?: string;
  relatedProjectId?: string;
  timestamp: string;
  status: 'queued' | 'acknowledged' | 'completed';
}

export interface ComputeResourceAllocation {
  gpuType: string;
  gpuCount: number;
  vcpu: number;
  ramGb: number;
  storageTb: number;
  bandwidthGbps: number;
  aiModel: string;
  environmentType: string;
  estimatedMonthlyUsd: number;
  approvedBudgetUsd: number;
  actualSpendUsd: number;
  authorized: boolean;
  authorizedBy?: string;
  authorizedAt?: string;
}

export type SolutionDevelopmentStatus =
  | 'discovery'
  | 'designing'
  | 'prototype_unverified'
  | 'qa_testing'
  | 'approved_production';

export type CommercialReadinessStatus =
  | 'not_ready_prototype'
  | 'pending_qa'
  | 'pending_admin_approval'
  | 'approved_for_sale';

export interface SolutionFactoryProject {
  id: string;
  name: string;
  productCategory: string;
  region: GlobalRegionName;
  country: string;
  linkedDiscoveryId: string;
  description: string;
  problemSolved: string;
  intendedCustomers: string[];
  technicalSpecifications: string;
  stage: number; // 1..10
  developmentStatus: SolutionDevelopmentStatus;
  commercialReadiness: CommercialReadinessStatus;
  computeAllocation: ComputeResourceAllocation;
  testingResults: {
    functionalPassRate: string;
    latencyBenchmark: string;
    lastTestedAt: string;
  };
  securityAssessment: {
    status: 'pending' | 'passed' | 'remediation_needed';
    notes: string;
  };
  licensingInfo: string;
  ownerContributorRole: string;
  pricingUsd: number;
  subscriptionModel: string;
  createdAt: string;
  updatedAt: string;
}

export type MarketplaceCategory =
  | 'AI Applications'
  | 'Enterprise Software'
  | 'AI Agents'
  | 'AI APIs'
  | 'Licensed Datasets'
  | 'Research Products'
  | 'AI Models'
  | 'Computing Services'
  | 'GPU Capacity'
  | 'Industry Solutions'
  | 'Automation Systems'
  | 'Infrastructure Packages'
  | 'Government Solutions'
  | 'Educational Technology'
  | 'Environmental Technology';

export interface SolutionMarketplaceListing {
  id: string;
  projectId: string;
  productName: string;
  category: MarketplaceCategory;
  description: string;
  problemSolved: string;
  targetMarket: string;
  features: string[];
  previewNote: string;
  pricingUsd: number;
  subscriptionOptions: string[];
  licensingTerms: string;
  technicalRequirements: string;
  performanceEvidence: string;
  supportSla: string;
  availability: 'Available' | 'Pending Admin Verification';
  ownerDeveloper: string;
  baacoinAccepted: boolean;
  verifiedReviews: Array<{
    id: string;
    buyerOrg: string;
    rating: number;
    comment: string;
    txVerified: boolean;
    date: string;
  }>;
}

export interface GlobalBuyerProspect {
  id: string;
  organizationName: string;
  sector: string;
  region: GlobalRegionName;
  country: string;
  contactEmail: string;
  matchedListingId: string;
  qualificationStatus: 'discovered' | 'qualified' | 'proposal_drafted' | 'contract_pending' | 'confirmed_customer';
  estimatedDealUsd: number;
  notes: string;
}

export interface CommercialCommunication {
  id: string;
  direction: 'inbox' | 'outbox';
  prospectId?: string;
  recipientOrSender: string;
  subject: string;
  docType: 'proposal' | 'quotation' | 'contract_draft' | 'inquiry' | 'onboarding' | 'support';
  body: string;
  approvalStatus: 'received' | 'pending_human_approval' | 'dispatched' | 'integration_pending';
  deliveryNote: string;
  timestamp: string;
}

export interface FactoryTransactionRecord {
  id: string;
  listingId: string;
  productName: string;
  buyerOrg: string;
  revenueType: 'subscription' | 'licensing' | 'service';
  grossAmountUsd: number;
  developmentCostDeductionUsd: number;
  marketplaceCommissionUsd: number;
  operatingExpenseUsd: number;
  creatorShareUsd: number;
  computeContributorShareUsd: number;
  netPlatformMarginUsd: number;
  settlementRail: 'Paystack / Invoice' | 'BaaCoin EVM Escrow';
  txReference: string;
  timestamp: string;
}

export interface FactoryGovernanceSettings {
  allowAutonomousResearch: boolean;
  requireHumanApprovalForComms: boolean;
  requireHumanApprovalForMarketplace: boolean;
  requireHumanApprovalForComputeSpend: boolean;
  monthlyResearchBudgetUsd: number;
  monthlyDevelopmentBudgetUsd: number;
  maxProjectComputeBudgetUsd: number;
}

export interface FactoryIntegrationProbe {
  id: string;
  name: string;
  status: 'connected' | 'not_configured';
  detail: string;
  checkedAt: string;
}

export type LeadUrgencyLevel = 'urgent' | 'high' | 'normal';

export type LeadTriageStatus =
  | 'new_urgent'
  | 'in_review'
  | 'responded'
  | 'escalated'
  | 'archived';

export interface CuratedLead {
  id: string;
  senderName: string;
  organizationName: string;
  contactEmail: string;
  region: GlobalRegionName;
  country: string;
  sourceChannel:
    | 'Data Center GPU Portal'
    | 'Global Needs Discovery Intake'
    | 'ABAU University Portal'
    | 'Global Solutions Marketplace'
    | 'Partner Referral / WhatsApp';
  sourceDetail: string;
  subject: string;
  message: string;
  urgency: LeadUrgencyLevel;
  urgencyReason: string;
  needsUrgentAttention: boolean;
  status: LeadTriageStatus;
  linkedDiscoveryId?: string;
  linkedProjectId?: string;
  receivedAt: string;
  lastActionNote?: string;
}

export interface SolutionFactoryState {
  updatedAt: string;
  discoveries: GlobalNeedDiscovery[];
  agents: ResearchAgentProfile[];
  delegations: AgentDelegationMessage[];
  projects: SolutionFactoryProject[];
  marketplaceListings: SolutionMarketplaceListing[];
  prospects: GlobalBuyerProspect[];
  curatedLeads: CuratedLead[];
  communications: CommercialCommunication[];
  transactions: FactoryTransactionRecord[];
  governance: FactoryGovernanceSettings;
  assetMintBundles: Array<{
    id: string;
    title: string;
    sourceAssetIds: string[];
    licenseVerified: boolean;
    privacyChecked: boolean;
    provenanceHash: string;
    createdAt: string;
    status: string;
  }>;
  automationHealth: {
    lastSuccessfulRunAt: string;
    agentEngineStatus: 'operational' | 'degraded';
    deploymentReadiness: string;
    backendErrors: string[];
  };
}
