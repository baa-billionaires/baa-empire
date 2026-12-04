import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAmbience } from '../context/AmbienceContext';
import { useEcosystem } from '../context/EcosystemContext';
import {
  X,
  Video,
  VideoOff,
  Maximize2,
  Minimize2,
  Sparkles,
  Send,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Hand,
  Radio,
  Tv,
  Users,
  BookOpen,
  Globe2,
  MessageSquare,
  CheckCircle2,
  HelpCircle,
  UserPlus,
  Film,
  Clapperboard,
  Download,
  Share2,
  Coins,
  Layers,
  Square,
  Eye,
  Heart,
  Check,
  ZoomIn,
  ZoomOut,
  Wand2,
  Loader2
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from './LanguageChip';
import { MULTILINGUAL_TUTOR_SCRIPTS } from '../lib/autonomousData';
import {
  InternalLiveClassVideoStage,
  SpeakingTutorPortraitCanvas,
  LivePreviewClassSession,
  ActiveQuestionSpotlight,
  VisualInfographicKind,
  CustomTopicSlideOverride,
  SmartboardMotionFx,
  CULTURAL_TUTOR_ATTIRES
} from './InternalLiveClassVideoStage';

const LIVE_PREVIEW_SESSIONS: LivePreviewClassSession[] = [
  {
    id: 'session-sovereign-agents',
    title: 'Sovereign AI Agents & 60/40 Prompt Monetization',
    topicTag: 'TOPIC 01 · AUTONOMOUS AGENT COMMERCE & PROMPT ROYALTIES',
    category: 'AI Agents & Commerce',
    tutorProfile: {
      id: 'tutor-amara',
      name: 'Dr. Amara Nwosu, Ph.D.',
      gender: 'female',
      role: 'Lead Sovereign Multi-Lingual AI Tutor',
      department: 'School of Autonomous Agents & Applied LLMs',
      stagePhotoUrl: '/assets/classroom/real_female_ai_tutor.jpg',
      bio: 'Former Principal Applied AI Architect leading Pan-African multi-lingual tutor synthesis and deterministic agent workflows. Known for interactive blackboard demonstrations connecting code directly to smart-contract settlement.',
      credentials: [
        'Ph.D. Distributed Machine Intelligence',
        'Architect of 9-Language Neural Classroom Compiler',
        'Mentor to 14,000+ Study-to-Earn Scholars'
      ],
      languagesSpoken: 'English, Swahili, French, Yoruba, Hausa, Arabic, Spanish, Chinese, Portuguese',
      rating: '4.98 / 5.0',
      totalStudentsTaught: 18420
    },
    coHostDeanName: 'Dr. Chukwuma Sterling',
    coHostDeanRole: 'Faculty Dean · Sovereign EVM & Capital Architecture',
    durationSec: 240,
    humanStudentsCount: 1894,
    aiStudentsCount: 524,
    chapters: [
      {
        title: '01. Turning Classroom Queries Into Sellable Assets',
        keyPoint:
          'Every technical problem solved on this board is compiled into a verified prompt asset retaining 60% lifetime royalties.',
        spokenScript:
          'Welcome to the live auditorium! Look at the big board behind me as I walk across the stage. Every verified problem we solve together is compiled into a sellable prompt module, and you keep sixty percent of every marketplace sale.',
        boardLines: [
          '1. Student solves real problem with AI Tutor',
          '2. Rubric verifies quality >= 92% accuracy',
          '3. Prompt SKU mints with 60% scholar royalty'
        ],
        classQuestion:
          'Class question: What percentage of lifetime marketplace royalties stays with the student creator?',
        codeOrFormula:
          'RoyaltySplit = { Scholar: 60%, ComputeMesh: 25%, Validators: 15% }\ncompilePromptAsset(studentQuery, rubricScore >= 0.92);',
        highlightMetric: 'LIVE DEMO · 60% SCHOLAR ROYALTY LOCKED ON-CHAIN',
        visualType: 'royalty_donut',
        slideImages: [
          '/assets/classroom/african_engineer_portrait.jpg',
          '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png',
          '/assets/aistudio/baa_banner_for_courses_2a9e71cc.png'
        ],
        slideCaptions: [
          'African AI Builder Presenting 60/40 Agent Prompt Assets',
          '60/40 Dual Prompt & Product Marketplace Engine',
          'Verified Classroom Solutions Mint Sellable Courses & Prompts'
        ]
      },
      {
        title: '02. Autonomous Tool-Calling & Human Guardrails',
        keyPoint:
          'Watch how our agent checks inventory, drafts an audited quotation, and waits for operator sign-off before dispatch.',
        spokenScript:
          'Let us walk over to the architecture diagram on the right side of the board. A sovereign AI agent validates every tool output and requires human approval before releasing any financial settlement.',
        boardLines: [
          '1. Agent inspects inventory & ledger quotes',
          '2. Policy guardrail enforces human approval',
          '3. Base L2 escrow clears once signed'
        ],
        classQuestion:
          'Who can tell me why our agent policy pauses before financial settlement?',
        codeOrFormula:
          'const agent = createSovereignAgent({ tools: [escrowQuote, kycVerify],\n  policy: "HUMAN_APPROVAL_REQUIRED", settleOn: "BaseL2" });',
        highlightMetric: 'ARCHITECTURE · DETERMINISTIC MULTI-AGENT PIPELINE',
        visualType: 'agent_pipeline',
        slideImages: [
          '/assets/classroom/smart_contract_vault.jpg',
          '/assets/aistudio/command_center_banner_085bcf55.png',
          '/assets/classroom/fintech_kyc_lecture.jpg'
        ],
        slideCaptions: [
          'Base L2 Escrow Vault & Human Sign-Off Guardrails',
          'Autonomous Sovereign Command Center & Tool Guardrails',
          'Real-World Financial Policy Verification on Mobile'
        ]
      },
      {
        title: '03. Real-Time 9-Language Classroom Translation',
        keyPoint:
          'One master lesson synchronizes voice and board annotations across 9 Pan-African & global languages.',
        spokenScript:
          'Whether you are seated with us from Lagos, Nairobi, Accra, Cairo, or Kigali, notice how our neural voice compiler streams this board lesson clearly across nine languages in real time.',
        boardLines: [
          '1. Master lecture authored once on stage',
          '2. Real-time translation to 9 languages',
          '3. Voice & board notes stay synchronized'
        ],
        classQuestion:
          'Raise your hand if your campus hub uses bilingual Swahili, Hausa, French, or Arabic captions today!',
        codeOrFormula:
          'localizeModule(skuId, ["en","sw","fr","yo","ha","ar","es","zh","pt"])\n// Synchronized clear audio + board notes active',
        highlightMetric: '9 LANGUAGES SYNCHRONIZED LIVE',
        visualType: 'multilingual_globe',
        slideImages: [
          '/assets/classroom/pan_africa_hubs.jpg',
          '/assets/aistudio/multi_liqua_tutor_8feaaab3.png',
          '/assets/aistudio/africa_blockchain_university_4dedecab.png'
        ],
        slideCaptions: [
          'Pan-African Scholars Connected Across Lagos, Nairobi & Accra',
          '9-Language Multi-Lingual AI Classroom Voice Compiler',
          'Africa Blockchain University Pan-Continental Hubs'
        ]
      },
      {
        title: '04. Packaging & Live Marketplace Launch',
        keyPoint:
          'Pass the classroom verification check and publish your agent workflow straight into the Dual Marketplace.',
        spokenScript:
          'Finally, once your workflow passes all security checks on the board, we package it directly into the Dual Marketplace so global buyers can license your solution.',
        boardLines: [
          '1. Security & latency checks verified (36/36)',
          '2. Publish SKU to Dual Marketplace',
          '3. Unlock 20% BaaCoin graduation reserve'
        ],
        classQuestion:
          'Ready to publish? Which marketplace SKU will your team deploy after today’s live lab?',
        codeOrFormula:
          'await publishToMarketplace({ skuId, escrow: "BaseL2_Escrow",\n  graduationUnlock: "20% BaaCoin Networth" });',
        highlightMetric: 'CHECKPOINT · READY FOR LIVE DEPLOYMENT',
        visualType: 'royalty_donut',
        slideImages: [
          '/assets/classroom/african_engineer_portrait.jpg',
          '/assets/aistudio/baa_main_banner_262533cb.png',
          '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png'
        ],
        slideCaptions: [
          'African AI Builder Launching Live Marketplace Workflows',
          'Live Launch & BaaCoin Graduation Reserve Unlock',
          'Publish Verified Agent Workflows Into Dual Marketplace'
        ]
      }
    ]
  },
  {
    id: 'session-baacoin-escrow',
    title: 'Base L2 Smart Contract Escrow & 10x Networth',
    topicTag: 'TOPIC 02 · DEFI ESCROW CONTRACTS & TUITION COLLATERAL',
    category: 'Blockchain & Smart Contracts',
    tutorProfile: {
      id: 'tutor-adaora',
      name: 'Prof. Adaora Okafor',
      gender: 'female',
      role: 'Chair of DeFi Protocols & Smart Contract Auditing',
      department: 'Department of Cryptographic Settlement & EVM Engineering',
      stagePhotoUrl: '/assets/classroom/real_female_ai_tutor.jpg',
      bio: 'Smart contract security specialist focusing on invariant verification, automated agricultural trade escrows on Base L2, and transparent Proof-of-Knowledge reserve locking.',
      credentials: [
        'Lead Auditor · 40+ Production EVM Escrow Contracts',
        'Fellow, Africa Blockchain University',
        'Base L2 Trade Settlement Pioneer'
      ],
      languagesSpoken: 'English, Igbo, French, Swahili, Portuguese',
      rating: '4.96 / 5.0',
      totalStudentsTaught: 12850
    },
    coHostDeanName: 'Prof. Adaora Okafor',
    coHostDeanRole: 'Chair of DeFi Protocols · Live Code Walkthrough',
    durationSec: 240,
    humanStudentsCount: 1320,
    aiStudentsCount: 370,
    chapters: [
      {
        title: '01. 10x Tuition Collateral Mechanics',
        keyPoint:
          'Inspect how enrolled tuition mints locked 10x BaaCoin reserves that unlock cleanly when milestones verify.',
        spokenScript:
          'Look closely at the Solidity formula written on the board. Enrolled tuition locks ten times its value in BaaCoin networth reserves, unlocking milestone tranches as verified coursework completes.',
        boardLines: [
          '1. Tuition deposit mints 10x locked BaaCoin',
          '2. Milestones require >= 80% verified score',
          '3. 20% tranche unlocks automatically on graduation'
        ],
        classQuestion:
          'Who can explain what happens on-chain when a student reaches an 80% milestone score?',
        codeOrFormula:
          'uint256 lockedBaa = tuitionUsd * 10 * 1e18;\nrequire(milestoneScore >= 80, "Complete verified modules");',
        highlightMetric: 'BASE L2 ESCROW VERIFIED',
        visualType: 'escrow_bar_shield',
        slideImages: [
          '/assets/classroom/smart_contract_vault.jpg',
          '/assets/aistudio/africa_blockchain_university_4dedecab.png',
          '/assets/classroom/cocoa_oracle_lecture.jpg'
        ],
        slideCaptions: [
          'Base L2 Cryptographic Escrow Vault & 10x Reserve Lock',
          '10x Tuition Collateral Smart Contract Architecture',
          'Real-World Commodity Trade Escrow Verification'
        ]
      },
      {
        title: '02. Cocoa & Tea Cooperative Oracle Settlement',
        keyPoint:
          'Connect real cooperative warehouse sensors directly to Base L2 escrow disbursement without middlemen.',
        spokenScript:
          'To demonstrate for Kofi in Accra: we pipe signed moisture sensor readings through an oracle check. Once verified below seven point five percent moisture, farmer escrow clears automatically.',
        boardLines: [
          '1. Signed moisture sensor reading submitted',
          '2. Oracle confirms moistureBps <= 750',
          '3. Base L2 pays cooperative wallet instantly'
        ],
        classQuestion:
          'How could your local commodity cooperative use oracle-verified escrows this season?',
        codeOrFormula:
          'function releaseTranche(bytes32 batchHash, uint16 moistureBps) external\n  onlyOracle { if (moistureBps <= 750) _settleEscrow(); }',
        highlightMetric: 'REAL-WORLD COOPERATIVE ORACLE DEMO',
        visualType: 'agent_pipeline',
        slideImages: [
          '/assets/classroom/agro_farmer_cooperative.jpg',
          '/assets/classroom/cocoa_oracle_lecture.jpg',
          '/assets/classroom/smart_contract_vault.jpg'
        ],
        slideCaptions: [
          'Ghanaian Cocoa Farmers Checking IoT Moisture -> Base L2 Payout',
          'Cocoa Warehouse IoT Moisture Sensor & Blockchain Verification',
          'Instant Cooperative Escrow Vault Disbursement'
        ]
      },
      {
        title: '03. Reentrancy & Invariant Security Guards',
        keyPoint: 'Run checks-effects-interactions validation before deploying any contract.',
        spokenScript:
          'Always update internal state balances before calling external wallet transfers. Our automated class auditor checks every line you write on the board.',
        boardLines: [
          '1. Check caller & oracle preconditions',
          '2. Update internal balance effects first',
          '3. Execute external Base L2 interaction last'
        ],
        classQuestion:
          'Why must internal state updates happen before external transfers in Solidity?',
        codeOrFormula:
          'auditContract(escrowSol, { checkReentrancy: true, ceiPattern: true })\n// 0 Critical Findings · Formal Guards Passed',
        highlightMetric: 'SECURITY AUDIT · 100% PASS',
        visualType: 'escrow_bar_shield',
        slideImages: [
          '/assets/classroom/smart_contract_vault.jpg',
          '/assets/aistudio/command_center_banner_085bcf55.png',
          '/assets/classroom/fintech_kyc_lecture.jpg'
        ],
        slideCaptions: [
          'Zero-Vulnerability Base L2 Formal Escrow Vault Audit',
          'Automated Checks-Effects-Interactions Contract Auditor',
          'Production Merchant Escrow Protection'
        ]
      },
      {
        title: '04. Real Reserve Accounting Telemetry',
        keyPoint: 'Verify honest on-chain reserve ratios and transparent settlement ledgers.',
        spokenScript:
          'Every transaction stays mathematically auditable so institutions and students operate with complete trust.',
        boardLines: [
          '1. Track tuition escrow reserves vs liabilities',
          '2. Enforce netReserveRatio >= 1.00 invariant',
          '3. Export immutable compliance snapshot'
        ],
        classQuestion: 'What minimum reserve ratio should our treasury invariant enforce at all times?',
        codeOrFormula:
          'netReserveRatio = totalTuitionEscrow / circulatingLockedRewards;\nassert(netReserveRatio >= 1.00);',
        highlightMetric: 'CHECKPOINT · RESERVES AUDITED',
        visualType: 'royalty_donut',
        slideImages: [
          '/assets/classroom/agro_farmer_cooperative.jpg',
          '/assets/classroom/smart_contract_vault.jpg',
          '/assets/aistudio/baa_main_banner_262533cb.png'
        ],
        slideCaptions: [
          'On-Chain Agricultural Cooperative Reserve Backing',
          'Live Treasury Escrow Vault Invariant Dashboard',
          'Transparent Institutional Tuition Settlement Ledger'
        ]
      }
    ]
  },
  {
    id: 'session-uadc-compute',
    title: 'Decentralized GPU Mesh & Hydro Compute Nodes',
    topicTag: 'TOPIC 03 · UADC HYDRO GPU CLUSTERS & NIGHTLY INFERENCE',
    category: 'Sovereign Infrastructure',
    tutorProfile: {
      id: 'tutor-ibrahim',
      name: 'Eng. Ibrahim Musa',
      gender: 'male',
      role: 'Chief Architect, UADC Compute Exchange',
      department: 'Department of Distributed GPU Infrastructure & Green Compute',
      stagePhotoUrl: '/assets/classroom/real_male_ai_tutor.jpg',
      bio: 'Designs hydro-cooled regional GPU pods and consented university lab meshes that slash inference costs across Africa while maintaining strict container attestation.',
      credentials: [
        'Kainji Hydro Cluster Lead Systems Engineer',
        'Edge Quantization & vLLM Specialist',
        'Designer of Campus Sovereign AI Mesh Pods'
      ],
      languagesSpoken: 'English, Hausa, Arabic, French, Swahili',
      rating: '4.97 / 5.0',
      totalStudentsTaught: 10940
    },
    coHostDeanName: 'Dr. Chukwuma Sterling',
    coHostDeanRole: 'UADC Compute Sponsor · Kainji Node Network',
    durationSec: 240,
    humanStudentsCount: 1042,
    aiStudentsCount: 418,
    chapters: [
      {
        title: '01. Hydro-Backed Cluster Telemetry',
        keyPoint: 'Route batch inference onto renewable hydro-powered GPUs with verifiable attestation.',
        spokenScript:
          'Walk with me across the power routing formula on screen. Hydro-backed clusters at Kainji Dam achieve one point zero eight PUE efficiency while dramatically reducing campus cloud expenses.',
        boardLines: [
          '1. Schedule quantized DeepSeek-R1 jobs',
          '2. Route to Africa-West Hydro PUE 1.08 pod',
          '3. Verify hardware attestation before run'
        ],
        classQuestion:
          'Why does a 1.08 PUE hydro facility like Kainji Dam outperform traditional diesel-backed data centers?',
        codeOrFormula:
          'scheduleWorkload({ model: "DeepSeek-R1-Distill", targetPue: 1.08,\n  region: "Africa-West-Hydro", verifyAttestation: true });',
        highlightMetric: '1.08 PUE RENEWABLE COMPUTE ACTIVE',
        visualType: 'hydro_mesh_cluster',
        slideImages: [
          '/assets/classroom/kainji_dam_hydro.jpg',
          '/assets/classroom/hydro_gpu_lecture.jpg',
          '/assets/aistudio/autonomous_data_center_banner_main_8cbfd540.png'
        ],
        slideCaptions: [
          'Kainji Dam Hydroelectric Spillway & Green GPU Power (1.08 PUE)',
          'Kainji Hydroelectric Green GPU Supercomputing Hall',
          'UADC Sovereign Autonomous Data Center Architecture'
        ]
      },
      {
        title: '02. Consented Campus Lab Nightly Pooling',
        keyPoint: 'Pool idle university workstations overnight inside isolated gVisor containers.',
        spokenScript:
          'As Amina in Kano asked: yes, our campus mesh runs safely between ten PM and six AM inside isolated gVisor sandboxes without interfering with daytime engineering classes.',
        boardLines: [
          '1. Consented lab window: 22:00 - 06:00 UTC',
          '2. Strict gVisor container isolation',
          '3. University earns compute credit dividends'
        ],
        classQuestion: 'Which container runtime isolates student research jobs on campus nodes?',
        codeOrFormula:
          'campusPool.registerNode({ gpu: "L40S", window: "22:00-06:00 UTC",\n  isolation: "gVisor-Strict" });',
        highlightMetric: 'KANO & PORT HARCOURT LABS CONNECTED',
        visualType: 'hydro_mesh_cluster',
        slideImages: [
          '/assets/classroom/kano_campus_lab.jpg',
          '/assets/classroom/hydro_gpu_lecture.jpg',
          '/assets/aistudio/autononmous_data_center_main_preview_43fb07f4.png'
        ],
        slideCaptions: [
          'Kano & Port Harcourt University Night GPU Lab & gVisor Mesh',
          'gVisor Isolated Inference Containers on Campus Nodes',
          'Nightly University Workstation Pooling & Credit Dividends'
        ]
      },
      {
        title: '03. Low-Bandwidth Edge Model Caching',
        keyPoint: 'Cache 4-bit quantized weights locally at campus hubs for uninterrupted speed.',
        spokenScript:
          'Caching four-bit quantized weights locally eliminates international bandwidth bottlenecks for every seated student.',
        boardLines: [
          '1. Quantize tutor model weights to 4-bit GGUF',
          '2. Mirror shards onto regional ABAU edge node',
          '3. Cut campus internet overhead by 68%'
        ],
        classQuestion: 'How much bandwidth does local 4-bit edge caching save for university labs?',
        codeOrFormula: 'quantizeAndCache("tutor-9lang-v4", { bits: 4, edgeMirror: "ABAU-Edge" });',
        highlightMetric: '68% BANDWIDTH SAVED',
        visualType: 'multilingual_globe',
        slideImages: [
          '/assets/classroom/pan_africa_hubs.jpg',
          '/assets/aistudio/entangled_device_banner_f61d8db3.png',
          '/assets/aistudio/autonomous_data_center_banner_main_8cbfd540.png'
        ],
        slideCaptions: [
          'Pan-African Campus Hubs Sharing Local 4-bit Cached Weights',
          'Regional Edge Weight Mirroring Saves 68% Bandwidth',
          'Low-Latency Quantized AI Weights Across Campuses'
        ]
      },
      {
        title: '04. TEE Remote Attestation Checks',
        keyPoint: 'Cryptographically verify every node before dispatching private datasets.',
        spokenScript:
          'Before any sensitive research data runs, the UADC scheduler verifies the hardware enclave quote automatically.',
        boardLines: [
          '1. Request signed TEE hardware quote',
          '2. Match enclave hash against registry',
          '3. Unlock encrypted dataset stream'
        ],
        classQuestion: 'What protects proprietary hospital or bank research data on remote nodes?',
        codeOrFormula: 'verifyRemoteAttestation(nodeQuote) === "VALID_TEE_ENCLAVE";',
        highlightMetric: 'CHECKPOINT · TEE ENCLAVE VERIFIED',
        visualType: 'escrow_bar_shield',
        slideImages: [
          '/assets/classroom/kano_campus_lab.jpg',
          '/assets/classroom/kainji_dam_hydro.jpg',
          '/assets/aistudio/autonomous_data_center_banner_main_8cbfd540.png'
        ],
        slideCaptions: [
          'TEE Hardware Enclave Attestation Inside Campus Labs',
          'Kainji Hydro Enclave Node Compliance Verification',
          'Zero-Trust Encrypted Research Dataset Scheduling'
        ]
      }
    ]
  },
  {
    id: 'session-fintech-ocr',
    title: 'Zero-Retention Fintech KYC OCR Micro-API',
    topicTag: 'TOPIC 04 · ON-CONTINENT COMPLIANCE & EDGE DOCUMENT AI',
    category: 'Enterprise Fintech Solutions',
    tutorProfile: {
      id: 'tutor-zainab',
      name: 'Dr. Zainab Mensah-Okonkwo',
      gender: 'female',
      role: 'Director of Sovereign Fintech & RegTech AI',
      department: 'Department of Financial Systems & Computer Vision',
      stagePhotoUrl: '/assets/classroom/real_female_ai_tutor.jpg',
      bio: 'Builds sub-200ms zero-retention document verification systems compliant with regional Central Bank residency mandates across East and West Africa.',
      credentials: [
        'Built 164ms p95 Zero-PII KYC Vision Pipeline',
        'Pan-African Fintech Compliance Advisor',
        'Published Author on Sovereign Data Residency'
      ],
      languagesSpoken: 'English, Swahili, French, Arabic, Yoruba',
      rating: '4.99 / 5.0',
      totalStudentsTaught: 9640
    },
    coHostDeanName: 'Dr. Zainab Mensah-Okonkwo',
    coHostDeanRole: 'RegTech Systems Lead · Live Pipeline Demo',
    durationSec: 240,
    humanStudentsCount: 910,
    aiStudentsCount: 312,
    chapters: [
      {
        title: '01. Zero Offshore PII Residency',
        keyPoint: 'Verify identity cards inside sovereign memory with immediate post-check purge.',
        spokenScript:
          'Notice on the diagram how personal ID frames never cross offshore borders and never touch disk storage—verification executes in sovereign RAM and purges immediately.',
        boardLines: [
          '1. Capture merchant KYC card on mobile',
          '2. Process purely inside regional RAM',
          '3. Purge PII buffer at 0ms post-verification'
        ],
        classQuestion: 'How long is personal ID image data stored on disk in zero-retention KYC?',
        codeOrFormula:
          'const result = await ocrVerify(docBuffer, { retainPiiMs: 0,\n  jurisdiction: "KE-CBK-COMPLIANT" });',
        highlightMetric: 'ZERO PII RETENTION VERIFIED',
        visualType: 'kyc_zero_pii_flow',
        slideImages: [
          '/assets/classroom/fintech_kyc_lecture.jpg',
          '/assets/aistudio/command_center_banner_085bcf55.png',
          '/assets/aistudio/entangled_device_banner_f61d8db3.png'
        ],
        slideCaptions: [
          'Mobile Merchant Zero-Retention KYC OCR Edge Scanner',
          'Central Bank Sovereign Memory Compliance Firewall',
          'Instant 0ms Buffer Purge Post-Verification'
        ]
      },
      {
        title: '02. Sub-180ms Edge Extraction Benchmark',
        keyPoint: 'Achieve 164ms p95 mobile extraction over standard cellular networks.',
        spokenScript:
          'By batching vision encoder tokens at our East and West African edge nodes, mobile merchant onboarding completes in just 164 milliseconds.',
        boardLines: [
          '1. Batch vision tokens at regional edge',
          '2. Stream compact JSON verification payload',
          '3. Hit 164ms p95 at 99.4% accuracy'
        ],
        classQuestion: 'Why does low p95 latency matter for mobile merchant onboarding in rural hubs?',
        codeOrFormula: 'pipeline.benchmark({ p95LatencyMs: 164, accuracy: 0.994 });',
        highlightMetric: '164MS P95 · 99.4% ACCURACY',
        visualType: 'kyc_zero_pii_flow',
        slideImages: [
          '/assets/aistudio/entangled_device_banner_f61d8db3.png',
          '/assets/classroom/fintech_kyc_lecture.jpg',
          '/assets/aistudio/autonomous_data_center_banner_main_8cbfd540.png'
        ],
        slideCaptions: [
          '164ms p95 Regional Cellular Document Extraction',
          '99.4% Accuracy Edge Vision Pipeline Benchmark',
          'High-Throughput East & West African Edge Nodes'
        ]
      },
      {
        title: '03. Multi-Script Invoice Normalization',
        keyPoint: 'Extract clean ledger JSON across Latin and Arabic scripts seamlessly.',
        spokenScript:
          'Our schema normalizes merchant receipts written across Latin and Arabic scripts inside one clean ledger format.',
        boardLines: [
          '1. Detect English, French, Swahili & Arabic text',
          '2. Map line items to unified ledger JSON',
          '3. Emit audit-ready tax & settlement hash'
        ],
        classQuestion: 'Which regional scripts are unified by our multi-script invoice parser?',
        codeOrFormula: 'normalizeLedgerEntry(ocrText, { scripts: ["Latin", "Arabic"] });',
        highlightMetric: 'PAN-AFRICAN MULTI-SCRIPT SCHEMA',
        visualType: 'multilingual_globe',
        slideImages: [
          '/assets/classroom/pan_africa_hubs.jpg',
          '/assets/aistudio/multi_liqua_tutor_8feaaab3.png',
          '/assets/classroom/fintech_kyc_lecture.jpg'
        ],
        slideCaptions: [
          'Unified Latin & Arabic Merchant Receipt Parsing Across Hubs',
          'Audit-Ready Multilingual Tax & Ledger Normalization',
          'Pan-African Cross-Border Fintech Interoperability'
        ]
      },
      {
        title: '04. Enterprise Marketplace SLA Packaging',
        keyPoint: 'Issue institutional API keys and verified latency SLAs from the Marketplace.',
        spokenScript:
          'That completes our live board walkthrough. Let us take final hands raised from the auditorium floor!',
        boardLines: [
          '1. Package API SLA tiers (99.95% uptime)',
          '2. Provision sandbox trial keys',
          '3. Connect enterprise buyers via Solutions Hub'
        ],
        classQuestion: 'Who would like to test a live sandbox endpoint on stage next?',
        codeOrFormula: 'deployMarketplaceApi({ sku: "kyc-ocr-ke", slaTier: "99.95%" });',
        highlightMetric: 'CHECKPOINT · ENTERPRISE SLA READY',
        visualType: 'agent_pipeline',
        slideImages: [
          '/assets/classroom/african_engineer_portrait.jpg',
          '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png',
          '/assets/classroom/fintech_kyc_lecture.jpg'
        ],
        slideCaptions: [
          'Lagos AI Engineer Publishing Enterprise RegTech APIs (99.95% SLA)',
          'Dual Marketplace Institutional Sandbox Provisioning',
          'Ready for Live Production Merchant Onboarding'
        ]
      }
    ]
  },
  {
    id: 'session-m2m-economy',
    title: 'Autonomous Machine-to-Machine Service Economy',
    topicTag: 'TOPIC 05 · UA-AIDC MACHINE SWARM, ESCROW & CLEARINGHOUSE',
    category: 'M2M Service Economy',
    tutorProfile: {
      id: 'tutor-m2m',
      name: 'Dr. Chukwuma Sterling, Ph.D.',
      gender: 'male',
      role: 'Director of Autonomous Machine Economies & M2M Clearinghouse',
      department: 'School of Machine Swarms & Cryptographic Escrow Architecture',
      stagePhotoUrl: '/assets/classroom/real_male_ai_tutor.jpg',
      bio: 'Architects multi-agent discovery swarms, programmable escrow smart contracts, and open service clearinghouses bridging digital software agents with physical robotics.',
      credentials: [
        'Lead Architect · UA-AIDC Machine Swarm Architecture',
        'Creator of M2M Escrow & Clearinghouse Specification',
        'Advisor on Responsible Autonomous Oversight'
      ],
      languagesSpoken: 'English, French, Swahili, Yoruba, Arabic',
      rating: '4.99 / 5.0',
      totalStudentsTaught: 15280
    },
    coHostDeanName: 'Dr. Amara Nwosu, Ph.D.',
    coHostDeanRole: 'Co-Host · Agent Discovery & Service Clearinghouse',
    durationSec: 240,
    humanStudentsCount: 1640,
    aiStudentsCount: 615,
    chapters: [
      {
        title: '01. UA-AIDC Machine Swarm Coordination',
        keyPoint:
          'Specialized discovery, negotiation, execution, verification, payment, and monitoring agents collaborate as a unified digital workforce.',
        spokenScript:
          'Welcome to Module Five on the Autonomous Machine-to-Machine Service Economy. Look at the official banner on our board: specialized discovery, negotiation, execution, verification, and payment agents collaborate inside a coordinated UA-AIDC Machine Swarm.',
        boardLines: [
          '1. Discovery & Negotiation agents match terms',
          '2. Execution & Verification agents audit outputs',
          '3. Payment & Monitoring agents safeguard uptime'
        ],
        classQuestion:
          'Which specialized agent verifies deliverables against agreed rules before escrow releases payment?',
        codeOrFormula:
          'swarm.coordinate(["discovery","negotiation","execution",\n  "verification","payment","monitoring"]);',
        highlightMetric: 'M2M SWARM · 6 SPECIALIZED AGENT ROLES',
        visualType: 'agent_pipeline',
        slideImages: [
          '/assets/aistudio/m2m_banner_8f6c85ec.png',
          '/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg',
          '/assets/classroom/smart_contract_vault.jpg'
        ],
        slideCaptions: [
          'Autonomous Machine-to-Machine Service Economy Master Banner',
          'Humanoid Robots, AI Drones & Smart City Collaboration',
          'Base L2 Escrow Contracts & Clearinghouse Vault'
        ]
      },
      {
        title: '02. Escrow Contracts & Service Clearinghouse',
        keyPoint:
          'Buyer agents lock funds in escrow contracts while the Service Clearinghouse matches providers, tracks reputation, and resolves disputes.',
        spokenScript:
          'Autonomous commerce requires trust. Escrow contracts lock buyer funds until verification passes, while the Service Clearinghouse coordinates matching, reputation tracking, and dispute governance.',
        boardLines: [
          '1. Buyer AI agent locks authorized escrow payment',
          '2. Clearinghouse matches provider & tracks SLAs',
          '3. Settlement clears strictly after verification'
        ],
        classQuestion:
          'Why do Service Clearinghouses pair escrow locks with independent verification checks?',
        codeOrFormula:
          'clearinghouse.settle({ jobId, escrowVerified: true,\n  disputePolicy: "HUMAN_OVERSIGHT" });',
        highlightMetric: 'CLEARINGHOUSE · TRUSTED SETTLEMENT LAYER',
        visualType: 'escrow_bar_shield',
        slideImages: [
          '/assets/aistudio/m2m_banner_8f6c85ec.png',
          '/assets/classroom/smart_contract_vault.jpg',
          '/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg'
        ],
        slideCaptions: [
          'UA-AIDC Machine Swarm -> Escrow Contracts -> Service Clearinghouse',
          'Programmable Escrow Lock & Verification Mechanics',
          'Autonomous Fleet & Infrastructure Clearinghouse'
        ]
      },
      {
        title: '03. Ten Real-World Autonomous Sectors',
        keyPoint:
          'M2M architectures apply across finance, logistics, manufacturing, agriculture, healthcare, IT, education, marketing, energy, and robotics.',
        spokenScript:
          'Across finance, logistics drones, smart agriculture sensors, IT infrastructure, and connected robotics, the Service Clearinghouse connects machines providing specialized services.',
        boardLines: [
          '1. Logistics fleets, drones & smart farming sensors',
          '2. Cloud compute, security audits & energy grids',
          '3. Robotics maintenance & autonomous digital tools'
        ],
        classQuestion:
          'Which of the ten sectors offers the strongest opportunity for an AI entrepreneur in your city?',
        codeOrFormula:
          'sectors = ["Finance","Logistics","AgriTech","Health","IT",\n  "Education","Energy","Robotics"];',
        highlightMetric: '10 SECTORS · REAL-WORLD M2M APPLICATIONS',
        visualType: 'hydro_mesh_cluster',
        slideImages: [
          '/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg',
          '/assets/aistudio/m2m_banner_8f6c85ec.png',
          '/assets/classroom/agro_farmer_cooperative.jpg'
        ],
        slideCaptions: [
          'Autonomous Humanoid Robots & Drones Across Global Smart Cities',
          'Autonomous Machine-to-Machine Service Economy Banner',
          'Smart Agriculture & Sensor-Driven Escrow Settlement'
        ]
      },
      {
        title: '04. Responsible Development & BAA Vision',
        keyPoint:
          'Every autonomous workflow must combine cybersecurity, identity verification, privacy, legal compliance, and human oversight.',
        spokenScript:
          'The future is autonomous and the economy is machine-powered. At Billionaire AI Academy, we train builders to pair cybersecurity, identity verification, and human oversight with real entrepreneurial systems.',
        boardLines: [
          '1. Enforce cybersecurity, privacy & machine ID',
          '2. Require human oversight & bounded spending',
          '3. Build, deploy, monetize & grow with BAA'
        ],
        classQuestion:
          'Will you build the autonomous AI economy responsibly or just watch it happen?',
        codeOrFormula:
          'academyTrack({ focus: "M2M_BUILDERS", guardrails: ["KYC_ID",\n  "CONTRACT_AUDIT","HUMAN_OVERSIGHT"] });',
        highlightMetric: 'EMPOWER · ELEVATE · EXCEL',
        visualType: 'royalty_donut',
        slideImages: [
          '/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg',
          '/assets/aistudio/m2m_banner_8f6c85ec.png',
          '/assets/classroom/african_engineer_portrait.jpg'
        ],
        slideCaptions: [
          'The Future Is Autonomous · The Economy Is Machine-Powered',
          'Billionaire AI Academy Autonomous M2M Curriculum Banner',
          'Next-Generation Builders Leading Digital Commerce'
        ]
      }
    ]
  },
  {
    id: 'session-ce-colony-v12',
    title: 'Universal CE ColonyV12 Lab — Repairer to Infrastructure Founder',
    topicTag: 'TOPIC 06 · WORKSHOP COMPUTE, TELEMETRY & SANDBOXED SOVEREIGN WEALTH',
    category: 'CE ColonyV12 Lab',
    tutorProfile: {
      id: 'tutor-ce-colony',
      name: 'Engr. Tunde Adebayo, Ph.D.',
      gender: 'male',
      role: 'Lead Architect · Universal CE ColonyV12 Lab & Edge Infrastructure',
      department: 'School of Computer Engineering & Sandboxed Data Infrastructure',
      stagePhotoUrl: '/assets/classroom/real_male_ai_tutor.jpg',
      bio: 'Hardware systems engineer helping repair workshops transition into audited local data infrastructure hubs across compute, router telemetry, document digitization, and private AI appliances.',
      credentials: [
        'Lead Designer · Zero Untrusted Host Execution Architecture',
        'Specialist in Refurbished Fleet Telemetry & Edge AI Appliances',
        'Mentor to 9,400+ Workshop-to-Data-Infrastructure Technicians'
      ],
      languagesSpoken: 'English, Yoruba, Hausa, Swahili, French, Chinese',
      rating: '4.98 / 5.0',
      totalStudentsTaught: 9420
    },
    coHostDeanName: 'Dr. Amara Nwosu, Ph.D.',
    coHostDeanRole: 'Co-Host · Sandboxed Execution & Service Integrity',
    durationSec: 240,
    humanStudentsCount: 1510,
    aiStudentsCount: 480,
    chapters: [
      {
        title: '01. From Computer Repairer to Data Infrastructure Entrepreneur',
        keyPoint:
          'Transform repair benches, idle workshop compute, router diagnostics, and master troubleshooting intuition into structured digital infrastructure services.',
        spokenScript:
          'Welcome to Module Six on the Universal CE ColonyV12 Lab. Look at the official banner on our smartboard: your computer repair workshop can evolve into a local data infrastructure business across six core pillars.',
        boardLines: [
          '1. Monetize idle workshop GPUs & certified workstations',
          '2. Turn router logs & paper files into structured data',
          '3. Package local private AI appliances for SMEs'
        ],
        classQuestion:
          'Which six assets already exist inside or near a technical repair workshop in CE ColonyV12 Lab?',
        codeOrFormula:
          'pillars = ["WorkshopCompute","RouterTelemetry","DigitizedRecords",\n  "RepairIntuition","RefurbishedHardware","PrivateAIAppliances"];',
        highlightMetric: 'CE COLONY V12 · 6 CORE INFRASTRUCTURE PILLARS',
        visualType: 'hydro_mesh_cluster',
        slideImages: [
          '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png',
          '/assets/ce-colony/workshop_transformation.jpg',
          '/assets/ce-colony/router_telemetry.jpg'
        ],
        slideCaptions: [
          'Universal CE ColonyV12 Lab Official Hero Banner',
          'Traditional Computer Repair Workshop Transforming Into Infrastructure Lab',
          'Router Telemetry & Connectivity Health Intelligence'
        ]
      },
      {
        title: '02. Six Core Pillars & Hardware Value Chains',
        keyPoint:
          'Each pillar turns everyday technical operations—diagnostics, archiving, refurbishment, and edge AI deployment—into repeatable services.',
        spokenScript:
          'Let us examine the six pillars visually. Whether scanning legacy folders into searchable records, turning motherboard intuition into training guides, or deploying refurbished private AI appliances, every skill compounds.',
        boardLines: [
          '1. Legacy Paper -> Digitized OCR & Structured Search',
          '2. Master Repair Bench -> Reusable Diagnostic Knowledge',
          '3. Reclaimed Hardware -> Certified Local AI Appliances'
        ],
        classQuestion:
          'How does Master Repair Intelligence differ from ordinary one-time component replacement?',
        codeOrFormula:
          'digitizeAndCertify({ pillar: "RepairIntuition",\n  output: ["FaultTree","PreventionChecklist","TrainingGuide"] });',
        highlightMetric: 'SIX PILLARS · REPRODUCIBLE WORKSHOP ASSETS',
        visualType: 'agent_pipeline',
        slideImages: [
          '/assets/ce-colony/digitized_ocr_scanner.jpg',
          '/assets/ce-colony/repair_intuition_bench.jpg',
          '/assets/ce-colony/refurbished_hardware_lab.jpg'
        ],
        slideCaptions: [
          'Digitized Paper Records & Searchable Business Indexing',
          'Master Repair Intuition & Diagnostic Fault Capturing',
          'Refurbished & Certified Hardware Diagnostics Bench'
        ]
      },
      {
        title: '03. Zero Untrusted Host Execution & Sandboxing',
        keyPoint:
          'Untrusted external payloads never execute directly on host computers; isolated sandboxes, network policies, and audit trails safeguard every job.',
        spokenScript:
          'Security is non-negotiable. Zero Untrusted Host Execution means remote jobs enter signed validation, isolated containers, restricted networks, and strict resource caps before any output leaves the lab.',
        boardLines: [
          '1. Host machine isolated from untrusted guest payloads',
          '2. Least-privilege permissions, timeouts & egress limits',
          '3. Verifiable telemetry logs & transparent billing records'
        ],
        classQuestion:
          'Why must a workshop enforce sandboxed containers and read-only mounts before accepting external jobs?',
        codeOrFormula:
          'sandboxPolicy = { hostIsolation: "STRICT", rootAccess: false,\n  networkEgress: "DENY_BY_DEFAULT", auditLogs: true };',
        highlightMetric: 'SECURITY PRINCIPLE · 100% SANDBOXED',
        visualType: 'escrow_bar_shield',
        slideImages: [
          '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png',
          '/assets/ce-colony/local_ai_appliance.jpg',
          '/assets/classroom/smart_contract_vault.jpg'
        ],
        slideCaptions: [
          'Zero Untrusted Host Execution — 100% Sandboxed, Sovereign Wealth',
          'Local Private AI Appliance Running Under Isolated Local Policy',
          'Signed Execution Controller & Audit Verification Layer'
        ]
      },
      {
        title: '04. Entry Pathways & Responsible Entrepreneurship',
        keyPoint:
          'Participants start as Beginners, Workshop Converters, Infrastructure Entrepreneurs, or Colony Builders while maintaining honest SLAs.',
        spokenScript:
          'You do not need massive capital to start exploring. Pick your entry pathway—Beginner, Workshop Converter, Infrastructure Entrepreneur, or Colony Builder—and validate every real client milestone carefully.',
        boardLines: [
          '1. Assess current skills, workshop tools & local demand',
          '2. Validate real pilot workloads with zero exaggerated claims',
          '3. Scale certified compute, telemetry & private AI services'
        ],
        classQuestion:
          'Which entry pathway best fits your current hardware lab or technical skill set?',
        codeOrFormula:
          'entryPathway({ level: "WorkshopConverter",\n  focus: ["SandboxCheck","LocalDigitization","RefurbCertified"] });',
        highlightMetric: 'BAA · UNIVERSAL CE COLONY V12 LAB',
        visualType: 'royalty_donut',
        slideImages: [
          '/assets/ce-colony/workshop_transformation.jpg',
          '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png',
          '/assets/ce-colony/local_ai_appliance.jpg'
        ],
        slideCaptions: [
          'Workshop-to-Infrastructure Transformation Across Emerging Markets',
          'Universal CE ColonyV12 Lab Powered by Billionaire AI Academy',
          'Private Local AI Appliances for Schools, Clinics & SMEs'
        ]
      }
    ]
  }
];

interface ConnectedStudentFeed {
  id: string;
  seatIdx: number;
  seatLabel: string;
  name: string;
  city: string;
  studentType: 'Human Student' | 'AI Student';
  avatarPhoto: string;
  activity: string;
  sampleQuestion: string;
}

const CONNECTED_STUDENT_FEEDS: ConnectedStudentFeed[] = [
  {
    id: 'st-1',
    seatIdx: 0,
    seatLabel: 'Row 1 · Seat A1',
    name: 'Kofi Mensah',
    city: 'Accra, Ghana',
    studentType: 'Human Student',
    avatarPhoto: '/assets/classroom/ai_student_male.jpg',
    activity: 'Watching Tutor & Taking Notes',
    sampleQuestion:
      'How do we connect our Accra cocoa cooperative moisture sensors directly into Base L2 escrow settlements?'
  },
  {
    id: 'st-2',
    seatIdx: 1,
    seatLabel: 'Row 1 · Seat A2',
    name: 'Grace Wanjiku',
    city: 'Nairobi, Kenya',
    studentType: 'Human Student',
    avatarPhoto: '/assets/classroom/real_student_east_africa.jpg',
    activity: 'Listening Clear Voice · Coding Along',
    sampleQuestion:
      'How do we enforce zero offshore PII retention on Kenyan KYC OCR documents in production?'
  },
  {
    id: 'st-3',
    seatIdx: 2,
    seatLabel: 'Row 1 · Seat A3 (AI)',
    name: 'Scholar-AI Ada',
    city: 'Base L2 Lab Node',
    studentType: 'AI Student',
    avatarPhoto: '/assets/classroom/ai_student_female.jpg',
    activity: 'Watching Smartboard · Taking Notes',
    sampleQuestion:
      'Can you demonstrate how rubric scores above 0.92 trigger automatic 60/40 marketplace royalty compilation?'
  },
  {
    id: 'st-4',
    seatIdx: 3,
    seatLabel: 'Row 2 · Seat B1',
    name: 'Tarek El-Sayed',
    city: 'Cairo, Egypt',
    studentType: 'Human Student',
    avatarPhoto: '/assets/classroom/real_student_north_africa.jpg',
    activity: 'Watching Smartboard Demo',
    sampleQuestion:
      'Can the AI Tutor switch seamlessly between Arabic and English voice explanations for bilingual engineering teams?'
  },
  {
    id: 'st-5',
    seatIdx: 4,
    seatLabel: 'Row 2 · Seat B2',
    name: 'Chinedu Okafor',
    city: 'Lagos, Nigeria',
    studentType: 'Human Student',
    avatarPhoto: '/assets/aistudio/Titowise_host_Pic_16b5ffb7.png',
    activity: 'Listening Live · Verified Hub',
    sampleQuestion:
      'When a client licenses my agent workflow in the Dual Marketplace, how fast does the BaaCoin settlement confirm?'
  },
  {
    id: 'st-6',
    seatIdx: 5,
    seatLabel: 'Row 2 · Seat B3',
    name: 'Amina Bello',
    city: 'Kano, Nigeria',
    studentType: 'Human Student',
    avatarPhoto: '/assets/classroom/real_student_east_africa.jpg',
    activity: 'Live Voice Sync Active',
    sampleQuestion:
      'Can our Kano university lab workstations safely run quantized DeepSeek-R1 inference overnight inside UADC containers?'
  },
  {
    id: 'st-7',
    seatIdx: 6,
    seatLabel: 'Pod AI-09',
    name: 'Neural-Scholar Musa',
    city: 'Kainji Compute Pod',
    studentType: 'AI Student',
    avatarPhoto: '/assets/classroom/real_student_north_africa.jpg',
    activity: 'Listening & Synthesizing Code',
    sampleQuestion:
      'What power usage effectiveness advantage does the Kainji hydro cluster deliver compared to standard GPU clouds?'
  },
  {
    id: 'st-8',
    seatIdx: 4,
    seatLabel: 'Row 3 · Seat C2',
    name: 'Thabo Mokoena',
    city: 'Johannesburg, SA',
    studentType: 'Human Student',
    avatarPhoto: '/assets/aistudio/Titowise_host_Pic_16b5ffb7.png',
    activity: 'Watching Live · Raised Hand',
    sampleQuestion:
      'How can Johannesburg corporate partner teams co-host private auditorium workshops with human faculty and AI tutors?'
  }
];

interface OnlineJoiningScholar {
  id: string;
  name: string;
  city: string;
  track: string;
  type: 'Human Scholar' | 'AI Companion';
  avatar: string;
  joinedAgo: string;
}

const ONLINE_JOINING_POOL: OnlineJoiningScholar[] = [
  {
    id: 'oj-1',
    name: 'Chidinma Eze',
    city: 'Enugu, Nigeria',
    track: 'AI Agents Cohort',
    type: 'Human Scholar',
    avatar: '/assets/classroom/real_student_east_africa.jpg',
    joinedAgo: 'Just joined online'
  },
  {
    id: 'oj-2',
    name: 'Kwame Boateng',
    city: 'Kumasi, Ghana',
    track: 'Base L2 Smart Contracts',
    type: 'Human Scholar',
    avatar: '/assets/classroom/ai_student_male.jpg',
    joinedAgo: 'Joined 18s ago'
  },
  {
    id: 'oj-3',
    name: 'Aisha Mohammed',
    city: 'Abuja, Nigeria',
    track: 'Fintech OCR Systems',
    type: 'Human Scholar',
    avatar: '/assets/classroom/ai_student_female.jpg',
    joinedAgo: 'Joined 35s ago'
  },
  {
    id: 'oj-4',
    name: 'Titowise Fellow',
    city: 'Port Harcourt Hub',
    track: 'Prompt Royalty Track',
    type: 'Human Scholar',
    avatar: '/assets/aistudio/Titowise_host_Pic_16b5ffb7.png',
    joinedAgo: 'Online · Listening'
  },
  {
    id: 'oj-5',
    name: 'Solidity-Student-07',
    city: 'Kigali Edge Node',
    track: 'Escrow Audit Lab',
    type: 'AI Companion',
    avatar: '/assets/classroom/real_student_north_africa.jpg',
    joinedAgo: 'Connected 1m ago'
  },
  {
    id: 'oj-6',
    name: 'Nadia Benali',
    city: 'Casablanca, Morocco',
    track: 'Multi-Lingual AI Tutors',
    type: 'Human Scholar',
    avatar: '/assets/classroom/real_student_east_africa.jpg',
    joinedAgo: 'Joined 2m ago'
  },
  {
    id: 'oj-7',
    name: 'Daniel Kiprop',
    city: 'Eldoret, Kenya',
    track: 'Hydro GPU Infrastructure',
    type: 'Human Scholar',
    avatar: '/assets/classroom/real_student_north_africa.jpg',
    joinedAgo: 'Joined 2m ago'
  },
  {
    id: 'oj-8',
    name: 'AgroMind-Scholar',
    city: 'Accra Co-op Mesh',
    track: 'Commodity Escrow AI',
    type: 'AI Companion',
    avatar: '/assets/classroom/ai_student_female.jpg',
    joinedAgo: 'Live Stream Synced'
  }
];

const LANG_LOCALE_MAP: Record<SupportedLanguage, string> = {
  en: 'en-US',
  sw: 'sw-KE',
  fr: 'fr-FR',
  es: 'es-ES',
  zh: 'zh-CN',
  yo: 'en-NG',
  ar: 'ar-SA',
  ha: 'en-NG',
  pt: 'pt-BR'
};

function selectClearSpeechVoice(
  voices: SpeechSynthesisVoice[],
  language: SupportedLanguage,
  tutorGender: 'female' | 'male'
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const targetLocale = LANG_LOCALE_MAP[language] || 'en-US';
  const langPrefix = targetLocale.split('-')[0].toLowerCase();

  const matchingLang = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const pool = matchingLang.length > 0 ? matchingLang : voices;

  const genderKeywords =
    tutorGender === 'male'
      ? ['daniel', 'aaron', 'guy', 'christopher', 'david', 'george', 'male', 'natural', 'google']
      : ['samantha', 'aria', 'jenny', 'victoria', 'karen', 'zira', 'female', 'natural', 'google'];

  for (const kw of genderKeywords) {
    const found = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return pool[0] || null;
}

function generateClearTutorReply(
  question: string,
  studentName: string,
  session: LivePreviewClassSession,
  language: SupportedLanguage = 'en'
): string {
  const q = question.toLowerCase();
  if (language === 'zh') {
    if (q.includes('cocoa') || q.includes('oracle') || q.includes('escrow') || q.includes('settlement')) {
      return `${studentName}同学，很好的问题！我们将物联网实时监测数据绑定到 Base L2 托管智能合约预言机，验证达标后即刻自动结算。`;
    }
    if (q.includes('m2m') || q.includes('swarm') || q.includes('clearinghouse')) {
      return `${studentName}同学，在自主机器对机器服务经济中，UA-AIDC 机器集群负责发现与执行，托管合约保障资金安全，服务清算所完成多方撮合结算。`;
    }
    return `${studentName}同学，感谢举手提问！在《${session.title}》课程中，所有通过验证的研究成果都会自动铸造为可获得 60% 版税收益的提示词资产。`;
  }
  if (q.includes('cocoa') || q.includes('oracle') || q.includes('escrow') || q.includes('settlement')) {
    return `Great question, ${studentName}! We bind signed IoT warehouse readings directly into a Base L2 escrow oracle so farmers receive instant automated payout once quality passes.`;
  }
  if (q.includes('overnight') || q.includes('gpu') || q.includes('uadc') || q.includes('deepseek') || q.includes('hydro')) {
    return `Excellent question, ${studentName}. Inside UADC, our campus mesh isolates every node with gVisor containers and runs quantized models overnight on renewable hydro compute.`;
  }
  if (q.includes('pii') || q.includes('kyc') || q.includes('ocr') || q.includes('kenya')) {
    return `Thank you, ${studentName}. Every KYC frame processes purely inside sovereign in-continent memory in 164 milliseconds and purges immediately with zero disk retention.`;
  }
  if (q.includes('language') || q.includes('arabic') || q.includes('bilingual')) {
    return `Yes, ${studentName}! Switching the classroom language selector instantly updates both spoken voice output and synchronized board notes across all nine languages.`;
  }
  return `Thank you for raising your hand, ${studentName}! Inside "${session.title}", every validated solution is compiled into a reusable module earning 60% royalties on the Dual Marketplace.`;
}

function formatTime(secs: number): string {
  const s = Math.max(0, Math.floor(secs));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

const STUDENT_CHANNEL_STORAGE_KEY = 'baa_student_channel_videos_v1';

interface ProducedClassMovie {
  id: string;
  title: string;
  sessionTitle: string;
  tutorName: string;
  durationSec: number;
  sizeMb: string;
  url: string;
  filename: string;
  mimeType: string;
  minedBaa: number;
  broadcasted: boolean;
  createdAt: string;
  thumbnailUrl: string;
}

interface StudentChannelBroadcast {
  id: string;
  title: string;
  sessionId: string;
  sessionTitle: string;
  tutorName: string;
  studentAuthor: string;
  studentCity: string;
  durationSec: number;
  views: number;
  likes: number;
  minedBaa: number;
  createdAt: string;
  thumbnailUrl: string;
  videoUrl?: string;
  filename?: string;
}

const INITIAL_STUDENT_CHANNEL_FEED: StudentChannelBroadcast[] = [
  {
    id: 'ch-seed-1',
    title: 'Full Class Film · Sovereign AI Agents & 60/40 Royalties',
    sessionId: 'session-sovereign-agents',
    sessionTitle: 'Sovereign AI Agents & 60/40 Prompt Monetization',
    tutorName: 'Dr. Amara Nwosu, Ph.D.',
    studentAuthor: 'Kofi Mensah',
    studentCity: 'Accra Campus Hub',
    durationSec: 18,
    views: 1428,
    likes: 312,
    minedBaa: 250,
    createdAt: 'Today · 14m ago',
    thumbnailUrl: '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png'
  },
  {
    id: 'ch-seed-2',
    title: 'Cocoa Warehouse Oracle + Base L2 Escrow Lecture Movie',
    sessionId: 'session-baacoin-escrow',
    sessionTitle: 'Base L2 Smart Contract Escrow & 10x Networth',
    tutorName: 'Prof. Adaora Okafor',
    studentAuthor: 'Grace Wanjiku',
    studentCity: 'Nairobi Innovation Pod',
    durationSec: 22,
    views: 964,
    likes: 219,
    minedBaa: 250,
    createdAt: 'Today · 42m ago',
    thumbnailUrl: '/assets/classroom/cocoa_oracle_lecture.jpg'
  }
];

export const GlobalLiveClassroomModal: React.FC = () => {
  const { isLiveClassOpen, closeLiveClass } = useAmbience();
  const { profile, language, setLanguage, baacoinPrice, recordInteraction } = useEcosystem();

  const [selectedSessionId, setSelectedSessionId] = useState<string>(LIVE_PREVIEW_SESSIONS[0].id);
  const [tutorGender, setTutorGender] = useState<'female' | 'male'>(
    LIVE_PREVIEW_SESSIONS[0].tutorProfile.gender
  );
  const [isCinemaMode, setIsCinemaMode] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState<boolean>(false);
  const [speechBoundaryTick, setSpeechBoundaryTick] = useState<number>(0);
  const [speechRate, setSpeechRate] = useState<number>(0.94);
  const [speechVolume, setSpeechVolume] = useState<number>(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [activeVoiceName, setActiveVoiceName] = useState<string>('');
  const [elapsedSec, setElapsedSec] = useState<number>(2);
  const [scriptSegmentIdx, setScriptSegmentIdx] = useState<number>(0);
  const [activeSpotlight, setActiveSpotlight] = useState<ActiveQuestionSpotlight | null>(null);
  const [tutorAskingClass, setTutorAskingClass] = useState<boolean>(false);
  const [raisedHandSeatIndices, setRaisedHandSeatIndices] = useState<number[]>([0, 3]);
  const [chatMessage, setChatMessage] = useState<string>('');
  const [handRaised, setHandRaised] = useState<boolean>(false);
  const [activeStudentId, setActiveStudentId] = useState<string>('st-1');
  const [audienceFilter, setAudienceFilter] = useState<'all' | 'human' | 'ai'>('all');
  const [tickerPaused, setTickerPaused] = useState<boolean>(false);

  // Intermittent wave offset for profiles joining online below
  const [joiningWaveOffset, setJoiningWaveOffset] = useState<number>(0);
  const [joiningTickerPaused, setJoiningTickerPaused] = useState<boolean>(false);

  // Optional local camera preview
  const [camPreviewOn, setCamPreviewOn] = useState<boolean>(false);
  const [camNotice, setCamNotice] = useState<string | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  // Interactive Smartboard Visual Slide Pinning + Instant Topic Visual Generator + Screen Zoom + Movie Studio & Student Channel State
  const [pinnedSlideIdx, setPinnedSlideIdx] = useState<number | undefined>(undefined);
  const [customTopicSlide, setCustomTopicSlide] = useState<CustomTopicSlideOverride | null>(null);
  const [customVisualPrompt, setCustomVisualPrompt] = useState<string>('');
  const [isGeneratingVisual, setIsGeneratingVisual] = useState<boolean>(false);
  const [generatedChapterSlides, setGeneratedChapterSlides] = useState<
    Record<string, { url: string; caption: string; motionFx: SmartboardMotionFx }[]>
  >({});
  const [stageZoomScale, setStageZoomScale] = useState<number>(1);
  const [stageZoomPan, setStageZoomPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoCutTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordStartTsRef = useRef<number>(0);

  const [isRecordingMovie, setIsRecordingMovie] = useState<boolean>(false);
  const [isAutoCompilingFilm, setIsAutoCompilingFilm] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [compileProgressPct, setCompileProgressPct] = useState<number>(0);
  const [movieStatusMsg, setMovieStatusMsg] = useState<string | null>(null);
  const [producedMovies, setProducedMovies] = useState<ProducedClassMovie[]>([]);
  const [activeChannelVideo, setActiveChannelVideo] = useState<{
    title: string;
    url: string;
    filename?: string;
  } | null>(null);
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const [studentChannelFeed, setStudentChannelFeed] = useState<StudentChannelBroadcast[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const raw = window.localStorage.getItem(STUDENT_CHANNEL_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      }
    } catch {
      // Fallback cleanly to initial scholar channel broadcasts
    }
    return INITIAL_STUDENT_CHANNEL_FEED;
  });

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const serializable = studentChannelFeed.map(({ videoUrl: _omit, ...rest }) => rest);
        window.localStorage.setItem(STUDENT_CHANNEL_STORAGE_KEY, JSON.stringify(serializable));
      }
    } catch {
      // Ignore storage quota restrictions
    }
  }, [studentChannelFeed]);

  const activeSession =
    LIVE_PREVIEW_SESSIONS.find((s) => s.id === selectedSessionId) || LIVE_PREVIEW_SESSIONS[0];

  const isDefaultGenderForSession = tutorGender === activeSession.tutorProfile.gender;
  const displayedTutorName = isDefaultGenderForSession
    ? activeSession.tutorProfile.name
    : tutorGender === 'male'
    ? 'Dr. Chukwuma Sterling, Ph.D. (Male AI Tutor)'
    : 'Dr. Amara Nwosu, Ph.D. (Female AI Tutor)';
  const displayedTutorRole = isDefaultGenderForSession
    ? activeSession.tutorProfile.role
    : tutorGender === 'male'
    ? 'Male Human-Like Sovereign AI Tutor · Faculty Lead'
    : 'Female Human-Like Sovereign AI Tutor · Faculty Lead';
  const activeCulturalAttire = CULTURAL_TUTOR_ATTIRES[language] || CULTURAL_TUTOR_ATTIRES.en;
  const displayedTutorPhoto =
    activeCulturalAttire.cutoutPath ||
    (tutorGender === 'male'
      ? '/assets/classroom/full_male_ai_tutor.jpg'
      : '/assets/classroom/full_female_ai_tutor.jpg');

  const totalStudentsInClass =
    activeSession.humanStudentsCount + activeSession.aiStudentsCount;

  const [liveQuestions, setLiveQuestions] = useState<
    {
      id: string;
      student: string;
      studentType: 'Human Student' | 'AI Student';
      city: string;
      question: string;
      tutorReply?: string;
      synthesizedPrompt?: string;
      rewardBaa: number;
    }[]
  >([
    {
      id: 'q-1',
      student: 'Kofi Mensah',
      studentType: 'Human Student',
      city: 'Accra, Ghana',
      question:
        'How do we connect local cocoa cooperative sensor feeds to our Base L2 smart contract escrow?',
      tutorReply:
        'Bind signed IoT moisture readings to our Base L2 oracle check to unlock automated cooperative disbursement.',
      synthesizedPrompt: 'Autonomous Agro-Commodity IoT Smart Contract Escrow Compiler',
      rewardBaa: 120
    },
    {
      id: 'q-2',
      student: 'Scholar-AI Ada',
      studentType: 'AI Student',
      city: 'Base L2 Lab Node',
      question:
        'How does a student verify that rubric scores above 0.92 lock in the 60% prompt royalty split?',
      tutorReply:
        'Verified rubric passes invoke compilePromptAsset(), encoding the 60/25/15 split directly at mint time.',
      synthesizedPrompt: '60/40 Deterministic Prompt Royalty Mint Contract',
      rewardBaa: 95
    }
  ]);

  // Load browser voices cleanly
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  // Auto-start live class playback & clear voice when auditorium opens
  useEffect(() => {
    if (isLiveClassOpen) {
      setIsPlaying(true);
      setIsMuted(false);
    } else {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      if (recordTimerRef.current) {
        clearInterval(recordTimerRef.current);
        recordTimerRef.current = null;
      }
      if (autoCutTimerRef.current) {
        clearInterval(autoCutTimerRef.current);
        autoCutTimerRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore recorder stop errors on close
        }
      }
      setCamPreviewOn(false);
      setActiveSpotlight(null);
      setTutorAskingClass(false);
      setIsSpeakingAudio(false);
      setIsRecordingMovie(false);
      setIsAutoCompilingFilm(false);
    }
  }, [isLiveClassOpen]);

  // Continuous 1s live class playback clock
  useEffect(() => {
    if (!isLiveClassOpen || !isPlaying) return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => (prev + 1 >= activeSession.durationSec ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [isLiveClassOpen, isPlaying, activeSession.durationSec]);

  // Intermittent online joining scholar profile wave every 4.5 seconds
  useEffect(() => {
    if (!isLiveClassOpen || joiningTickerPaused) return;
    const waveTimer = setInterval(() => {
      setJoiningWaveOffset((prev) => (prev + 1) % ONLINE_JOINING_POOL.length);
    }, 4500);
    return () => clearInterval(waveTimer);
  }, [isLiveClassOpen, joiningTickerPaused]);

  const chapterCount = activeSession.chapters.length;
  const chapterSpan = activeSession.durationSec / Math.max(1, chapterCount);
  const currentChapterIdx = Math.min(
    chapterCount - 1,
    Math.floor((elapsedSec % activeSession.durationSec) / chapterSpan)
  );
  const currentChapter = activeSession.chapters[currentChapterIdx] || activeSession.chapters[0];

  // Natural classroom hand-raise -> student question -> tutor visual answer cadence
  useEffect(() => {
    if (!isLiveClassOpen || !isPlaying) return;
    const secInCycle = elapsedSec % 45;
    if (secInCycle >= 14 && secInCycle < 18) {
      // Student raises hand before being called on
      const candidate =
        CONNECTED_STUDENT_FEEDS[
          Math.floor(elapsedSec / 45) % CONNECTED_STUDENT_FEEDS.length
        ];
      setTutorAskingClass(false);
      setRaisedHandSeatIndices([candidate.seatIdx]);
    } else if (secInCycle === 18 && !activeSpotlight && !handRaised) {
      // Tutor automatically calls on the student with hand raised & answers visually + vocally
      const candidate =
        CONNECTED_STUDENT_FEEDS[
          Math.floor(elapsedSec / 45) % CONNECTED_STUDENT_FEEDS.length
        ];
      const answer = generateClearTutorReply(
        candidate.sampleQuestion,
        candidate.name,
        activeSession,
        language
      );
      setActiveStudentId(candidate.id);
      setTutorAskingClass(false);
      setRaisedHandSeatIndices([candidate.seatIdx]);
      setActiveSpotlight({
        studentName: candidate.name,
        city: candidate.city,
        studentType: candidate.studentType,
        question: candidate.sampleQuestion,
        tutorAnswer: answer,
        visualType: currentChapter.visualType,
        slideImage: currentChapter.slideImages?.[0]
      });
      setLiveQuestions((prev) =>
        prev[0]?.question === candidate.sampleQuestion
          ? prev
          : [
              {
                id: `auto-q-${Date.now()}`,
                student: candidate.name,
                studentType: candidate.studentType,
                city: candidate.city,
                question: candidate.sampleQuestion,
                tutorReply: answer,
                synthesizedPrompt: `Visual Stage Answer: ${currentChapter.title}`,
                rewardBaa: 60
              },
              ...prev
            ]
      );
    } else if (secInCycle >= 29 && secInCycle <= 39) {
      setTutorAskingClass(true);
      setRaisedHandSeatIndices([0, 2, 4, 6]);
    } else if (!handRaised && !activeSpotlight) {
      setTutorAskingClass(false);
      setRaisedHandSeatIndices(secInCycle % 15 < 5 ? [1, 5] : []);
    }
  }, [
    isLiveClassOpen,
    isPlaying,
    elapsedSec,
    handRaised,
    activeSpotlight,
    activeSession,
    currentChapter.title,
    currentChapter.visualType
  ]);

  // Learn-to-Mine watch reward tick every 15s while watching
  useEffect(() => {
    if (!isLiveClassOpen || !isPlaying) return;
    const rewardTimer = setInterval(() => {
      recordInteraction({
        courseId: activeSession.id,
        type: 'video_watch',
        promptData: `Watched live lecture stage: ${activeSession.title}`
      });
    }, 15000);
    return () => clearInterval(rewardTimer);
  }, [isLiveClassOpen, isPlaying, activeSession.id, activeSession.title, recordInteraction]);

  const spokenSegments = useMemo(() => {
    const scripts = MULTILINGUAL_TUTOR_SCRIPTS[language] || MULTILINGUAL_TUTOR_SCRIPTS['en'];
    if (language === 'en') {
      return [
        currentChapter.spokenScript,
        `On the board right now: ${currentChapter.keyPoint}`,
        currentChapter.classQuestion,
        scripts.s2e_explanation
      ];
    }
    if (language === 'zh') {
      return [
        `欢迎来到亿万AI学院全球直播课堂！今天我们一起学习：${activeSession.title} — ${currentChapter.title}。`,
        scripts.welcome,
        scripts.s2e_explanation,
        scripts.money_engine,
        scripts.trainer_guidance
      ];
    }
    return [
      scripts.welcome,
      scripts.s2e_explanation,
      scripts.money_engine,
      scripts.trainer_guidance
    ];
  }, [language, currentChapter, activeSession.title]);

  const activeSpeechText = activeSpotlight
    ? activeSpotlight.tutorAnswer
    : tutorAskingClass
    ? currentChapter.classQuestion
    : spokenSegments[scriptSegmentIdx % spokenSegments.length] || currentChapter.spokenScript;

  // Synchronized Web Speech API playback driving Tutor's mouth/lip-sync via onstart/onboundary/onend
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!isLiveClassOpen || !isPlaying || isMuted || !activeSpeechText) {
      window.speechSynthesis.cancel();
      setIsSpeakingAudio(false);
      return;
    }

    let cancelled = false;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeSpeechText);
      utterance.lang = LANG_LOCALE_MAP[language] || 'en-US';
      utterance.rate = speechRate;
      utterance.pitch = tutorGender === 'female' ? 1.04 : 0.94;
      utterance.volume = speechVolume;

      const chosenVoice = selectClearSpeechVoice(voices, language, tutorGender);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        setActiveVoiceName(chosenVoice.name);
      }

      utterance.onstart = () => {
        if (!cancelled) {
          setIsSpeakingAudio(true);
          setSpeechBoundaryTick((t) => t + 1);
        }
      };

      utterance.onboundary = () => {
        if (!cancelled) {
          setIsSpeakingAudio(true);
          setSpeechBoundaryTick((t) => t + 1);
        }
      };

      utterance.onerror = () => {
        if (!cancelled) setIsSpeakingAudio(false);
      };

      utterance.onend = () => {
        if (cancelled) return;
        setIsSpeakingAudio(false);
        if (activeSpotlight) {
          setTimeout(() => {
            if (!cancelled) setActiveSpotlight(null);
          }, 1100);
        } else {
          setTimeout(() => {
            if (!cancelled) setScriptSegmentIdx((idx) => (idx + 1) % spokenSegments.length);
          }, 800);
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeakingAudio(false);
    }

    return () => {
      cancelled = true;
      window.speechSynthesis?.cancel();
    };
  }, [
    isLiveClassOpen,
    isPlaying,
    isMuted,
    activeSpeechText,
    language,
    tutorGender,
    speechRate,
    speechVolume,
    voices,
    activeSpotlight,
    spokenSegments.length
  ]);

  const visibleJoiningWave = useMemo(() => {
    const out: OnlineJoiningScholar[] = [];
    for (let k = 0; k < 4; k++) {
      out.push(ONLINE_JOINING_POOL[(joiningWaveOffset + k) % ONLINE_JOINING_POOL.length]);
    }
    return out;
  }, [joiningWaveOffset]);

  const filteredStudents = useMemo(() => {
    if (audienceFilter === 'human') {
      return CONNECTED_STUDENT_FEEDS.filter((s) => s.studentType === 'Human Student');
    }
    if (audienceFilter === 'ai') {
      return CONNECTED_STUDENT_FEEDS.filter((s) => s.studentType === 'AI Student');
    }
    return CONNECTED_STUDENT_FEEDS;
  }, [audienceFilter]);

  if (!isLiveClassOpen) return null;

  const handleSelectSession = (session: LivePreviewClassSession) => {
    setSelectedSessionId(session.id);
    setTutorGender(session.tutorProfile.gender);
    setElapsedSec(0);
    setScriptSegmentIdx(0);
    setPinnedSlideIdx(undefined);
    setCustomTopicSlide(null);
    setActiveSpotlight(null);
    setTutorAskingClass(false);
    setIsPlaying(true);
  };

  const handleTutorAsksClass = () => {
    setActiveSpotlight(null);
    setTutorAskingClass(true);
    setRaisedHandSeatIndices([0, 1, 2, 4, 6]);
    setIsMuted(false);
    setIsPlaying(true);
  };

  const handleSpeakNow = () => {
    setIsMuted(false);
    setIsPlaying(true);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeSpeechText);
      utterance.lang = LANG_LOCALE_MAP[language] || 'en-US';
      utterance.rate = speechRate;
      utterance.pitch = tutorGender === 'female' ? 1.04 : 0.94;
      utterance.volume = speechVolume;
      const chosenVoice = selectClearSpeechVoice(voices, language, tutorGender);
      if (chosenVoice) utterance.voice = chosenVoice;
      utterance.onstart = () => setIsSpeakingAudio(true);
      utterance.onboundary = () => setSpeechBoundaryTick((t) => t + 1);
      utterance.onend = () => setIsSpeakingAudio(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleTriggerNextStudentQuestion = () => {
    const currIdx = CONNECTED_STUDENT_FEEDS.findIndex((s) => s.id === activeStudentId);
    const nextStudent =
      CONNECTED_STUDENT_FEEDS[(currIdx + 1) % CONNECTED_STUDENT_FEEDS.length];
    handleAskFromStudentTile(nextStudent);
  };

  const handleAskFromStudentTile = (student: ConnectedStudentFeed) => {
    setActiveStudentId(student.id);
    setTutorAskingClass(false);
    setRaisedHandSeatIndices([student.seatIdx]);
    const answer = generateClearTutorReply(student.sampleQuestion, student.name, activeSession, language);
    const visualKind: VisualInfographicKind | undefined = currentChapter.visualType;
    setActiveSpotlight({
      studentName: student.name,
      city: student.city,
      studentType: student.studentType,
      question: student.sampleQuestion,
      tutorAnswer: answer,
      visualType: visualKind,
      slideImage: currentChapter.slideImages?.[0]
    });
    setLiveQuestions((prev) => [
      {
        id: `q-${Date.now()}`,
        student: student.name,
        studentType: student.studentType,
        city: student.city,
        question: student.sampleQuestion,
        tutorReply: answer,
        synthesizedPrompt: `Live Stage Clarification: ${currentChapter.title}`,
        rewardBaa: 60
      },
      ...prev
    ]);
    setIsMuted(false);
    setIsPlaying(true);
  };

  const handleToggleCamPreview = async () => {
    setCamNotice(null);
    if (camPreviewOn) {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      setCamPreviewOn(false);
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCamNotice('Stage camera preview requires browser camera support.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      localStreamRef.current = stream;
      setCamPreviewOn(true);
      setTimeout(() => {
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          localVideoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCamNotice('Camera access unavailable; live class auditorium stream continues uninterrupted.');
    }
  };

  const handleRaiseHand = () => {
    const next = !handRaised;
    setHandRaised(next);
    if (next) {
      setRaisedHandSeatIndices([0, 2, 3, 5]);
      const scholarName = profile.full_name || 'Scholar Participant';
      const qText = `Tutor ${displayedTutorName.split(' ')[1] || ''}, can you explain ${currentChapter.title} once more on the board?`;
      const answer = generateClearTutorReply(qText, scholarName, activeSession, language);
      setActiveSpotlight({
        studentName: scholarName,
        city: 'Live Auditorium Seat',
        studentType: 'Human Student',
        question: qText,
        tutorAnswer: answer,
        visualType: currentChapter.visualType,
        slideImage: currentChapter.slideImages?.[0]
      });
      setLiveQuestions((prev) => [
        {
          id: `hand-${Date.now()}`,
          student: scholarName,
          studentType: 'Human Student',
          city: 'Live Auditorium Seat',
          question: qText,
          tutorReply: answer,
          synthesizedPrompt: `Live Hand-Raise Demo: ${currentChapter.title}`,
          rewardBaa: 25
        },
        ...prev
      ]);
      setIsMuted(false);
    } else {
      setRaisedHandSeatIndices([]);
    }
  };

  const handleSendLiveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const scholarName = profile.full_name || 'Autonomous Scholar';
    const userQ = chatMessage.trim();
    const answer = generateClearTutorReply(userQ, scholarName, activeSession, language);

    setTutorAskingClass(false);
    setActiveSpotlight({
      studentName: scholarName,
      city: 'Port Harcourt Hub',
      studentType: 'Human Student',
      question: userQ,
      tutorAnswer: answer,
      visualType: currentChapter.visualType,
      slideImage: currentChapter.slideImages?.[0]
    });

    setLiveQuestions((prev) => [
      {
        id: `q-${Date.now()}`,
        student: scholarName,
        studentType: 'Human Student',
        city: 'Port Harcourt Hub',
        question: userQ,
        tutorReply: answer,
        synthesizedPrompt: `AI Agent Module: ${userQ.slice(0, 38)}...`,
        rewardBaa: 50
      },
      ...prev
    ]);
    setChatMessage('');
    setIsMuted(false);
    setIsPlaying(true);
  };

  const baseChapterSlides = currentChapter.slideImages || [
    '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png',
    '/assets/aistudio/baa_banner_for_courses_2a9e71cc.png',
    '/assets/classroom/cocoa_oracle_lecture.jpg'
  ];
  const baseChapterCaptions = currentChapter.slideCaptions || [];
  const extraGeneratedSlides = generatedChapterSlides[currentChapter.title] || [];
  const chapterSlides = [...baseChapterSlides, ...extraGeneratedSlides.map((g) => g.url)];
  const chapterSlideCaptions = [
    ...baseChapterSlides.map(
      (_, i) => baseChapterCaptions[i] || `${currentChapter.title} · Visual ${i + 1}`
    ),
    ...extraGeneratedSlides.map((g) => g.caption)
  ];

  const handleInstantGenerateTopicVisual = async (rawTopicPrompt: string) => {
    const cleanPrompt = rawTopicPrompt.trim();
    if (!cleanPrompt || isGeneratingVisual) return;

    const lower = cleanPrompt.toLowerCase();
    let matchedUrl = '';
    let matchedCaption = cleanPrompt;
    let matchedFx: SmartboardMotionFx = 'default_sweep';
    let matchedTag = 'TOPIC VISUAL PICTURE';

    if (
      lower.includes('ce colony') ||
      lower.includes('colonyv12') ||
      lower.includes('colony v12') ||
      lower.includes('computer repair') ||
      lower.includes('workshop transformation')
    ) {
      matchedUrl = '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png';
      matchedCaption = `Universal CE ColonyV12 Lab · ${cleanPrompt}`;
      matchedFx = 'hub_arcs';
      matchedTag = 'CE COLONY V12 · LIVE BANNER';
    } else if (
      lower.includes('router telemetry') ||
      lower.includes('router diagnostics')
    ) {
      matchedUrl = '/assets/ce-colony/router_telemetry.jpg';
      matchedCaption = `Router Telemetry & Connectivity Analytics · ${cleanPrompt}`;
      matchedFx = 'sensor_beacon';
      matchedTag = 'ROUTER TELEMETRY · LIVE';
    } else if (
      lower.includes('digitized') ||
      lower.includes('paper record') ||
      lower.includes('ocr scanner')
    ) {
      matchedUrl = '/assets/ce-colony/digitized_ocr_scanner.jpg';
      matchedCaption = `Digitized Paper Records OCR Workflow · ${cleanPrompt}`;
      matchedFx = 'scan_beam';
      matchedTag = 'DIGITIZED RECORDS · LIVE';
    } else if (
      lower.includes('repair intuition') ||
      lower.includes('motherboard')
    ) {
      matchedUrl = '/assets/ce-colony/repair_intuition_bench.jpg';
      matchedCaption = `Master Repair Intuition Bench · ${cleanPrompt}`;
      matchedFx = 'person_spotlight';
      matchedTag = 'REPAIR INTELLIGENCE · LIVE';
    } else if (
      lower.includes('refurbish') ||
      lower.includes('reclaimed')
    ) {
      matchedUrl = '/assets/ce-colony/refurbished_hardware_lab.jpg';
      matchedCaption = `Refurbished & Certified Hardware Lab · ${cleanPrompt}`;
      matchedFx = 'server_pulse';
      matchedTag = 'REFURBISHED LAB · LIVE';
    } else if (
      lower.includes('private ai appliance') ||
      lower.includes('local ai appliance')
    ) {
      matchedUrl = '/assets/ce-colony/local_ai_appliance.jpg';
      matchedCaption = `Local Private AI Appliance · ${cleanPrompt}`;
      matchedFx = 'vault_orbit';
      matchedTag = 'PRIVATE AI APPLIANCE · LIVE';
    } else if (
      lower.includes('m2m') ||
      lower.includes('machine-to-machine') ||
      lower.includes('machine swarm') ||
      lower.includes('clearinghouse') ||
      lower.includes('ua-aidc')
    ) {
      matchedUrl = '/assets/aistudio/m2m_banner_8f6c85ec.png';
      matchedCaption = `Autonomous M2M Service Economy · ${cleanPrompt}`;
      matchedFx = 'hub_arcs';
      matchedTag = 'M2M TOPIC · LIVE BANNER';
    } else if (
      lower.includes('smart city') ||
      lower.includes('humanoid') ||
      lower.includes('future is autonomous') ||
      lower.includes('drone')
    ) {
      matchedUrl = '/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg';
      matchedCaption = `The Future Is Autonomous Smart City · ${cleanPrompt}`;
      matchedFx = 'person_spotlight';
      matchedTag = 'AUTONOMOUS CITY · LIVE';
    } else if (
      lower.includes('kainji') ||
      lower.includes('kanji') ||
      lower.includes('dam') ||
      lower.includes('hydro') ||
      lower.includes('turbine')
    ) {
      matchedUrl = '/assets/classroom/kainji_dam_hydro.jpg';
      matchedCaption = `Kainji Dam Hydro Spillway · ${cleanPrompt}`;
      matchedFx = 'hydro_flow';
      matchedTag = 'KAINJI DAM · LIVE ANIMATION';
    } else if (
      lower.includes('kano') ||
      lower.includes('port harcourt') ||
      lower.includes('gpu') ||
      lower.includes('lab') ||
      lower.includes('server')
    ) {
      matchedUrl = '/assets/classroom/kano_campus_lab.jpg';
      matchedCaption = `Kano & Port Harcourt GPU Lab · ${cleanPrompt}`;
      matchedFx = 'server_pulse';
      matchedTag = 'CAMPUS GPU LAB · LIVE';
    } else if (
      lower.includes('cocoa') ||
      lower.includes('farmer') ||
      lower.includes('moisture') ||
      lower.includes('agro') ||
      lower.includes('tea')
    ) {
      matchedUrl = '/assets/classroom/agro_farmer_cooperative.jpg';
      matchedCaption = `Ghanaian Cocoa Cooperative & IoT Sensors · ${cleanPrompt}`;
      matchedFx = 'sensor_beacon';
      matchedTag = 'COCOA CO-OP · LIVE DEMO';
    } else if (
      lower.includes('africa') ||
      lower.includes('hub') ||
      lower.includes('scholar') ||
      lower.includes('lagos') ||
      lower.includes('nairobi') ||
      lower.includes('language')
    ) {
      matchedUrl = '/assets/classroom/pan_africa_hubs.jpg';
      matchedCaption = `Pan-African University Hubs · ${cleanPrompt}`;
      matchedFx = 'hub_arcs';
      matchedTag = 'AFRICA HUBS · LIVE';
    } else if (
      lower.includes('vault') ||
      lower.includes('escrow') ||
      lower.includes('contract') ||
      lower.includes('reserve')
    ) {
      matchedUrl = '/assets/classroom/smart_contract_vault.jpg';
      matchedCaption = `Base L2 Escrow Vault · ${cleanPrompt}`;
      matchedFx = 'vault_orbit';
      matchedTag = 'BASE L2 VAULT · LIVE';
    } else if (
      lower.includes('engineer') ||
      lower.includes('builder') ||
      lower.includes('amara') ||
      lower.includes('person') ||
      lower.includes('tutor') ||
      lower.includes('agent')
    ) {
      matchedUrl = '/assets/classroom/african_engineer_portrait.jpg';
      matchedCaption = `African AI Builder & Sovereign Agent · ${cleanPrompt}`;
      matchedFx = 'person_spotlight';
      matchedTag = 'AI BUILDER · LIVE';
    } else if (
      lower.includes('kyc') ||
      lower.includes('ocr') ||
      lower.includes('merchant') ||
      lower.includes('fintech')
    ) {
      matchedUrl = '/assets/classroom/fintech_kyc_lecture.jpg';
      matchedCaption = `Zero-Retention Fintech KYC OCR · ${cleanPrompt}`;
      matchedFx = 'scan_beam';
      matchedTag = 'FINTECH OCR · LIVE';
    }

    if (matchedUrl) {
      const nextSlide: CustomTopicSlideOverride = {
        url: matchedUrl,
        caption: matchedCaption,
        tag: matchedTag,
        motionFx: matchedFx
      };
      setCustomTopicSlide(nextSlide);
      setPinnedSlideIdx(undefined);
      setGeneratedChapterSlides((prev) => {
        const currentList = prev[currentChapter.title] || [];
        if (currentList.some((s) => s.url === matchedUrl && s.caption === matchedCaption)) {
          return prev;
        }
        return {
          ...prev,
          [currentChapter.title]: [
            ...currentList,
            { url: matchedUrl, caption: matchedCaption, motionFx: matchedFx }
          ]
        };
      });
      setCustomVisualPrompt('');
      return;
    }

    setIsGeneratingVisual(true);
    try {
      const res = await fetch('/api/generate-thumbnail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: cleanPrompt,
          category: activeSession.category,
          style: 'Educational Lecture Smartboard Photo'
        })
      });
      const data = await res.json();
      if (data?.imageUrl) {
        const generatedCaption = `${cleanPrompt} · Live Lecture Visual`;
        setCustomTopicSlide({
          url: data.imageUrl,
          caption: generatedCaption,
          tag: 'INSTANT GENERATED VISUAL',
          motionFx: 'default_sweep'
        });
        setPinnedSlideIdx(undefined);
        setGeneratedChapterSlides((prev) => ({
          ...prev,
          [currentChapter.title]: [
            ...(prev[currentChapter.title] || []),
            { url: data.imageUrl, caption: generatedCaption, motionFx: 'default_sweep' }
          ]
        }));
        setCustomVisualPrompt('');
      }
    } catch {
      // Fail gracefully without interrupting live class
    } finally {
      setIsGeneratingVisual(false);
    }
  };

  const stopMovieRecording = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (autoCutTimerRef.current) {
      clearInterval(autoCutTimerRef.current);
      autoCutTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        setIsRecordingMovie(false);
        setIsAutoCompilingFilm(false);
      }
    } else {
      setIsRecordingMovie(false);
      setIsAutoCompilingFilm(false);
    }
  };

  const startMovieRecording = (filmLabel?: string) => {
    setMovieStatusMsg(null);
    const canvas = stageCanvasRef.current;
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setMovieStatusMsg(
        'Canvas video recording requires a modern browser supporting MediaRecorder & captureStream.'
      );
      return false;
    }

    try {
      const stream = canvas.captureStream(30);
      const mimeOptions = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm'
      ];
      const chosenMime =
        mimeOptions.find((m) => MediaRecorder.isTypeSupported?.(m)) || 'video/webm';

      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(stream, {
        mimeType: chosenMime,
        videoBitsPerSecond: 2_500_000
      });

      const sessionSnapshot = activeSession;
      const tutorSnapshot = displayedTutorName;
      const thumbSnapshot = chapterSlides[pinnedSlideIdx ?? 0] || chapterSlides[0];
      const titleSnapshot = filmLabel || `${sessionSnapshot.title} · Live Film`;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        if (recordTimerRef.current) {
          clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        const elapsedRecSec = Math.max(
          2,
          Math.round((Date.now() - recordStartTsRef.current) / 1000)
        );
        const blob = new Blob(recordedChunksRef.current, { type: chosenMime });
        const url = URL.createObjectURL(blob);
        const sizeMb = Math.max(0.1, blob.size / (1024 * 1024)).toFixed(2);
        const safeSlug = sessionSnapshot.id.replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
        const filename = `baa-class-movie-${safeSlug}-${Date.now()}.webm`;

        const newMovie: ProducedClassMovie = {
          id: `movie-${Date.now()}`,
          title: titleSnapshot,
          sessionTitle: sessionSnapshot.title,
          tutorName: tutorSnapshot,
          durationSec: elapsedRecSec,
          sizeMb,
          url,
          filename,
          mimeType: chosenMime,
          minedBaa: 0,
          broadcasted: false,
          createdAt: 'Just now',
          thumbnailUrl: thumbSnapshot
        };

        setProducedMovies((prev) => [newMovie, ...prev]);
        setIsRecordingMovie(false);
        setIsAutoCompilingFilm(false);
        setCompileProgressPct(100);
        setMovieStatusMsg(
          `Class Movie Ready (${elapsedRecSec}s · ${sizeMb} MB). Watch, download, share, or Mine +250 BAA to Broadcast!`
        );
      };

      recordStartTsRef.current = Date.now();
      setRecordingSeconds(0);
      setIsRecordingMovie(true);
      mediaRecorderRef.current = recorder;
      recorder.start(500);

      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds(Math.max(1, Math.round((Date.now() - recordStartTsRef.current) / 1000)));
      }, 400);

      return true;
    } catch {
      setMovieStatusMsg(
        'Unable to initialize live film encoder in this browser session.'
      );
      setIsRecordingMovie(false);
      return false;
    }
  };

  const handleCompileFullSessionMovie = () => {
    if (isRecordingMovie || isAutoCompilingFilm) {
      stopMovieRecording();
      return;
    }

    setIsPlaying(true);
    setPinnedSlideIdx(undefined);
    setActiveSpotlight(null);
    setTutorAskingClass(false);
    setElapsedSec(0);
    setCompileProgressPct(5);

    const started = startMovieRecording(`Full Multi-Chapter Film · ${activeSession.title}`);
    if (!started) return;

    setIsAutoCompilingFilm(true);
    setMovieStatusMsg(
      'Producing Full Class Movie across all 4 chapters, animated Smartboard slides & Student Q&A...'
    );

    const totalCompileMs = 15000;
    const startTs = Date.now();
    let triggeredQaScene = false;
    let lastChapterIdx = -1;

    autoCutTimerRef.current = setInterval(() => {
      const elapsedMs = Date.now() - startTs;
      const pct = Math.min(99, Math.round((elapsedMs / totalCompileMs) * 100));
      setCompileProgressPct(pct);

      const stepIdx = Math.min(
        activeSession.chapters.length - 1,
        Math.floor((elapsedMs / totalCompileMs) * activeSession.chapters.length)
      );

      if (stepIdx !== lastChapterIdx) {
        lastChapterIdx = stepIdx;
        const chStart = Math.floor(stepIdx * chapterSpan);
        setElapsedSec(chStart + 1);
        setScriptSegmentIdx(stepIdx);
      }

      if (!triggeredQaScene && elapsedMs >= 7400) {
        triggeredQaScene = true;
        const featured = CONNECTED_STUDENT_FEEDS[stepIdx % CONNECTED_STUDENT_FEEDS.length];
        const reply = generateClearTutorReply(
          featured.sampleQuestion,
          featured.name,
          activeSession
        );
        setRaisedHandSeatIndices([featured.seatIdx]);
        setActiveSpotlight({
          studentName: featured.name,
          city: featured.city,
          studentType: featured.studentType,
          question: featured.sampleQuestion,
          tutorAnswer: reply,
          visualType: activeSession.chapters[stepIdx]?.visualType,
          slideImage: activeSession.chapters[stepIdx]?.slideImages?.[0]
        });
      }

      if (elapsedMs >= 11500) {
        setActiveSpotlight(null);
        setTutorAskingClass(true);
        setRaisedHandSeatIndices([0, 2, 4, 6]);
      }

      if (elapsedMs >= totalCompileMs) {
        if (autoCutTimerRef.current) {
          clearInterval(autoCutTimerRef.current);
          autoCutTimerRef.current = null;
        }
        setTutorAskingClass(false);
        stopMovieRecording();
      }
    }, 350);
  };

  const handleMineAndBroadcastMovie = (movie: ProducedClassMovie) => {
    if (!movie.broadcasted) {
      recordInteraction({
        courseId: activeSession.id,
        type: 'research_submit',
        promptData: `Produced & Broadcasted Class Film: ${movie.title}`,
        customReward: { xp: 350, baacoin: 250 }
      });

      const scholarName = profile.full_name || 'Autonomous Scholar';
      const newPost: StudentChannelBroadcast = {
        id: `ch-${movie.id}`,
        title: movie.title,
        sessionId: activeSession.id,
        sessionTitle: movie.sessionTitle,
        tutorName: movie.tutorName,
        studentAuthor: scholarName,
        studentCity: 'Live Auditorium Creator',
        durationSec: movie.durationSec,
        views: 1,
        likes: 1,
        minedBaa: 250,
        createdAt: 'Just broadcast',
        thumbnailUrl: movie.thumbnailUrl,
        videoUrl: movie.url,
        filename: movie.filename
      };

      setStudentChannelFeed((prev) => [newPost, ...prev]);
      setProducedMovies((prev) =>
        prev.map((m) => (m.id === movie.id ? { ...m, minedBaa: 250, broadcasted: true } : m))
      );
      setMovieStatusMsg(
        `Mined +250 BAA & +350 XP! "${movie.title}" is now broadcasting live on your Student Channel.`
      );
    }
  };

  const handleShareMovie = async (title: string, summaryText: string) => {
    const shareText = `Watch my Blockchain Africa AI Classroom Movie: "${title}" — ${summaryText}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title,
          text: shareText,
          url: typeof window !== 'undefined' ? window.location.href : undefined
        });
        setMovieStatusMsg(`Shared "${title}" via device share sheet.`);
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(
          `${shareText} (${typeof window !== 'undefined' ? window.location.href : ''})`
        );
        setMovieStatusMsg(`Copied shareable link & movie summary for "${title}" to clipboard!`);
        return;
      }
      setMovieStatusMsg(`Ready to share "${title}" on your social channels.`);
    } catch {
      setMovieStatusMsg(`Share summary ready for "${title}".`);
    }
  };

  const handleWatchChannelPost = (post: StudentChannelBroadcast) => {
    setStudentChannelFeed((prev) =>
      prev.map((item) => (item.id === post.id ? { ...item, views: item.views + 1 } : item))
    );
    if (post.videoUrl) {
      setActiveChannelVideo({
        title: post.title,
        url: post.videoUrl,
        filename: post.filename
      });
      return;
    }
    const matchingSess =
      LIVE_PREVIEW_SESSIONS.find((s) => s.id === post.sessionId) || LIVE_PREVIEW_SESSIONS[0];
    handleSelectSession(matchingSess);
    setMovieStatusMsg(
      `Loaded "${post.sessionTitle}" onto the live stage — click "Turn Full Class Into Movie Film" to render & replay your fresh .webm copy.`
    );
  };

  const handleToggleChannelLike = (postId: string) => {
    const alreadyLiked = likedPostIds.includes(postId);
    setLikedPostIds((prev) =>
      alreadyLiked ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
    setStudentChannelFeed((prev) =>
      prev.map((item) =>
        item.id === postId ? { ...item, likes: item.likes + (alreadyLiked ? -1 : 1) } : item
      )
    );
  };

  const handleStepStageZoom = (delta: number) => {
    setStageZoomScale((prev) => {
      const next = Math.max(1, Math.min(3.0, Number((prev + delta).toFixed(2))));
      if (next <= 1.01) {
        setStageZoomPan({ x: 0, y: 0 });
      } else {
        const maxPanX = 640 * (1 - 1 / next);
        const maxPanY = 320 * (1 - 1 / next);
        setStageZoomPan((p) => ({
          x: Math.max(-maxPanX, Math.min(maxPanX, p.x)),
          y: Math.max(-maxPanY, Math.min(maxPanY, p.y))
        }));
      }
      return next;
    });
  };

  const handleFocusSmartboardZone = (zone: 'full' | 'notes' | 'slide' | 'infographic') => {
    if (zone === 'full') {
      setStageZoomScale(1);
      setStageZoomPan({ x: 0, y: 0 });
      return;
    }
    if (zone === 'notes') {
      setStageZoomScale(2.35);
      setStageZoomPan({ x: -355, y: -130 });
      return;
    }
    if (zone === 'slide') {
      setStageZoomScale(2.35);
      setStageZoomPan({ x: 15, y: -120 });
      return;
    }
    setStageZoomScale(2.35);
    setStageZoomPan({ x: 365, y: -120 });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl overflow-y-auto p-3 sm:p-6 font-mono text-xs">
      <div className="max-w-[1440px] mx-auto space-y-5 pb-12">
        {/* TOP HEADER BAR (Cleanly Above Video Screen) */}
        <div className="flex flex-wrap items-center justify-between pb-4 border-b border-zinc-800 gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/50 text-red-400 font-bold text-[11px]">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span>GLOBAL LIVE CLASSROOM &bull; BIG SCREEN AUDITORIUM</span>
            </div>

            <span className="text-zinc-500 hidden md:inline">|</span>

            <span className="text-white font-heading font-black text-sm hidden md:inline">
              {displayedTutorName} &mdash; Live On Stage
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switch Human-Like AI Tutor Gender Live (Female or Male) */}
            <div className="flex items-center bg-zinc-900 border border-zinc-700 rounded-xl p-0.5 text-[11px]">
              <span className="px-2 text-zinc-400 font-bold hidden sm:inline">AI Tutor:</span>
              <button
                type="button"
                onClick={() => setTutorGender('female')}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  tutorGender === 'female'
                    ? 'bg-[#FFD700] text-black'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Female
              </button>
              <button
                type="button"
                onClick={() => setTutorGender('male')}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  tutorGender === 'male'
                    ? 'bg-[#00D4FF] text-black'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Male
              </button>
            </div>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              aria-label="Select live classroom language"
              className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#FFD700]"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.name} ({lang.native})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setIsCinemaMode(!isCinemaMode)}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white transition cursor-pointer flex items-center gap-1.5"
              title="Expand Classroom Big Screen"
            >
              {isCinemaMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{isCinemaMode ? 'Standard View' : 'Full Theater'}</span>
            </button>

            <button
              type="button"
              onClick={closeLiveClass}
              className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition cursor-pointer"
              aria-label="Close Live Classroom Auditorium"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* LIVE CLASS STATISTICS & TOPIC TELEMETRY BAR (Outside Video!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
          <div className="lg:col-span-5 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFD700]/15 border border-[#FFD700]/40 flex items-center justify-center text-[#FFD700] shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-[10px] font-bold text-[#FFD700] uppercase tracking-wider">
                {activeSession.topicTag}
              </div>
              <h2 className="text-base sm:text-lg font-heading font-black text-white truncate">
                {activeSession.title}
              </h2>
              <div className="text-[11px] text-zinc-300 truncate">
                Tutor Teaching: <span className="text-[#00FF88] font-bold">{currentChapter.title}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-2.5 rounded-xl bg-black/70 border border-zinc-800">
              <div className="text-[10px] text-zinc-400 uppercase">Total Students in Class</div>
              <div className="text-lg font-heading font-black text-white tabular-nums">
                {totalStudentsInClass.toLocaleString()}
              </div>
              <div className="text-[10px] text-[#00FF88]">Watching Live Now</div>
            </div>
            <div className="p-2.5 rounded-xl bg-black/70 border border-zinc-800">
              <div className="text-[10px] text-zinc-400 uppercase">Human Students</div>
              <div className="text-lg font-heading font-black text-[#00D4FF] tabular-nums">
                {activeSession.humanStudentsCount.toLocaleString()}
              </div>
              <div className="text-[10px] text-zinc-400">24 Hubs Connected</div>
            </div>
            <div className="p-2.5 rounded-xl bg-black/70 border border-zinc-800">
              <div className="text-[10px] text-zinc-400 uppercase">AI Student Avatars</div>
              <div className="text-lg font-heading font-black text-purple-300 tabular-nums">
                {activeSession.aiStudentsCount.toLocaleString()}
              </div>
              <div className="text-[10px] text-zinc-400">
                {raisedHandSeatIndices.length} Hands Up Now
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-black/70 border border-zinc-800">
              <div className="text-[10px] text-zinc-400 uppercase">Voice &amp; Lip-Sync</div>
              <div className="text-lg font-heading font-black text-[#FFD700] tabular-nums">
                {isMuted ? 'Muted' : isSpeakingAudio ? 'Speaking' : 'Ready'}
              </div>
              <div className="text-[10px] text-emerald-400">
                {activeVoiceName ? activeVoiceName.split(' ')[0] : 'Clear HD Audio'}
              </div>
            </div>
          </div>
        </div>

        {/* LIVE PREVIEW CLASS SESSION SWITCHER */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-zinc-300">
            <Tv className="w-4 h-4 text-[#FFD700]" />
            <span className="font-bold text-white uppercase">Select Live Classroom Session:</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {LIVE_PREVIEW_SESSIONS.map((sess, idx) => {
              const active = sess.id === activeSession.id;
              return (
                <button
                  key={sess.id}
                  type="button"
                  onClick={() => handleSelectSession(sess)}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#00FF88] text-black border-[#00FF88]'
                      : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-[#00D4FF]'
                  }`}
                >
                  <Radio className={`w-3 h-3 ${active ? 'text-black animate-pulse' : 'text-red-400'}`} />
                  <span>
                    Class {idx + 1}: {sess.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MAIN BIG SCREEN CLASSROOM STAGE + SIDE Q&A FLOOR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Big Unobstructed Classroom Stage (Zero Blocking Overlays!) */}
          <div className={`space-y-4 ${isCinemaMode ? 'lg:col-span-12' : 'lg:col-span-9'}`}>
            <InternalLiveClassVideoStage
              session={activeSession}
              tutorGender={tutorGender}
              language={language}
              activeSpeechText={activeSpeechText}
              isPlaying={isPlaying}
              isMuted={isMuted}
              isSpeakingAudio={isSpeakingAudio}
              speechBoundaryTick={speechBoundaryTick}
              elapsedSec={elapsedSec}
              tutorAskingClass={tutorAskingClass}
              raisedHandSeatIndices={raisedHandSeatIndices}
              activeSpotlight={activeSpotlight}
              activeSlideIndex={pinnedSlideIdx}
              customTopicSlide={customTopicSlide}
              zoomScale={stageZoomScale}
              zoomPan={stageZoomPan}
              onZoomChange={setStageZoomScale}
              onPanChange={setStageZoomPan}
              onCanvasReady={(canvas) => {
                stageCanvasRef.current = canvas;
              }}
              onTogglePlay={() => setIsPlaying((p) => !p)}
            />

            {/* SMARTBOARD SCREEN ZOOM IN / OUT & QUICK-FOCUS CONTROLS (Cleanly Below Video) */}
            <div className="px-4 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-[#FFD700] mr-1">
                  Smart Screen Zoom
                </span>
                <button
                  type="button"
                  onClick={() => handleStepStageZoom(-0.25)}
                  disabled={stageZoomScale <= 1}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold text-[11px] flex items-center gap-1.5 disabled:opacity-40 cursor-pointer transition whitespace-nowrap"
                >
                  <ZoomOut className="w-3.5 h-3.5 text-[#00D4FF]" />
                  <span>Zoom Out</span>
                </button>

                <span className="px-3 py-1.5 rounded-xl bg-black border border-zinc-800 text-[#FFD700] font-bold text-xs tabular-nums min-w-[64px] text-center">
                  {Math.round(stageZoomScale * 100)}%
                </span>

                <button
                  type="button"
                  onClick={() => handleStepStageZoom(0.25)}
                  disabled={stageZoomScale >= 3}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold text-[11px] flex items-center gap-1.5 disabled:opacity-40 cursor-pointer transition whitespace-nowrap"
                >
                  <ZoomIn className="w-3.5 h-3.5 text-[#00FF88]" />
                  <span>Zoom In</span>
                </button>

                {stageZoomScale > 1.01 && (
                  <button
                    type="button"
                    onClick={() => handleFocusSmartboardZone('full')}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset (100%)</span>
                  </button>
                )}

                {stageZoomScale > 1.01 && (
                  <span className="text-[11px] text-emerald-300 font-sans">
                    Drag screen to pan anywhere
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] text-zinc-400 mr-1 hidden sm:inline">
                  Focus Area:
                </span>
                {[
                  { id: 'full', label: 'Full Room (1x)' },
                  { id: 'notes', label: 'Board Notes & Code' },
                  { id: 'slide', label: 'Visual Photo Slide' },
                  { id: 'infographic', label: 'Infographic Chart' }
                ].map((preset) => {
                  const isActivePreset =
                    (preset.id === 'full' && stageZoomScale <= 1.01) ||
                    (preset.id === 'notes' && stageZoomScale > 1.5 && stageZoomPan.x < -150) ||
                    (preset.id === 'slide' && stageZoomScale > 1.5 && Math.abs(stageZoomPan.x) <= 150) ||
                    (preset.id === 'infographic' && stageZoomScale > 1.5 && stageZoomPan.x > 150);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        handleFocusSmartboardZone(
                          preset.id as 'full' | 'notes' | 'slide' | 'infographic'
                        )
                      }
                      className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-bold cursor-pointer transition whitespace-nowrap ${
                        isActivePreset
                          ? 'bg-[#FFD700] text-black border-[#FFD700]'
                          : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* INTERACTIVE SMARTBOARD VISUAL SLIDE SWITCHER & INSTANT TOPIC VISUAL GENERATOR */}
            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] font-bold text-[#00D4FF] uppercase">
                  <Layers className="w-4 h-4" />
                  <span>Topic Pictures, People &amp; Smartboard Animations (Speech-Synced)</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPinnedSlideIdx(undefined);
                    setCustomTopicSlide(null);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer transition ${
                    pinnedSlideIdx === undefined && !customTopicSlide
                      ? 'bg-[#00FF88]/20 border-[#00FF88]/60 text-[#00FF88]'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:text-white'
                  }`}
                >
                  {pinnedSlideIdx === undefined && !customTopicSlide
                    ? '● Auto-Synced To Tutor Speech'
                    : 'Resume Speech-Synced Visuals'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {chapterSlides.map((slideUrl, sIdx) => {
                  const autoIdx = Math.floor(elapsedSec / 6) % chapterSlides.length;
                  const isPresenting = customTopicSlide
                    ? customTopicSlide.url === slideUrl &&
                      customTopicSlide.caption === chapterSlideCaptions[sIdx]
                    : pinnedSlideIdx !== undefined
                    ? pinnedSlideIdx === sIdx
                    : autoIdx === sIdx;
                  const caption =
                    chapterSlideCaptions[sIdx] || `${currentChapter.title} · Visual ${sIdx + 1}`;
                  return (
                    <button
                      key={`${currentChapter.title}-slide-${sIdx}`}
                      type="button"
                      onClick={() => {
                        setCustomTopicSlide(null);
                        setPinnedSlideIdx(sIdx);
                      }}
                      className={`group flex items-center gap-2.5 p-2 rounded-xl border text-left transition cursor-pointer ${
                        isPresenting
                          ? 'bg-cyan-950/35 border-[#00D4FF]'
                          : 'bg-black/60 border-zinc-800 hover:border-zinc-600'
                      }`}
                    >
                      <img
                        src={slideUrl}
                        alt={caption}
                        className="w-16 h-10 rounded-lg object-cover shrink-0 border border-zinc-700"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-1 text-[9px] font-bold uppercase">
                          <span className={isPresenting ? 'text-[#00D4FF]' : 'text-zinc-400'}>
                            Slide {sIdx + 1}
                          </span>
                          {isPresenting && (
                            <span className="text-[#00FF88]">On Smartboard</span>
                          )}
                        </div>
                        <div className="text-[10px] text-zinc-200 font-sans line-clamp-2 leading-snug">
                          {caption}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Instant Topic Picture / Subject Generator (Kainji Dam, Labs, People, Any Subject) */}
              <div className="pt-2.5 border-t border-zinc-800/90 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-[#FFD700] uppercase flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Instant Topic Visual Generator (Add Any Outline Scene, Place or Person)</span>
                  </span>
                  {customTopicSlide && (
                    <span className="text-[10px] text-[#00FF88] font-sans">
                      Projecting: {customTopicSlide.caption}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'CE ColonyV12 Lab', query: 'Universal CE ColonyV12 Lab Workshop Transformation Banner' },
                    { label: 'M2M Service Economy', query: 'M2M Service Economy Machine Swarm & Clearinghouse' },
                    { label: 'Autonomous Smart City', query: 'Autonomous Smart City Humanoid Robots & Drones' },
                    { label: 'Kainji Dam Hydro', query: 'Kainji Dam Hydroelectric Spillway & Turbines' },
                    { label: 'Kano Night GPU Lab', query: 'Kano Campus Night GPU Cluster Lab' },
                    { label: 'Cocoa Co-op Farmers', query: 'Ghanaian Cocoa Farmers & IoT Moisture Check' },
                    { label: 'Pan-African Scholars', query: 'Pan-African University Scholars & Language Hubs' },
                    { label: 'Base L2 Escrow Vault', query: 'Base L2 Smart Contract Escrow Vault' },
                    { label: 'Lagos AI Builder', query: 'Lagos AI Engineer & Autonomous Agent Demo' },
                    { label: 'Merchant KYC OCR', query: 'Mobile Merchant Zero-Retention KYC OCR Scan' }
                  ].map((chip) => {
                    const isActiveChip =
                      customTopicSlide?.caption.toLowerCase().includes(chip.label.toLowerCase());
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => handleInstantGenerateTopicVisual(chip.query)}
                        disabled={isGeneratingVisual}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer transition ${
                          isActiveChip
                            ? 'bg-[#00FF88] text-black border-[#00FF88]'
                            : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-[#FFD700] hover:text-[#FFD700]'
                        }`}
                      >
                        + {chip.label}
                      </button>
                    );
                  })}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleInstantGenerateTopicVisual(customVisualPrompt);
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    value={customVisualPrompt}
                    onChange={(e) => setCustomVisualPrompt(e.target.value)}
                    placeholder="Type any topic, dam, person, or diagram (e.g. Kainji Dam Turbines, Lagos Solar Grid)..."
                    className="flex-1 px-3 py-2 rounded-xl bg-black border border-zinc-700 text-white placeholder-zinc-500 text-xs font-sans focus:outline-none focus:border-[#00FF88]"
                  />
                  <button
                    type="submit"
                    disabled={isGeneratingVisual || !customVisualPrompt.trim()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00FF88] to-[#00D4FF] text-black font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer hover:opacity-95 transition whitespace-nowrap"
                  >
                    {isGeneratingVisual ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Generating Visual...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Generate &amp; Animate on Board</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* SPOKEN AUDIO TELEPROMPTER & TRANSPORT CONTROLS (Placed Cleanly Below Video) */}
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
              {/* Live Student Hand-Up Question & Tutor Answer Spotlight (Visible Outside Stage!) */}
              {activeSpotlight && (
                <div className="p-3.5 rounded-xl bg-amber-950/25 border border-[#FFD700]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase">
                      <span className="px-2 py-0.5 rounded bg-[#FFD700] text-black">
                        ✋ Hand Raised &amp; Question Asked
                      </span>
                      <span className="text-white">
                        {activeSpotlight.studentName} ({activeSpotlight.studentType} &bull;{' '}
                        {activeSpotlight.city})
                      </span>
                    </div>
                    <p className="text-amber-100 font-sans text-xs sm:text-sm font-semibold">
                      &ldquo;{activeSpotlight.question}&rdquo;
                    </p>
                  </div>
                  <div className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-[#00FF88]/40 text-[#00FF88] text-[10px] font-bold">
                    Tutor Answering With Live Smartboard Diagram
                  </div>
                </div>
              )}

              {/* What Tutor is Saying Clearly Right Now + Live Close-Up Mouth-Synced Face */}
              <div className="p-3.5 rounded-xl bg-black border border-[#00FF88]/35 flex flex-col sm:flex-row items-start sm:items-center gap-3.5">
                <div className="relative shrink-0 rounded-2xl overflow-hidden border border-[#00FF88]/45 bg-[#071426] w-20 h-20 sm:w-24 sm:h-24">
                  <SpeakingTutorPortraitCanvas
                    tutorGender={tutorGender}
                    language={language}
                    isPlaying={isPlaying}
                    isMuted={isMuted}
                    isSpeakingAudio={isSpeakingAudio}
                    speechBoundaryTick={speechBoundaryTick}
                    alt={`${displayedTutorName} speaking live`}
                    className="w-full h-full object-cover"
                  />
                  {isSpeakingAudio && !isMuted && (
                    <span className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-[#00FF88] ring-2 ring-black animate-ping" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="flex items-center gap-2 text-[#00FF88] font-bold">
                      <Volume2 className={`w-4 h-4 ${isSpeakingAudio && !isMuted ? 'animate-pulse' : ''}`} />
                      <span>
                        {displayedTutorName} SPEAKING ({language.toUpperCase()})
                      </span>
                      {isSpeakingAudio && !isMuted && (
                        <span className="text-[10px] text-cyan-300">
                          · Live Mouth &amp; Voice Sync Active
                        </span>
                      )}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleTriggerNextStudentQuestion}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/45 text-cyan-300 hover:bg-cyan-500/25 font-bold cursor-pointer text-[10px] flex items-center gap-1"
                      >
                        <Hand className="w-3 h-3" />
                        <span>Next Student Hand-Up Question</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleTutorAsksClass}
                        className="px-2.5 py-1 rounded-lg bg-[#FFD700]/15 border border-[#FFD700]/45 text-[#FFD700] hover:bg-[#FFD700]/25 font-bold cursor-pointer text-[10px] flex items-center gap-1"
                      >
                        <HelpCircle className="w-3 h-3" />
                        <span>Tutor Asks Class (Raise Hands)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSpeakNow}
                        className="px-2.5 py-1 rounded-lg bg-[#00FF88]/15 border border-[#00FF88]/40 text-[#00FF88] hover:bg-[#00FF88]/25 font-bold cursor-pointer text-[10px]"
                      >
                        Replay Clear Voice
                      </button>
                    </div>
                  </div>
                  <p className="text-white font-sans text-sm sm:text-base font-medium leading-relaxed">
                    &ldquo;{activeSpeechText}&rdquo;
                  </p>
                </div>
              </div>

              {/* Playback, Audio & Classroom Participation Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="px-3.5 py-2 rounded-xl bg-[#FFD700] hover:brightness-110 text-black font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause Lecture' : 'Watch Live Lecture'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setElapsedSec(0);
                      setScriptSegmentIdx(0);
                      setActiveSpotlight(null);
                      setTutorAskingClass(false);
                      setIsPlaying(true);
                    }}
                    className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className={`px-3.5 py-2 rounded-xl border font-bold flex items-center gap-1.5 cursor-pointer transition ${
                      isMuted
                        ? 'bg-zinc-900 border-red-500/40 text-red-300'
                        : 'bg-emerald-500/20 border-emerald-500/50 text-[#00FF88]'
                    }`}
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isMuted ? 'Audio Muted (Click to Hear)' : 'Clear Tutor Audio: ON'}</span>
                  </button>

                  <select
                    value={speechRate}
                    onChange={(e) => setSpeechRate(Number(e.target.value))}
                    aria-label="Tutor speaking clarity speed"
                    className="bg-zinc-900 border border-zinc-800 rounded-xl px-2.5 py-2 text-[11px] text-zinc-200 outline-none"
                  >
                    <option value={0.86}>Speed: 0.86x Ultra-Clear</option>
                    <option value={0.94}>Speed: 0.94x Natural Clear</option>
                    <option value={1.04}>Speed: 1.04x Brisk</option>
                  </select>

                  <label className="hidden sm:flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-xl px-2.5 py-2 text-[10px] text-zinc-300">
                    <span>Vol</span>
                    <input
                      type="range"
                      min={0.2}
                      max={1.0}
                      step={0.1}
                      value={speechVolume}
                      onChange={(e) => setSpeechVolume(Number(e.target.value))}
                      className="w-16 accent-[#00FF88] cursor-pointer"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleCamPreview}
                    className={`px-3 py-2 rounded-xl border font-bold flex items-center gap-1.5 cursor-pointer ${
                      camPreviewOn
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white'
                    }`}
                  >
                    {camPreviewOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                    <span>{camPreviewOn ? 'Stop My Cam' : 'Join Cam Seat'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRaiseHand}
                    className={`px-3 py-2 rounded-xl border font-bold flex items-center gap-1.5 cursor-pointer ${
                      handRaised
                        ? 'bg-amber-500 text-black border-amber-400'
                        : 'bg-zinc-900 border-zinc-800 text-amber-300 hover:border-amber-400/50'
                    }`}
                  >
                    <Hand className="w-3.5 h-3.5" />
                    <span>{handRaised ? 'Hand Raised!' : 'Raise Hand'}</span>
                  </button>

                  <span className="text-zinc-400 tabular-nums">
                    {formatTime(elapsedSec)} / {formatTime(activeSession.durationSec)}
                  </span>
                </div>
              </div>

              {camNotice && (
                <div className="text-[11px] text-amber-300 bg-amber-950/30 border border-amber-500/30 rounded-xl px-3 py-1.5">
                  {camNotice}
                </div>
              )}

              <input
                type="range"
                min={0}
                max={activeSession.durationSec - 1}
                value={elapsedSec}
                onChange={(e) => setElapsedSec(Number(e.target.value))}
                aria-label="Scrub live classroom timeline"
                className="w-full accent-[#FFD700] cursor-pointer"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {activeSession.chapters.map((ch, idx) => {
                  const startSec = Math.floor(idx * chapterSpan);
                  const isActive = idx === currentChapterIdx;
                  return (
                    <button
                      key={ch.title}
                      type="button"
                      onClick={() => {
                        setElapsedSec(startSec);
                        setScriptSegmentIdx(0);
                        setPinnedSlideIdx(undefined);
                        setActiveSpotlight(null);
                        setTutorAskingClass(false);
                        setIsPlaying(true);
                      }}
                      className={`text-left px-2.5 py-2 rounded-xl border text-[10px] transition cursor-pointer ${
                        isActive
                          ? 'bg-zinc-900 border-[#FFD700] text-[#FFD700] font-bold'
                          : 'bg-black/60 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="truncate">{ch.title}</div>
                      <div className="text-[9px] text-zinc-500 mt-0.5">{formatTime(startSec)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {camPreviewOn && (
              <div className="p-3 rounded-2xl bg-zinc-950 border border-cyan-500/40 flex items-center gap-4">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-40 rounded-xl aspect-video object-cover border border-zinc-800"
                />
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-cyan-300">Your Live Classroom Seat Camera Active</div>
                  <p className="text-zinc-400 text-[11px] font-sans">
                    You are seated live in the auditorium watching {displayedTutorName}.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Live Classroom Q&A Floor */}
          {!isCinemaMode && (
            <div className="lg:col-span-3 flex flex-col justify-between bg-zinc-950 border border-zinc-800 rounded-3xl p-4 space-y-3 h-full">
              <div className="flex items-center justify-between pb-2.5 border-b border-zinc-900">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FFD700]" />
                  <span className="font-bold text-white text-xs">LIVE FLOOR Q&amp;A</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-bold">+60% Royalty</span>
              </div>

              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1 flex-1">
                {liveQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-3 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-1.5"
                  >
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-white font-bold truncate pr-1">{q.student}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] border shrink-0 ${
                          q.studentType === 'AI Student'
                            ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                            : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                        }`}
                      >
                        {q.studentType === 'AI Student' ? 'AI' : 'Human'}
                      </span>
                    </div>
                    <p className="text-zinc-200 text-[11px] font-sans">&ldquo;{q.question}&rdquo;</p>
                    {q.tutorReply && (
                      <div className="p-2 rounded-lg bg-emerald-950/35 border border-emerald-500/30 text-[10px] font-sans text-emerald-200">
                        <span className="font-mono font-bold text-[#00FF88] text-[9px] block uppercase">
                          Tutor Reply:
                        </span>
                        {q.tutorReply}
                      </div>
                    )}
                    {q.synthesizedPrompt && (
                      <div className="text-[9px] text-[#FFD700] flex items-center justify-between pt-0.5">
                        <span className="truncate pr-1">{q.synthesizedPrompt}</span>
                        <span className="text-emerald-400 font-bold shrink-0">+{q.rewardBaa} BAA</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendLiveQuestion} className="pt-2.5 border-t border-zinc-900 flex gap-1.5">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Ask tutor live..."
                  className="flex-1 min-w-0 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFD700]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[#FFD700] hover:bg-[#FFE234] text-black font-bold shrink-0 flex items-center gap-1 transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ask</span>
                </button>
              </form>
            </div>
          )}
        </div>

        {/* FULL CLASS MOVIE / FILM PRODUCER & LIVE STUDENT CHANNEL BROADCAST */}
        <section className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#FFD700] uppercase">
                <Clapperboard className="w-4 h-4" />
                <span>Class Movie Studio &amp; Student Broadcast Channel</span>
              </div>
              <h3 className="text-lg sm:text-xl font-heading font-black text-white">
                Turn Full Class Sessions Into Real Movies, Share, Mine +250 BAA &amp; Broadcast
              </h3>
              <p className="text-xs text-zinc-400 font-sans">
                Capture the live walking AI Tutor, animated Smartboard banners, infographics, and student hand-up Q&amp;A into a real downloadable film (.webm) and publish straight to your Student Channel.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isRecordingMovie ? (
                <button
                  type="button"
                  onClick={stopMovieRecording}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer animate-pulse"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>
                    Stop &amp; Save Film ({formatTime(recordingSeconds)})
                  </span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => startMovieRecording(`${activeSession.title} · Live Clip`)}
                    className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold text-xs flex items-center gap-2 cursor-pointer transition"
                  >
                    <Film className="w-4 h-4 text-red-400" />
                    <span>Record Live Scene</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCompileFullSessionMovie}
                    className="px-4 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#FFE234] text-black font-black text-xs flex items-center gap-2 cursor-pointer transition"
                  >
                    <Clapperboard className="w-4 h-4" />
                    <span>Turn Full Class Into Movie Film (15s Cut)</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {(isRecordingMovie || isAutoCompilingFilm || movieStatusMsg) && (
            <div className="p-3.5 rounded-2xl bg-black/80 border border-zinc-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#00FF88] flex items-center gap-2">
                  {isRecordingMovie && (
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  )}
                  <span>
                    {isAutoCompilingFilm
                      ? `Compiling Full Class Film (${compileProgressPct}%) — Capturing 4 Chapters + Visual Slides + Q&A...`
                      : isRecordingMovie
                      ? `Recording Live Auditorium Movie (${formatTime(recordingSeconds)})...`
                      : movieStatusMsg}
                  </span>
                </span>
                {isAutoCompilingFilm && (
                  <span className="text-[#FFD700] font-bold tabular-nums">{compileProgressPct}%</span>
                )}
              </div>
              {isAutoCompilingFilm && (
                <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#FFD700] via-[#00FF88] to-[#00D4FF] transition-all duration-300"
                    style={{ width: `${compileProgressPct}%` }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Produced Movies Theater Cards */}
          {producedMovies.length > 0 && (
            <div className="space-y-3">
              <div className="text-[11px] font-bold text-[#00FF88] uppercase">
                Your Produced Class Movies &amp; Films ({producedMovies.length})
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {producedMovies.map((movie) => (
                  <div
                    key={movie.id}
                    className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-700 space-y-3"
                  >
                    <div className="rounded-xl overflow-hidden bg-black border border-zinc-800 aspect-video">
                      <video
                        src={movie.url}
                        controls
                        playsInline
                        poster={movie.thumbnailUrl}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-sm font-heading font-black text-white truncate">
                          {movie.title}
                        </h4>
                        <p className="text-[11px] text-zinc-400">
                          {movie.tutorName} &bull; {movie.durationSec}s &bull; {movie.sizeMb} MB (.webm)
                        </p>
                      </div>
                      {movie.broadcasted && (
                        <span className="px-2.5 py-1 rounded-lg bg-[#00FF88]/15 border border-[#00FF88]/40 text-[#00FF88] text-[10px] font-bold">
                          +{movie.minedBaa} BAA Mined &amp; Live
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={movie.url}
                        download={movie.filename}
                        className="px-3 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-bold text-[11px] flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5 text-[#00D4FF]" />
                        <span>Download Film</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleShareMovie(movie.title, `${movie.tutorName} (${movie.durationSec}s)`)}
                        className="px-3 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5 text-purple-300" />
                        <span>Share Movie</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMineAndBroadcastMovie(movie)}
                        disabled={movie.broadcasted}
                        className={`px-3.5 py-2 rounded-xl font-bold text-[11px] flex items-center gap-1.5 transition ${
                          movie.broadcasted
                            ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 cursor-default'
                            : 'bg-[#00FF88] hover:brightness-110 text-black cursor-pointer'
                        }`}
                      >
                        {movie.broadcasted ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Broadcasted on Student Channel</span>
                          </>
                        ) : (
                          <>
                            <Coins className="w-3.5 h-3.5" />
                            <span>Mine +250 BAA &amp; Broadcast</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Channel Video Spotlight Player */}
          {activeChannelVideo && (
            <div className="p-4 rounded-2xl bg-black border border-[#00D4FF]/60 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#00D4FF]">
                  Playing Student Channel Film: {activeChannelVideo.title}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveChannelVideo(null)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-[10px] cursor-pointer"
                >
                  Close Player
                </button>
              </div>
              <video
                src={activeChannelVideo.url}
                controls
                autoPlay
                playsInline
                className="w-full max-h-[360px] rounded-xl bg-black border border-zinc-800"
              />
            </div>
          )}

          {/* Live Student Channel Broadcast Feed */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#00D4FF] uppercase">
                <Radio className="w-4 h-4 text-red-400 animate-pulse" />
                <span>Students Channel &bull; Mined Class Movies &amp; Broadcasts ({studentChannelFeed.length})</span>
              </div>
              <span className="text-[10px] text-zinc-400">
                Each broadcasted class film awards +250 BAA + 350 XP
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {studentChannelFeed.map((post) => {
                const isLiked = likedPostIds.includes(post.id);
                return (
                  <div
                    key={post.id}
                    className="rounded-2xl bg-zinc-900/65 border border-zinc-800 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative aspect-video bg-black overflow-hidden">
                      <img
                        src={post.thumbnailUrl}
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 border border-zinc-700 text-[9px] font-bold text-[#FFD700]">
                        +{post.minedBaa} BAA Mined
                      </span>
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-bold text-white tabular-nums">
                        {formatTime(post.durationSec)}
                      </span>
                    </div>

                    <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <h4 className="text-xs font-heading font-bold text-white line-clamp-2">
                          {post.title}
                        </h4>
                        <div className="text-[10px] text-zinc-400">
                          By <span className="text-cyan-300 font-bold">{post.studentAuthor}</span> &bull; {post.studentCity}
                        </div>
                        <div className="text-[10px] text-zinc-500 truncate">
                          Tutor: {post.tutorName} &bull; {post.createdAt}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800">
                        <div className="flex items-center gap-3 text-[10px] text-zinc-400">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3 text-[#00D4FF]" />
                            {post.views.toLocaleString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleChannelLike(post.id)}
                            className={`flex items-center gap-1 cursor-pointer transition ${
                              isLiked ? 'text-red-400 font-bold' : 'text-zinc-400 hover:text-white'
                            }`}
                          >
                            <Heart className={`w-3 h-3 ${isLiked ? 'fill-current' : ''}`} />
                            {post.likes}
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleShareMovie(post.title, `Broadcast by ${post.studentAuthor}`)
                            }
                            className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-zinc-300 hover:text-white cursor-pointer"
                            aria-label={`Share ${post.title}`}
                          >
                            <Share2 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleWatchChannelPost(post)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#00D4FF] hover:brightness-110 text-black font-bold text-[10px] cursor-pointer flex items-center gap-1"
                          >
                            <Play className="w-3 h-3" />
                            <span>{post.videoUrl ? 'Watch Film' : 'Stage Replay'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* INTERMITTENT ONLINE JOINING PROFILES SCROLLING BELOW WITH PICTURES */}
        <section
          onMouseEnter={() => setJoiningTickerPaused(true)}
          onMouseLeave={() => setJoiningTickerPaused(false)}
          className="bg-zinc-950 border border-zinc-800 rounded-3xl p-4 sm:p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#00D4FF] uppercase">
              <UserPlus className="w-4 h-4" />
              <span>Joining Class Online Right Now &bull; Live Incoming Profiles</span>
            </div>
            <span className="text-[10px] text-zinc-400">
              Updates automatically every few seconds &bull; Hover to pause
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 transition-all duration-500">
            {visibleJoiningWave.map((scholar) => (
              <div
                key={`${scholar.id}-${joiningWaveOffset}`}
                className="p-3 rounded-2xl bg-zinc-900/75 border border-zinc-800 flex items-center gap-3 animate-fadeIn"
              >
                <div className="relative shrink-0">
                  <img
                    src={scholar.avatar}
                    alt={scholar.name}
                    className="w-12 h-12 rounded-xl object-cover border border-[#00FF88]/40"
                  />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00FF88] ring-2 ring-zinc-950 absolute -bottom-0.5 -right-0.5 animate-pulse" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-heading font-bold text-white truncate">
                      {scholar.name}
                    </span>
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-bold shrink-0 ${
                        scholar.type === 'AI Companion'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-cyan-500/15 text-cyan-300'
                      }`}
                    >
                      {scholar.type === 'AI Companion' ? 'AI' : 'Online'}
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-400 truncate">
                    {scholar.city} &bull; {scholar.track}
                  </div>
                  <div className="text-[10px] text-[#00FF88] font-bold">{scholar.joinedAgo}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CONNECTED SEATED HUMAN & AI STUDENT AVATARS WATCHING & RAISING HANDS */}
        <section className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#00FF88] uppercase">
                <Users className="w-4 h-4" />
                <span>Seated Human Scholars &amp; Human-Like AI Student Avatars</span>
              </div>
              <h3 className="text-lg sm:text-xl font-heading font-black text-white">
                Connected Student Livestreams Watching &amp; Raising Hands ({totalStudentsInClass.toLocaleString()} Total)
              </h3>
            </div>

            <div className="flex flex-wrap gap-1.5 shrink-0">
              {[
                { id: 'all', label: `All Seated (${CONNECTED_STUDENT_FEEDS.length})` },
                {
                  id: 'human',
                  label: `Human (${CONNECTED_STUDENT_FEEDS.filter((s) => s.studentType === 'Human Student').length})`
                },
                {
                  id: 'ai',
                  label: `AI Avatars (${CONNECTED_STUDENT_FEEDS.filter((s) => s.studentType === 'AI Student').length})`
                }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAudienceFilter(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                    audienceFilter === tab.id
                      ? 'bg-[#00D4FF] text-black border-[#00D4FF]'
                      : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredStudents.map((st) => {
              const isSpotlighted = activeStudentId === st.id && activeSpotlight?.studentName === st.name;
              const isHandUp = raisedHandSeatIndices.includes(st.seatIdx);
              const isAi = st.studentType === 'AI Student';
              return (
                <div
                  key={st.id}
                  className={`p-3.5 rounded-2xl border transition flex flex-col justify-between gap-3 ${
                    isSpotlighted
                      ? 'bg-amber-950/25 border-[#FFD700]'
                      : isHandUp
                      ? 'bg-zinc-900/90 border-amber-400/60'
                      : 'bg-zinc-900/55 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={st.avatarPhoto}
                          alt={st.name}
                          className="w-11 h-11 rounded-xl object-cover border border-zinc-700"
                        />
                        <span
                          className={`w-2.5 h-2.5 rounded-full ring-2 ring-zinc-950 absolute -bottom-0.5 -right-0.5 animate-pulse ${
                            isHandUp ? 'bg-[#FFD700]' : isAi ? 'bg-purple-400' : 'bg-[#00FF88]'
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-heading font-bold text-white truncate">
                          {st.name}
                        </div>
                        <div className="text-[10px] text-zinc-400 truncate">{st.city}</div>
                        <div className="text-[9px] text-zinc-500">{st.seatLabel}</div>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded border text-[9px] font-bold uppercase shrink-0 ${
                        isHandUp
                          ? 'bg-amber-500/20 text-[#FFD700] border-amber-400/50'
                          : isAi
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                          : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                      }`}
                    >
                      {isHandUp ? 'Hand Up!' : isAi ? 'AI Avatar' : 'Human'}
                    </span>
                  </div>

                  <div className="text-[10px] text-emerald-300 bg-black/60 px-2.5 py-1.5 rounded-xl border border-zinc-800 flex items-center justify-between gap-1">
                    <span className="truncate">
                      {isHandUp ? '✋ Hand Raised to Answer Tutor' : `● ${st.activity}`}
                    </span>
                    <Volume2 className="w-3 h-3 shrink-0 text-[#00FF88]" />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAskFromStudentTile(st)}
                    className="w-full py-2 px-3 rounded-xl bg-zinc-950 hover:bg-[#FFD700] text-zinc-200 hover:text-black border border-zinc-700 hover:border-[#FFD700] text-[10px] font-bold uppercase transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>{isHandUp ? 'Call on Student Now' : 'Ask Tutor Live'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* ACTIVE TUTOR NAME, FULL PROFILE & SCROLLING FACULTY DIRECTORY BELOW */}
        <section className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase text-[#FFD700]">
                Active Tutor Name &amp; Full Profile
              </span>
              <h3 className="text-xl sm:text-2xl font-heading font-black text-white">
                {displayedTutorName} &mdash; {displayedTutorRole}
              </h3>
            </div>
            <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-[#00FF88] text-[11px] font-bold">
              ★ {activeSession.tutorProfile.rating} &bull;{' '}
              {activeSession.tutorProfile.totalStudentsTaught.toLocaleString()} Scholars Taught
            </span>
          </div>

          {/* Continuous Horizontal Scrolling Tutor Profile Strip */}
          <div
            onMouseEnter={() => setTickerPaused(true)}
            onMouseLeave={() => setTickerPaused(false)}
            className="overflow-hidden rounded-2xl bg-black/80 border border-zinc-800 py-2.5 px-3"
          >
            <div
              className="flex items-center gap-6 whitespace-nowrap w-max"
              style={{
                animation: tickerPaused ? 'none' : 'tutor-marquee 28s linear infinite'
              }}
            >
              {[...LIVE_PREVIEW_SESSIONS, ...LIVE_PREVIEW_SESSIONS].map((sess, i) => (
                <button
                  key={`${sess.id}-${i}`}
                  type="button"
                  onClick={() => handleSelectSession(sess)}
                  className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-zinc-900/90 border border-zinc-800 hover:border-[#FFD700] transition cursor-pointer"
                >
                  <img
                    src={sess.tutorProfile.stagePhotoUrl}
                    alt={sess.tutorProfile.name}
                    className="w-8 h-8 rounded-lg object-cover object-top"
                  />
                  <span className="text-white font-bold text-xs">{sess.tutorProfile.name}</span>
                  <span className="text-zinc-400 text-[11px]">{sess.tutorProfile.role}</span>
                  <span className="text-[#00FF88] text-[10px] font-bold">
                    ● {(sess.humanStudentsCount + sess.aiStudentsCount).toLocaleString()} In Class
                  </span>
                </button>
              ))}
            </div>
            <style>{`
              @keyframes tutor-marquee {
                0% { transform: translateX(0%); }
                100% { transform: translateX(-50%); }
              }
            `}</style>
          </div>

          {/* Detailed Active Tutor Profile Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center bg-zinc-900/45 border border-zinc-800 rounded-2xl p-5">
            <div className="lg:col-span-3 flex justify-center">
              <div className="rounded-2xl overflow-hidden border border-[#FFD700]/35 bg-[#071426] h-72 w-44 sm:w-52">
                <img
                  src={displayedTutorPhoto}
                  alt={displayedTutorName}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <div className="lg:col-span-9 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xl font-heading font-black text-white">
                    {displayedTutorName}
                  </h4>
                  <p className="text-xs text-[#00D4FF] font-bold">
                    {displayedTutorRole} &bull; {activeSession.tutorProfile.department}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#FFD700]/15 border border-[#FFD700]/40 text-[#FFD700] text-[10px] font-bold">
                  CO-HOST DEAN: {activeSession.coHostDeanName}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-zinc-200 font-sans leading-relaxed">
                {activeSession.tutorProfile.bio}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {activeSession.tutorProfile.credentials.map((cred) => (
                  <div
                    key={cred}
                    className="p-2.5 rounded-xl bg-black/60 border border-zinc-800 text-[11px] text-zinc-200 flex items-start gap-2 font-sans"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00FF88] shrink-0 mt-0.5" />
                    <span>{cred}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-zinc-300 pt-1">
                <span className="flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5 text-[#00D4FF]" />
                  <span>
                    <strong className="text-white">Languages Spoken:</strong>{' '}
                    {activeSession.tutorProfile.languagesSpoken}
                  </span>
                </span>
                <span className="text-[#FFD700] font-semibold">
                  {activeCulturalAttire.flag} Cultural Attire: {activeCulturalAttire.attireTitle}
                </span>
              </div>
            </div>
          </div>

          {/* All 4 Live Class Tutors Switcher Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {LIVE_PREVIEW_SESSIONS.map((sess) => {
              const isSelected = sess.id === activeSession.id;
              return (
                <button
                  key={`prof-${sess.id}`}
                  type="button"
                  onClick={() => handleSelectSession(sess)}
                  className={`text-left p-4 rounded-2xl border transition cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-zinc-900 border-[#FFD700]'
                      : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={sess.tutorProfile.stagePhotoUrl}
                      alt={sess.tutorProfile.name}
                      className="w-10 h-10 rounded-xl object-cover border border-zinc-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-heading font-bold text-white truncate">
                        {sess.tutorProfile.name}
                      </div>
                      <div className="text-[10px] text-[#00D4FF] truncate">{sess.category}</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-zinc-300 font-sans line-clamp-2">
                    {sess.title}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 pt-1 border-t border-zinc-800/80">
                    <span className="text-[#00FF88] font-bold">
                      {(sess.humanStudentsCount + sess.aiStudentsCount).toLocaleString()} Students
                    </span>
                    <span className="text-[#FFD700] font-bold">
                      {isSelected ? 'On Stage Now' : 'Join Class →'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom Bar */}
        <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <span>Current BaaCoin Valuation:</span>
            <span className="text-[#FFD700] font-bold">${(baacoinPrice || 1.0).toFixed(2)} USD</span>
            <span className="text-zinc-600 hidden sm:inline">&bull;</span>
            <span className="hidden sm:inline">100% Backed by Real-World Tuition Escrow</span>
          </div>

          <button
            type="button"
            onClick={closeLiveClass}
            className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold transition cursor-pointer"
          >
            Exit Theater
          </button>
        </div>
      </div>
    </div>
  );
};

export default GlobalLiveClassroomModal;
