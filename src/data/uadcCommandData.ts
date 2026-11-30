export type UadcOwnershipCategoryId =
  | 'personal'
  | 'business'
  | 'institutional'
  | 'government'
  | 'sovereign';

export interface UadcOwnershipCategory {
  id: UadcOwnershipCategoryId;
  name: string;
  tagline: string;
  audience: string;
  baseSetupUsd: number;
  baseMonthlyUsd: number;
  defaultVcpu: number;
  defaultGpuCount: number;
  defaultRamGb: number;
  defaultStorageTb: number;
  defaultBandwidthGbps: number;
  recommendedEnergyMix: { solar: number; hydro: number; wind: number };
  subPackages: string[];
  governanceTier: string;
}

export const UADC_BRAND_PHILOSOPHY = {
  primary: 'DISCOVER NEEDS. BUILD SOLUTIONS. POWER THE WORLD.',
  secondary: 'BUILD ONCE. CONNECT GLOBALLY. COMPUTE INTELLIGENTLY. MULTIPLY INNOVATION.',
  statement: 'MILLIONS OF DEVICES. MILLIONS OF AI AGENTS. ONE AUTONOMOUS DIGITAL UNIVERSE.',
  mission:
    'Powered by Billionaires AI Academy & Africa Blockchain University — Pioneering Sovereign African AI, EVM Blockchain Infrastructure & Autonomous Wealth Creation.'
};

export const UADC_OWNERSHIP_CATEGORIES: UadcOwnershipCategory[] = [
  {
    id: 'personal',
    name: 'PERSONAL UADC',
    tagline: 'Solo Founder, Student & Developer Autonomous AI Node',
    audience: 'Individuals, developers, creators, independent entrepreneurs & BAA students',
    baseSetupUsd: 99,
    baseMonthlyUsd: 29,
    defaultVcpu: 16,
    defaultGpuCount: 1,
    defaultRamGb: 64,
    defaultStorageTb: 2,
    defaultBandwidthGbps: 2.5,
    recommendedEnergyMix: { solar: 65, hydro: 25, wind: 10 },
    subPackages: ['Edge Inference Pod', 'Personal Agent Swarm (3)', 'BaaCoin EVM Node'],
    governanceTier: 'Individual Consent & Self-Custody'
  },
  {
    id: 'business',
    name: 'BUSINESS UADC',
    tagline: 'Commercial AI Operations, SaaS & Agency Compute Cluster',
    audience: 'Startups, SMEs, digital agencies & technology companies',
    baseSetupUsd: 1490,
    baseMonthlyUsd: 490,
    defaultVcpu: 128,
    defaultGpuCount: 8,
    defaultRamGb: 512,
    defaultStorageTb: 24,
    defaultBandwidthGbps: 25,
    recommendedEnergyMix: { solar: 50, hydro: 40, wind: 10 },
    subPackages: ['API Auto-Scaler', 'Multi-Tenant CRM/RAG Hub', 'Automated Billing Ledger'],
    governanceTier: 'Commercial SLA + Human Approval Gate'
  },
  {
    id: 'institutional',
    name: 'INSTITUTIONAL UADC',
    tagline: 'Accredited University, Research Lab & Multi-Campus AI Grid',
    audience: 'Universities, polytechnics, research institutes, hospitals & training centres',
    baseSetupUsd: 9500,
    baseMonthlyUsd: 2400,
    defaultVcpu: 512,
    defaultGpuCount: 32,
    defaultRamGb: 2048,
    defaultStorageTb: 120,
    defaultBandwidthGbps: 100,
    recommendedEnergyMix: { solar: 40, hydro: 50, wind: 10 },
    subPackages: ['Campus Learning Twin Grid', 'Genomics & LLM Training Pod', 'Academic Credential EVM Registry'],
    governanceTier: 'Academic Ethics Board & RBAC'
  },
  {
    id: 'government',
    name: 'GOVERNMENT UADC',
    tagline: 'Public Infrastructure, Civic Intelligence & National Digital Backbone',
    audience: 'Ministries, state governments, municipal agencies & national digital programmes',
    baseSetupUsd: 48000,
    baseMonthlyUsd: 8900,
    defaultVcpu: 2048,
    defaultGpuCount: 128,
    defaultRamGb: 8192,
    defaultStorageTb: 640,
    defaultBandwidthGbps: 400,
    recommendedEnergyMix: { solar: 35, hydro: 55, wind: 10 },
    subPackages: ['Citizen Identity Verification Mesh', 'Smart Utility & Agri Telemetry', 'Zero-Trust Audit Vault'],
    governanceTier: 'Public Sector Audit & Dual-Signoff'
  },
  {
    id: 'sovereign',
    name: 'SOVEREIGN UADC',
    tagline: 'Continental Autonomous Supercluster & Regional Compute Exchange',
    audience: 'Regional economic blocs, sovereign digital funds & international consortia',
    baseSetupUsd: 185000,
    baseMonthlyUsd: 29000,
    defaultVcpu: 8192,
    defaultGpuCount: 512,
    defaultRamGb: 32768,
    defaultStorageTb: 2500,
    defaultBandwidthGbps: 1600,
    recommendedEnergyMix: { solar: 40, hydro: 45, wind: 15 },
    subPackages: ['Cross-Border Data Sovereignty Shield', 'Kainji Hydro Corridor Link', 'Continental AI Exchange Router'],
    governanceTier: 'Multi-Signature Sovereign Council'
  }
];

export interface GlobalRegionNeed {
  id: string;
  region: 'Africa' | 'North America' | 'South America' | 'Europe' | 'Asia' | 'Middle East' | 'Oceania';
  prioritySector: string;
  discoveredProblem: string;
  proposedUadcSolution: string;
  targetAudience: string;
  currentPipelineStage: number; // 1..10
  estimatedOpportunityBand: string;
  recommendedPackage: UadcOwnershipCategoryId;
}

export const TEN_STAGE_SOLUTION_PIPELINE = [
  { stage: 1, key: 'DISCOVER', title: 'Discover', desc: 'Scan regional digital bottlenecks & verified market demand signals' },
  { stage: 2, key: 'INVESTIGATE', title: 'Investigate', desc: 'Validate problem root cause, infrastructure gaps & regulatory fit' },
  { stage: 3, key: 'ANALYZE', title: 'Analyze', desc: 'Model compute requirements, energy mix & unit economics' },
  { stage: 4, key: 'INVENT', title: 'Invent', desc: 'Compose modular AI, API, dataset & hardware architecture' },
  { stage: 5, key: 'BUILD', title: 'Build', desc: 'Provision sandbox containers & train specialized agent workflows' },
  { stage: 6, key: 'TEST', title: 'Test', desc: 'Run security, bias, latency & fault-recovery verification gates' },
  { stage: 7, key: 'PACKAGE', title: 'Package', desc: 'Bundle documentation, SLA, pricing & EVM licensing terms' },
  { stage: 8, key: 'MARKET', title: 'Market', desc: 'Prepare compliant outreach briefs for human-approved release' },
  { stage: 9, key: 'SELL_DELIVER', title: 'Sell & Deliver', desc: 'Execute approved contract & provision dedicated UADC portal' },
  { stage: 10, key: 'LEARN_IMPROVE', title: 'Learn & Improve', desc: 'Feed post-deployment telemetry back into continuous upgrades' }
];

export const GLOBAL_REGIONAL_NEEDS: GlobalRegionNeed[] = [
  {
    id: 'need-africa-1',
    region: 'Africa',
    prioritySector: 'University AI Labs & Sovereign Compute',
    discoveredProblem: 'Universities pay high USD cloud bills while student devices sit idle offline.',
    proposedUadcSolution: 'Campus Institutional UADC combining Kainji Hydro GPU pods with consented student edge inference.',
    targetAudience: 'Pan-African Universities & National Research Ministries',
    currentPipelineStage: 7,
    estimatedOpportunityBand: 'High Demand • Pilot Ready',
    recommendedPackage: 'institutional'
  },
  {
    id: 'need-africa-2',
    region: 'Africa',
    prioritySector: 'Fintech Fraud & KYC Document Intelligence',
    discoveredProblem: 'Regional payment processors face high latency routing compliance inference overseas.',
    proposedUadcSolution: 'Local Business UADC low-latency inference cluster hosted in Lagos & Nairobi edge nodes.',
    targetAudience: 'Licensed Payment Processors & Digital Banks',
    currentPipelineStage: 8,
    estimatedOpportunityBand: 'High Demand • Commercial Blueprint',
    recommendedPackage: 'business'
  },
  {
    id: 'need-na-1',
    region: 'North America',
    prioritySector: 'Cost-Optimized Batch Fine-Tuning',
    discoveredProblem: 'Mid-market AI startups face GPU waitlists and surging power surcharges.',
    proposedUadcSolution: 'Hydro-powered remote training burst capacity via UADC Global Compute Exchange.',
    targetAudience: 'Seed/Series-A AI Application Studios',
    currentPipelineStage: 6,
    estimatedOpportunityBand: 'Validated • Exchange Listing',
    recommendedPackage: 'business'
  },
  {
    id: 'need-eu-1',
    region: 'Europe',
    prioritySector: 'Green-Certified Renewable Inference',
    discoveredProblem: 'ESG mandates require auditable low-carbon compute provenance.',
    proposedUadcSolution: '100% Hydro + Solar verified inference workloads with on-chain PUE audit proofs.',
    targetAudience: 'European Sustainability & Climate-Tech Teams',
    currentPipelineStage: 5,
    estimatedOpportunityBand: 'Moderate Demand • Audit Architecture',
    recommendedPackage: 'institutional'
  },
  {
    id: 'need-asia-1',
    region: 'Asia',
    prioritySector: 'Multilingual EdTech & Vocational Agents',
    discoveredProblem: 'Vocational academies need affordable offline-resilient AI tutors across 12+ languages.',
    proposedUadcSolution: 'Distributed Personal & Institutional UADC edge-cached tutoring appliances.',
    targetAudience: 'Vocational Training Networks & EdTech Publishers',
    currentPipelineStage: 4,
    estimatedOpportunityBand: 'Emerging • Prototype Stage',
    recommendedPackage: 'institutional'
  },
  {
    id: 'need-me-1',
    region: 'Middle East',
    prioritySector: 'Sovereign Arabic & Energy Grid Analytics',
    discoveredProblem: 'Industrial & energy ministries seek air-gapped sovereign AI orchestration.',
    proposedUadcSolution: 'Sovereign UADC private deployment with dual-key governance & solar telemetry.',
    targetAudience: 'Energy Ministries & Sovereign Innovation Authorities',
    currentPipelineStage: 5,
    estimatedOpportunityBand: 'Enterprise • RFP Architecture',
    recommendedPackage: 'sovereign'
  },
  {
    id: 'need-sa-1',
    region: 'South America',
    prioritySector: 'Precision Agriculture & Logistics Routing',
    discoveredProblem: 'Agri-cooperatives lack real-time satellite & climate inference near rural farms.',
    proposedUadcSolution: 'Solar-backed Business UADC micro-hubs for crop yield & supply-chain forecasting.',
    targetAudience: 'Agricultural Cooperatives & Logistics Operators',
    currentPipelineStage: 3,
    estimatedOpportunityBand: 'Research • Pilot Scoping',
    recommendedPackage: 'business'
  },
  {
    id: 'need-oc-1',
    region: 'Oceania',
    prioritySector: 'Remote Telehealth & Maritime Telemetry',
    discoveredProblem: 'Island & remote clinics experience fragile satellite links to centralized clouds.',
    proposedUadcSolution: 'Edge-first Self-Healing UADC medical triage & maritime sensor inference pod.',
    targetAudience: 'Regional Health Networks & Maritime Agencies',
    currentPipelineStage: 4,
    estimatedOpportunityBand: 'Scoped • Resilience Testing',
    recommendedPackage: 'government'
  }
];

export interface AgentColonySpec {
  id: string;
  name: string;
  domain: string;
  mission: string;
  permissionBoundary: string;
  defaultActive: boolean;
  sampleTask: string;
  sampleLog: string;
}

export const NINETEEN_AGENT_COLONIES: AgentColonySpec[] = [
  { id: 'c01', name: 'UADC ARCHITECT', domain: 'Infrastructure Design', mission: 'Translates customer goals into CPU, GPU, RAM, storage & energy blueprints.', permissionBoundary: 'Requires Human Approval for capital quotes > $1,000', defaultActive: true, sampleTask: 'Sizing 32-GPU Institutional Research Cluster blueprint', sampleLog: 'Verified PUE 1.09 constraint and generated sub-package BOM.' },
  { id: 'c02', name: 'UADC DISCOVERY', domain: 'Global Needs Radar', mission: 'Continuously scans 7 global regions for verified compute & digital service gaps.', permissionBoundary: 'Read-only public market intelligence', defaultActive: true, sampleTask: 'Scanning West African university compute shortfalls', sampleLog: 'Indexed 14 public tenders and demand indicators.' },
  { id: 'c03', name: 'UADC ASSEMBLER', domain: 'Resource Orchestration', mission: 'Coordinates consented smartphones, laptops, GPUs & renewable clusters.', permissionBoundary: 'Strict device-owner opt-in & pause-anytime lock', defaultActive: true, sampleTask: 'Balancing consented idle nodes across Lagos & Abuja zones', sampleLog: '12 nodes paused cleanly per owner schedule; 0 dropped jobs.' },
  { id: 'c04', name: 'UADC BUILDER', domain: 'Container & Stack Provisioning', mission: 'Builds isolated microservices, model weights & branded UADC portals.', permissionBoundary: 'Sandboxed staging until security check passes', defaultActive: true, sampleTask: 'Compiling dedicated Institutional portal template', sampleLog: 'Staged clean tenant workspace with RBAC isolation.' },
  { id: 'c05', name: 'UADC GUARDIAN', domain: 'Zero-Trust Security', mission: 'Enforces encryption, key isolation, rate limits & anomaly quarantine.', permissionBoundary: 'Automated quarantine; admin sign-off for unban', defaultActive: true, sampleTask: 'Auditing API token scopes and TLS termination', sampleLog: 'Zero unauthorized egress attempts in current audit window.' },
  { id: 'c06', name: 'UADC HEALER', domain: 'Enzymic Self-Healing', mission: 'Detects node thermal spikes or packet loss and migrates workloads in <1s.', permissionBoundary: 'Autonomous failover within pre-approved reserve pool', defaultActive: true, sampleTask: 'Monitoring thermal & heartbeat telemetry across racks', sampleLog: 'Simulated node-07 failover completed cleanly in 0.8s.' },
  { id: 'c07', name: 'UADC ENERGY', domain: 'Renewable Grid Optimizer', mission: 'Routes heavy batch jobs toward surplus Hydro, Solar & Wind windows.', permissionBoundary: 'Bounded by SLA latency targets', defaultActive: true, sampleTask: 'Shifting LLM batch fine-tune to Kainji off-peak hydro surplus', sampleLog: 'Estimated power cost delta: -38% vs grid peak.' },
  { id: 'c08', name: 'UADC ASSETMINT', domain: 'Digital Asset Refinery', mission: 'Audits, mixes and packages authorized datasets, models & idle compute.', permissionBoundary: 'Mandatory license & ownership verification before listing', defaultActive: true, sampleTask: 'Verifying Apache-2.0 & commercial provenance for Asset Bundle #14', sampleLog: 'Provenance hash recorded; awaiting creator publish click.' },
  { id: 'c09', name: 'UADC EXCHANGE', domain: 'Global Compute Marketplace', mission: 'Matches verified buyers with transparent GPU, API & dataset packages.', permissionBoundary: 'Escrow & human approval required for binding SLA', defaultActive: true, sampleTask: 'Benchmarking 8x H100 burst offers across regional nodes', sampleLog: 'Updated transparent price-per-hour index table.' },
  { id: 'c10', name: 'UADC GROWTH', domain: 'Demand & Funnel Engine', mission: 'Designs educational & enterprise acquisition assets across approved channels.', permissionBoundary: 'No outbound mass send without human campaign approval', defaultActive: false, sampleTask: 'Drafting University AI Lab onboarding brief', sampleLog: 'Draft ready in pending approval queue.' },
  { id: 'c11', name: 'UADC AUDITOR', domain: 'Financial & Telemetry Ledger', mission: 'Separates gross inflows, power/compute costs, contributor splits & net balance.', permissionBoundary: 'Immutable append-only audit trail', defaultActive: true, sampleTask: 'Reconciling demo vs. verified node ledger partitions', sampleLog: 'Zero unlabelled demonstration metrics permitted.' },
  { id: 'c12', name: 'UADC NEGOTIATOR', domain: 'Enterprise Proposal Desk', mission: 'Prepares tailored RFP responses, SLA tiers & term-sheet comparisons.', permissionBoundary: 'Human executive signature mandatory before send', defaultActive: false, sampleTask: 'Preparing Ministry digital sovereignty proposal draft', sampleLog: 'Saved draft v2 for executive review.' },
  { id: 'c13', name: 'UADC RESEARCH', domain: 'Applied AI & Systems R&D', mission: 'Evaluates quantization, sparsity & edge-compression breakthroughs.', permissionBoundary: 'Internal benchmark sandboxes only', defaultActive: true, sampleTask: 'Testing 4-bit quantized African language model throughput', sampleLog: 'Latency improved by 34% on 8GB consumer GPUs.' },
  { id: 'c14', name: 'UADC INNOVATOR', domain: 'Product Synthesis Lab', mission: 'Combines solved regional blueprints into repeatable commercial modules.', permissionBoundary: 'Requires Architecture + Security sign-off', defaultActive: true, sampleTask: 'Packaging Agri-Vision + Solar Micro-Hub starter kit', sampleLog: 'Blueprint submitted to Stage 7 Packaging queue.' },
  { id: 'c15', name: 'UADC REGENERATOR', domain: 'Enzymic Capacity Scaling', mission: 'Auto-allocates approved standby nodes when sustained load > 78%.', permissionBoundary: 'Hard-capped by human-approved budget ceiling', defaultActive: true, sampleTask: 'Tracking utilization headroom across active pools', sampleLog: 'Utilization at 64%; reproduction scale-out on standby.' },
  { id: 'c16', name: 'UADC MARKET INTELLIGENCE', domain: 'Pricing & Competitor Radar', mission: 'Compares regional cloud latency, GPU pricing & underserved verticals.', permissionBoundary: 'Public benchmark aggregation only', defaultActive: true, sampleTask: 'Tracking H100 & edge inference pricing parity', sampleLog: 'Updated regional cloud comparison benchmark matrix.' },
  { id: 'c17', name: 'UADC SOLUTION FACTORY', domain: '10-Stage Delivery Pipeline', mission: 'Moves approved inventions smoothly from prototype to packaged product.', permissionBoundary: 'Stage-gate checklist enforcement', defaultActive: true, sampleTask: 'Advancing KYC Latency Reducer from Build to Test', sampleLog: 'Stage 6 automated test suite passed 42/42 assertions.' },
  { id: 'c18', name: 'UADC GLOBAL SALES', domain: 'Partner & Channel Desk', mission: 'Equips regional resellers & alumni founders with approved sales kits.', permissionBoundary: 'Human approval for discounts & institutional terms', defaultActive: false, sampleTask: 'Assigning inbound institutional inquiry to partner desk', sampleLog: 'Waiting on admin review before scheduling briefing.' },
  { id: 'c19', name: 'UADC IMPACT INTELLIGENCE', domain: 'ESG & African Sovereignty Metrics', mission: 'Measures renewable % share, local talent capacity & student compute grants.', permissionBoundary: 'Verified attribution standards only', defaultActive: true, sampleTask: 'Computing clean hydro/solar share across student grants', sampleLog: 'Report flagged clearly with Demonstration vs. Verified tags.' }
];

export interface AssetMintItem {
  id: string;
  name: string;
  type: 'Compute Pool' | 'Licensed Model' | 'Clean Dataset' | 'Micro-API';
  provenance: string;
  license: string;
  monthlyUnitValueUsd: number;
  energyProfile: string;
  verifiedOwner: boolean;
}

export const INITIAL_ASSETMINT_INVENTORY: AssetMintItem[] = [
  { id: 'am-1', name: 'Kainji Hydro Batch GPU Slice (4x H100)', type: 'Compute Pool', provenance: 'UADC Kainji Corridor #04', license: 'Commercial SLA', monthlyUnitValueUsd: 680, energyProfile: '100% Hydro', verifiedOwner: true },
  { id: 'am-2', name: 'AfriSpeech Multilingual ASR Weights v2', type: 'Licensed Model', provenance: 'ABAU Open Speech Lab', license: 'Apache-2.0 Commercial', monthlyUnitValueUsd: 190, energyProfile: 'Edge Optimized', verifiedOwner: true },
  { id: 'am-3', name: 'Consented Lagos Edge Inference Ring (120 Devices)', type: 'Compute Pool', provenance: 'UDWN Opt-In Registry', license: '70/30 Contributor Split', monthlyUnitValueUsd: 340, energyProfile: 'Solar + Battery', verifiedOwner: true },
  { id: 'am-4', name: 'Nigerian Agri-Soil Spectral Dataset', type: 'Clean Dataset', provenance: 'Open Agri Consortium', license: 'CC-BY-4.0 Verified', monthlyUnitValueUsd: 150, energyProfile: 'Low I/O Archive', verifiedOwner: true },
  { id: 'am-5', name: 'EVM Invoice & Certificate Verifier API', type: 'Micro-API', provenance: 'Code Vein V13 Foundry', license: 'MIT Commercial', monthlyUnitValueUsd: 120, energyProfile: 'Ultra-Low Power', verifiedOwner: true }
];

export interface ExchangeListing {
  id: string;
  title: string;
  provider: string;
  category: 'GPU Compute' | 'AI Inference' | 'Micro-API Solutions' | 'Renewable Edge Pods';
  specs: string;
  renewableShare: string;
  hourlyOrMonthlyPrice: string;
  region: string;
  status: 'Verified Sandbox' | 'User Minted';
}

export const INITIAL_EXCHANGE_LISTINGS: ExchangeListing[] = [
  { id: 'ex-1', title: 'Sovereign H100 SXM5 Training Cluster (8x)', provider: 'Kainji Hydro Hub', category: 'GPU Compute', specs: '640GB HBM3 • 3.2 TB/s InfiniBand', renewableShare: '100% Hydro', hourlyOrMonthlyPrice: '$1,990 / mo', region: 'West Africa', status: 'Verified Sandbox' },
  { id: 'ex-2', title: 'Low-Latency Edge LLM Inference Gateway', provider: 'Lagos Consented Mesh', category: 'AI Inference', specs: 'Quantized 8B–70B • <45ms regional RTT', renewableShare: '88% Solar+Grid', hourlyOrMonthlyPrice: '$0.08 / 1M tokens', region: 'Pan-Africa', status: 'Verified Sandbox' },
  { id: 'ex-3', title: 'University AI Lab Starter Pod', provider: 'ABAU Infrastructure Foundry', category: 'Renewable Edge Pods', specs: '128 vCPU • 8x L40S • 24TB NVMe', renewableShare: '95% Hydro+Solar', hourlyOrMonthlyPrice: '$790 / mo', region: 'Global South', status: 'Verified Sandbox' },
  { id: 'ex-4', title: 'Document KYC & Fraud Scoring Micro-API', provider: 'Code Vein Colony V13', category: 'Micro-API Solutions', specs: '99.95% SLA • Zero-retention mode', renewableShare: '100% Hydro', hourlyOrMonthlyPrice: '$240 / mo', region: 'Global', status: 'Verified Sandbox' }
];

export const TWENTY_THREE_COMMAND_VIEWS = [
  { num: 1, name: 'Global Command Overview', tab: 'overview' },
  { num: 2, name: '5-Tier UADC Builder', tab: 'builder' },
  { num: 3, name: 'Owned Data Center Portals', tab: 'builder' },
  { num: 4, name: 'Global Needs Discovery', tab: 'needs' },
  { num: 5, name: '10-Stage Solution Factory', tab: 'needs' },
  { num: 6, name: 'Device Consent & Pool', tab: 'colonies' },
  { num: 7, name: 'Enzymic Self-Healing Monitor', tab: 'colonies' },
  { num: 8, name: 'Renewable Energy Router', tab: 'colonies' },
  { num: 9, name: 'AssetMINT Foundry', tab: 'exchange' },
  { num: 10, name: 'Global Compute Exchange', tab: 'exchange' },
  { num: 11, name: '19 AI Agent Colonies', tab: 'colonies' },
  { num: 12, name: 'B2B Proposal Generator', tab: 'needs' },
  { num: 13, name: 'Government & Civic Portal', tab: 'governance' },
  { num: 14, name: 'Enterprise & University Portal', tab: 'governance' },
  { num: 15, name: 'Sovereign Infrastructure Vault', tab: 'governance' },
  { num: 16, name: 'Revenue & Cost Ledger', tab: 'governance' },
  { num: 17, name: 'BaaCoin & EVM Settlement', tab: 'governance' },
  { num: 18, name: 'Zero-Trust Security Audit', tab: 'governance' },
  { num: 19, name: 'Human Approval Gate Queue', tab: 'governance' },
  { num: 20, name: 'Deployment Readiness Check', tab: 'overview' },
  { num: 21, name: 'UDWN Phone Entanglement', tab: 'external:udwn' },
  { num: 22, name: 'UAAIG Compute Passport', tab: 'external:uaaig' },
  { num: 23, name: 'CE Colony V12 Hardware OS', tab: 'external:ce-colony' }
] as const;
