export type GdixAssetCategory =
  | 'African Market Research'
  | 'Economic Intelligence'
  | 'Industry Reports'
  | 'Geographic Information'
  | 'Business Research'
  | 'Education Intelligence'
  | 'Technology Research'
  | 'Blockchain & Web3 Research'
  | 'AI Research'
  | 'Innovation & Startup Intelligence'
  | 'Skills & Workforce Research'
  | 'Licensed Training Datasets'
  | 'Aggregated Educational Analytics'
  | 'Regulatory & Policy Information';

export type GdixDataClassification =
  | 'public_catalog'
  | 'licensed_commercial'
  | 'restricted_internal'
  | 'pii_blocked';

export type GdixRightsStatus =
  | 'pending_review'
  | 'verified_eligible'
  | 'blocked_unclear_rights'
  | 'blocked_pii_risk'
  | 'revoked';

export type GdixPrivacyTransform =
  | 'curriculum_public'
  | 'aggregated_deidentified'
  | 'synthetic_documented'
  | 'licensed_corpus';

export type GdixExportFormat = 'CSV' | 'JSON' | 'XLSX' | 'PARQUET' | 'PDF' | 'API';

export type GdixLicenseModel =
  | 'single_use'
  | 'non_exclusive_commercial'
  | 'subscription'
  | 'api_usage_plan'
  | 'enterprise'
  | 'custom_research'
  | 'approved_exclusive';

export type GdixDerivedProductType =
  | 'investor_intelligence_report'
  | 'regional_market_comparison'
  | 'sector_report'
  | 'market_entry_research'
  | 'opportunity_dashboard'
  | 'api_feed_product'
  | 'ai_training_corpus'
  | 'amin_country_brief'
  | 'subscription_edition';

export type GdixBuyerLegionId =
  | 'data-demand-hunters'
  | 'enterprise-buyer-intel'
  | 'buyer-intent-radar'
  | 'data-matching-legion';

export interface GdixAssetVersionEntry {
  version: string;
  changedBy: string;
  summary: string;
  checksumSha256: string;
  createdAt: string;
}

export interface GdixDataAsset {
  id: string;
  title: string;
  category: GdixAssetCategory;
  sourceSystem:
    | 'baa_academy'
    | 'baa_future_tech'
    | 'baa_expoverse'
    | 'baa_amin'
    | 'baa_ai_training'
    | 'baa_ai_tv'
    | 'baa_datacenter'
    | 'owner_curated';
  originalSource: string;
  ownership: string;
  collectionMethod: string;
  licenceName: string;
  permittedPurposes: string[];
  restrictions: string[];
  consentStatus: 'not_required_non_pii' | 'institutional_licensed' | 'explicit_consented' | 'missing_blocked';
  geographicRestrictions: string;
  retentionDays: number;
  retentionExpiresAt: string;
  classification: GdixDataClassification;
  rightsVerificationStatus: GdixRightsStatus;
  rightsBlockReason: string;
  privacyTransform: GdixPrivacyTransform;
  lastVerifiedAt: string | null;
  qualityScore: number;
  completenessScore: number;
  freshnessIso: string;
  recordCount: number;
  fieldsSchema: string[];
  samplePayload: Record<string, unknown>[];
  version: string;
  versionHistory: GdixAssetVersionEntry[];
  provenanceHashSha256: string;
  createdAt: string;
  updatedAt: string;
}

export interface GdixRefineryRun {
  id: string;
  assetId: string;
  assetTitle: string;
  recordsScanned: number;
  duplicatesRemoved: number;
  missingValuesDetected: number;
  validationIssues: string[];
  accuracyScore: number;
  completenessScore: number;
  qualityScore: number;
  standardizedFormats: GdixExportFormat[];
  provenanceManifestSha256: string;
  executedBy: string;
  createdAt: string;
}

export interface GdixValuationBreakdown {
  qualityScore: number;
  uniquenessScore: number;
  completenessScore: number;
  accuracyScore: number;
  freshnessScore: number;
  updateFrequencyScore: number;
  commercialDemandScore: number;
  rightsScopeScore: number;
  exclusivityMultiplier: number;
  deliveryCostUsd: number;
  comparableBenchmarkUsd: number;
  proposedSingleUseUsd: number;
  proposedNonExclusiveUsd: number;
  proposedSubscriptionMonthlyUsd: number;
  proposedEnterpriseAnnualUsd: number;
  proposedExclusiveUsd: number;
  valuationNote: string;
  computedAt: string;
}

export interface GdixCommercialProduct {
  id: string;
  sourceAssetId: string;
  slug: string;
  title: string;
  productType: GdixDerivedProductType;
  category: GdixAssetCategory;
  summary: string;
  methodology: string;
  inheritedLicence: string;
  inheritedRestrictions: string[];
  modelTrainingPermitted: boolean;
  redistributionBlocked: boolean;
  supportedFormats: GdixExportFormat[];
  licenseModel: GdixLicenseModel;
  priceUsd: number;
  priceNgn: number;
  valuation: GdixValuationBreakdown;
  marketplaceSection: 'enterprise_research' | 'amin_africa' | 'ai_training' | 'subscriptions';
  isPublished: boolean;
  ownerApprovedForSale: boolean;
  licencesIssuedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface GdixResearchCommission {
  id: string;
  requesterName: string;
  requesterOrg: string;
  requesterEmail: string;
  researchPrompt: string;
  targetCountries: string[];
  targetSectors: string[];
  deliveryFormat: GdixExportFormat;
  status:
    | 'requested'
    | 'scoping'
    | 'agents_assembled'
    | 'quoted_pending_approval'
    | 'paid_approved'
    | 'delivered'
    | 'cancelled';
  assembledLegions: string[];
  quotedUsd: number;
  quotedNgn: number;
  invoiceId: string | null;
  methodologyNote: string;
  limitationsNote: string;
  sourceCitations: string[];
  findingsMarkdown: string;
  verifiedVsProjectionNote: string;
  researchDateIso: string;
  createdAt: string;
  updatedAt: string;
}

export interface GdixSubscriptionPlan {
  id: string;
  slug: string;
  name: string;
  cadence: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  category: GdixAssetCategory;
  description: string;
  priceUsd: number;
  priceNgn: number;
  monthlyApiCallQuota: number;
  includedProductIds: string[];
  active: boolean;
  createdAt: string;
}

export interface GdixCustomerSubscription {
  id: string;
  planId: string;
  planName: string;
  customerOrg: string;
  customerEmail: string;
  cadence: GdixSubscriptionPlan['cadence'];
  status: 'pending_payment' | 'active' | 'past_due' | 'paused' | 'cancelled';
  apiCallsUsed: number;
  apiCallsLimit: number;
  nextRenewalAt: string;
  invoiceId: string | null;
  licenceReceiptHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface GdixBuyerLegionStatus {
  id: GdixBuyerLegionId;
  codeName: string;
  title: string;
  mandate: string;
  paused: boolean;
  approvalRequirement: string;
  lastRunAt: string | null;
  tasksCompleted: number;
  tasksFailed: number;
  trackedApiCostUsd: number;
  updatedAt: string;
}

export interface GdixBuyerOpportunity {
  id: string;
  organizationName: string;
  normalizedOrgKey: string;
  websiteUrl: string;
  country: string;
  region: string;
  industry: string;
  contactChannel: string;
  demandEvidenceSummary: string;
  sourceUrls: string[];
  intentSignalType:
    | 'rfp_research_procurement'
    | 'market_intel_expansion'
    | 'ai_training_data_need'
    | 'analytics_outsourcing'
    | 'owner_verified_buyer';
  matchedProductIds: string[];
  proposedLicenceModel: GdixLicenseModel;
  proposedQuoteUsd: number;
  pipelineStage:
    | 'DISCOVERED'
    | 'QUALIFIED'
    | 'QUOTATION_DRAFTED'
    | 'OWNER_APPROVED'
    | 'PROPOSAL_SENT'
    | 'NEGOTIATION'
    | 'CONTRACTED'
    | 'COLLECTED'
    | 'DECLINED';
  ownerApprovalStatus: 'pending_owner' | 'approved' | 'rejected';
  discoveredByLegion: GdixBuyerLegionId | 'owner';
  createdAt: string;
  updatedAt: string;
}

export interface GdixEnterpriseApiKeyRecord {
  id: string;
  tenantName: string;
  tenantEmail: string;
  keyPrefix: string;
  keyHashSha256: string;
  allowedProductIds: string[];
  rateLimitPerMin: number;
  monthlyQuota: number;
  callsUsedThisMonth: number;
  status: 'active' | 'suspended' | 'revoked' | 'expired';
  expiresAt: string;
  lastUsedAt: string | null;
  createdBy: string;
  createdAt: string;
}

export interface GdixApiUsageEntry {
  id: string;
  apiKeyId: string;
  tenantName: string;
  endpoint: string;
  productId: string | null;
  statusCode: number;
  formatReturned: string;
  createdAt: string;
}

export interface GdixInvoiceRecord {
  id: string;
  invoiceNumber: string;
  customerOrg: string;
  customerEmail: string;
  itemType: 'product_licence' | 'subscription' | 'custom_research' | 'api_usage';
  itemId: string;
  itemTitle: string;
  licenceModel: GdixLicenseModel;
  subtotalUsd: number;
  taxUsd: number;
  royaltyShareUsd: number;
  commissionUsd: number;
  totalUsd: number;
  totalNgn: number;
  currency: 'USD' | 'NGN';
  paymentProvider: 'paystack' | 'bank_settlement' | 'pending';
  paymentReference: string;
  revenueStage: 'projected' | 'contracted' | 'invoiced' | 'collected' | 'refunded';
  licenceReceiptSha256: string;
  issuedAt: string;
  paidAt: string | null;
}

export interface GdixAuditEntry {
  id: string;
  actor: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface GdixEconomicOverview {
  assets: GdixDataAsset[];
  products: GdixCommercialProduct[];
  refineryRuns: GdixRefineryRun[];
  commissions: GdixResearchCommission[];
  subscriptionPlans: GdixSubscriptionPlan[];
  customerSubscriptions: GdixCustomerSubscription[];
  buyerLegions: GdixBuyerLegionStatus[];
  buyerOpportunities: GdixBuyerOpportunity[];
  apiKeys: GdixEnterpriseApiKeyRecord[];
  apiUsageLogs: GdixApiUsageEntry[];
  invoices: GdixInvoiceRecord[];
  auditLogs: GdixAuditEntry[];
  metrics: {
    totalDataAssets: number;
    verifiedCommercialAssets: number;
    awaitingRightsVerification: number;
    blockedAssets: number;
    productsAvailable: number;
    productsLicensedTotal: number;
    activeEnterpriseCustomers: number;
    buyerOpportunitiesCount: number;
    proposalsIssued: number;
    contractsSecured: number;
    dataApiSubscribers: number;
    monthlyRecurringRevenueUsd: number;
    projectedRevenueUsd: number;
    contractedRevenueUsd: number;
    invoicedOutstandingUsd: number;
    actualCollectedRevenueUsd: number;
    actualCollectedRevenueNgn: number;
    totalApiCallsLogged: number;
    subscriptionRenewalsActive: number;
    customerRetentionPercent: number | null;
    averageAssetQualityScore: number;
    regionalBuyerDistribution: Array<{ region: string; count: number }>;
    topSellingProducts: Array<{ productId: string; title: string; licencesIssued: number }>;
    activeDataAgentsCount: number;
  };
  capabilities: {
    geminiConfigured: boolean;
    paystackConfigured: boolean;
    aegisConnected: boolean;
  };
}
