import type {
  GlobalExhibitionProgramme,
  GlobalProgrammeStatus,
  ProgrammeCommercialPathway,
  ProgrammeInterestType
} from '../types/expoverse';

export const GLOBAL_SUMMITS_SECTION_TITLE = 'BAA GLOBAL EXHIBITIONS & WORLD INNOVATION SUMMITS';
export const GLOBAL_SUMMITS_TAGLINE = 'WHERE THE WORLD DISCOVERS, DEMONSTRATES AND BUILDS THE FUTURE.';

export const PROGRAMME_STATUS_META: Record<
  GlobalProgrammeStatus,
  { label: string; toneClass: string; badgeText: string; isPublicOpen: boolean }
> = {
  coming_soon: {
    label: 'Coming Soon',
    toneClass: 'text-[#FFD700] border-[#FFD700]/40 bg-[#FFD700]/10',
    badgeText: 'COMING SOON',
    isPublicOpen: false
  },
  registration_opening_soon: {
    label: 'Registration Opening Soon',
    toneClass: 'text-[#38BDF8] border-[#38BDF8]/40 bg-[#38BDF8]/10',
    badgeText: 'REGISTRATION OPENING SOON',
    isPublicOpen: false
  },
  registration_open: {
    label: 'Registration Open',
    toneClass: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60',
    badgeText: 'REGISTRATION OPEN',
    isPublicOpen: true
  },
  exhibitor_applications_open: {
    label: 'Exhibitor Applications Open',
    toneClass: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60',
    badgeText: 'EXHIBITOR APPLICATIONS OPEN',
    isPublicOpen: true
  },
  scheduled: {
    label: 'Scheduled',
    toneClass: 'text-[#38BDF8] border-[#38BDF8]/40 bg-[#38BDF8]/10',
    badgeText: 'SCHEDULED',
    isPublicOpen: true
  },
  live: {
    label: 'Live',
    toneClass: 'text-emerald-300 border-emerald-400/50 bg-emerald-900/50',
    badgeText: 'LIVE',
    isPublicOpen: true
  },
  completed: {
    label: 'Completed',
    toneClass: 'text-slate-300 border-slate-500/40 bg-slate-800/60',
    badgeText: 'COMPLETED',
    isPublicOpen: false
  },
  postponed: {
    label: 'Postponed',
    toneClass: 'text-amber-300 border-amber-500/40 bg-amber-950/60',
    badgeText: 'POSTPONED',
    isPublicOpen: false
  },
  cancelled: {
    label: 'Cancelled',
    toneClass: 'text-red-300 border-red-500/40 bg-red-950/60',
    badgeText: 'CANCELLED',
    isPublicOpen: false
  }
};

export const PROGRAMME_INTEREST_LABELS: Record<
  ProgrammeInterestType,
  { title: string; subtitle: string; cta: string }
> = {
  notify_registration: {
    title: 'Notify Me When Registration Opens',
    subtitle: 'Join the official alert list for confirmed opening notices.',
    cta: 'Join Opening Alert List'
  },
  exhibitor_application: {
    title: 'Apply to Become an Exhibitor',
    subtitle: 'Register early organization interest for future booth allocation.',
    cta: 'Submit Exhibitor Interest'
  },
  sponsor_interest: {
    title: 'Express Sponsorship Interest',
    subtitle: 'Register prospective pavilion or keynote sponsorship alignment for Owner review.',
    cta: 'Register Sponsorship Interest'
  },
  institutional_interest: {
    title: 'Register Institutional Interest',
    subtitle: 'Universities, ministries, research labs, and industry bodies.',
    cta: 'Register Institutional Interest'
  },
  speaker_demo_proposal: {
    title: 'Propose a Speaker or Demonstration',
    subtitle: 'Submit a technical showcase, research paper, or live engineering demo concept.',
    cta: 'Submit Speaker / Demo Proposal'
  },
  partnership_request: {
    title: 'Request Partnership Information',
    subtitle: 'Explore co-hosting, trade delegation, or ecosystem collaboration terms.',
    cta: 'Request Partnership Brief'
  },
  topic_submission: {
    title: 'Submit a Proposed Exhibition Topic',
    subtitle: 'Recommend tracks, technical panels, or sector problem statements.',
    cta: 'Submit Programme Topic'
  }
};

function defaultCommercialPathways(): ProgrammeCommercialPathway[] {
  return [
    {
      title: 'Exhibitor Booth Packages',
      description: 'Tiered digital and hybrid exhibition pavilions activated only after official schedule confirmation and Owner pricing approval.',
      activationState: 'locked_coming_soon'
    },
    {
      title: 'Premium Industry Pavilions',
      description: 'Multi-organization anchor halls tailored to national trade delegations, research consortia, and enterprise technology groups.',
      activationState: 'locked_coming_soon'
    },
    {
      title: 'Institutional Partnerships',
      description: 'Academic, public-sector, and standards-body collaboration charters overseen directly by the Platform Owner.',
      activationState: 'locked_coming_soon'
    },
    {
      title: 'Sponsorship Packages',
      description: 'Programme-wide and hall-specific underwriting opportunities queued strictly for manual Owner approval.',
      activationState: 'locked_coming_soon'
    },
    {
      title: 'Product Demonstrations',
      description: 'Dedicated technical walkthrough theatres and interactive sandbox showcases.',
      activationState: 'locked_coming_soon'
    },
    {
      title: 'Conference & Webinar Participation',
      description: 'Structured keynote tracks, roundtables, and BAA AI TV programme syndication.',
      activationState: 'locked_coming_soon'
    },
    {
      title: 'Featured Placements',
      description: 'Editorial directory placement curated after programme launch and verified exhibitor onboarding.',
      activationState: 'locked_coming_soon'
    },
    {
      title: 'Exhibition Advertising',
      description: 'Verified pavilion discovery placements activated only after programme schedule and payment gateway readiness.',
      activationState: 'locked_coming_soon'
    }
  ];
}

const DEFAULT_NOTICE =
  'Official Status: Coming Soon. Confirmed dates, host venues, speakers, partners, ticket pricing, and confirmed exhibitors will only be published after Platform Owner activation.';

export const INITIAL_GLOBAL_PROGRAMMES_SEED: GlobalExhibitionProgramme[] = [
  {
    id: 'prog-01-world-ai',
    programmeNumber: 1,
    slug: 'world-ai-autonomous-intelligence-expo',
    title: 'WORLD AI & AUTONOMOUS INTELLIGENCE EXPO',
    shortDescription:
      'An international showcase uniting foundation models, agentic architectures, multimodal engineering, safety evaluation, and applied enterprise AI systems.',
    fullDescription:
      'WORLD AI & AUTONOMOUS INTELLIGENCE EXPO brings together researchers, systems engineers, enterprises, and policy observers to demonstrate verifiable autonomous agent workflows, reasoning architectures, local-language intelligence, and trustworthy deployment practices across Africa and global markets.',
    category: 'Artificial Intelligence & Autonomous Systems',
    status: 'coming_soon',
    bannerUrl: '/assets/expoverse/programmes/prog_world_ai_autonomous.jpg',
    bannerAssetStatus: 'generated',
    svgSceneId: 'prog-01-world-ai',
    connectedCityIds: ['ai-innovation', 'global-education', 'science-future-research'],
    baaAcademyRoutes: [
      { label: 'BAA Future Tech Academy (AI & Agents Schools)', route: 'future-academy' },
      { label: '100-Course Master Academy', route: 'academy' }
    ],
    dealRoomFocus: 'Enterprise AI deployment pilots, autonomous workflow infrastructure, and technical co-development',
    previewZones: [
      { title: 'Autonomous Agent Evaluation Arena', focus: 'Tool-use, safety guardrails & multi-agent orchestration benchmarks' },
      { title: 'Multilingual & Low-Resource AI Hall', focus: 'African & global speech, translation, and cultural context models' },
      { title: 'Applied Enterprise AI Theatre', focus: 'Sector demonstrations across finance, healthcare, and education' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['ai-innovation-legion', 'expo-sovereign', 'exhibitor-hunter', 'booth-forge'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-02-ai-infra-datacenter',
    programmeNumber: 2,
    slug: 'global-ai-infrastructure-data-center-summit',
    title: 'GLOBAL AI INFRASTRUCTURE & DATA CENTER SUMMIT',
    shortDescription:
      'Examining hyperscale compute clusters, hydro- and liquid-cooled facilities, sovereign cloud engineering, interconnect fabrics, and resilient power architecture.',
    fullDescription:
      'GLOBAL AI INFRASTRUCTURE & DATA CENTER SUMMIT convenes infrastructure architects, energy planners, colocation operators, and compute engineers to showcase high-density GPU fabric design, PUE optimization, modular edge clusters, and regional sovereign data center strategies connected directly to UADC research.',
    category: 'Compute & Data Center Engineering',
    status: 'coming_soon',
    bannerUrl: '/assets/expoverse/programmes/prog_ai_infrastructure_datacenter.jpg',
    bannerAssetStatus: 'generated',
    svgSceneId: 'prog-02-ai-infra-datacenter',
    connectedCityIds: ['mining-autonomous-compute', 'green-technology', 'global-enterprise'],
    baaAcademyRoutes: [
      { label: 'UADC Autonomous Data Center', route: 'datacenter' },
      { label: 'UAAIG & UDWN Compute Grid', route: 'uadc-lab' },
      { label: 'UADC Engineering School', route: 'future-academy' }
    ],
    dealRoomFocus: 'Modular data center financing, sovereign compute capacity, and renewable cooling infrastructure',
    previewZones: [
      { title: 'Liquid & Immersion Cooling Engineering Bay', focus: 'Sub-1.10 PUE thermal telemetry and rack power density' },
      { title: 'Regional Sovereign Cloud Pavilion', focus: 'Edge interconnect topologies across emerging digital corridors' },
      { title: 'Hyperscale Power & Storage Gallery', focus: 'NVMe fabrics, optical switching, and hybrid renewable baseload' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['mining-intelligence', 'exhibitor-hunter', 'sponsor-magnet'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-03-robotics-humanoid',
    programmeNumber: 3,
    slug: 'world-robotics-humanoid-ai-automation-expo',
    title: 'WORLD ROBOTICS, HUMANOID AI & AUTOMATION EXPO',
    shortDescription:
      'Showcasing articulated industrial robotics, dexterous manipulation, bipedal humanoid prototypes, autonomous drones, and embodied spatial intelligence.',
    fullDescription:
      'WORLD ROBOTICS, HUMANOID AI & AUTOMATION EXPO highlights breakthroughs in actuator engineering, sim-to-real motor control, autonomous inspection systems, warehouse coordination, and safety-certified human-robot collaboration across industrial and service environments.',
    category: 'Robotics, Embodied AI & Automation',
    status: 'coming_soon',
    bannerUrl: '/assets/expoverse/programmes/prog_world_robotics_humanoid.jpg',
    bannerAssetStatus: 'generated',
    svgSceneId: 'prog-03-robotics-humanoid',
    connectedCityIds: ['robotics-iot', 'ai-innovation', 'science-future-research'],
    baaAcademyRoutes: [
      { label: 'IoT, Robotics & Intelligent Infrastructure School', route: 'future-academy' },
      { label: 'M2M ORE Machine Economy', route: 'm2m-ore' }
    ],
    dealRoomFocus: 'Industrial automation tooling, robotic field deployments, and hardware prototyping consortia',
    previewZones: [
      { title: 'Embodied Control & Locomotion Hall', focus: 'Bipedal balance, vision-language-action, and dexterous grippers' },
      { title: 'Industrial Cobot & Mechatronics Floor', focus: 'Safety-rated factory assembly and warehouse swarms' },
      { title: 'Autonomous Aerial & Field Drones Bay', focus: 'Surveying, agricultural spraying, and emergency relay' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['ai-innovation-legion', 'booth-forge', 'exhibitor-hunter'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-04-blockchain-web3',
    programmeNumber: 4,
    slug: 'global-blockchain-web3-digital-economy-expo',
    title: 'GLOBAL BLOCKCHAIN, WEB3 & DIGITAL ECONOMY EXPO',
    shortDescription:
      'Focused on layer-2 scaling, formal smart-contract auditing, cryptographic privacy, cross-border settlement rails, and transparent regulatory frameworks.',
    fullDescription:
      'GLOBAL BLOCKCHAIN, WEB3 & DIGITAL ECONOMY EXPO connects protocol architects, security auditors, legal scholars, and digital infrastructure builders to demonstrate audited decentralized systems, verifiable settlement engineering, and institutional Web3 governance without speculative hype.',
    category: 'Blockchain, Cryptography & Web3 Infrastructure',
    status: 'coming_soon',
    bannerUrl: '/assets/expoverse/programmes/prog_blockchain_web3_economy.jpg',
    bannerAssetStatus: 'generated',
    svgSceneId: 'prog-04-blockchain-web3',
    connectedCityIds: ['blockchain-web3', 'fintech-global-commerce', 'minting-digital-assets'],
    baaAcademyRoutes: [
      { label: 'Blockchain & Web3 School', route: 'future-academy' },
      { label: 'Global Policy Observatory', route: 'observatory' },
      { label: 'BaaCoin Exchange & Wallet', route: 'exchange' }
    ],
    dealRoomFocus: 'Protocol infrastructure, formal security audits, and regulated cross-border rails',
    previewZones: [
      { title: 'Zero-Knowledge & Formal Verification Theatre', focus: 'Circuit proofs, static contract auditing, and key custody' },
      { title: 'Cross-Border Settlement & L2 Concourse', focus: 'Rollup interoperability, stable settlement & public ledgers' },
      { title: 'Global Policy & Regulatory Dialogue Lounge', focus: 'Digital asset compliance and consumer-protection standards' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['blockchain-nexus', 'expo-sovereign', 'dealmaker-ai'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-05-energy-battery-cleantech',
    programmeNumber: 5,
    slug: 'world-energy-battery-clean-technology-summit',
    title: 'WORLD ENERGY, BATTERY & CLEAN TECHNOLOGY SUMMIT',
    shortDescription:
      'Spotlighting solid-state storage, utility-scale microgrids, solar thermal engineering, green hydrogen production, and zero-carbon industrial electrification.',
    fullDescription:
      'WORLD ENERGY, BATTERY & CLEAN TECHNOLOGY SUMMIT addresses urgent generation, storage, and grid modernization challenges by showcasing battery chemistries, smart invertor microgrids, industrial heat decarbonization, and clean energy architectures built to power both communities and compute.',
    category: 'Clean Energy & Storage Engineering',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-05-energy-battery',
    connectedCityIds: ['green-technology', 'mining-autonomous-compute', 'african-innovation'],
    baaAcademyRoutes: [
      { label: 'Regenerative & Frontier Intelligence School', route: 'future-academy' },
      { label: 'UADC Green Power Grid', route: 'datacenter' }
    ],
    dealRoomFocus: 'Commercial solar microgrids, battery manufacturing plants, and clean industrial power procurement',
    previewZones: [
      { title: 'Next-Gen Battery & Cell Chemistry Pavilion', focus: 'LFP, sodium-ion, solid-state diagnostics & lifecycle recycling' },
      { title: 'Community & Industrial Microgrid Gallery', focus: 'Hybrid solar, hydro and smart load-balancing controllers' },
      { title: 'Grid Storage & Clean Hydrogen Stage', focus: 'Electrolyzers, utility peaking, and industrial electrification' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['mining-intelligence', 'sponsor-magnet', 'exhibitor-hunter'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-06-quantum-computing',
    programmeNumber: 6,
    slug: 'quantum-computing-next-generation-technology-expo',
    title: 'QUANTUM COMPUTING & NEXT-GENERATION TECHNOLOGY EXPO',
    shortDescription:
      'Exploring fault-tolerant qubit modalities, cryogenic control hardware, post-quantum cryptography migration, quantum sensing, and photonic computation.',
    fullDescription:
      'QUANTUM COMPUTING & NEXT-GENERATION TECHNOLOGY EXPO brings foundational physics and applied computing engineers together to present hybrid quantum-classical workflows, NIST post-quantum cryptographic migration paths, quantum metrology, and materials-simulation roadmaps.',
    category: 'Quantum Computing & Frontier Physics',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-06-quantum',
    connectedCityIds: ['science-future-research', 'ai-innovation', 'blockchain-web3'],
    baaAcademyRoutes: [
      { label: 'Regenerative, Symbiotic & Frontier Intelligence School', route: 'future-academy' },
      { label: 'Global Solution Factory', route: 'solution-factory' }
    ],
    dealRoomFocus: 'Post-quantum security readiness, photonic accelerators, and national R&D compute fellowships',
    previewZones: [
      { title: 'Cryogenic & Qubit Architecture Pavilion', focus: 'Superconducting, trapped-ion, and neutral-atom hardware engineering' },
      { title: 'Post-Quantum Cryptography Migration Lab', focus: 'Lattice-based encryption transitions for enterprise & banking' },
      { title: 'Quantum Chemistry & Optimization Theatre', focus: 'Molecular simulation and combinatorial logistics benchmarks' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['ai-innovation-legion', 'blockchain-nexus', 'expo-sovereign'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-07-semiconductor-electronics',
    programmeNumber: 7,
    slug: 'global-semiconductor-chip-advanced-electronics-expo',
    title: 'GLOBAL SEMICONDUCTOR, CHIP & ADVANCED ELECTRONICS EXPO',
    shortDescription:
      'Highlighting RISC-V open silicon, custom AI inference ASICs, chiplet packaging, EDA verification tooling, PCB fabrication, and hardware supply resilience.',
    fullDescription:
      'GLOBAL SEMICONDUCTOR, CHIP & ADVANCED ELECTRONICS EXPO gathers silicon architects, foundry technologists, embedded systems teams, and electronics manufacturers to demonstrate custom accelerators, open instruction-set designs, ATP packaging, and regional electronics assembly capacity.',
    category: 'Semiconductors & Hardware Silicon',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-07-semiconductor',
    connectedCityIds: ['robotics-iot', 'mining-autonomous-compute', 'global-enterprise'],
    baaAcademyRoutes: [
      { label: 'CE Colony Hardware Engineering', route: 'ce-colony' },
      { label: 'IoT & Intelligent Infrastructure School', route: 'future-academy' }
    ],
    dealRoomFocus: 'Open RISC-V chip design houses, OSAT testing labs, and precision PCB manufacturing',
    previewZones: [
      { title: 'Custom AI Silicon & Chiplet Concourse', focus: 'Low-power NPUs, HBM interconnects, and wafer-scale concepts' },
      { title: 'Open RISC-V & EDA Tooling Atelier', focus: 'Formal RTL verification, FPGA prototyping, and open PDKs' },
      { title: 'Testing, Packaging & Sensor Assembly Bay', focus: 'Thermal test rigs, photonics packaging, and MEMS sensors' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['mining-intelligence', 'exhibitor-hunter', 'dealmaker-ai'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-08-cybersecurity-trust',
    programmeNumber: 8,
    slug: 'world-cybersecurity-digital-trust-identity-summit',
    title: 'WORLD CYBERSECURITY, DIGITAL TRUST & IDENTITY SUMMIT',
    shortDescription:
      'Addressing zero-trust architectures, autonomous threat detection, verifiable digital identity, hardware attestation, and critical infrastructure defence.',
    fullDescription:
      'WORLD CYBERSECURITY, DIGITAL TRUST & IDENTITY SUMMIT convenes security defenders, incident-response leaders, privacy architects, and institutional CISOs to examine AI-driven defensive intelligence, tamper-evident audit chains, verifiable credentials, and resilient digital public trust.',
    category: 'Cybersecurity & Digital Trust',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-08-cybersecurity',
    connectedCityIds: ['global-enterprise', 'blockchain-web3', 'ai-innovation'],
    baaAcademyRoutes: [
      { label: 'Governance Institute (PVAIDC)', route: 'governance' },
      { label: 'Blockchain & Web3 Security School', route: 'future-academy' }
    ],
    dealRoomFocus: 'SOC automation, cryptographic identity infrastructure, and critical infrastructure protection',
    previewZones: [
      { title: 'Autonomous Threat Defence Operations Bay', focus: 'Anomaly detection, deception honeypots & forensic audit trails' },
      { title: 'Verifiable Digital Identity & Privacy Hall', focus: 'Selective-disclosure credentials and citizen-controlled trust' },
      { title: 'Critical Infrastructure Resilience Forum', focus: 'Telecom, energy grid, and financial clearing defence' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['expo-sovereign', 'blockchain-nexus', 'exhibitor-hunter'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-09-biotech-health',
    programmeNumber: 9,
    slug: 'global-biotechnology-health-medical-innovation-expo',
    title: 'GLOBAL BIOTECHNOLOGY, HEALTH & MEDICAL INNOVATION EXPO',
    shortDescription:
      'Presenting computational biology, point-of-care diagnostics, medical robotics, genomics data ethics, telemedicine systems, and pharmaceutical quality.',
    fullDescription:
      'GLOBAL BIOTECHNOLOGY, HEALTH & MEDICAL INNOVATION EXPO unites clinicians, bioengineers, laboratory instrument builders, and public-health institutions to demonstrate protein-folding research pipelines, rapid diagnostic devices, cold-chain monitoring, and equitable regional healthcare technology.',
    category: 'Biotechnology, Health & Life Sciences',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-09-biotech',
    connectedCityIds: ['science-future-research', 'ai-innovation', 'african-innovation'],
    baaAcademyRoutes: [
      { label: 'Regenerative & Frontier Intelligence School', route: 'future-academy' },
      { label: 'Global Solution Factory', route: 'solution-factory' }
    ],
    dealRoomFocus: 'Point-of-care diagnostics manufacturing, vaccine cold chains, and clinical AI validation',
    previewZones: [
      { title: 'Computational Biology & Protein Design Lab', focus: 'In-silico molecular screening and wet-lab automation' },
      { title: 'Diagnostics & Connected Clinic Pavilion', focus: 'Low-power ultrasound, rapid assays, and rural telehealth' },
      { title: 'Genomic Diversity & Bio-Ethics Symposium', focus: 'Representative datasets and patient-sovereign consent models' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['ai-innovation-legion', 'expo-sovereign', 'sponsor-magnet'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-10-agritech-food',
    programmeNumber: 10,
    slug: 'world-agritech-food-security-future-farming-expo',
    title: 'WORLD AGRITECH, FOOD SECURITY & FUTURE FARMING EXPO',
    shortDescription:
      'Advancing precision irrigation, soil microbiology analytics, autonomous crop monitoring, solar cold-storage logistics, and climate-resilient seed systems.',
    fullDescription:
      'WORLD AGRITECH, FOOD SECURITY & FUTURE FARMING EXPO focuses on practical technology lifting agricultural productivity and reducing post-harvest loss through satellite crop intelligence, solar-powered cold chains, controlled-environment farming, and fair smallholder market access.',
    category: 'AgriTech & Food Systems',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-10-agritech',
    connectedCityIds: ['african-innovation', 'green-technology', 'robotics-iot'],
    baaAcademyRoutes: [
      { label: 'IoT & Precision Infrastructure School', route: 'future-academy' },
      { label: 'Global Solution Factory', route: 'solution-factory' }
    ],
    dealRoomFocus: 'Solar cold-chain hubs, precision irrigation cooperatives, and agro-processing equipment',
    previewZones: [
      { title: 'Precision Soil, Drone & Satellite Mapping Hall', focus: 'Moisture telemetry, yield forecasting, and targeted inputs' },
      { title: 'Solar Cold-Chain & Post-Harvest Pavilion', focus: 'Zero-loss rural cooling hubs and trace-verified preservation' },
      { title: 'Controlled Environment & Seed Resilience Bay', focus: 'Vertical hydroponics and drought-tolerant crop R&D' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['exhibitor-hunter', 'dealmaker-ai', 'booth-forge'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-11-mining-minerals',
    programmeNumber: 11,
    slug: 'global-mining-critical-minerals-resource-tech-expo',
    title: 'GLOBAL MINING, CRITICAL MINERALS & RESOURCE TECHNOLOGY EXPO',
    shortDescription:
      'Covering geological AI exploration, ethical mineral provenance, zero-harm automated extraction, tailings rehabilitation, and in-country value-add refining.',
    fullDescription:
      'GLOBAL MINING, CRITICAL MINERALS & RESOURCE TECHNOLOGY EXPO addresses sustainable extraction, geological surveying, battery-grade mineral beneficiation, autonomous underground safety systems, and verifiable supply-chain provenance across Africa and resource-producing economies.',
    category: 'Critical Minerals & Resource Engineering',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-11-minerals',
    connectedCityIds: ['mining-autonomous-compute', 'african-innovation', 'green-technology'],
    baaAcademyRoutes: [
      { label: 'IoT & Industrial Infrastructure School', route: 'future-academy' },
      { label: 'Global Deal Room', route: 'deal-room' }
    ],
    dealRoomFocus: 'Local mineral beneficiation plants, autonomous safety instrumentation, and ESG provenance ledgers',
    previewZones: [
      { title: 'Geospatial Surveying & Subsurface AI Hall', focus: 'Hyperspectral core scanning and low-impact exploration' },
      { title: 'Autonomous Underground Safety & Fleet Bay', focus: 'Remote-operated equipment, ventilation sensors & telemetry' },
      { title: 'Ethical Refining & Provenance Gallery', focus: 'Water-recycling beneficiation and audited chain-of-custody' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['mining-intelligence', 'dealmaker-ai', 'sponsor-magnet'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-12-space-aerospace',
    programmeNumber: 12,
    slug: 'world-space-satellite-future-aerospace-expo',
    title: 'WORLD SPACE, SATELLITE & FUTURE AEROSPACE EXPO',
    shortDescription:
      'Featuring small-satellite constellations, Earth observation analytics, non-terrestrial broadband connectivity, clean propulsion, and orbital engineering.',
    fullDescription:
      'WORLD SPACE, SATELLITE & FUTURE AEROSPACE EXPO highlights LEO communication constellations, high-resolution Earth observation for climate and urban planning, cubesat university engineering programmes, electric aviation, and aerospace materials testing.',
    category: 'Aerospace, Satellite & Orbital Systems',
    status: 'coming_soon',
    bannerUrl: '/assets/expoverse/programmes/prog_world_space_aerospace.jpg',
    bannerAssetStatus: 'generated',
    svgSceneId: 'prog-12-space-aerospace',
    connectedCityIds: ['science-future-research', 'robotics-iot', 'green-technology'],
    baaAcademyRoutes: [
      { label: 'Future Tech Academy STEM Tracks', route: 'future-academy' },
      { label: 'International Youth AI Programme', route: 'intl-youth-ai' }
    ],
    dealRoomFocus: 'Earth observation SaaS for agriculture/maritime, cubesat ground stations, and broadband connectivity',
    previewZones: [
      { title: 'Small-Satellite & Cubesat Engineering Hall', focus: 'Modular avionics, optical payloads, and thermal testing' },
      { title: 'Earth Observation & Geospatial Analytics Stage', focus: 'Flood warning, deforestation tracking, and maritime security' },
      { title: 'Non-Terrestrial Connectivity & Aviation Bay', focus: 'Direct-to-device rural links and electric VTOL R&D' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['expo-sovereign', 'exhibitor-hunter', 'sponsor-magnet'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-13-future-mobility',
    programmeNumber: 13,
    slug: 'global-future-mobility-autonomous-transport-expo',
    title: 'GLOBAL FUTURE MOBILITY & AUTONOMOUS TRANSPORT EXPO',
    shortDescription:
      'Integrating electric two- and four-wheel fleets, battery-swapping corridors, autonomous perception stacks, smart transit rail, and urban charging grids.',
    fullDescription:
      'GLOBAL FUTURE MOBILITY & AUTONOMOUS TRANSPORT EXPO showcases electric commercial logistics, rapid battery-swapping networks built for high-density emerging cities, V2X traffic safety sensors, and autonomous fleet dispatch engineering.',
    category: 'Electric Mobility & Intelligent Transport',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-13-mobility',
    connectedCityIds: ['robotics-iot', 'green-technology', 'african-innovation'],
    baaAcademyRoutes: [
      { label: 'IoT & Intelligent Infrastructure School', route: 'future-academy' },
      { label: 'General Marketplace', route: 'general-marketplace' }
    ],
    dealRoomFocus: 'EV fleet electrification, urban battery-swap stations, and smart municipal bus telemetry',
    previewZones: [
      { title: 'Electric Commercial & Two-Wheeler Concourse', focus: 'Solar-charged battery swapping and last-mile cargo EVs' },
      { title: 'Autonomous Perception & V2X Safety Lab', focus: 'LiDAR/radar sensor fusion in unstructured urban traffic' },
      { title: 'Charging Grids & Intelligent Transit Forum', focus: 'Load-aware depot chargers and multimodal passenger routing' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['exhibitor-hunter', 'ai-innovation-legion', 'dealmaker-ai'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-14-fintech-payments',
    programmeNumber: 14,
    slug: 'world-fintech-digital-banking-payment-innovation-summit',
    title: 'WORLD FINTECH, DIGITAL BANKING & PAYMENT INNOVATION SUMMIT',
    shortDescription:
      'Dedicated to instant payment switches, merchant API infrastructure, cross-border FX liquidity, fraud telemetry, and inclusive digital banking.',
    fullDescription:
      'WORLD FINTECH, DIGITAL BANKING & PAYMENT INNOVATION SUMMIT convenes payment processors, core-banking architects, compliance officers, and treasury operators to examine real-time interbank settlement, SME credit underwriting, offline-resilient payments, and webhook integrity.',
    category: 'FinTech, Banking & Global Payments',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-14-fintech',
    connectedCityIds: ['fintech-global-commerce', 'blockchain-web3', 'global-enterprise'],
    baaAcademyRoutes: [
      { label: 'Global Deal Room & Funding Exchange', route: 'deal-room' },
      { label: 'Blockchain & Web3 School', route: 'future-academy' }
    ],
    dealRoomFocus: 'Instant cross-border payment corridors, treasury automation, and SME embedded finance',
    previewZones: [
      { title: 'Real-Time Payment Rails & ISO 20022 Hall', focus: 'Instant settlement APIs, webhook security & reconciliation' },
      { title: 'Cross-Border Liquidity & Treasury Stage', focus: 'Pan-African & global multi-currency clearing architecture' },
      { title: 'Risk, Fraud AI & Compliance Lounge', focus: 'Behavioral transaction scoring and AML telemetry' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['fintech-frontier', 'dealmaker-ai', 'revenue-catalyst'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-15-tokenization-nft',
    programmeNumber: 15,
    slug: 'global-tokenization-nft-digital-ownership-expo',
    title: 'GLOBAL TOKENIZATION, NFT & DIGITAL OWNERSHIP EXPO',
    shortDescription:
      'Examining verifiable credential attestations, IP provenance, tokenized commercial real-world records, programmable licensing, and creator asset registries.',
    fullDescription:
      'GLOBAL TOKENIZATION, NFT & DIGITAL OWNERSHIP EXPO centers on real utility standards—such as academic credentials, music and film rights ledgers, ERC-4907 licensing rentals, and auditable provenance registries—explicitly grounded in transparency and compliant governance.',
    category: 'Digital Ownership, Provenance & Tokenization',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-15-tokenization',
    connectedCityIds: ['minting-digital-assets', 'blockchain-web3', 'creator-economy'],
    baaAcademyRoutes: [
      { label: 'Aurum Digital Asset Network', route: 'aurum-colony' },
      { label: 'Mind Hive Knowledge Exchange (KCX)', route: 'kcx' }
    ],
    dealRoomFocus: 'Compliant IP rights registries, verifiable academic diplomas, and auditable asset custody',
    previewZones: [
      { title: 'Verifiable Credentials & Diploma Vault', focus: 'Tamper-evident certification proofs & institutional issuance' },
      { title: 'Creator IP & Royalty Provenance Gallery', focus: 'Transparent licensing contracts and Origin DNA tracking' },
      { title: 'Regulated Asset Registry Clinic', focus: 'Legal custody, testnet sandboxes, and disclosure frameworks' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['mintverse', 'blockchain-nexus', 'exhibitor-hunter'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-16-education-skills',
    programmeNumber: 16,
    slug: 'world-education-future-skills-ai-learning-summit',
    title: 'WORLD EDUCATION, FUTURE SKILLS & AI LEARNING SUMMIT',
    shortDescription:
      'Connecting universities, technical academies, youth engineering initiatives, adaptive AI tutoring systems, and verifiable workforce certification programmes.',
    fullDescription:
      'WORLD EDUCATION, FUTURE SKILLS & AI LEARNING SUMMIT bridges curriculum architects, university deans, and workforce ministries to showcase practical AI engineering pedagogy, multilingual tutoring tools, safe student sandboxes, and employer-verifiable skills registries.',
    category: 'Global Education & Workforce Transformation',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-16-education',
    connectedCityIds: ['global-education', 'ai-innovation', 'african-innovation'],
    baaAcademyRoutes: [
      { label: 'BAA Future Tech Academy (30 Certifications)', route: 'future-academy' },
      { label: 'NYAIE Youth AI Flagship', route: 'nyaie' },
      { label: 'Pan-African AI University', route: 'university' }
    ],
    dealRoomFocus: 'National workforce upskilling contracts, university lab partnerships, and bilingual EdTech',
    previewZones: [
      { title: 'Youth & University AI Engineering Hall', focus: 'Practical lab curricula and student portfolio benchmarks' },
      { title: 'Adaptive & Multilingual AI Tutor Stage', focus: 'Offline-first study tools and teacher co-pilot workflows' },
      { title: 'Verifiable Workforce Credentialing Concours', focus: 'Portfolio assessment and tamper-proof graduate registries' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['eduworld', 'polyglot', 'avatar-ambassador'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-17-africa-innovation',
    programmeNumber: 17,
    slug: 'africa-global-innovation-industrial-transformation-expo',
    title: 'AFRICA GLOBAL INNOVATION & INDUSTRIAL TRANSFORMATION EXPO',
    shortDescription:
      'Showcasing continental African software engineering, local manufacturing, clean industrial parks, youth technical talent, and cross-border AfCFTA trade tech.',
    fullDescription:
      'AFRICA GLOBAL INNOVATION & INDUSTRIAL TRANSFORMATION EXPO puts African engineers, founders, universities, manufacturers, and industrial corridors at center stage—connecting builders across Lagos, Port Harcourt, Nairobi, Accra, Kigali, Cairo, and Johannesburg with global institutional buyers.',
    category: 'African Innovation & Industrialization',
    status: 'coming_soon',
    bannerUrl: '/assets/expoverse/programmes/prog_africa_innovation_industrial.jpg',
    bannerAssetStatus: 'generated',
    svgSceneId: 'prog-17-africa-innovation',
    connectedCityIds: ['african-innovation', 'global-enterprise', 'global-education'],
    baaAcademyRoutes: [
      { label: 'Africa Youth AI Programme', route: 'africa-youth-ai' },
      { label: 'CE Colony V12 Engineering', route: 'ce-colony' },
      { label: 'Global Deal Room', route: 'deal-room' }
    ],
    dealRoomFocus: 'Cross-border AfCFTA logistics tech, regional industrial assembly, and African deep-tech ventures',
    previewZones: [
      { title: 'Continental Builders & Deep-Tech Concourse', focus: 'Hardware, SaaS, biotech, and agro-industrial teams across Africa' },
      { title: 'AfCFTA Digital Trade & Corridors Pavilion', focus: 'Customs interoperability, port clearing & rail telemetry' },
      { title: 'Youth Engineering & Innovation Foundry', focus: 'University spinouts and applied municipal engineering' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['expo-sovereign', 'dealmaker-ai', 'exhibitor-hunter', 'polyglot'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-18-startup-investment',
    programmeNumber: 18,
    slug: 'global-startup-entrepreneurship-investment-expo',
    title: 'GLOBAL STARTUP, ENTREPRENEURSHIP & INVESTMENT EXPO',
    shortDescription:
      'Providing structured due-diligence showcases, product-demo theatres, founder clinics, corporate venture partnering, and transparent capital introductions.',
    fullDescription:
      'GLOBAL STARTUP, ENTREPRENEURSHIP & INVESTMENT EXPO unites verified early- and growth-stage builders with institutional capital providers, corporate procurement leads, and venture studios—with every introduction explicitly subject to human diligence and regulatory compliance.',
    category: 'Venture Creation, Startups & Capital',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-18-startup',
    connectedCityIds: ['global-enterprise', 'fintech-global-commerce', 'ai-innovation'],
    baaAcademyRoutes: [
      { label: 'Global Deal Room & Funding Exchange', route: 'deal-room' },
      { label: 'Projects & Venture Grants', route: 'projects' },
      { label: 'Mind Hive Genesis Venture Studio', route: 'genesis' }
    ],
    dealRoomFocus: 'Seed-to-Series-B technical diligence, corporate pilot mandates, and cross-border syndicate matching',
    previewZones: [
      { title: 'Technical Product Demo Arena', focus: 'Live architecture demos without marketing fluff' },
      { title: 'Institutional Diligence & Deal Lounge', focus: 'Structured 1-on-1 venture meetings and procurement briefs' },
      { title: 'Founder Operations & Governance Clinic', focus: 'Unit economics, IP protection, and audit readiness' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['dealmaker-ai', 'sponsor-magnet', 'exhibitor-hunter'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-19-creator-film-media',
    programmeNumber: 19,
    slug: 'world-creator-economy-film-immersive-media-expo',
    title: 'WORLD CREATOR ECONOMY, FILM & IMMERSIVE MEDIA EXPO',
    shortDescription:
      'Exploring AI-assisted cinema production, spatial audio, African & global storytelling studios, interactive books, and fair creator monetization infrastructure.',
    fullDescription:
      'WORLD CREATOR ECONOMY, FILM & IMMERSIVE MEDIA EXPO brings filmmakers, animators, authors, broadcast studios, and media technologists together to demonstrate virtual production stages, multilingual dubbing workflows, and transparent 60/40 creator revenue systems.',
    category: 'Creator Economy, Film & Immersive Media',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-19-creator',
    connectedCityIds: ['creator-economy', 'minting-digital-assets', 'african-innovation'],
    baaAcademyRoutes: [
      { label: 'BAA AI TV Network 24/7', route: 'tv' },
      { label: 'BAA Explainer Video Studio', route: 'explainer-studio' },
      { label: 'BAA 4D Digital Library', route: 'ebooks' }
    ],
    dealRoomFocus: 'Virtual production soundstages, AI localization studios, and syndication financing',
    previewZones: [
      { title: 'Virtual Production & Spatial Cinema Hall', focus: 'LED volume lighting, real-time camera tracking, and VFX' },
      { title: 'Multilingual Voice & Dubbing Studio', focus: 'Ethically licensed neural translation for African & global cinema' },
      { title: 'Interactive Publishing & Creator IP Bay', focus: 'Living books, serialized web media, and direct creator payouts' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['livecast', 'polyglot', 'booth-forge'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-20-smart-cities-iot',
    programmeNumber: 20,
    slug: 'global-smart-cities-iot-intelligent-infrastructure-summit',
    title: 'GLOBAL SMART CITIES, IoT & INTELLIGENT INFRASTRUCTURE SUMMIT',
    shortDescription:
      'Focused on digital urban twins, low-power LoRaWAN & 5G sensor meshes, smart water and waste grids, municipal broadband, and predictive civil maintenance.',
    fullDescription:
      'GLOBAL SMART CITIES, IoT & INTELLIGENT INFRASTRUCTURE SUMMIT unites city planners, civil engineers, telecom carriers, and IoT hardware builders to demonstrate flood-sensor networks, intelligent street lighting, public transit telemetry, and privacy-respecting urban analytics.',
    category: 'Smart Cities, IoT & Civil Systems',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-20-smart-cities',
    connectedCityIds: ['robotics-iot', 'green-technology', 'global-enterprise'],
    baaAcademyRoutes: [
      { label: 'IoT, Robotics & Intelligent Infrastructure School', route: 'future-academy' },
      { label: 'Global Policy Observatory', route: 'observatory' }
    ],
    dealRoomFocus: 'Municipal IoT sensor grids, structural bridge monitoring, and smart utility metering',
    previewZones: [
      { title: 'Urban Digital Twin & GIS Command Gallery', focus: '3D city simulation for drainage, zoning, and emergency access' },
      { title: 'LPWAN, Edge Mesh & Utility Metering Bay', focus: 'Solar street poles, leakage detectors, and grid balancing' },
      { title: 'Civic Privacy & Open Standards Forum', focus: 'Non-surveillance telemetry governance for cities' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['exhibitor-hunter', 'expo-sovereign', 'sponsor-magnet'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-21-climate-water-resilience',
    programmeNumber: 21,
    slug: 'world-climate-water-environmental-resilience-expo',
    title: 'WORLD CLIMATE, WATER & ENVIRONMENTAL RESILIENCE EXPO',
    shortDescription:
      'Highlighting atmospheric water harvesting, desalination membranes, AI flood forecasting, circular waste recovery, reforestation telemetry, and ocean restoration.',
    fullDescription:
      'WORLD CLIMATE, WATER & ENVIRONMENTAL RESILIENCE EXPO presents deployable engineering for clean water security, drought mitigation, flood early-warning networks, methane monitoring, and ecological regeneration across vulnerable watersheds and coastal corridors.',
    category: 'Climate Resilience, Water & Regenerative Tech',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-21-climate-water',
    connectedCityIds: ['green-technology', 'science-future-research', 'african-innovation'],
    baaAcademyRoutes: [
      { label: 'Regenerative, Symbiotic & Frontier Intelligence School', route: 'future-academy' },
      { label: 'Global Solution Factory', route: 'solution-factory' }
    ],
    dealRoomFocus: 'Solar desalination plants, watershed restoration telemetry, and circular waste-to-resource facilities',
    previewZones: [
      { title: 'Desalination, Purification & Hydro Lab', focus: 'Off-grid brackish water treatment and smart aquifer monitoring' },
      { title: 'Flood Early-Warning & Weather Modeling Bay', focus: 'High-resolution hydrology models and community alerts' },
      { title: 'Circular Materials & Carbon Accounting Stage', focus: 'Industrial waste upcycling and sensor-verified ecological projects' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['expo-sovereign', 'exhibitor-hunter', 'dealmaker-ai'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-22-advanced-manufacturing',
    programmeNumber: 22,
    slug: 'global-advanced-manufacturing-industry-5-0-expo',
    title: 'GLOBAL ADVANCED MANUFACTURING & INDUSTRY 5.0 EXPO',
    shortDescription:
      'Uniting additive 3D metal printing, human-centric factory intelligence, computer-vision quality inspection, digital factory twins, and predictive maintenance.',
    fullDescription:
      'GLOBAL ADVANCED MANUFACTURING & INDUSTRY 5.0 EXPO focuses on precision, resilient, and worker-empowered factories—combining collaborative robotics, non-destructive optical inspection, generative CAD engineering, and localized spare-parts fabrication.',
    category: 'Advanced Manufacturing & Industry 5.0',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-22-manufacturing',
    connectedCityIds: ['robotics-iot', 'global-enterprise', 'african-innovation'],
    baaAcademyRoutes: [
      { label: 'IoT & Robotics Engineering School', route: 'future-academy' },
      { label: 'CE Colony V12 Hardware Network', route: 'ce-colony' }
    ],
    dealRoomFocus: 'Regional contract manufacturing facilities, 3D industrial metal tooling, and QA automation',
    previewZones: [
      { title: 'Additive Manufacturing & Generative CAD Bay', focus: 'Metal binder-jetting, composites, and rapid spare-parts production' },
      { title: 'Human-Centric Industry 5.0 Cell', focus: 'Worker-assistive cobots, AR maintenance overlays, and safety sensors' },
      { title: 'Optical QA & Predictive Maintenance Gallery', focus: 'Sub-millimeter vision defect detection and vibration telemetry' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['exhibitor-hunter', 'booth-forge', 'sponsor-magnet'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-23-logistics-supply-chain',
    programmeNumber: 23,
    slug: 'world-logistics-supply-chain-global-trade-expo',
    title: 'WORLD LOGISTICS, SUPPLY CHAIN & GLOBAL TRADE EXPO',
    shortDescription:
      'Addressing automated port terminals, electronic trade bills of lading, cold-chain telemetry, customs digitization, and resilient multi-modal routing.',
    fullDescription:
      'WORLD LOGISTICS, SUPPLY CHAIN & GLOBAL TRADE EXPO brings shipping lines, freight forwarders, customs authorities, and supply-chain software architects together to demonstrate paperless cross-border trade documentation, container IoT tracking, and warehouse orchestration.',
    category: 'Global Logistics, Ports & Supply Chain',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-23-logistics',
    connectedCityIds: ['global-enterprise', 'fintech-global-commerce', 'robotics-iot'],
    baaAcademyRoutes: [
      { label: 'Global Deal Room & Trade Mandates', route: 'deal-room' },
      { label: 'M2M ORE Automated Commerce', route: 'm2m-ore' }
    ],
    dealRoomFocus: 'Port automation software, digital customs single-windows, and cold-chain fleet instrumentation',
    previewZones: [
      { title: 'Electronic Trade Docs & Customs Single-Window', focus: 'Verifiable eBLs, origin certificates, and rapid border clearance' },
      { title: 'Smart Port, Rail & Yard Automation Hall', focus: 'Crane scheduling, container telemetry, and intermodal planning' },
      { title: 'Resilient Supply Risk & Inventory Theatre', focus: 'Multi-tier disruption simulation and demand forecasting' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['fintech-frontier', 'dealmaker-ai', 'exhibitor-hunter'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  },
  {
    id: 'prog-24-digital-government-sovereign-ai',
    programmeNumber: 24,
    slug: 'global-digital-government-sovereign-ai-public-innovation-summit',
    title: 'GLOBAL DIGITAL GOVERNMENT, SOVEREIGN AI & PUBLIC INNOVATION SUMMIT',
    shortDescription:
      'Convening public-sector technologists, policy researchers, and digital public infrastructure teams on open standards, AI governance, and citizen service delivery.',
    fullDescription:
      'GLOBAL DIGITAL GOVERNMENT, SOVEREIGN AI & PUBLIC INNOVATION SUMMIT examines verifiable digital public infrastructure (DPI), open-source legislative tracking, ethical sovereign AI compute strategies, procurement transparency, and multilingual citizen access.',
    category: 'Digital Government & Sovereign AI Policy',
    status: 'coming_soon',
    bannerUrl: '',
    bannerAssetStatus: 'architectural_preview_pending_render',
    svgSceneId: 'prog-24-digital-gov',
    connectedCityIds: ['global-education', 'blockchain-web3', 'ai-innovation'],
    baaAcademyRoutes: [
      { label: 'Global Policy Intelligence Observatory', route: 'observatory' },
      { label: 'PVAIDC Governance Institute', route: 'governance' },
      { label: 'NYAIE Public Workforce Pipeline', route: 'nyaie' }
    ],
    dealRoomFocus: 'Digital public infrastructure interoperability, open procurement systems, and sovereign language models',
    previewZones: [
      { title: 'Digital Public Infrastructure (DPI) Concourse', focus: 'Interoperable identity, civil registries, and open APIs' },
      { title: 'Sovereign AI Governance & Policy Lab', focus: 'Algorithmic audit frameworks, safety testing, and legislation' },
      { title: 'Multilingual Citizen Access Theatre', focus: 'Voice & text access across local national languages' }
    ],
    commercialOpportunities: defaultCommercialPathways(),
    commercialActivationEnabled: false,
    assignedLegions: ['expo-sovereign', 'polyglot', 'ai-innovation-legion'],
    officialNotice: DEFAULT_NOTICE,
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z'
  }
];
