import type {
  ExhibitionBooth,
  ExhibitionCity,
  ExhibitionEvent,
  ExhibitionLegion,
  ExhibitorPackage,
  ExpoverseVisualStory,
  SponsorshipTier
} from '../types/expoverse';

export const EXPOVERSE_VISUAL_STORIES: ExpoverseVisualStory[] = [
  {
    id: 'story-01',
    storyNumber: 1,
    title: 'BAA EXPOVERSE Global Exhibition Universe',
    purpose: 'Main HERO & Global Universe Entrance',
    visualType: 'generated_photo',
    imageUrl: '/assets/expoverse/expoverse_global_universe.jpg',
    altText: 'Aerial architectural view of the twelve interconnected BAA EXPOVERSE exhibition pavilions illuminated at dusk',
    caption: 'Twelve permanent technology exhibition cities connected across the global BAA campus.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-02',
    storyNumber: 2,
    title: 'Grand Exhibition Entrance & Welcome Ambassadors',
    purpose: 'Visitor Arrival & AI Welcome Reception',
    visualType: 'generated_photo',
    imageUrl: '/assets/expoverse/expoverse_grand_entrance.jpg',
    altText: 'Grand travertine and obsidian exhibition atrium with international ambassadors greeting visitors',
    caption: 'Multilingual reception desks combining human coordinators and transparent AI navigation ambassadors.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-03',
    storyNumber: 3,
    title: 'Global Education City',
    purpose: 'Academy, University & Professional Certification Pavilion',
    cityId: 'global-education',
    visualType: 'baa_archive_photo',
    imageUrl: '/assets/classroom/pan_africa_hubs.jpg',
    altText: 'Students collaborating inside Pan-African academic and certification hubs',
    caption: 'Direct gateway to the 100-course BAA Academy, 30 Future Tech Certifications, and NYAIE youth pathways.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-04',
    storyNumber: 4,
    title: 'AI Innovation & Autonomous Agents City',
    purpose: 'AI Systems, Cognitive Intelligence & Robotics Showcase',
    cityId: 'ai-innovation',
    visualType: 'generated_photo',
    imageUrl: '/assets/expoverse/expoverse_ai_city.jpg',
    altText: 'Modern AI, liquid-cooled server infrastructure, and precision robotics exhibition pavilion',
    caption: 'Live enterprise demonstrations of agent systems, edge inference, and precision hardware.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-05',
    storyNumber: 5,
    title: 'Blockchain, Web3 & Fintech City',
    purpose: 'Decentralized Ledgers, Payment Rails & Global Commerce',
    cityId: 'blockchain-web3',
    visualType: 'generated_photo',
    imageUrl: '/assets/expoverse/expoverse_blockchain_city.jpg',
    altText: 'Circular glass briefing lounge inside the Global Fintech and Web3 exhibition hall',
    caption: 'Verifiable Web3 infrastructure, audited contract demonstrations, and Paystack fiat settlement workshops.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-06',
    storyNumber: 6,
    title: 'Mining & Autonomous Computing City',
    purpose: 'UADC Clusters, Clean Energy Compute & Hardware Fleet',
    cityId: 'mining-autonomous-compute',
    visualType: 'baa_archive_photo',
    imageUrl: '/assets/classroom/kainji_dam_hydro.jpg',
    altText: 'Renewable hydroelectric infrastructure powering distributed compute clusters',
    caption: 'Showcasing consented edge compute nodes, thermal-safe hardware benchmarks, and renewable clusters.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-07',
    storyNumber: 7,
    title: 'Minting & Digital Assets Pavilion',
    purpose: 'NFT Credentials, Intellectual Property & Provenance Lab',
    cityId: 'minting-digital-assets',
    visualType: 'baa_archive_photo',
    imageUrl: '/assets/classroom/smart_contract_vault.jpg',
    altText: 'Cryptographic provenance and educational smart contract demonstration vault',
    caption: 'Educational testnet minting, Origin DNA provenance, and tamper-evident academic credential design.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-08',
    storyNumber: 8,
    title: 'Fintech & Global Commerce Exchange',
    purpose: 'Cross-Border Settlement, Billing & Merchant Rails',
    cityId: 'fintech-global-commerce',
    visualType: 'architectural_svg',
    svgSceneId: 'fintech-exchange',
    altText: 'Architectural schematic of multi-currency fintech settlement and Paystack verification rails',
    caption: 'Server-verified checkout systems, transparent invoicing, and cross-border B2B trade infrastructure.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-09',
    storyNumber: 9,
    title: 'Robotics, IoT & Intelligent Infrastructure City',
    purpose: 'Smart Grids, Sensors & Industrial Automation',
    cityId: 'robotics-iot',
    visualType: 'architectural_svg',
    svgSceneId: 'robotics-telemetry',
    altText: 'Clean architectural blueprint of edge IoT sensors and articulated robotic assembly bay',
    caption: 'Telemetry pipelines for agriculture, logistics, municipal water sensors, and edge robotics.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-10',
    storyNumber: 10,
    title: 'African Innovation & Clean Tech Showcase',
    purpose: 'Continental Builders, Solar Microgrids & Agri-Drones',
    cityId: 'african-innovation',
    visualType: 'generated_photo',
    imageUrl: '/assets/expoverse/expoverse_african_innovation.jpg',
    altText: 'African engineers demonstrating solar microgrids and agricultural drone prototypes to international guests',
    caption: 'Spotlight on founders across Lagos, Port Harcourt, Nairobi, Accra, and Kigali building physical and digital infrastructure.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-11',
    storyNumber: 11,
    title: 'Green Technology & Regenerative Energy City',
    purpose: 'Solar-Hydro Microgrids & Low-PUE Engineering',
    cityId: 'green-technology',
    visualType: 'baa_archive_photo',
    imageUrl: '/assets/classroom/hydro_gpu_lecture.jpg',
    altText: 'Clean hydroelectric and solar cooling data infrastructure briefing',
    caption: 'Sustainable engineering models pairing clean power telemetry with circular electronics recovery.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-12',
    storyNumber: 12,
    title: 'Global Enterprise & Deal Room Concourse',
    purpose: 'B2B Partnerships, Procurement & Capital Matching',
    cityId: 'global-enterprise',
    visualType: 'baa_archive_photo',
    imageUrl: '/assets/hubs/hub_4d_deal_room.jpg',
    altText: 'Global Enterprise Deal Room executive table and digital mandate screen',
    caption: 'Structured B2B diligence rooms connecting verified exhibitors with enterprise buyers and institutional leads.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-13',
    storyNumber: 13,
    title: 'Creator Economy & 4D Knowledge Pavilion',
    purpose: 'Publishing, Media Production & Prompt Engineering Assets',
    cityId: 'creator-economy',
    visualType: 'baa_archive_photo',
    imageUrl: '/assets/hubs/hub_4d_library.jpg',
    altText: '4D Digital Library and creator publishing exhibition hall',
    caption: 'Digital publications, explainer video production pipelines, and 60/40 creator-owned intellectual assets.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-14',
    storyNumber: 14,
    title: 'Science & Future Research Frontier',
    purpose: 'Biotech Screening, Climate Models & Applied Labs',
    cityId: 'science-future-research',
    visualType: 'baa_archive_photo',
    imageUrl: '/assets/classroom/kano_campus_lab.jpg',
    altText: 'Applied scientific computation workstations in an African research lab',
    caption: 'Computational biology, open climate datasets, and academic research fellows collaborating globally.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-15',
    storyNumber: 15,
    title: 'Code Vein & Sovereign Software Pavilion',
    purpose: 'Developer Toolkits, APIs & Auditable Containers',
    visualType: 'baa_archive_photo',
    imageUrl: '/assets/hubs/hub_4d_code_vein.jpg',
    altText: 'Modular API and containerized developer exhibition showcase',
    caption: 'Live software architecture walkthroughs linking directly to BAA developer sandboxes.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-16',
    storyNumber: 16,
    title: 'Interactive Virtual Booth & Live Broadcast Pod',
    purpose: 'BOOTH FORGE Template & Broadcast Stage',
    visualType: 'generated_photo',
    imageUrl: '/assets/expoverse/expoverse_autonomous_booth.jpg',
    altText: 'Interactive corporate exhibition booth with wrap-around display wall, meeting pod, and broadcast camera',
    caption: 'Turnkey exhibitor booth architecture combining product kiosks, private meeting pods, and recorded or live talks.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-17',
    storyNumber: 17,
    title: 'Polyglot Global Interpretation Theater',
    purpose: '9-Language Multilingual Q&A & Accessibility Layer',
    visualType: 'architectural_svg',
    svgSceneId: 'polyglot-stage',
    altText: 'Multilingual exhibition auditorium diagram showing nine active translation channels',
    caption: 'English, Yoruba, Hausa, Igbo, Swahili, French, Arabic, Chinese, and global accessibility tools.',
    aspectRatio: '16:9'
  },
  {
    id: 'story-18',
    storyNumber: 18,
    title: 'Security & Asset Integrity Sentinel Dome',
    purpose: 'AEGIS NEXUS & VITALIS Verification Architecture',
    visualType: 'architectural_svg',
    svgSceneId: 'aegis-observatory',
    altText: 'Architectural security verification dome representing audit chains, Paystack verification, and moderation controls',
    caption: 'Every booth, payment, and external link passes owner-controlled verification and continuous audit logging.',
    aspectRatio: '16:9'
  }
];

export const EXHIBITION_CITIES: ExhibitionCity[] = [
  {
    id: 'global-education',
    slug: 'global-education',
    orderIndex: 1,
    name: 'Global Education City',
    subtitle: 'Academies, Certification Schools & Youth Talent Pipelines',
    description:
      'Permanent home for universities, training academies, BAA 100-course tracks, 30 Future Tech Certifications, and global youth engineering pathways.',
    gatewayHeadline: 'Accredited Learning & Practical Engineering Credentials',
    categories: ['AI Academies', 'Technical Certifications', 'Youth STEM & NYAIE', 'Executive Training'],
    featuredVisualUrl: '/assets/classroom/pan_africa_hubs.jpg',
    svgSceneId: 'education-campus',
    accentHex: '#38BDF8',
    baaIntegrationRoute: 'future-academy',
    baaIntegrationLabel: 'Open BAA Future Tech Academy',
    tourHighlights: [
      'Explore 6 Academic Schools and 30 Professional Certifications',
      'Inspect NYAIE 50,000-Youth Workforce Engineering Labs',
      'Preview multilingual AI smartboard classrooms'
    ]
  },
  {
    id: 'ai-innovation',
    slug: 'ai-innovation',
    orderIndex: 2,
    name: 'AI Innovation City',
    subtitle: 'Autonomous Agents, Cognitive Systems & Applied LLMs',
    description:
      'Dedicated exhibition quarter for production multi-agent orchestration, enterprise AI workflows, evaluation suites, and safety architectures.',
    gatewayHeadline: 'Applied AI Agents & Production Intelligence Systems',
    categories: ['Multi-Agent Systems', 'Enterprise Copilots', 'Evaluation & Safety', 'Domain LLMs'],
    featuredVisualUrl: '/assets/expoverse/expoverse_ai_city.jpg',
    svgSceneId: 'ai-nexus',
    accentHex: '#FFD700',
    baaIntegrationRoute: 'ai-workforce',
    baaIntegrationLabel: 'Inspect BAA AI Workforce',
    tourHighlights: [
      'Walk through autonomous workflow demonstrations',
      'Test live AI Ambassadors with human escalation safeguards',
      'Compare enterprise deployment blueprints'
    ]
  },
  {
    id: 'blockchain-web3',
    slug: 'blockchain-web3',
    orderIndex: 3,
    name: 'Blockchain & Web3 City',
    subtitle: 'Decentralized Ledgers, Smart Contracts & Governance',
    description:
      'Exhibition hub for audited smart contract architectures, L2 scaling protocols, digital identity, and international Web3 policy compliance.',
    gatewayHeadline: 'Auditable Web3 Infrastructure & Policy Alignment',
    categories: ['Layer-2 Infrastructure', 'Smart Contract Security', 'Digital Identity', 'Policy & Compliance'],
    featuredVisualUrl: '/assets/expoverse/expoverse_blockchain_city.jpg',
    svgSceneId: 'web3-citadel',
    accentHex: '#38BDF8',
    baaIntegrationRoute: 'governance',
    baaIntegrationLabel: 'Open Governance & Policy Lab',
    tourHighlights: [
      'Inspect Base L2 ledger mechanics and settlement flows',
      'Compare global AI & Web3 regulatory trackers',
      'Attend compliance Q&A sessions with ambassadors'
    ]
  },
  {
    id: 'mining-autonomous-compute',
    slug: 'mining-autonomous-compute',
    orderIndex: 4,
    name: 'Mining & Autonomous Computing City',
    subtitle: 'Consented Edge Clusters, GPU Racks & Data Center Telemetry',
    description:
      'Showcases hardware clusters, thermal monitoring, consented device fleets (UDWN/UADC), and transparent workload economics with zero covert browser mining.',
    gatewayHeadline: 'Consented Hardware Compute & Sovereign Data Centers',
    categories: ['Edge GPU Clusters', 'Liquid Cooling Systems', 'Hardware Benchmarks', 'Thermal Telemetry'],
    featuredVisualUrl: '/assets/classroom/kainji_dam_hydro.jpg',
    svgSceneId: 'compute-foundry',
    accentHex: '#10B981',
    baaIntegrationRoute: 'uadc-lab',
    baaIntegrationLabel: 'Open UADC Compute Lab',
    tourHighlights: [
      'Inspect Hydro-cooled African GPU rack architecture',
      'Review strict device consent & thermal safety policies',
      'Simulate educational node benchmarks transparently'
    ]
  },
  {
    id: 'minting-digital-assets',
    slug: 'minting-digital-assets',
    orderIndex: 5,
    name: 'Minting & Digital Assets City',
    subtitle: 'Educational Testnet Minting, Origin DNA & Verifiable Proofs',
    description:
      'Explore tamper-evident credential issuance, intellectual property provenance, and educational smart contract testnets free of speculative hype.',
    gatewayHeadline: 'Tamper-Evident Credentials & Digital Provenance',
    categories: ['Verifiable Credentials', 'IP Provenance', 'Testnet Labs', 'Knowledge Assets'],
    featuredVisualUrl: '/assets/classroom/smart_contract_vault.jpg',
    svgSceneId: 'minting-vault',
    accentHex: '#F59E0B',
    baaIntegrationRoute: 'nova-protocol',
    baaIntegrationLabel: 'Inspect NOVA Provenance',
    tourHighlights: [
      'Verify SHA-256 certificate hashing workflows',
      'Inspect NOVA Origin DNA attribution blueprints',
      'Test educational testnet metadata schemas'
    ]
  },
  {
    id: 'fintech-global-commerce',
    slug: 'fintech-global-commerce',
    orderIndex: 6,
    name: 'Fintech & Global Commerce City',
    subtitle: 'Payment Gateways, Treasury Rails & Cross-Border B2B',
    description:
      'Focused on verified multi-currency payment acceptance, Paystack checkout webhooks, treasury reconciliation, and African merchant expansion.',
    gatewayHeadline: 'Verified Global Settlement & Merchant Infrastructure',
    categories: ['Payment Gateways', 'Cross-Border Settlement', 'Invoicing & Audit', 'Merchant POS'],
    featuredVisualUrl: '/assets/expoverse/expoverse_blockchain_city.jpg',
    svgSceneId: 'fintech-exchange',
    accentHex: '#10B981',
    baaIntegrationRoute: 'wallet',
    baaIntegrationLabel: 'Open BaaCoin & Settlement Wallet',
    tourHighlights: [
      'Review HMAC webhook verification and idempotent ledgers',
      'Compare NGN, USD, and cross-border invoicing workflows',
      'Book merchant integration consultations'
    ]
  },
  {
    id: 'robotics-iot',
    slug: 'robotics-iot',
    orderIndex: 7,
    name: 'Robotics & IoT City',
    subtitle: 'Precision Robotics, Telemetry Sensors & Edge Actuators',
    description:
      'Industrial assembly demonstrations, autonomous drones, cold-chain IoT monitors, and physical-world robotics engineering labs.',
    gatewayHeadline: 'Connected Hardware, Sensors & Industrial Automation',
    categories: ['Industrial Robotics', 'Agri-Drones', 'Cold-Chain IoT', 'Embedded Firmware'],
    featuredVisualUrl: '/assets/expoverse/expoverse_ai_city.jpg',
    svgSceneId: 'robotics-telemetry',
    accentHex: '#38BDF8',
    baaIntegrationRoute: 'm2m-ore',
    baaIntegrationLabel: 'Explore M2M Machine Swarm',
    tourHighlights: [
      'Inspect precision robotic assembly telemetry',
      'Review agri-tech drone mapping workflows',
      'Explore machine-to-machine identity passports'
    ]
  },
  {
    id: 'green-technology',
    slug: 'green-technology',
    orderIndex: 8,
    name: 'Green Technology City',
    subtitle: 'Solar Microgrids, Hydro Compute & Regenerative Engineering',
    description:
      'Sustainable infrastructure exhibitors presenting solar storage, hydroelectric data center cooling, waste-to-energy systems, and water monitoring.',
    gatewayHeadline: 'Clean Power Systems & Regenerative Engineering',
    categories: ['Solar Microgrids', 'Hydro Power Compute', 'Water & Climate IoT', 'Circular Hardware'],
    featuredVisualUrl: '/assets/classroom/hydro_gpu_lecture.jpg',
    svgSceneId: 'green-grid',
    accentHex: '#10B981',
    baaIntegrationRoute: 'datacenter',
    baaIntegrationLabel: 'Inspect Renewable Clusters',
    tourHighlights: [
      'Review 1.08 PUE clean hydro-cooled engineering models',
      'Compare rural solar microgrid deployments',
      'Connect with clean hardware engineers'
    ]
  },
  {
    id: 'african-innovation',
    slug: 'african-innovation',
    orderIndex: 9,
    name: 'African Innovation City',
    subtitle: 'Lagos, Port Harcourt, Nairobi, Accra, Kigali & Continental Builders',
    description:
      'Dedicated showcase for African engineers, universities, repair-to-cloud technicians, agro-fintech cooperatives, and regional SaaS companies.',
    gatewayHeadline: 'Continental Engineering Powering Global Solutions',
    categories: ['Local Language AI', 'Agri-Fintech', 'Repair-to-Cloud Labs', 'Regional SaaS'],
    featuredVisualUrl: '/assets/expoverse/expoverse_african_innovation.jpg',
    svgSceneId: 'africa-pavilion',
    accentHex: '#FFD700',
    baaIntegrationRoute: 'nyaie',
    baaIntegrationLabel: 'Visit NYAIE & Africa Flagships',
    tourHighlights: [
      'Tour verified innovation hubs from Nigeria to Kenya and Rwanda',
      'Explore Yoruba, Hausa, Igbo, and Swahili language AI tools',
      'Meet CE Colony hardware engineering founders'
    ]
  },
  {
    id: 'global-enterprise',
    slug: 'global-enterprise',
    orderIndex: 10,
    name: 'Global Enterprise City',
    subtitle: 'Institutional Procurement, Venture Mandates & Deal Room',
    description:
      'Executive concourse connecting enterprise technology buyers, government modernization units, and institutional partners with vetted builders.',
    gatewayHeadline: 'Enterprise Procurement & Structured Partnership Discovery',
    categories: ['Enterprise Architecture', 'Venture Discovery', 'Cloud Governance', 'Procurement Desk'],
    featuredVisualUrl: '/assets/hubs/hub_4d_deal_room.jpg',
    svgSceneId: 'enterprise-concours',
    accentHex: '#38BDF8',
    baaIntegrationRoute: 'deal-room',
    baaIntegrationLabel: 'Open BAA Global Deal Room',
    tourHighlights: [
      'Explore curated enterprise technology booths',
      'Submit structured Deal Room partnership mandates',
      'Book private briefing sessions with booth teams'
    ]
  },
  {
    id: 'creator-economy',
    slug: 'creator-economy',
    orderIndex: 11,
    name: 'Creator Economy City',
    subtitle: 'Digital Publishing, AI Video Production & Creator Royalties',
    description:
      'Showcase for technical authors, course studios, AI broadcast hosts, and knowledge creators operating on transparent 60/40 creator economics.',
    gatewayHeadline: 'Creator-Owned Media, Publishing & Prompt IP',
    categories: ['4D Manuscripts', 'AI Broadcast Studio', '60/40 Prompt Assets', 'Educational Media'],
    featuredVisualUrl: '/assets/hubs/hub_4d_library.jpg',
    svgSceneId: 'creator-studio',
    accentHex: '#F59E0B',
    baaIntegrationRoute: 'marketplace',
    baaIntegrationLabel: 'Open 60/40 Marketplace',
    tourHighlights: [
      'Inspect automated course and explainer studio workflows',
      'Browse creator-authored technical playbooks',
      'Explore 24/7 BAA TV educational broadcasts'
    ]
  },
  {
    id: 'science-future-research',
    slug: 'science-future-research',
    orderIndex: 12,
    name: 'Science & Future Research City',
    subtitle: 'Applied Computing, Biotech Screening & Symbiotic Systems',
    description:
      'Research fellows, bioinformatics teams, open hardware scientists, and frontier computing laboratories presenting peer-reviewed prototypes.',
    gatewayHeadline: 'Applied Scientific Research & Open Frontier Labs',
    categories: ['Bioinformatics', 'Climate Simulation', 'Materials Research', 'Research Fellowships'],
    featuredVisualUrl: '/assets/classroom/kano_campus_lab.jpg',
    svgSceneId: 'science-dome',
    accentHex: '#38BDF8',
    baaIntegrationRoute: 'solution-factory',
    baaIntegrationLabel: 'Open Solution Factory',
    tourHighlights: [
      'Inspect sickle cell protein ligand screening workloads',
      'Explore Solution Factory open challenges',
      'Connect with research fellows across BAA schools'
    ]
  }
];

export const DEFAULT_EXHIBITOR_PACKAGES: ExhibitorPackage[] = [
  {
    id: 'pkg-discovery',
    slug: 'discovery-free',
    name: 'Discovery Booth',
    targetAudience: 'For emerging founders, educators & student projects',
    billingCycle: 'free',
    priceNgn: 0,
    priceUsd: 0,
    currencyDisplay: 'NGN',
    maxProducts: 2,
    maxMediaAssets: 2,
    aiAmbassadorIncluded: false,
    featuredPlacement: false,
    customTerms: 'Subject to Owner verification & compliance review before publishing.',
    features: [
      '1 Permanent Exhibition Booth in assigned City',
      'Up to 2 product / technology cards',
      'Visitor inquiry capture & public booth URL',
      'Eligible for BOOTH FORGE draft builder'
    ],
    active: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'pkg-startup',
    slug: 'startup-booth',
    name: 'Startup Booth',
    targetAudience: 'For growing tech startups & product teams',
    billingCycle: 'monthly',
    priceNgn: 10000,
    priceUsd: 10,
    currencyDisplay: 'NGN',
    maxProducts: 6,
    maxMediaAssets: 5,
    aiAmbassadorIncluded: true,
    featuredPlacement: false,
    customTerms: 'Monthly verified Paystack subscription; cancel anytime.',
    features: [
      'Everything in Discovery + AI Booth Ambassador (Q&A)',
      'Up to 6 products & 5 demo videos/whitepapers',
      '1-on-1 Visitor Meeting Scheduler',
      'Verified Exhibitor status badge upon KYC check'
    ],
    active: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'pkg-professional',
    slug: 'professional-booth',
    name: 'Professional Booth',
    targetAudience: 'For scaling SaaS, Web3 & industrial technology firms',
    billingCycle: 'monthly',
    priceNgn: 50000,
    priceUsd: 45,
    currencyDisplay: 'NGN',
    maxProducts: 15,
    maxMediaAssets: 12,
    aiAmbassadorIncluded: true,
    featuredPlacement: true,
    customTerms: 'Includes priority City Hall placement and multilingual ambassador.',
    features: [
      'Priority placement inside selected Exhibition City',
      'Multilingual AI Ambassador (9 supported languages)',
      'Up to 15 product demos & 12 downloadable assets',
      'Lead inbox exports + live event speaker slot request'
    ],
    active: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'pkg-enterprise',
    slug: 'enterprise-pavilion',
    name: 'Enterprise Pavilion',
    targetAudience: 'For institutions, corporations & multi-product ecosystems',
    billingCycle: 'monthly',
    priceNgn: 250000,
    priceUsd: 200,
    currencyDisplay: 'NGN',
    maxProducts: 40,
    maxMediaAssets: 30,
    aiAmbassadorIncluded: true,
    featuredPlacement: true,
    customTerms: 'Dedicated multi-product showcase pavilion with scheduled executive briefings.',
    features: [
      'Featured Enterprise Pavilion across up to 3 Cities',
      'Dedicated Multilingual AI & Human Escalation Desk',
      'Up to 40 products & custom whitepaper library',
      'Deal Room introduction eligibility (human diligence)'
    ],
    active: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'pkg-strategic',
    slug: 'global-strategic-partner',
    name: 'Global Strategic Partner',
    targetAudience: 'For sovereign initiatives, universities & global alliances',
    billingCycle: 'custom',
    priceNgn: 0,
    priceUsd: 0,
    currencyDisplay: 'USD',
    maxProducts: 100,
    maxMediaAssets: 100,
    aiAmbassadorIncluded: true,
    featuredPlacement: true,
    customTerms: 'Custom institutional terms approved exclusively by the BAA Platform Owner.',
    features: [
      'Co-branded City Gateway or Headline Pavilion',
      'Dedicated keynote broadcast series on LIVECAST',
      'Unlimited booth assets & custom API bridges',
      'Requires formal Owner approval & invoice settlement'
    ],
    active: true,
    updatedAt: new Date().toISOString()
  }
];

export const DEFAULT_SPONSORSHIP_TIERS: SponsorshipTier[] = [
  {
    id: 'spon-global-title',
    name: 'Global Title Sponsor',
    scope: 'Headline recognition across EXPOVERSE Entrance & all 12 Exhibition Cities',
    priceUsd: 5000,
    priceNgn: 7500000,
    slotsTotal: 2,
    slotsCommitted: 0,
    benefits: [
      'Entrance atrium recognition & priority Deal Room showcase',
      'Opening keynote slot on Global Innovation Events schedule',
      'Requires direct Owner approval and signed commercial agreement'
    ],
    active: true
  },
  {
    id: 'spon-city-sponsor',
    name: 'City Pavilion Sponsor',
    scope: 'Exclusive category co-branding for one permanent Exhibition City',
    priceUsd: 1500,
    priceNgn: 2250000,
    slotsTotal: 12,
    slotsCommitted: 0,
    benefits: [
      'Featured header attribution inside chosen Exhibition City',
      'Monthly City Summit session & attendee lead opt-in list',
      'Dedicated Enterprise Pavilion booth included'
    ],
    active: true
  },
  {
    id: 'spon-summit-track',
    name: 'Global Summit & Broadcast Track Sponsor',
    scope: 'Featured institutional partner for scheduled LIVECAST workshops',
    priceUsd: 600,
    priceNgn: 900000,
    slotsTotal: 10,
    slotsCommitted: 0,
    benefits: [
      'Workshop moderation & downloadable curriculum materials',
      'Event registration attribution & speaker Q&A archive'
    ],
    active: true
  }
];

export const INITIAL_LEGIONS_SEED: ExhibitionLegion[] = [
  {
    id: 'expo-sovereign',
    codeName: 'EXPO SOVEREIGN',
    title: 'Universe Orchestrator & Cross-City Coordinator',
    mandate: 'Synchronizes city availability, featured rotation, and BAA ecosystem cross-navigation across all 12 Cities.',
    safeguardRule: 'Operates strictly within Owner-approved policy rules and halts any paused city module immediately.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'exhibitor-hunter',
    codeName: 'EXHIBITOR HUNTER',
    title: 'Curated Exhibitor Prospecting Intelligence',
    mandate: 'Identifies relevant technology founders and institutions across opted-in ecosystem directories.',
    safeguardRule: 'Mandatory Human Approval before outreach; strictly honors opt-outs and zero unsolicited spam.',
    requiresHumanApproval: true,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'booth-forge',
    codeName: 'BOOTH FORGE',
    title: 'Autonomous Booth Draft Architect',
    mandate: 'Drafts booth layouts, product blurbs, ambassador greetings, and city placement recommendations for exhibitors.',
    safeguardRule: 'Generates draft booths only (never auto-publishes without Exhibitor review & Owner moderation approval).',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'avatar-ambassador',
    codeName: 'AVATAR AMBASSADOR',
    title: 'Interactive Exhibition Tour & Booth Q&A Guide',
    mandate: 'Welcomes visitors, answers booth and curriculum questions via Gemini when configured, and routes complex leads to humans.',
    safeguardRule: 'Always identifies itself as an AI Ambassador; provides one-click human escalation.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'blockchain-nexus',
    codeName: 'BLOCKCHAIN NEXUS',
    title: 'Web3 Infrastructure & Policy Intelligence',
    mandate: 'Curates Base L2 architecture briefs, smart contract audit checklists, and regulatory updates inside Blockchain City.',
    safeguardRule: 'Strictly technical and educational; prohibits unverified yield claims or financial advice.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'mintverse',
    codeName: 'MINTVERSE',
    title: 'Educational Testnet & Credential Provenance Engine',
    mandate: 'Guides exhibitors and students through tamper-evident credential hashing and testnet digital asset labs.',
    safeguardRule: 'Educational/testnet mode only; never depicts tokens or NFTs as guaranteed financial returns.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'mining-intelligence',
    codeName: 'MINING INTELLIGENCE',
    title: 'Consented Hardware & Compute Economics Analyst',
    mandate: 'Provides transparent data-center PUE analysis and consented hardware benchmark calculators.',
    safeguardRule: 'Zero background device/CPU mining; any benchmark simulation requires explicit user consent.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'ai-innovation-legion',
    codeName: 'AI INNOVATION LEGION',
    title: 'Cognitive Systems & Demo Curator',
    mandate: 'Benchmarks AI systems in AI Innovation City and compiles plain-language technical capability cards.',
    safeguardRule: 'Transparently labels AI-generated summaries and flags fallback mode when Gemini is offline.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'eduworld',
    codeName: 'EDUWORLD',
    title: 'Academic & Certification Pathway Concierge',
    mandate: 'Connects EXPOVERSE visitors to the 100 BAA Courses, 30 Future Tech Certifications, and NYAIE youth cohorts.',
    safeguardRule: 'Never invents external accreditation or unapproved degree partnerships.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'fintech-frontier',
    codeName: 'FINTECH FRONTIER',
    title: 'Payment Rails & Cross-Border Trade Advisor',
    mandate: 'Explains NGN/USD merchant settlement, Paystack webhook security, and compliant digital invoicing.',
    safeguardRule: 'Fail-closed compliance guidance; never stores raw payment card numbers.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'dealmaker-ai',
    codeName: 'DEALMAKER AI',
    title: 'B2B Introduction & Mandate Matcher',
    mandate: 'Suggests relevant exhibitor-to-buyer introductions inside Global Enterprise City and the BAA Deal Room.',
    safeguardRule: 'Records introductions as pending human diligence only; never claims a match equals a closed deal.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'sponsor-magnet',
    codeName: 'SPONSOR MAGNET',
    title: 'Institutional Sponsorship Pipeline Intelligence',
    mandate: 'Scores alignment for open sponsorship inventory and drafts structured sponsorship proposals.',
    safeguardRule: 'Every sponsorship pricing/contract commitment requires explicit Platform Owner approval.',
    requiresHumanApproval: true,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'polyglot',
    codeName: 'POLYGLOT',
    title: 'Multilingual Visitor Experience Translator',
    mandate: 'Localizes exhibition city tours and ambassador Q&A across English, Yoruba, Hausa, Igbo, Swahili, French, Arabic & Chinese.',
    safeguardRule: 'Preserves factual accuracy and labels machine-translated notices clearly.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'livecast',
    codeName: 'LIVECAST',
    title: 'Broadcast & Global Summit Scheduler',
    mandate: 'Schedules virtual exhibition workshops across timezones and coordinates BAA AI TV Network links.',
    safeguardRule: 'Strictly separates Live Human broadcasts, Prerecorded showcases, and AI-Guided demos.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  },
  {
    id: 'revenue-catalyst',
    codeName: 'REVENUE CATALYST',
    title: 'Verified Ledger & Package Reconciliation',
    mandate: 'Monitors exhibitor subscription upgrades, Paystack webhook receipts, and package utilization strictly from real DB records.',
    safeguardRule: 'Reports strictly from verified server payment records; never fabricates revenue or metrics.',
    requiresHumanApproval: false,
    paused: false,
    lastRunAt: null,
    tasksCompleted: 0,
    pendingApprovals: 0
  }
];

export const OFFICIAL_BAA_SEED_BOOTHS: Array<
  Omit<ExhibitionBooth, 'products' | 'media'> & {
    products: Array<{
      id: string;
      title: string;
      category: string;
      summary: string;
      priceLabel: string;
      ctaLabel: string;
      externalOrBaaRoute: string;
    }>;
    media: Array<{
      id: string;
      title: string;
      mediaType: 'video_demo' | 'whitepaper' | 'interactive_tour' | 'dataset_sample';
      assetUrl: string;
      deliveryFormat: 'live_human' | 'prerecorded' | 'ai_guided';
      durationLabel: string;
    }>;
  }
> = [
  {
    id: 'booth-baa-future-academy',
    exhibitorId: 'exhib-baa-official',
    cityId: 'global-education',
    slug: 'baa-future-tech-academy',
    name: 'BAA Future Technologies & Certification Academy Pavilion',
    tagline: '6 Academic Schools · 30 Flagship Professional Certifications',
    description:
      'Official BAA anchor pavilion showcasing structured curricula across Artificial Intelligence, Autonomous Agents, Blockchain, Universal Autonomous Data Centers, Robotics/IoT, and Frontier Science.',
    category: 'Academic Schools & Certifications',
    country: 'Nigeria / Global',
    bannerUrl: '/assets/classroom/pan_africa_hubs.jpg',
    demoVideoUrl: '/assets/expoverse/expoverse_grand_entrance.jpg',
    websiteUrl: 'https://billionairesai.academy',
    baaModuleRoute: 'future-academy',
    moderationStatus: 'approved',
    isPublished: true,
    isFeatured: true,
    isBaaOfficial: true,
    createdByForge: false,
    viewCount: 0,
    enquiryCount: 0,
    ambassador: {
      enabled: true,
      ambassadorName: 'Dean Amara AI Ambassador',
      roleTitle: 'Academic Admissions & Curriculum Guide',
      languages: ['English', 'Yoruba', 'Hausa', 'Igbo', 'Swahili', 'French'],
      greeting:
        'Welcome to the BAA Future Technologies Pavilion. Ask me about our 6 Academic Schools, 30 certifications, or admission tracks.',
      specialization: 'Curriculum prerequisites, learning hours, and certification verification.',
      escalationEmail: 'autonomousagentscommerce@gmail.com',
      disclosureText: 'AI Exhibition Ambassador · Official BAA Admissions Desk'
    },
    products: [
      {
        id: 'prod-fta-1',
        title: '30 Flagship Professional Certifications Catalogue',
        category: 'Certification Tracks',
        summary: 'Beginner through Advanced Specialist tracks across 6 interconnected technical schools.',
        priceLabel: 'Institutional Tuition Schedule',
        ctaLabel: 'Explore 6 Schools',
        externalOrBaaRoute: 'future-academy'
      },
      {
        id: 'prod-fta-2',
        title: 'NYAIE 50,000-Youth AI Engineering Pathway',
        category: 'Youth Workforce',
        summary: '14 Engineering Labs empowering African and international youth in applied AI engineering.',
        priceLabel: 'Open Cohort Application',
        ctaLabel: 'Open NYAIE Hub',
        externalOrBaaRoute: 'nyaie'
      }
    ],
    media: [
      {
        id: 'med-fta-1',
        title: 'Pan-African & Global Campus Walkthrough',
        mediaType: 'interactive_tour',
        assetUrl: '/assets/classroom/pan_africa_hubs.jpg',
        deliveryFormat: 'ai_guided',
        durationLabel: 'Self-Paced Tour'
      }
    ],
    exhibitorName: 'Billionaires AI Academy (Official)',
    exhibitorVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'booth-baa-uadc-compute',
    exhibitorId: 'exhib-baa-official',
    cityId: 'mining-autonomous-compute',
    slug: 'uadc-autonomous-datacenter',
    name: 'UADC Universal Autonomous Data Center & Clean Compute Pavilion',
    tagline: 'Hydro & Solar-Powered Sovereign GPU Clusters',
    description:
      'Explore the Universal Autonomous Data Center architecture powering AI workloads, clean hydro cooling, and consented edge computing laboratories.',
    category: 'Data Center Infrastructure',
    country: 'Nigeria / Pan-Africa',
    bannerUrl: '/assets/classroom/kainji_dam_hydro.jpg',
    demoVideoUrl: '/assets/expoverse/expoverse_ai_city.jpg',
    websiteUrl: 'https://billionairesai.academy',
    baaModuleRoute: 'uadc-lab',
    moderationStatus: 'approved',
    isPublished: true,
    isFeatured: true,
    isBaaOfficial: true,
    createdByForge: false,
    viewCount: 0,
    enquiryCount: 0,
    ambassador: {
      enabled: true,
      ambassadorName: 'Kofi Compute Architect AI',
      roleTitle: 'Data Center Infrastructure Specialist',
      languages: ['English', 'French', 'Swahili', 'Arabic'],
      greeting:
        'Welcome to Mining & Autonomous Computing City. I can walk you through UADC thermal safety, renewable cooling, and consented fleet telemetry.',
      specialization: 'Clean energy compute nodes, PUE engineering, and edge hardware benchmarks.',
      escalationEmail: 'autonomousagentscommerce@gmail.com',
      disclosureText: 'AI Exhibition Ambassador · Zero Covert Device Mining Policy'
    },
    products: [
      {
        id: 'prod-uadc-1',
        title: 'UADC Data Center LAB & Fleet Console',
        category: 'Compute Infrastructure',
        summary: 'Consented hardware benchmarking and workload orchestration dashboard.',
        priceLabel: 'Open Platform Access',
        ctaLabel: 'Open UADC Lab',
        externalOrBaaRoute: 'uadc-lab'
      }
    ],
    media: [
      {
        id: 'med-uadc-1',
        title: 'Kainji Hydro & Solar Cooling Architecture Brief',
        mediaType: 'whitepaper',
        assetUrl: '/assets/classroom/hydro_gpu_lecture.jpg',
        deliveryFormat: 'prerecorded',
        durationLabel: 'Interactive Brief'
      }
    ],
    exhibitorName: 'Billionaires AI Academy (Official)',
    exhibitorVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'booth-baa-web3-baacoin',
    exhibitorId: 'exhib-baa-official',
    cityId: 'blockchain-web3',
    slug: 'abau-web3-baacoin-nexus',
    name: 'Africa Blockchain University & Web3 Architecture Pavilion',
    tagline: 'Base L2 Smart Contracts, Governance & Credential Hashing',
    description:
      'Official Web3 research and curriculum pavilion covering smart contract auditing, cross-border payment rails, and international AI/Web3 legislation.',
    category: 'Web3 & Governance',
    country: 'Nigeria / International',
    bannerUrl: '/assets/expoverse/expoverse_blockchain_city.jpg',
    demoVideoUrl: '/assets/classroom/smart_contract_vault.jpg',
    websiteUrl: 'https://billionairesai.academy',
    baaModuleRoute: 'university',
    moderationStatus: 'approved',
    isPublished: true,
    isFeatured: true,
    isBaaOfficial: true,
    createdByForge: false,
    viewCount: 0,
    enquiryCount: 0,
    ambassador: {
      enabled: true,
      ambassadorName: 'Ngozi Ledger Guide AI',
      roleTitle: 'Blockchain Curriculum & Policy Guide',
      languages: ['English', 'Igbo', 'Yoruba', 'French'],
      greeting:
        'Explore Africa Blockchain University smart contract tracks, Policy Observatory datasets, and Base L2 wallet tools.',
      specialization: 'Blockchain security, regulatory mapping, and wallet education.',
      escalationEmail: 'autonomousagentscommerce@gmail.com',
      disclosureText: 'AI Exhibition Ambassador · Educational Non-Advisory Mode'
    },
    products: [
      {
        id: 'prod-web3-1',
        title: 'Africa Blockchain University Program',
        category: 'Degree & Applied Labs',
        summary: 'Applied cryptography, smart contract security, and sovereign ledger engineering.',
        priceLabel: 'Academy Enrollment',
        ctaLabel: 'Open University',
        externalOrBaaRoute: 'university'
      },
      {
        id: 'prod-web3-2',
        title: 'Global Policy Intelligence Observatory',
        category: 'Regulatory AI',
        summary: 'International AI and Web3 legislation tracking across regions.',
        priceLabel: 'Open Intelligence',
        ctaLabel: 'Open Observatory',
        externalOrBaaRoute: 'observatory'
      }
    ],
    media: [
      {
        id: 'med-web3-1',
        title: 'Smart Contract Security & Testnet Vault Tour',
        mediaType: 'interactive_tour',
        assetUrl: '/assets/classroom/smart_contract_vault.jpg',
        deliveryFormat: 'ai_guided',
        durationLabel: 'Testnet Walkthrough'
      }
    ],
    exhibitorName: 'Billionaires AI Academy (Official)',
    exhibitorVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'booth-baa-african-builders',
    exhibitorId: 'exhib-baa-official',
    cityId: 'african-innovation',
    slug: 'baa-ce-colony-african-builders',
    name: 'CE Colony & African Engineering Innovation Pavilion',
    tagline: 'From Hardware Workshop to Sovereign AI & Clean Energy Infrastructure',
    description:
      'Showcasing African computer engineers, agri-tech cooperatives, clean solar microgrids, and multilingual technology systems deployed across the continent.',
    category: 'African Innovation & Clean Tech',
    country: 'Nigeria / Kenya / Ghana / Rwanda',
    bannerUrl: '/assets/expoverse/expoverse_african_innovation.jpg',
    demoVideoUrl: '/assets/classroom/cocoa_oracle_lecture.jpg',
    websiteUrl: 'https://billionairesai.academy',
    baaModuleRoute: 'ce-colony',
    moderationStatus: 'approved',
    isPublished: true,
    isFeatured: true,
    isBaaOfficial: true,
    createdByForge: false,
    viewCount: 0,
    enquiryCount: 0,
    ambassador: {
      enabled: true,
      ambassadorName: 'Ibrahim Builder Guide AI',
      roleTitle: 'Continental Engineering Ambassador',
      languages: ['English', 'Hausa', 'Yoruba', 'Swahili'],
      greeting:
        'Welcome to African Innovation City. Ask about CE Colony computer engineering workshops, agricultural telemetry, and local language AI.',
      specialization: 'Hardware engineering workshops, agri-IoT, and African innovation hubs.',
      escalationEmail: 'autonomousagentscommerce@gmail.com',
      disclosureText: 'AI Exhibition Ambassador · Official BAA Continental Showcase'
    },
    products: [
      {
        id: 'prod-af-1',
        title: 'CE Colony V12 Engineering Blueprint',
        category: 'Hardware-to-Cloud',
        summary: 'Framework transforming local computer engineering centers into edge nodes.',
        priceLabel: 'Platform Module',
        ctaLabel: 'Open CE Colony',
        externalOrBaaRoute: 'ce-colony'
      }
    ],
    media: [
      {
        id: 'med-af-1',
        title: 'Agricultural Moisture Oracle & Solar Field Case',
        mediaType: 'video_demo',
        assetUrl: '/assets/classroom/cocoa_oracle_lecture.jpg',
        deliveryFormat: 'prerecorded',
        durationLabel: 'Field Briefing'
      }
    ],
    exhibitorName: 'Billionaires AI Academy (Official)',
    exhibitorVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'booth-baa-deal-room',
    exhibitorId: 'exhib-baa-official',
    cityId: 'global-enterprise',
    slug: 'baa-global-deal-room-pavilion',
    name: 'BAA Global Deal Room & Enterprise Solution Pavilion',
    tagline: 'Structured Institutional Mandates, Contracts & Venture Discovery',
    description:
      'Connects verified technology builders, enterprise procurement desks, and accredited partners through structured diligence workflows.',
    category: 'Enterprise & Deal Room',
    country: 'Global',
    bannerUrl: '/assets/hubs/hub_4d_deal_room.jpg',
    demoVideoUrl: '/assets/expoverse/expoverse_autonomous_booth.jpg',
    websiteUrl: 'https://billionairesai.academy',
    baaModuleRoute: 'deal-room',
    moderationStatus: 'approved',
    isPublished: true,
    isFeatured: true,
    isBaaOfficial: true,
    createdByForge: false,
    viewCount: 0,
    enquiryCount: 0,
    ambassador: {
      enabled: true,
      ambassadorName: 'Victoria Deal Desk AI',
      roleTitle: 'Enterprise & Partnership Intake Guide',
      languages: ['English', 'French', 'Chinese', 'Arabic'],
      greeting:
        'Welcome to Global Enterprise City. I help route structured partnership enquiries and meeting bookings for human executive review.',
      specialization: 'Enterprise mandates, sponsorship inquiries, and human diligence scheduling.',
      escalationEmail: 'autonomousagentscommerce@gmail.com',
      disclosureText: 'AI Exhibition Ambassador · Human Diligence Required for Commitments'
    },
    products: [
      {
        id: 'prod-dr-1',
        title: 'BAA Global Deal Room Intake',
        category: 'Institutional Matching',
        summary: 'Submit vetted technology, compute, or venture mandates for executive review.',
        priceLabel: 'Direct Mandate Submission',
        ctaLabel: 'Open Deal Room',
        externalOrBaaRoute: 'deal-room'
      }
    ],
    media: [
      {
        id: 'med-dr-1',
        title: 'Autonomous Corporate Booth Architecture Tour',
        mediaType: 'interactive_tour',
        assetUrl: '/assets/expoverse/expoverse_autonomous_booth.jpg',
        deliveryFormat: 'ai_guided',
        durationLabel: '360° Layout Preview'
      }
    ],
    exhibitorName: 'Billionaires AI Academy (Official)',
    exhibitorVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'booth-baa-creator-tv',
    exhibitorId: 'exhib-baa-official',
    cityId: 'creator-economy',
    slug: 'baa-tv-and-4d-library-pavilion',
    name: 'BAA AI TV Network & 4D Knowledge Library Pavilion',
    tagline: '24/7 Educational Broadcasts, Explainers & 60/40 Creator IP',
    description:
      'Showcases the BAA 24/7 AI TV Network, Interactive Explainer Studio, and the 4D Digital Library powering multilingual creator publishing.',
    category: 'Media & Knowledge IP',
    country: 'Nigeria / Global',
    bannerUrl: '/assets/hubs/hub_4d_library.jpg',
    demoVideoUrl: '/assets/expoverse/expoverse_autonomous_booth.jpg',
    websiteUrl: 'https://billionairesai.academy',
    baaModuleRoute: 'tv',
    moderationStatus: 'approved',
    isPublished: true,
    isFeatured: true,
    isBaaOfficial: true,
    createdByForge: false,
    viewCount: 0,
    enquiryCount: 0,
    ambassador: {
      enabled: true,
      ambassadorName: 'Studio Media Guide AI',
      roleTitle: 'Creator & Broadcast Ambassador',
      languages: ['English', 'Yoruba', 'Igbo', 'Swahili', 'French'],
      greeting:
        'Explore BAA AI TV broadcasts, the Explainer Studio, and our 60/40 creator marketplace framework.',
      specialization: 'Educational media production, prompt packaging, and multilingual explainers.',
      escalationEmail: 'autonomousagentscommerce@gmail.com',
      disclosureText: 'AI Exhibition Ambassador · Live vs Prerecorded Content Labeled'
    },
    products: [
      {
        id: 'prod-cr-1',
        title: 'BAA Explainer Video Studio',
        category: 'Video Production',
        summary: 'Guided interactive curriculum explainers and walkthrough libraries.',
        priceLabel: 'Open Studio',
        ctaLabel: 'Open Explainer Studio',
        externalOrBaaRoute: 'explainer-studio'
      }
    ],
    media: [
      {
        id: 'med-cr-1',
        title: 'BAA AI TV 24/7 Broadcast Network Overview',
        mediaType: 'video_demo',
        assetUrl: '/assets/hubs/hub_4d_library.jpg',
        deliveryFormat: 'prerecorded',
        durationLabel: 'Showcase Overview'
      }
    ],
    exhibitorName: 'Billionaires AI Academy (Official)',
    exhibitorVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const INITIAL_EXHIBITION_EVENTS: ExhibitionEvent[] = [
  {
    id: 'evt-future-tech-orientation',
    cityId: 'global-education',
    categoryName: 'Global Technology Summits',
    title: 'BAA Future Technologies & 30-Certification Orientation Briefing',
    description:
      'Walkthrough of all 6 Academic Schools, lab assessment standards, and student admission tracks.',
    speakerName: 'BAA Academic Directorate',
    speakerRole: 'Curriculum & Admissions Team',
    deliveryFormat: 'live_human',
    startIso: new Date(Date.now() + 86400000 * 3).toISOString(),
    timezone: 'Africa/Lagos (WAT)',
    durationMinutes: 60,
    capacity: 500,
    registeredCount: 0,
    streamUrlOrRoute: 'future-academy',
    status: 'scheduled',
    createdAt: new Date().toISOString()
  },
  {
    id: 'evt-ai-product-launch',
    cityId: 'ai-innovation',
    categoryName: 'AI Product Launches',
    title: 'Building Transparent Multi-Agent Workflows with Human Guardrails',
    description:
      'Technical demonstration on audit logging, fail-closed API boundaries, and Gemini integration patterns.',
    speakerName: 'AI Innovation Legion & BAA Engineering',
    speakerRole: 'Applied AI Systems Team',
    deliveryFormat: 'ai_guided',
    startIso: new Date(Date.now() + 86400000 * 5).toISOString(),
    timezone: 'UTC',
    durationMinutes: 45,
    capacity: 300,
    registeredCount: 0,
    streamUrlOrRoute: 'ai-workforce',
    status: 'scheduled',
    createdAt: new Date().toISOString()
  },
  {
    id: 'evt-blockchain-policy',
    cityId: 'blockchain-web3',
    categoryName: 'Blockchain & Web3 Conferences',
    title: 'African & Global Web3 Regulation, Smart Contract Audits & Payment Rails',
    description:
      'Policy Observatory briefing covering digital asset legislation and verifiable Paystack webhook settlement.',
    speakerName: 'BAA Policy Observatory Desk',
    speakerRole: 'Governance & Compliance Research',
    deliveryFormat: 'live_human',
    startIso: new Date(Date.now() + 86400000 * 7).toISOString(),
    timezone: 'Africa/Lagos (WAT)',
    durationMinutes: 75,
    capacity: 400,
    registeredCount: 0,
    streamUrlOrRoute: 'observatory',
    status: 'scheduled',
    createdAt: new Date().toISOString()
  },
  {
    id: 'evt-mining-compute-workshop',
    cityId: 'mining-autonomous-compute',
    categoryName: 'Mining & Computing Workshops',
    title: 'Hydro-Cooled GPU Racks & Consented Edge Compute Safety',
    description:
      'Recorded engineering breakdown of UADC data center thermal thresholds and renewable power PUE benchmarks.',
    speakerName: 'UADC Infrastructure Engineering',
    speakerRole: 'Hardware & Power Systems',
    deliveryFormat: 'prerecorded',
    startIso: new Date(Date.now() + 86400000 * 9).toISOString(),
    timezone: 'Africa/Nairobi (EAT)',
    durationMinutes: 50,
    capacity: 350,
    registeredCount: 0,
    streamUrlOrRoute: 'uadc-lab',
    status: 'scheduled',
    createdAt: new Date().toISOString()
  },
  {
    id: 'evt-african-innovation-pitch',
    cityId: 'african-innovation',
    categoryName: 'Startup Pitch Arena',
    title: 'Pan-African Clean Energy, Agri-IoT & Youth AI Builders Showcase',
    description:
      'Founders and NYAIE labs present working prototypes to mentors and Deal Room observers.',
    speakerName: 'BAA Continental Innovation Desk',
    speakerRole: 'Startup & Youth Engineering',
    deliveryFormat: 'live_human',
    startIso: new Date(Date.now() + 86400000 * 11).toISOString(),
    timezone: 'Africa/Lagos (WAT)',
    durationMinutes: 90,
    capacity: 600,
    registeredCount: 0,
    streamUrlOrRoute: 'nyaie',
    status: 'scheduled',
    createdAt: new Date().toISOString()
  },
  {
    id: 'evt-minting-clinic',
    cityId: 'minting-digital-assets',
    categoryName: 'NFT & Digital Asset Clinics',
    title: 'Educational Testnet Credential Verification & Origin DNA Clinic',
    description:
      'Hands-on session explaining SHA-256 certificate hashing and educational testnet assets.',
    speakerName: 'MINTVERSE Educational Lab',
    speakerRole: 'Digital Provenance Instructors',
    deliveryFormat: 'ai_guided',
    startIso: new Date(Date.now() + 86400000 * 14).toISOString(),
    timezone: 'Europe/London (BST/GMT)',
    durationMinutes: 45,
    capacity: 250,
    registeredCount: 0,
    streamUrlOrRoute: 'nova-protocol',
    status: 'scheduled',
    createdAt: new Date().toISOString()
  }
];

export const GLOBAL_EVENT_CATEGORIES: string[] = [
  'Global Technology Summits',
  'AI Product Launches',
  'Blockchain & Web3 Conferences',
  'Mining & Computing Workshops',
  'NFT & Digital Asset Clinics',
  'Startup Pitch Arena',
  'Investor Demo Days',
  'University & Youth Innovation Days',
  'Developer Hackathons',
  'Career & Certification Fairs',
  'Fintech & Cross-Border Trade Forums',
  'Scientific Research Symposia'
];
