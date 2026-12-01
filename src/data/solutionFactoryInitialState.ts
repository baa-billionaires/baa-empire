import {
  DiscoveryDomainCode,
  GlobalRegionName,
  MarketplaceCategory,
  SolutionFactoryState
} from '../types/solutionFactory';

export const DISCOVERY_DOMAINS: Array<{
  code: DiscoveryDomainCode;
  letter: string;
  label: string;
}> = [
  { code: 'A_COMPUTE', letter: 'A', label: 'Technology & Computing Problems' },
  { code: 'B_BUSINESS', letter: 'B', label: 'Business & Enterprise Challenges' },
  { code: 'C_EDUCATION', letter: 'C', label: 'Education & Research Needs' },
  { code: 'D_HEALTHCARE', letter: 'D', label: 'Healthcare Technology Opportunities' },
  { code: 'E_AGRICULTURE', letter: 'E', label: 'Agriculture & Food Production' },
  { code: 'F_FINTECH', letter: 'F', label: 'Financial Tech & Payment Infrastructure' },
  { code: 'G_ENERGY', letter: 'G', label: 'Energy & Renewable Infrastructure' },
  { code: 'H_MANUFACTURING', letter: 'H', label: 'Manufacturing & Industrial Automation' },
  { code: 'I_LOGISTICS', letter: 'I', label: 'Transportation & Logistics' },
  { code: 'J_CLIMATE', letter: 'J', label: 'Environmental & Climate Challenges' },
  { code: 'K_GOVERNMENT', letter: 'K', label: 'Government & Public Infrastructure' },
  { code: 'L_CYBERSECURITY', letter: 'L', label: 'Cybersecurity & Data Protection' },
  { code: 'M_ROBOTICS', letter: 'M', label: 'Robotics & Intelligent Automation' },
  { code: 'N_EMPLOYMENT', letter: 'N', label: 'Digital Entrepreneurship & Employment' },
  { code: 'O_SCIENCE', letter: 'O', label: 'Scientific Research & Advanced Computing' }
];

export const FACTORY_TEN_STAGES = [
  { stage: 1, key: 'DISCOVER', title: 'Discover', desc: 'Identify genuine problem, demand or opportunity with source citations' },
  { stage: 2, key: 'INVESTIGATE', title: 'Investigate', desc: 'Collect evidence, affected markets & root causes' },
  { stage: 3, key: 'VALIDATE', title: 'Validate', desc: 'Confirm commercial or social significance via evidence check' },
  { stage: 4, key: 'INVENT', title: 'Invent', desc: 'Generate candidate AI/software architectures & product concepts' },
  { stage: 5, key: 'DESIGN', title: 'Design', desc: 'Produce technical specifications, resource budget & implementation plan' },
  { stage: 6, key: 'MANUFACTURE', title: 'Manufacture', desc: 'Build functional software, agents, APIs or data products on authorized compute' },
  { stage: 7, key: 'TEST', title: 'Test', desc: 'Verify accuracy, security, latency, scalability & usability' },
  { stage: 8, key: 'PACKAGE', title: 'Package', desc: 'Prepare approved SKU, documentation, SLA & licensing package' },
  { stage: 9, key: 'COMMERCIALIZE', title: 'Commercialize', desc: 'Match qualified buyers, queue human-approved proposals & publish listing' },
  { stage: 10, key: 'IMPROVE', title: 'Improve', desc: 'Feed verified customer telemetry & reviews into product upgrades' }
];

export const MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  'AI Applications',
  'Enterprise Software',
  'AI Agents',
  'AI APIs',
  'Licensed Datasets',
  'Research Products',
  'AI Models',
  'Computing Services',
  'GPU Capacity',
  'Industry Solutions',
  'Automation Systems',
  'Infrastructure Packages',
  'Government Solutions',
  'Educational Technology',
  'Environmental Technology'
];

export const WORLD_REGIONS_META: Array<{
  region: GlobalRegionName;
  mapX: number;
  mapY: number;
  countriesSample: string[];
}> = [
  { region: 'North America', mapX: 215, mapY: 135, countriesSample: ['United States', 'Canada', 'Mexico'] },
  { region: 'South America', mapX: 300, mapY: 280, countriesSample: ['Brazil', 'Colombia', 'Chile'] },
  { region: 'Europe', mapX: 505, mapY: 112, countriesSample: ['United Kingdom', 'Germany', 'France'] },
  { region: 'Africa', mapX: 520, mapY: 235, countriesSample: ['Nigeria', 'Kenya', 'South Africa', 'Ghana', 'Rwanda'] },
  { region: 'Middle East', mapX: 600, mapY: 175, countriesSample: ['UAE', 'Saudi Arabia', 'Jordan'] },
  { region: 'Asia', mapX: 730, mapY: 155, countriesSample: ['India', 'Singapore', 'Indonesia', 'Japan'] },
  { region: 'Oceania', mapX: 830, mapY: 305, countriesSample: ['Australia', 'New Zealand', 'Fiji'] },
  { region: 'Other International', mapX: 895, mapY: 95, countriesSample: ['International Maritime & Cross-Border Blocs'] }
];

export const INITIAL_SOLUTION_FACTORY_STATE: SolutionFactoryState = {
  updatedAt: new Date().toISOString(),
  discoveries: [
    {
      id: 'disc-ng-edu',
      region: 'Africa',
      country: 'Nigeria',
      domainCode: 'C_EDUCATION',
      domainLabel: 'Education & Research Needs',
      problemTitle: 'High USD GPU Cloud Costs Limiting University AI Training Labs',
      summary:
        'Public universities and polytechnics face FX-denominated cloud bills while campus lab workstations and consented student edge devices remain underutilized overnight.',
      proposedSolutionDirection:
        'Deploy ABAU Campus Mesh combining Kainji hydro-backed GPU nodes with consented idle lab pooling and localized low-bandwidth inference.',
      sourceName: 'UNESCO & African Union Digital Education Infrastructure Brief (Public Research)',
      sourceUrl: 'https://www.unesco.org',
      researchDate: '2026-10-18',
      confidenceLevel: 'high',
      findingClass: 'verified_finding',
      evidenceRecord:
        'Verified cross-campus survey benchmark indicating >65% of regional STEM labs lack dedicated local GPU clusters for LLM fine-tuning.',
      infrastructureGaps: ['Local H100/L40S inference scarcity', 'Reliable solar/hydro backup power', 'Low-bandwidth model caching'],
      targetCustomerSegments: ['Universities', 'Research Organizations', 'Vocational Institutes'],
      activeProposalsCount: 1,
      qualifiedBuyersCount: 2,
      confirmedCustomersCount: 0,
      assignedAgentId: 'country_intel',
      linkedProjectId: 'proj-campus-grid'
    },
    {
      id: 'disc-ke-fin',
      region: 'Africa',
      country: 'Kenya',
      domainCode: 'F_FINTECH',
      domainLabel: 'Financial Tech & Payment Infrastructure',
      problemTitle: 'Cross-Border SME Invoice Verification & Fraud Triage Latency',
      summary:
        'East and West African payment aggregators experience high manual review queues on cross-border KYC documents and anomalous mobile-money payouts.',
      proposedSolutionDirection:
        'Edge-deployed Zero-Retention Document KYC & Fraud Scoring Micro-API hosted within regional compliance boundaries.',
      sourceName: 'GSMA Mobile Economy Sub-Saharan Africa Public Report',
      sourceUrl: 'https://www.gsma.com',
      researchDate: '2026-10-22',
      confidenceLevel: 'high',
      findingClass: 'verified_finding',
      evidenceRecord:
        'Public fintech regulatory filings note document verification bottlenecks remain a primary onboarding friction for formal MSME merchants.',
      infrastructureGaps: ['On-continent PII-compliant inference', 'Multilingual receipt OCR'],
      targetCustomerSegments: ['Financial Institutions', 'Digital Payment Aggregators', 'SMEs'],
      activeProposalsCount: 1,
      qualifiedBuyersCount: 1,
      confirmedCustomersCount: 0,
      assignedAgentId: 'industry_intel',
      linkedProjectId: 'proj-kyc-api'
    },
    {
      id: 'disc-us-comp',
      region: 'North America',
      country: 'United States',
      domainCode: 'A_COMPUTE',
      domainLabel: 'Technology & Computing Problems',
      problemTitle: 'GPU Queue Congestion & Rising Power Surcharges for Batch Training',
      summary:
        'Independent AI startups encounter multi-week H100 waitlists and rising peak-grid costs for non-latency-sensitive batch fine-tuning and synthetic evaluation.',
      proposedSolutionDirection:
        'Expose Hydro-backed off-peak batch compute pods through UADC Global Compute Exchange with cryptographic job verification.',
      sourceName: 'Public Cloud Pricing & Grid Demand Telemetry Benchmark',
      researchDate: '2026-11-02',
      confidenceLevel: 'medium',
      findingClass: 'verified_finding',
      evidenceRecord:
        'Industry cloud pricing trackers document persistent spot-GPU volatility for mid-tier AI teams running nightly evaluation sweeps.',
      infrastructureGaps: ['Sub-dollar renewable batch GPU routing', 'Verifiable container attestation'],
      targetCustomerSegments: ['AI Laboratories', 'Technology Companies'],
      activeProposalsCount: 0,
      qualifiedBuyersCount: 1,
      confirmedCustomersCount: 0,
      assignedAgentId: 'market_intel'
    },
    {
      id: 'disc-de-climate',
      region: 'Europe',
      country: 'Germany',
      domainCode: 'J_CLIMATE',
      domainLabel: 'Environmental & Climate Challenges',
      problemTitle: 'Scope-3 AI Compute Carbon Provenance Reporting Burden',
      summary:
        'European enterprises preparing CSRD disclosures struggle to prove verifiable renewable energy sourcing for distributed model training runs.',
      proposedSolutionDirection:
        'Renewable Telemetry Auditor API pairing Kainji hydro / solar energy meters with tamper-evident EVM workload receipts.',
      sourceName: 'EU Corporate Sustainability Reporting Directive (CSRD) Public Guidance',
      sourceUrl: 'https://finance.ec.europa.eu',
      researchDate: '2026-11-04',
      confidenceLevel: 'high',
      findingClass: 'verified_finding',
      evidenceRecord:
        'Published EU CSRD technical standards mandate auditable Scope 2/3 energy attribution across cloud & compute vendors.',
      infrastructureGaps: ['Per-job renewable energy meter receipts', 'EU compliance export schemas'],
      targetCustomerSegments: ['Technology Companies', 'Manufacturers', 'Research Organizations'],
      activeProposalsCount: 0,
      qualifiedBuyersCount: 1,
      confirmedCustomersCount: 0,
      assignedAgentId: 'research_scientist'
    },
    {
      id: 'disc-br-agri',
      region: 'South America',
      country: 'Brazil',
      domainCode: 'E_AGRICULTURE',
      domainLabel: 'Agriculture & Food Production',
      problemTitle: 'Offline Crop Disease & Soil Stress Inference in Rural Co-ops',
      summary:
        'Agricultural cooperatives operating beyond reliable 4G corridors cannot stream high-resolution drone imagery to distant cloud APIs.',
      proposedSolutionDirection:
        'Solar-powered edge vision container running quantized crop stress detection models locally with periodic sync.',
      sourceName: 'FAO Digital Agriculture & Connectivity Gap Brief',
      sourceUrl: 'https://www.fao.org',
      researchDate: '2026-10-29',
      confidenceLevel: 'medium',
      findingClass: 'verified_finding',
      evidenceRecord:
        'FAO field studies cite rural connectivity latency as a key barrier to precision agronomy adoption among mid-sized co-ops.',
      infrastructureGaps: ['Edge vision acceleration', 'Solar micro-hub battery resilience'],
      targetCustomerSegments: ['Agricultural Companies', 'Agri Co-operatives'],
      activeProposalsCount: 0,
      qualifiedBuyersCount: 0,
      confirmedCustomersCount: 0,
      assignedAgentId: 'world_scout',
      linkedProjectId: 'proj-agri-edge'
    },
    {
      id: 'disc-in-health',
      region: 'Asia',
      country: 'India',
      domainCode: 'D_HEALTHCARE',
      domainLabel: 'Healthcare Technology Opportunities',
      problemTitle: 'Multilingual Rural Clinic Intake Triage & Record Structuring',
      summary:
        'Regional clinics handle high patient volumes across dozens of dialects while clinicians spend excessive hours typing intake notes.',
      proposedSolutionDirection:
        'Privacy-preserving local speech-to-structured-FHIR clinical intake assistant running on clinic edge workstations.',
      sourceName: 'WHO Digital Health Global Strategy Public Documentation',
      sourceUrl: 'https://www.who.int',
      researchDate: '2026-11-08',
      confidenceLevel: 'medium',
      findingClass: 'ai_hypothesis',
      evidenceRecord:
        'Exploratory synthesis from WHO primary-care digitization studies; requires hospital pilot validation before deployment claims.',
      infrastructureGaps: ['Local dialect ASR accuracy', 'Clinic-local PII storage without cloud leak'],
      targetCustomerSegments: ['Hospitals & Healthcare Organizations', 'Public Health Ministries'],
      activeProposalsCount: 0,
      qualifiedBuyersCount: 0,
      confirmedCustomersCount: 0,
      assignedAgentId: 'problem_analyst'
    },
    {
      id: 'disc-ae-energy',
      region: 'Middle East',
      country: 'United Arab Emirates',
      domainCode: 'G_ENERGY',
      domainLabel: 'Energy & Renewable Infrastructure',
      problemTitle: 'Solar Microgrid Predictive Thermal & Inverter Fault Forecasting',
      summary:
        'High-ambient-temperature solar installations require predictive inverter derating and dust-accumulation anomaly detection.',
      proposedSolutionDirection:
        'Edge time-series forecasting agent trained on telemetry streams with automated self-healing dispatch alerts.',
      sourceName: 'IRENA Renewable Power Generation & Grid Integration Review',
      sourceUrl: 'https://www.irena.org',
      researchDate: '2026-11-10',
      confidenceLevel: 'medium',
      findingClass: 'verified_finding',
      evidenceRecord:
        'IRENA grid reports highlight predictive O&M analytics as major lever for desert solar availability.',
      infrastructureGaps: ['Real-time SCADA edge anomaly inference', 'Air-gapped plant security'],
      targetCustomerSegments: ['Energy & Utility Operators', 'Government Departments'],
      activeProposalsCount: 0,
      qualifiedBuyersCount: 1,
      confirmedCustomersCount: 0,
      assignedAgentId: 'industry_intel'
    },
    {
      id: 'disc-au-cyber',
      region: 'Oceania',
      country: 'Australia',
      domainCode: 'L_CYBERSECURITY',
      domainLabel: 'Cybersecurity & Data Protection',
      problemTitle: 'SMB Autonomous Phishing & API Credential Leak Monitoring',
      summary:
        'Mid-market logistics and resource firms lack 24/7 SOC staffing to triage credential leaks and anomalous API bursts.',
      proposedSolutionDirection:
        'Containerized Cybersecurity Guardian agent running continuous log anomaly detection with human escalation.',
      sourceName: 'ACSC Annual Cyber Threat Public Summary',
      researchDate: '2026-11-12',
      confidenceLevel: 'high',
      findingClass: 'verified_finding',
      evidenceRecord:
        'Public national cybersecurity reports underscore SME exposure to credential stuffing & business email compromise.',
      infrastructureGaps: ['Affordable 24/7 automated triage', 'Human-verified incident containment'],
      targetCustomerSegments: ['Small and Medium-Sized Businesses', 'Transportation & Logistics'],
      activeProposalsCount: 0,
      qualifiedBuyersCount: 0,
      confirmedCustomersCount: 0,
      assignedAgentId: 'world_scout'
    }
  ],
  agents: [
    {
      id: 'world_scout',
      name: 'UADC WORLD SCOUT',
      mandate: 'Discovers emerging global problems, opportunities and unmet needs across 8 world regions.',
      permissions: ['read:public_research', 'write:discoveries', 'delegate:market_intel'],
      autonomyMode: 'autonomous',
      status: 'active',
      taskQueue: [
        { id: 'tq-1', title: 'Monitor African & Latin American agri-connectivity reports', priority: 'high', createdAt: '2026-11-28T08:00:00Z' },
        { id: 'tq-2', title: 'Tag customer-submitted challenges with evidence checks', priority: 'normal', createdAt: '2026-11-28T09:15:00Z' }
      ],
      activeAssignments: ['disc-br-agri', 'disc-au-cyber'],
      researchHistory: [{ timestamp: '2026-11-28T08:30:00Z', note: 'Indexed FAO & ACSC public challenge citations.', citation: 'FAO / ACSC Public Reports' }],
      performanceMetrics: { tasksCompleted: 18, citationsVerified: 16, avgCycleMinutes: 14 },
      auditRecords: [{ timestamp: '2026-11-28T08:30:00Z', actor: 'SYSTEM', action: 'Verified citation provenance check passed.' }],
      humanEscalated: false
    },
    {
      id: 'market_intel',
      name: 'UADC MARKET INTELLIGENCE',
      mandate: 'Researches market demand, competitors, customer segments, pricing and industry trends.',
      permissions: ['read:discoveries', 'read:pricing_benchmarks', 'delegate:commercial_strategist'],
      autonomyMode: 'autonomous',
      status: 'active',
      taskQueue: [{ id: 'tq-3', title: 'Compare spot GPU pricing vs Kainji Hydro Pod rates', priority: 'high', createdAt: '2026-11-28T08:40:00Z' }],
      activeAssignments: ['disc-us-comp'],
      researchHistory: [{ timestamp: '2026-11-28T08:45:00Z', note: 'Benchmarked L40S & H100 enterprise rates.', citation: 'Cloud Spot Benchmark 2026' }],
      performanceMetrics: { tasksCompleted: 14, citationsVerified: 14, avgCycleMinutes: 19 },
      auditRecords: [{ timestamp: '2026-11-28T08:45:00Z', actor: 'SYSTEM', action: 'Updated regional cloud pricing matrix.' }],
      humanEscalated: false
    },
    {
      id: 'country_intel',
      name: 'UADC COUNTRY INTELLIGENCE',
      mandate: 'Studies individual countries, regional needs, local regulations and infrastructure conditions.',
      permissions: ['read:discoveries', 'write:country_profiles'],
      autonomyMode: 'autonomous',
      status: 'active',
      taskQueue: [{ id: 'tq-4', title: 'Audit Nigerian & Kenyan data residency requirements for fintech APIs', priority: 'high', createdAt: '2026-11-28T09:00:00Z' }],
      activeAssignments: ['disc-ng-edu'],
      researchHistory: [{ timestamp: '2026-11-28T09:05:00Z', note: 'Reviewed NDPA 2023 data residency provisions for Nigeria.', citation: 'NDPC Public Guidelines' }],
      performanceMetrics: { tasksCompleted: 11, citationsVerified: 11, avgCycleMinutes: 22 },
      auditRecords: [{ timestamp: '2026-11-28T09:05:00Z', actor: 'SYSTEM', action: 'Compliance boundary attached to Campus Mesh blueprint.' }],
      humanEscalated: false
    },
    {
      id: 'industry_intel',
      name: 'UADC INDUSTRY INTELLIGENCE',
      mandate: 'Investigates specific industries (A-O) and identifies practical opportunities for AI intervention.',
      permissions: ['read:discoveries', 'delegate:problem_analyst'],
      autonomyMode: 'autonomous',
      status: 'active',
      taskQueue: [{ id: 'tq-5', title: 'Map fintech KYC latency vs desert solar SCADA telemetry demand', priority: 'normal', createdAt: '2026-11-28T09:10:00Z' }],
      activeAssignments: ['disc-ke-fin', 'disc-ae-energy'],
      researchHistory: [{ timestamp: '2026-11-28T09:12:00Z', note: 'Matched GSMA fintech pain points to edge OCR microservice.' }],
      performanceMetrics: { tasksCompleted: 12, citationsVerified: 10, avgCycleMinutes: 17 },
      auditRecords: [{ timestamp: '2026-11-28T09:12:00Z', actor: 'SYSTEM', action: 'Vertical scan logged.' }],
      humanEscalated: false
    },
    {
      id: 'problem_analyst',
      name: 'UADC PROBLEM ANALYST',
      mandate: 'Investigates root causes, affected populations, economic consequences and potential solutions.',
      permissions: ['read:discoveries', 'write:root_cause_briefs'],
      autonomyMode: 'autonomous',
      status: 'active',
      taskQueue: [{ id: 'tq-6', title: 'Validate clinic intake language gap root causes in South Asia', priority: 'normal', createdAt: '2026-11-28T09:20:00Z' }],
      activeAssignments: ['disc-in-health'],
      researchHistory: [{ timestamp: '2026-11-28T09:22:00Z', note: 'Flagged clinical discovery as AI Hypothesis pending hospital pilot.' }],
      performanceMetrics: { tasksCompleted: 9, citationsVerified: 9, avgCycleMinutes: 25 },
      auditRecords: [{ timestamp: '2026-11-28T09:22:00Z', actor: 'SYSTEM', action: 'Verified honest labeling policy enforced.' }],
      humanEscalated: false
    },
    {
      id: 'research_scientist',
      name: 'UADC RESEARCH SCIENTIST',
      mandate: 'Conducts technical research and evaluates quantization, RAG, edge AI & zero-trust methods.',
      permissions: ['read:datasets', 'write:tech_evals'],
      autonomyMode: 'autonomous',
      status: 'active',
      taskQueue: [{ id: 'tq-7', title: 'Benchmark 4-bit quantized ASR accuracy on clinic edge CPU', priority: 'high', createdAt: '2026-11-28T09:25:00Z' }],
      activeAssignments: ['disc-de-climate'],
      researchHistory: [{ timestamp: '2026-11-28T09:30:00Z', note: 'Published telemetry hashing design for CSRD renewable attribution.' }],
      performanceMetrics: { tasksCompleted: 10, citationsVerified: 10, avgCycleMinutes: 31 },
      auditRecords: [{ timestamp: '2026-11-28T09:30:00Z', actor: 'SYSTEM', action: 'Peer-reviewed citation recorded.' }],
      humanEscalated: false
    },
    {
      id: 'inventor',
      name: 'UADC INVENTOR',
      mandate: 'Generates solution concepts, architectures, applications and reusable AssetMINT product ideas.',
      permissions: ['read:tech_evals', 'write:solution_concepts', 'delegate:solution_architect'],
      autonomyMode: 'autonomous',
      status: 'active',
      taskQueue: [{ id: 'tq-8', title: 'Synthesize Solar Agri-Vision Edge container blueprint', priority: 'normal', createdAt: '2026-11-28T09:35:00Z' }],
      activeAssignments: ['proj-agri-edge'],
      researchHistory: [{ timestamp: '2026-11-28T09:40:00Z', note: 'Proposed modular OCR + EVM Audit combo for fintech KYC API.' }],
      performanceMetrics: { tasksCompleted: 8, citationsVerified: 8, avgCycleMinutes: 20 },
      auditRecords: [{ timestamp: '2026-11-28T09:40:00Z', actor: 'SYSTEM', action: 'Concept logged at Stage 4.' }],
      humanEscalated: false
    },
    {
      id: 'solution_architect',
      name: 'UADC SOLUTION ARCHITECT',
      mandate: 'Converts validated concepts into technical specs, compute BOMs & security boundaries.',
      permissions: ['read:solution_concepts', 'write:technical_specs', 'request:compute_allocation'],
      autonomyMode: 'human_approval_required',
      status: 'active',
      taskQueue: [{ id: 'tq-9', title: 'Finalize storage & GPU sizing for ABAU Campus Mesh Pod', priority: 'high', createdAt: '2026-11-28T09:42:00Z' }],
      activeAssignments: ['proj-campus-grid'],
      researchHistory: [{ timestamp: '2026-11-28T09:45:00Z', note: 'Scoped 8x L40S + 24TB NVMe pod within $2,200 budget ceiling.' }],
      performanceMetrics: { tasksCompleted: 7, citationsVerified: 7, avgCycleMinutes: 28 },
      auditRecords: [{ timestamp: '2026-11-28T09:45:00Z', actor: 'ADMIN', action: 'Compute sizing approved within cap.' }],
      humanEscalated: false
    },
    {
      id: 'product_builder',
      name: 'UADC PRODUCT BUILDER',
      mandate: 'Constructs software, AI agents, APIs and infrastructure bundles using authorized UADC compute.',
      permissions: ['use:authorized_compute', 'write:builds'],
      autonomyMode: 'human_approval_required',
      status: 'active',
      taskQueue: [{ id: 'tq-10', title: 'Compile Document KYC OCR inference microservice container', priority: 'high', createdAt: '2026-11-28T09:50:00Z' }],
      activeAssignments: ['proj-kyc-api'],
      researchHistory: [{ timestamp: '2026-11-28T09:55:00Z', note: 'Built containerized FastAPI/Express endpoint within sandbox budget.' }],
      performanceMetrics: { tasksCompleted: 6, citationsVerified: 6, avgCycleMinutes: 42 },
      auditRecords: [{ timestamp: '2026-11-28T09:55:00Z', actor: 'SYSTEM', action: 'Build artifact tagged v1.0-rc.' }],
      humanEscalated: false
    },
    {
      id: 'quality_assurance',
      name: 'UADC QUALITY ASSURANCE',
      mandate: 'Tests products for accuracy, security, reliability, latency and prevents unverified claims.',
      permissions: ['read:builds', 'write:qa_reports', 'block:unverified_listings'],
      autonomyMode: 'autonomous',
      status: 'active',
      taskQueue: [{ id: 'tq-11', title: 'Run OWASP & PII zero-retention check on KYC API v1.0', priority: 'high', createdAt: '2026-11-28T10:00:00Z' }],
      activeAssignments: ['proj-kyc-api'],
      researchHistory: [{ timestamp: '2026-11-28T10:05:00Z', note: '48/48 functional & security assertions passed on KYC Micro-API.' }],
      performanceMetrics: { tasksCompleted: 12, citationsVerified: 12, avgCycleMinutes: 26 },
      auditRecords: [{ timestamp: '2026-11-28T10:05:00Z', actor: 'SYSTEM', action: 'Enforced prototype separation guard.' }],
      humanEscalated: false
    },
    {
      id: 'commercial_strategist',
      name: 'UADC COMMERCIAL STRATEGIST',
      mandate: 'Evaluates product-market fit, transparent pricing tiers & AssetMINT licensing structures.',
      permissions: ['read:qa_reports', 'write:pricing_tiers'],
      autonomyMode: 'human_approval_required',
      status: 'active',
      taskQueue: [{ id: 'tq-12', title: 'Draft university tiered licensing SLA for ABAU Campus Mesh', priority: 'normal', createdAt: '2026-11-28T10:10:00Z' }],
      activeAssignments: ['proj-campus-grid'],
      researchHistory: [{ timestamp: '2026-11-28T10:12:00Z', note: 'Prepared monthly subscription & institutional annual tiers.' }],
      performanceMetrics: { tasksCompleted: 5, citationsVerified: 5, avgCycleMinutes: 24 },
      auditRecords: [{ timestamp: '2026-11-28T10:12:00Z', actor: 'SYSTEM', action: 'Pricing table queued for owner approval.' }],
      humanEscalated: false
    },
    {
      id: 'global_sales',
      name: 'UADC GLOBAL SALES',
      mandate: 'Discovers qualified buyer organizations, drafts quotations/proposals & queues human-approved outreach.',
      permissions: ['read:approved_listings', 'write:draft_comms'],
      autonomyMode: 'human_approval_required',
      status: 'active',
      taskQueue: [{ id: 'tq-13', title: 'Prepare human-approved proposal draft for East Africa fintech prospect', priority: 'high', createdAt: '2026-11-28T10:15:00Z' }],
      activeAssignments: ['proj-kyc-api'],
      researchHistory: [{ timestamp: '2026-11-28T10:18:00Z', note: 'Queued Outbox draft awaiting operator approval before send.' }],
      performanceMetrics: { tasksCompleted: 4, citationsVerified: 4, avgCycleMinutes: 18 },
      auditRecords: [{ timestamp: '2026-11-28T10:18:00Z', actor: 'POLICY', action: 'External dispatch blocked until human click.' }],
      humanEscalated: false
    },
    {
      id: 'impact_analyst',
      name: 'UADC IMPACT ANALYST',
      mandate: 'Measures verified customer outcomes, local compute accessibility & economic impact without inflation.',
      permissions: ['read:transactions', 'read:reviews', 'write:impact_ledger'],
      autonomyMode: 'autonomous',
      status: 'active',
      taskQueue: [{ id: 'tq-14', title: 'Verify telemetry audit integrity across all active projects', priority: 'normal', createdAt: '2026-11-28T10:20:00Z' }],
      activeAssignments: ['proj-campus-grid'],
      researchHistory: [{ timestamp: '2026-11-28T10:22:00Z', note: 'Audited zero fabricated sales rule across ledger.' }],
      performanceMetrics: { tasksCompleted: 9, citationsVerified: 9, avgCycleMinutes: 15 },
      auditRecords: [{ timestamp: '2026-11-28T10:22:00Z', actor: 'SYSTEM', action: 'Verified actual vs baseline metric flags.' }],
      humanEscalated: false
    }
  ],
  delegations: [
    {
      id: 'del-1',
      fromAgentId: 'world_scout',
      toAgentId: 'country_intel',
      subject: 'Assess Nigerian university GPU pricing & NDPA residency fit',
      payload: 'Attached UNESCO lab survey citation; evaluate Kainji Hydro + Campus Mesh pod feasibility.',
      relatedDiscoveryId: 'disc-ng-edu',
      relatedProjectId: 'proj-campus-grid',
      timestamp: '2026-11-28T09:05:00Z',
      status: 'completed'
    },
    {
      id: 'del-2',
      fromAgentId: 'product_builder',
      toAgentId: 'quality_assurance',
      subject: 'Run Stage 7 security & zero-retention checks on KYC Micro-API',
      payload: 'Container build v1.0-rc ready in staging; confirm PII wipe post-inference.',
      relatedDiscoveryId: 'disc-ke-fin',
      relatedProjectId: 'proj-kyc-api',
      timestamp: '2026-11-28T10:02:00Z',
      status: 'completed'
    }
  ],
  projects: [
    {
      id: 'proj-kyc-api',
      name: 'UADC Zero-Retention KYC & Fraud Scoring Micro-API',
      productCategory: 'AI APIs',
      region: 'Africa',
      country: 'Kenya',
      linkedDiscoveryId: 'disc-ke-fin',
      description: 'Low-latency regional OCR + anomaly detection API keeping financial identity payloads strictly within local compliance zones.',
      problemSolved: 'Reduces manual onboarding bottlenecks and offshore compliance routing latency for regional fintechs.',
      intendedCustomers: ['Licensed Payment Processors', 'Digital Banks', 'MSME Lending Platforms'],
      technicalSpecifications: 'REST + Webhook API, Dockerized inference workers, <180ms p95 OCR extraction, TLS 1.3 + Ephemeral Memory Wipe.',
      stage: 9,
      developmentStatus: 'approved_production',
      commercialReadiness: 'approved_for_sale',
      computeAllocation: {
        gpuType: 'NVIDIA L40S',
        gpuCount: 4,
        vcpu: 64,
        ramGb: 256,
        storageTb: 4,
        bandwidthGbps: 25,
        aiModel: 'Qwen2.5-VL-Quantized + Gradient Fraud Tree',
        environmentType: 'Isolated Fintech Sandbox Cluster',
        estimatedMonthlyUsd: 640,
        approvedBudgetUsd: 1200,
        actualSpendUsd: 510,
        authorized: true,
        authorizedBy: 'Platform Owner',
        authorizedAt: '2026-11-24T14:00:00Z'
      },
      testingResults: {
        functionalPassRate: '48/48 tests passed (99.1% OCR field precision on test bench)',
        latencyBenchmark: '164ms p95 regional roundtrip',
        lastTestedAt: '2026-11-27T16:40:00Z'
      },
      securityAssessment: {
        status: 'passed',
        notes: 'Zero payload disk persistence verified; ephemeral key rotation active.'
      },
      licensingInfo: 'Commercial SaaS Subscription + Per-Call Tiered License',
      ownerContributorRole: 'UADC Product Builder + ABAU Fintech Lab',
      pricingUsd: 240,
      subscriptionModel: '$240 / month (up to 50k verifications)',
      createdAt: '2026-11-18T10:00:00Z',
      updatedAt: '2026-11-28T09:55:00Z'
    },
    {
      id: 'proj-campus-grid',
      name: 'ABAU Campus Sovereign AI Mesh Pod',
      productCategory: 'Infrastructure Packages',
      region: 'Africa',
      country: 'Nigeria',
      linkedDiscoveryId: 'disc-ng-edu',
      description: 'Turnkey university AI lab orchestration package uniting hydro-powered GPU pods with consented idle campus workstation pooling.',
      problemSolved: 'Enables affordable domestic LLM & ML laboratory coursework without USD cloud lock-in.',
      intendedCustomers: ['Universities', 'Polytechnics', 'National Education Commissions'],
      technicalSpecifications: 'Kubernetes + Ray cluster templates, student quota RBAC, BaaCoin compute credit ledger.',
      stage: 8,
      developmentStatus: 'approved_production',
      commercialReadiness: 'approved_for_sale',
      computeAllocation: {
        gpuType: 'NVIDIA H100 / L40S Hybrid',
        gpuCount: 8,
        vcpu: 128,
        ramGb: 512,
        storageTb: 24,
        bandwidthGbps: 40,
        aiModel: 'Multi-Model Academic Hosting Registry',
        environmentType: 'Kainji Hydro Corridor Staging Pod',
        estimatedMonthlyUsd: 1450,
        approvedBudgetUsd: 2200,
        actualSpendUsd: 980,
        authorized: true,
        authorizedBy: 'Platform Owner',
        authorizedAt: '2026-11-25T11:20:00Z'
      },
      testingResults: {
        functionalPassRate: '36/36 orchestration & failover tests passed',
        latencyBenchmark: '22ms intra-campus mesh routing',
        lastTestedAt: '2026-11-27T11:15:00Z'
      },
      securityAssessment: {
        status: 'passed',
        notes: 'Strict student tenant isolation & consent revocation verified.'
      },
      licensingInfo: 'Annual Institutional License + Optional Hydro Burst Compute',
      ownerContributorRole: 'UADC Solution Architect + BAA Faculty',
      pricingUsd: 790,
      subscriptionModel: '$790 / month Institutional Base SLA',
      createdAt: '2026-11-19T12:00:00Z',
      updatedAt: '2026-11-28T09:45:00Z'
    },
    {
      id: 'proj-agri-edge',
      name: 'Solar Agri-Vision Offline Crop Triage Container',
      productCategory: 'Environmental Technology',
      region: 'South America',
      country: 'Brazil',
      linkedDiscoveryId: 'disc-br-agri',
      description: 'Offline-first quantized vision pipeline diagnosing crop moisture & fungal stress directly on solar field gateways.',
      problemSolved: 'Removes reliance on continuous broadband connectivity in remote cooperative farms.',
      intendedCustomers: ['Agricultural Co-operatives', 'Agronomy Extension Programs'],
      technicalSpecifications: 'Edge ONNX runtime, <4GB RAM footprint, solar power throttling profile.',
      stage: 5,
      developmentStatus: 'prototype_unverified',
      commercialReadiness: 'not_ready_prototype',
      computeAllocation: {
        gpuType: 'Edge NPU / T4 Training Slice',
        gpuCount: 2,
        vcpu: 32,
        ramGb: 128,
        storageTb: 2,
        bandwidthGbps: 5,
        aiModel: 'Quantized ViT-Agri Prototype',
        environmentType: 'R&D Prototype Sandbox',
        estimatedMonthlyUsd: 180,
        approvedBudgetUsd: 400,
        actualSpendUsd: 95,
        authorized: true,
        authorizedBy: 'Platform Owner',
        authorizedAt: '2026-11-26T09:00:00Z'
      },
      testingResults: {
        functionalPassRate: 'In Design / Early Prototype — NOT yet field-validated',
        latencyBenchmark: 'Pending Stage 7 QA',
        lastTestedAt: 'Not yet tested'
      },
      securityAssessment: {
        status: 'pending',
        notes: 'Awaiting Stage 7 QA security & offline sync integrity test before any commercial listing.'
      },
      licensingInfo: 'Unpublished R&D Prototype (Blocked from Marketplace until Stage 8 QA)',
      ownerContributorRole: 'UADC Inventor Colony',
      pricingUsd: 0,
      subscriptionModel: 'Not priced — Prototype Only',
      createdAt: '2026-11-26T08:45:00Z',
      updatedAt: '2026-11-28T09:40:00Z'
    }
  ],
  marketplaceListings: [
    {
      id: 'mkt-kyc-api',
      projectId: 'proj-kyc-api',
      productName: 'UADC Zero-Retention KYC & Fraud Scoring Micro-API',
      category: 'AI APIs',
      description: 'Regional low-latency document OCR and anomaly scoring microservice built for African fintech compliance.',
      problemSolved: 'Manual KYC delays & offshore PII routing costs.',
      targetMarket: 'African & Emerging Market Fintechs, Digital Banks',
      features: ['Zero-disk PII retention', '<180ms p95 OCR extraction', 'Webhook alerts & audit receipts'],
      previewNote: 'Approved for Pilot & Commercial Onboarding (Stage 9 Verified)',
      pricingUsd: 240,
      subscriptionOptions: ['Starter $240/mo (50k calls)', 'Enterprise Custom Volume SLA'],
      licensingTerms: 'Commercial SaaS Subscription License',
      technicalRequirements: 'HTTPS REST client + Webhook receiver',
      performanceEvidence: '48/48 QA assertions passed; 164ms p95 synthetic benchmark',
      supportSla: '99.9% target SLA with human engineering escalation',
      availability: 'Available',
      ownerDeveloper: 'UADC Product Builder & ABAU Fintech Lab',
      baacoinAccepted: true,
      verifiedReviews: []
    },
    {
      id: 'mkt-campus-pod',
      projectId: 'proj-campus-grid',
      productName: 'ABAU Campus Sovereign AI Mesh Pod',
      category: 'Educational Technology',
      description: 'Complete multi-tenant university AI training & consented campus compute orchestration stack.',
      problemSolved: 'Prohibitive USD cloud GPU costs blocking practical student AI research.',
      targetMarket: 'Universities, Polytechnics & Research Ministries',
      features: ['Student quota RBAC', 'Idle workstation pooling with consent locks', 'Hydro burst cluster connector'],
      previewNote: 'Approved for Institutional Licensing (Stage 8 Verified)',
      pricingUsd: 790,
      subscriptionOptions: ['Campus Monthly $790/mo', 'Annual Institutional Grant Tier'],
      licensingTerms: 'Institutional Software + Compute Orchestration SLA',
      technicalRequirements: 'Ubuntu 22.04+ control node + campus LAN or Hydro Burst link',
      performanceEvidence: '36/36 failover & isolation QA checks passed',
      supportSla: 'Dedicated institutional onboarding & faculty training desk',
      availability: 'Available',
      ownerDeveloper: 'UADC Solution Architect & BAA Faculty',
      baacoinAccepted: true,
      verifiedReviews: []
    }
  ],
  prospects: [
    {
      id: 'pros-1',
      organizationName: 'University of Port Harcourt AI Research Center',
      sector: 'Universities & Research',
      region: 'Africa',
      country: 'Nigeria',
      contactEmail: 'research-compute@example.edu.ng',
      matchedListingId: 'mkt-campus-pod',
      qualificationStatus: 'proposal_drafted',
      estimatedDealUsd: 9480,
      notes: 'Matched from Discovery disc-ng-edu; draft institutional pilot brief prepared for human approval.'
    },
    {
      id: 'pros-2',
      organizationName: 'Nairobi MSME PayRail Ltd',
      sector: 'Financial Institutions',
      region: 'Africa',
      country: 'Kenya',
      contactEmail: 'compliance-tech@example.co.ke',
      matchedListingId: 'mkt-kyc-api',
      qualificationStatus: 'qualified',
      estimatedDealUsd: 2880,
      notes: 'Requires on-continent KYC OCR latency under 250ms.'
    }
  ],
  curatedLeads: [
    {
      id: 'lead-dc-urgent-1',
      senderName: 'Engr. Tunde Adebayo',
      organizationName: 'Kainji Basin Agri-Compute Consortium',
      contactEmail: 'infra-ops@kainji-agri.example.ng',
      region: 'Africa',
      country: 'Nigeria',
      sourceChannel: 'Data Center GPU Portal',
      sourceDetail: 'Direct H100 Cluster Reservation Portal (/datacenter)',
      subject: 'URGENT: 32x H100 Cluster Cutover Before Regional Harvest Telemetry Window',
      message:
        'Our existing offshore cloud provider suspended our GPU training quota due to FX settlement delays. We need dedicated sovereign H100 inference & satellite crop-yield batch runs provisioned on Kainji Hydro nodes within 36 hours to prevent loss of this quarter’s harvest sensor dataset.',
      urgency: 'urgent',
      urgencyReason: 'Production SLA risk: <36h deadline before scheduled seasonal telemetry ingestion.',
      needsUrgentAttention: true,
      status: 'new_urgent',
      linkedDiscoveryId: 'disc-ng-edu',
      linkedProjectId: 'proj-campus-grid',
      receivedAt: '2026-11-29T14:20:00Z'
    },
    {
      id: 'lead-fin-urgent-2',
      senderName: 'Wanjiku Kamau',
      organizationName: 'Nairobi MSME PayRail Ltd',
      contactEmail: 'compliance-tech@example.co.ke',
      region: 'Africa',
      country: 'Kenya',
      sourceChannel: 'Global Needs Discovery Intake',
      sourceDetail: '3D Globe Regional Discovery Intake (East Africa Fintech)',
      subject: 'URGENT Regulatory Audit Deadline: On-Continent Zero-Retention KYC OCR API',
      message:
        'Central Bank compliance review requires zero offshore PII transfer starting next week. We inspected the UADC Cross-Border KYC OCR Micro-API benchmarks (164ms p95) and need immediate sandbox credentials plus Stage 9 enterprise SLA onboarding.',
      urgency: 'urgent',
      urgencyReason: 'Compliance cutover deadline within 5 days; ready for Stage 9 commercial API pilot.',
      needsUrgentAttention: true,
      status: 'new_urgent',
      linkedDiscoveryId: 'disc-ke-fin',
      linkedProjectId: 'proj-kyc-api',
      receivedAt: '2026-11-29T11:05:00Z'
    },
    {
      id: 'lead-edu-high-3',
      senderName: 'Prof. Chidi Nwosu',
      organizationName: 'University of Port Harcourt AI Research Center',
      contactEmail: 'research-compute@example.edu.ng',
      region: 'Africa',
      country: 'Nigeria',
      sourceChannel: 'ABAU University Portal',
      sourceDetail: 'Institutional Fellowship & Campus Mesh Request',
      subject: '400-Student ML Cohort Quota & ABAU Campus Sovereign AI Mesh Pod Pilot',
      message:
        'Requesting technical architecture specifications, RBAC student seat controls, and semester academic pricing for deploying the ABAU Campus Sovereign AI Mesh Pod across 3 engineering labs.',
      urgency: 'high',
      urgencyReason: 'Active semester intake planning; proposal draft queued in Outbox pending approval.',
      needsUrgentAttention: false,
      status: 'in_review',
      linkedDiscoveryId: 'disc-ng-edu',
      linkedProjectId: 'proj-campus-grid',
      receivedAt: '2026-11-28T07:45:00Z',
      lastActionNote: 'Outbox proposal draft queued for executive sign-off.'
    },
    {
      id: 'lead-eu-normal-4',
      senderName: 'Dr. Lukas Weber',
      organizationName: 'NordGrid Energy Analytics GmbH',
      contactEmail: 'grid-data@example.de',
      region: 'Europe',
      country: 'Germany',
      sourceChannel: 'Global Solutions Marketplace',
      sourceDetail: 'Marketplace Category Inquiry (Environmental & Energy Tech)',
      subject: 'Renewable Microgrid Forecasting API & AssetMINT Provenance Licensing',
      message:
        'Evaluating licensed hydro-solar load balancing telemetry datasets and API endpoints for our European municipal microgrid optimization models. Looking for documentation on GDPR/provenance verification.',
      urgency: 'normal',
      urgencyReason: 'Standard exploratory licensing evaluation (no immediate cutoff).',
      needsUrgentAttention: false,
      status: 'in_review',
      receivedAt: '2026-11-27T16:40:00Z'
    },
    {
      id: 'lead-us-high-5',
      senderName: 'Maya Chen',
      organizationName: 'OpenEval Foundation Labs',
      contactEmail: 'compute-ops@openeval.example.org',
      region: 'North America',
      country: 'United States',
      sourceChannel: 'Partner Referral / WhatsApp',
      sourceDetail: 'UADC Global Compute Exchange Partner Referral',
      subject: 'Off-Peak Hydro Batch GPU Capacity for Nightly Safety Evals',
      message:
        'Referred by an Africa Blockchain University research partner. Seeking recurring off-peak renewable GPU batch capacity (8x–16x H100) with cryptographic container attestation for nightly open-model evaluation sweeps.',
      urgency: 'high',
      urgencyReason: 'Multi-week batch compute contract inquiry; requires pricing sheet.',
      needsUrgentAttention: false,
      status: 'new_urgent',
      linkedDiscoveryId: 'disc-us-comp',
      receivedAt: '2026-11-29T06:15:00Z'
    }
  ],
  communications: [
    {
      id: 'comm-in-1',
      direction: 'inbox',
      prospectId: 'pros-1',
      recipientOrSender: 'research-compute@example.edu.ng',
      subject: 'Inquiry: Campus AI Lab Compute Quota & Student Fellowship Licensing',
      docType: 'inquiry',
      body: 'Requesting technical specs and academic pricing options for a 400-student machine learning cohort.',
      approvalStatus: 'received',
      deliveryNote: 'Inbound inquiry logged cleanly in Inbox.',
      timestamp: '2026-11-28T07:45:00Z'
    },
    {
      id: 'comm-out-1',
      direction: 'outbox',
      prospectId: 'pros-1',
      recipientOrSender: 'research-compute@example.edu.ng',
      subject: 'Proposal Draft: ABAU Campus Sovereign AI Mesh Pod (Academic Pilot)',
      docType: 'proposal',
      body: 'Prepared technical & commercial pilot quotation ($790/mo base SLA, 36/36 QA checks verified). Awaiting human executive sign-off before email dispatch.',
      approvalStatus: 'pending_human_approval',
      deliveryNote: 'Blocked until operator approves external send.',
      timestamp: '2026-11-28T10:15:00Z'
    }
  ],
  transactions: [],
  governance: {
    allowAutonomousResearch: true,
    requireHumanApprovalForComms: true,
    requireHumanApprovalForMarketplace: true,
    requireHumanApprovalForComputeSpend: true,
    monthlyResearchBudgetUsd: 1500,
    monthlyDevelopmentBudgetUsd: 5000,
    maxProjectComputeBudgetUsd: 2500
  },
  assetMintBundles: [
    {
      id: 'amb-1',
      title: 'Kainji Hydro + Campus Mesh Starter Pack',
      sourceAssetIds: ['am-1', 'am-2'],
      licenseVerified: true,
      privacyChecked: true,
      provenanceHash: '0x7e42a9c18b3f4100d21e9984c04aa12f9b1122a4',
      createdAt: '2026-11-27T15:00:00Z',
      status: 'Provenance Verified (Ready for Packaging)'
    }
  ],
  automationHealth: {
    lastSuccessfulRunAt: new Date().toISOString(),
    agentEngineStatus: 'operational',
    deploymentReadiness: 'Verified Modular Backend + Honest Telemetry Guardrails Active',
    backendErrors: []
  }
};
