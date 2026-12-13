import type {
  GdixAssetCategory,
  GdixBuyerLegionId,
  GdixSubscriptionPlan
} from '../types/gdix';

export const GDIX_TITLE = 'BAA G-DIX — GLOBAL DATA & INTELLIGENCE EXCHANGE';
export const GDIX_TAGLINE = 'DISCOVER KNOWLEDGE. REFINE INTELLIGENCE. LICENSE VALUE. CONNECT THE WORLD.';

export const GDIX_ASSET_CATEGORIES: GdixAssetCategory[] = [
  'African Market Research',
  'Economic Intelligence',
  'Industry Reports',
  'Geographic Information',
  'Business Research',
  'Education Intelligence',
  'Technology Research',
  'Blockchain & Web3 Research',
  'AI Research',
  'Innovation & Startup Intelligence',
  'Skills & Workforce Research',
  'Licensed Training Datasets',
  'Aggregated Educational Analytics',
  'Regulatory & Policy Information'
];

export const BUYER_HUNTER_LEGIONS_SEED: Array<{
  id: GdixBuyerLegionId;
  codeName: string;
  title: string;
  mandate: string;
  approvalRequirement: string;
}> = [
  {
    id: 'data-demand-hunters',
    codeName: 'DATA DEMAND HUNTERS',
    title: 'Global Research & Dataset Demand Discovery Legion',
    mandate:
      'Discover companies, development bodies, financial groups, and research labs publishing RFPs or verified demand for market intelligence, African research, or licensed AI datasets.',
    approvalRequirement: 'Never fabricate active buying intent without verifiable public source URLs or direct buyer request.'
  },
  {
    id: 'enterprise-buyer-intel',
    codeName: 'ENTERPRISE BUYER INTELLIGENCE',
    title: 'Authorized Buyer Procurement & Suitability Researcher',
    mandate:
      'Inspect public organizational websites (SSRF-guarded), procurement procedures, and authorized business contact channels with recorded source provenance.',
    approvalRequirement: 'Collect strictly public business contact channels; block personal/unverified scraping.'
  },
  {
    id: 'buyer-intent-radar',
    codeName: 'BUYER INTENT RADAR',
    title: 'Public Market Expansion & RFP Signal Monitor',
    mandate:
      'Analyze legitimate public expansion announcements, AI dataset RFPs, and research procurement tenders across Africa and global enterprise hubs.',
    approvalRequirement: 'Every signal must preserve original source citation and timestamp.'
  },
  {
    id: 'data-matching-legion',
    codeName: 'DATA MATCHING LEGION',
    title: 'Verified Asset-to-Buyer Licensing & Quotation Architect',
    mandate:
      'Match verified BAA G-DIX commercial products, AMIN briefings, and API plans to qualified buyers and generate Owner-gated commercial quotations.',
    approvalRequirement: 'Binding contracts, material discounts, external email sends, and data transfers require Owner approval.'
  }
];

export const INITIAL_GDIX_SUBSCRIPTION_PLANS: Array<Omit<GdixSubscriptionPlan, 'createdAt'>> = [
  {
    id: 'sub-amin-monthly',
    slug: 'african-business-intelligence-monthly',
    name: 'African Business Intelligence Monthly (AMIN)',
    cadence: 'monthly',
    category: 'African Market Research',
    description: 'Monthly country & sector intelligence across Nigeria, Kenya, South Africa, Ghana, Egypt & Pan-African trade corridors.',
    priceUsd: 290,
    priceNgn: 450000,
    monthlyApiCallQuota: 2500,
    includedProductIds: [],
    active: true
  },
  {
    id: 'sub-ai-industry-weekly',
    slug: 'global-ai-industry-intelligence',
    name: 'Global AI Industry Intelligence',
    cadence: 'weekly',
    category: 'AI Research',
    description: 'Weekly verified benchmark telemetry, foundation-model curriculum adoption, and autonomous engineering enterprise research.',
    priceUsd: 420,
    priceNgn: 650000,
    monthlyApiCallQuota: 5000,
    includedProductIds: [],
    active: true
  },
  {
    id: 'sub-africa-startup-monthly',
    slug: 'african-startup-intelligence',
    name: 'African Startup & Innovation Intelligence',
    cadence: 'monthly',
    category: 'Innovation & Startup Intelligence',
    description: 'Verified startup ecosystem intelligence derived from EXPOVERSE city showcases, sector taxonomies, and university incubators.',
    priceUsd: 240,
    priceNgn: 375000,
    monthlyApiCallQuota: 2000,
    includedProductIds: [],
    active: true
  },
  {
    id: 'sub-emerging-tech-quarterly',
    slug: 'emerging-technology-reports',
    name: 'Emerging Technology & Deep-Tech Quarterly',
    cadence: 'quarterly',
    category: 'Technology Research',
    description: 'Quarterly cross-sector assessments covering AI compute, semiconductors, robotics, energy storage, and quantum engineering.',
    priceUsd: 680,
    priceNgn: 1050000,
    monthlyApiCallQuota: 10000,
    includedProductIds: [],
    active: true
  },
  {
    id: 'sub-education-market-monthly',
    slug: 'education-market-intelligence',
    name: 'Education & Workforce Market Intelligence',
    cadence: 'monthly',
    category: 'Education Intelligence',
    description: 'Aggregated non-PII curriculum adoption metrics, future-skills taxonomy demand, and technical credentialing trends.',
    priceUsd: 190,
    priceNgn: 295000,
    monthlyApiCallQuota: 2000,
    includedProductIds: [],
    active: true
  },
  {
    id: 'sub-blockchain-monthly',
    slug: 'blockchain-ecosystem-intelligence',
    name: 'Blockchain, Web3 & Digital Assets Intelligence',
    cadence: 'monthly',
    category: 'Blockchain & Web3 Research',
    description: 'Verified Web3 infrastructure research, tokenization regulatory frameworks, and enterprise ledger deployment analytics.',
    priceUsd: 310,
    priceNgn: 480000,
    monthlyApiCallQuota: 3000,
    includedProductIds: [],
    active: true
  },
  {
    id: 'sub-intl-investment-daily',
    slug: 'international-investment-intelligence',
    name: 'International Investment & Infrastructure Intelligence',
    cadence: 'daily',
    category: 'Economic Intelligence',
    description: 'Enterprise investment briefs tracking clean power, data centres, African industrial transformation, and capital corridors.',
    priceUsd: 590,
    priceNgn: 920000,
    monthlyApiCallQuota: 15000,
    includedProductIds: [],
    active: true
  }
];
