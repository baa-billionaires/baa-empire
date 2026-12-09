import type { Express, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  extractVerifiedAdmin,
  isGeminiConfigured,
  requireAdminAuth,
  sanitizeAssetOrExternalUrl,
  verifyPaystackTransactionServer
} from './adminAuthHelper';
import type {
  AdminExplainerPayload,
  ExplainerAuditLogEntry,
  ExplainerCategoryId,
  ExplainerVideo,
  FeatureDocumentationVersion,
  ProviderUsageRecord,
  PublicExplainerPayload,
  PurchaseReceipt,
  SupportedCurrency,
  VideoAccessTier,
  VideoGenerationJob,
  VideoKnowledgeAuditFinding,
  VideoLanguageCode,
  VideoLearningPathway,
  VideoPlaylist,
  VideoPresenter,
  VideoQuestionLog,
  ViewerEngagementState
} from '../types/explainerVideo';

interface StoredExplainerState {
  videos: ExplainerVideo[];
  presenters: VideoPresenter[];
  playlists: VideoPlaylist[];
  pathways: VideoLearningPathway[];
  documentationVersions: FeatureDocumentationVersion[];
  generationJobs: VideoGenerationJob[];
  knowledgeFindings: VideoKnowledgeAuditFinding[];
  questionLogs: VideoQuestionLog[];
  providerUsage: ProviderUsageRecord[];
  purchases: PurchaseReceipt[];
  viewerEngagements: Record<string, ViewerEngagementState>;
  uniqueViewerIdsByVideo: Record<string, string[]>;
  auditLogs: ExplainerAuditLogEntry[];
  updatedAt: string;
}

const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'assets', 'uploads');

const CURRENCY_PER_USD: Record<SupportedCurrency, number> = {
  USD: 1,
  NGN: 1550,
  GBP: 0.79,
  EUR: 0.92,
  BTC: 0.0000105,
  ETH: 0.00031,
  USDT: 1,
  BAA: 1
};

function getStateFilePath(): string {
  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    fs.accessSync(PRIMARY_DATA_DIR, fs.constants.W_OK);
    return path.join(PRIMARY_DATA_DIR, 'explainer_intelligence_state.json');
  } catch {
    if (!fs.existsSync(FALLBACK_DATA_DIR)) {
      fs.mkdirSync(FALLBACK_DATA_DIR, { recursive: true });
    }
    return path.join(FALLBACK_DATA_DIR, 'explainer_intelligence_state.json');
  }
}

function ensureUploadsDir(): void {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function getExternalRendererStatus(): { connected: boolean; providerName: string } {
  const url = process.env.VIDEO_SYNTHESIS_PROVIDER_URL?.trim();
  const key = process.env.VIDEO_SYNTHESIS_API_KEY?.trim();
  if (url && key) {
    return {
      connected: true,
      providerName: process.env.VIDEO_SYNTHESIS_PROVIDER_NAME?.trim() || 'Connected External Avatar Renderer'
    };
  }
  return {
    connected: false,
    providerName: 'No external MP4 avatar renderer connected (Gemini Script + Storyboard + WAV TTS active)'
  };
}

function emptyAnalytics() {
  return {
    plays: 0,
    completions: 0,
    totalWatchSeconds: 0,
    uniqueViewers: 0,
    replayedSegments: {}
  };
}

function buildInitialState(): StoredExplainerState {
  const now = new Date().toISOString();

  const presenters: VideoPresenter[] = [
    {
      id: 'pres-amara-en',
      name: 'Amara Okafor',
      title: 'Lead Academy AI Presenter · English',
      languageCode: 'en',
      languageLabel: 'English (Global)',
      voiceName: 'Kore',
      avatarUrl: '/assets/explainers/presenter_amara_lead.jpg',
      culturalAttire: 'Emerald-Gold Executive Academic Blazer',
      bio: 'Synthesized institutional guide specializing in BAA 100 Masterclasses, Global Solution Factory workflows, and onboarding.',
      isSyntheticAI: true,
      disclosureLabel: 'Synthetic AI Presenter & Narration'
    },
    {
      id: 'pres-kofi-en',
      name: 'Kofi Mensah',
      title: 'Principal Systems Architect Presenter · English',
      languageCode: 'en',
      languageLabel: 'English (Technical)',
      voiceName: 'Charon',
      avatarUrl: '/assets/explainers/presenter_kofi_architect.jpg',
      culturalAttire: 'Deep Navy & Gold Technical Trim',
      bio: 'Explains UADC compute clusters, CE ColonyV12 sandboxing, Code Vein V13 foundries, and renewable node telemetry.',
      isSyntheticAI: true,
      disclosureLabel: 'Synthetic AI Presenter & Narration'
    },
    {
      id: 'pres-adebayo-yo',
      name: 'Chief Adebayo Adeleke',
      title: 'Yoruba Sovereign Tutor · Èdè Yorùbá',
      languageCode: 'yo',
      languageLabel: 'Yoruba (Èdè Yorùbá)',
      voiceName: 'Fenrir',
      avatarUrl: '/assets/classroom/pan_africa_hubs.jpg',
      culturalAttire: 'Royal Blue & Gold Agbada with Fila',
      bio: 'Brings clarity in Yoruba for enterprise automation, prompt commerce, and community infrastructure operators.',
      isSyntheticAI: true,
      disclosureLabel: 'Synthetic AI Presenter & Narration'
    },
    {
      id: 'pres-amina-ha',
      name: 'Hajiya Amina Bello',
      title: 'Hausa Digital Infrastructure Tutor · Hausa',
      languageCode: 'ha',
      languageLabel: 'Hausa (Harshen Hausa)',
      voiceName: 'Zephyr',
      avatarUrl: '/assets/classroom/kano_campus_lab.jpg',
      culturalAttire: 'Embroidered Babban Riga & Hijab',
      bio: 'Focuses on Northern African engineering hubs, hydroelectric edge labs, and repair shop compute transformation.',
      isSyntheticAI: true,
      disclosureLabel: 'Synthetic AI Presenter & Narration'
    },
    {
      id: 'pres-zuri-sw',
      name: 'Prof. Zuri Mwangi',
      title: 'East Africa Swahili Dean · Kiswahili',
      languageCode: 'sw',
      languageLabel: 'Swahili (Kiswahili)',
      voiceName: 'Kore',
      avatarUrl: '/assets/classroom/agro_farmer_cooperative.jpg',
      culturalAttire: 'East African Kente-Bordered Academic Coat',
      bio: 'Guides East African builders on agricultural telemetry, blockchain credentials, and mobile edge participation.',
      isSyntheticAI: true,
      disclosureLabel: 'Synthetic AI Presenter & Narration'
    },
    {
      id: 'pres-chidi-fr',
      name: 'Dr. Olivier Diallo',
      title: 'Francophone AI Faculty · Français',
      languageCode: 'fr',
      languageLabel: 'French (Français)',
      voiceName: 'Puck',
      avatarUrl: '/assets/classroom/fintech_kyc_lecture.jpg',
      culturalAttire: 'West African Tailored Boubou & Pin',
      bio: 'Leads French-language briefings across Francophone universities, governance twins, and M2M escrow flows.',
      isSyntheticAI: true,
      disclosureLabel: 'Synthetic AI Presenter & Narration'
    },
    {
      id: 'pres-li-zh',
      name: 'Dr. Lin Wei',
      title: 'Hardware & Supply Systems Tutor · 中文',
      languageCode: 'zh',
      languageLabel: 'Chinese (中文)',
      voiceName: 'Charon',
      avatarUrl: '/assets/explainers/presenter_kofi_architect.jpg',
      culturalAttire: 'Modern Mandarin Collar Technical Jacket',
      bio: 'Explains hardware component refurbishment, router telemetry pipelines, and cross-border electronics commerce.',
      isSyntheticAI: true,
      disclosureLabel: 'Synthetic AI Presenter & Narration'
    }
  ];

  const videos: ExplainerVideo[] = [
    {
      id: 'vid-baa-intro',
      slug: 'baa-abu-2min-intro',
      title: 'Welcome to Billionaires AI Academy & Africa Blockchain University',
      subtitle: '2-Minute Architectural Tour: Learn, Build, Compute & Monetize',
      description:
        'A concise visual briefing showing how BAA unifies 100 applied AI courses, Africa Blockchain University degrees, UADC distributed compute, the Global Solution Factory, and the 60/40 Marketplace into one practical system.',
      category: 'featured',
      tags: ['onboarding', 'overview', 'baa', 'abu', '2-min-intro'],
      featureIds: ['home', 'about', 'free', 'dashboard'],
      primaryRoute: 'academy',
      presenterId: 'pres-amara-en',
      languageCode: 'en',
      durationSeconds: 120,
      thumbnailUrl: '/assets/explainers/explainer_baa_intro.jpg',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 120,
      isFeatured: true,
      isRecommended: true,
      status: 'published',
      scriptText:
        'Welcome to Billionaires AI Academy and Africa Blockchain University. Across one unified workspace, learners start with 100 structured AI and blockchain masterclasses paired with multilingual smartboard auditoriums. Practical breakthroughs flow straight into the UADC Autonomous Data Center and Universal CE ColonyV12 hardware labs, where distributed devices run sandboxed workloads. Verified creations enter the Global Solution Factory and 60/40 Marketplace, turning mastery into real, accountable institutional products.',
      chapters: [
        { id: 'ch-1', title: 'Institution Overview & Mission', timestampSec: 0, summary: 'How BAA & ABU unite education, research, and real infrastructure.' },
        { id: 'ch-2', title: '100 Courses & Live AI Auditorium', timestampSec: 32, summary: 'Structured lessons in 9 languages with visual smartboards and Q&A.' },
        { id: 'ch-3', title: 'UADC & CE ColonyV12 Compute Labs', timestampSec: 64, summary: 'Distributed renewable GPU hubs and sandboxed workshop compute.' },
        { id: 'ch-4', title: 'Global Solution Factory & 60/40 Market', timestampSec: 92, summary: 'Shipping tested solutions and prompt workflows worldwide.' }
      ],
      scenes: [
        {
          id: 'sc-1',
          order: 1,
          startSec: 0,
          endSec: 32,
          title: 'One Sovereign Knowledge & Infrastructure Institution',
          narrationText: 'Welcome to Billionaires AI Academy and Africa Blockchain University—designed to make advanced AI and blockchain engineering actionable across every campus and hub.',
          visualPrompt: 'Holographic amphitheater showcasing BAA hubs',
          visualUrl: '/assets/explainers/explainer_baa_intro.jpg',
          callouts: ['9 Languages Supported', 'Structured Career Pathways'],
          targetRoute: 'academy'
        },
        {
          id: 'sc-2',
          order: 2,
          startSec: 32,
          endSec: 64,
          title: '100 AI Masterclasses & Live Smartboards',
          narrationText: 'Join interactive classrooms with culturally attuned multilingual tutors, zoomable smartboard diagrams, and verified project certificates.',
          visualPrompt: 'Live smartboard auditorium lesson',
          visualUrl: '/assets/classroom/pan_africa_hubs.jpg',
          callouts: ['100 Structured Masterclasses', '10x Tuition Collateral Model'],
          targetRoute: 'academy'
        },
        {
          id: 'sc-3',
          order: 3,
          startSec: 64,
          endSec: 92,
          title: 'Universal Autonomous Data Center & Edge Hubs',
          narrationText: 'Explore distributed compute powered by solar and hydro nodes alongside Universal CE ColonyV12 repair workshops.',
          visualPrompt: 'Green compute clusters telemetry view',
          visualUrl: '/assets/explainers/explainer_uadc_compute.jpg',
          callouts: ['Zero Untrusted Host Execution', 'Renewable Edge Clusters'],
          targetRoute: 'uadc-lab'
        },
        {
          id: 'sc-4',
          order: 4,
          startSec: 92,
          endSec: 120,
          title: 'Global Solution Factory & 60/40 Marketplace',
          narrationText: 'Package real solutions across 15 domains and retain 60% creator royalties across verified prompt workflows and digital assets.',
          visualPrompt: 'Global Solution Factory workbench',
          visualUrl: '/assets/explainers/explainer_solution_factory.jpg',
          callouts: ['15 Solution Domains', '60/40 Creator Split'],
          targetRoute: 'solution-factory'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 32, text: 'Welcome to Billionaires AI Academy and Africa Blockchain University.' },
          { startSec: 32, endSec: 64, text: 'Study 100 applied courses in 9 languages with live visual smartboards.' },
          { startSec: 64, endSec: 92, text: 'Connect skills directly to UADC renewable compute labs and CE ColonyV12.' },
          { startSec: 92, endSec: 120, text: 'Build real products in the Global Solution Factory and 60/40 Marketplace.' }
        ],
        yo: [
          { startSec: 0, endSec: 32, text: 'Kaabo si Billionaires AI Academy ati Africa Blockchain University.' },
          { startSec: 32, endSec: 64, text: 'Ko eko AI ogorun ni ede mesan pelu patako ibanisoro laaye.' }
        ],
        fr: [
          { startSec: 0, endSec: 32, text: 'Bienvenue à Billionaires AI Academy et Africa Blockchain University.' },
          { startSec: 32, endSec: 64, text: 'Suivez 100 cours pratiques en 9 langues avec tableaux interactifs.' }
        ],
        zh: [
          { startSec: 0, endSec: 32, text: '欢迎来到亿万富翁人工智能学院与非洲区块链大学。' },
          { startSec: 32, endSec: 64, text: '提供9种语言的多语种智能白板实时课堂与100门实战课程。' }
        ]
      },
      stepByStepWalkthrough: [
        'Start inside the BAA Platform Map or Featured Explainer Studio.',
        'Enroll in a Foundation Track inside Academy (100 Masterclasses).',
        'Inspect UADC Lab to see how edge compute clusters operate.',
        'Submit your capstone project inside Global Solution Factory or Marketplace.'
      ],
      faqs: [
        {
          question: 'Do I need prior coding experience to begin?',
          answer: 'No. Foundational Academy modules begin with clear no-code prompt workflows and multilingual visual tutors before advancing to technical tracks.'
        },
        {
          question: 'Are the AI presenters real instructors or synthetic?',
          answer: 'Every AI presenter on this platform is clearly disclosed as a Synthetic AI Presenter & Narration persona, complementing human faculty and editorial oversight.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-academy',
      slug: 'academy-100-masterclasses',
      title: 'BAA Academy: 100 AI Masterclasses, Live Classroom & 10x Collateral',
      subtitle: 'Feature A Walkthrough · Applied AI & Blockchain Curriculum',
      description:
        'Step-by-step tour of course enrollment, interactive live smartboards with zoomable diagrams, multilingual tutors, and BaaCoin tuition collateral.',
      category: 'academy-courses',
      tags: ['academy', 'courses', 'live-classroom', 'certificates'],
      featureIds: ['academy', 'course-detail', 'learn', 'dashboard'],
      primaryRoute: 'academy',
      presenterId: 'pres-amara-en',
      languageCode: 'en',
      durationSeconds: 105,
      thumbnailUrl: '/assets/classroom/pan_africa_hubs.jpg',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 105,
      isFeatured: true,
      isRecommended: true,
      status: 'published',
      scriptText:
        'Inside BAA Academy, 100 structured courses span prompt engineering, autonomous agents, smart contract security, agricultural AI, and sovereign infrastructure. Open any module to launch the Live AI Classroom, zoom into architectural infographics, switch tutor languages effortlessly, and complete verified assessments toward graduation.',
      chapters: [
        { id: 'ch-ac-1', title: 'Browsing the 100 Masterclasses', timestampSec: 0, summary: 'Filtering by track, skill depth, and industry focus.' },
        { id: 'ch-ac-2', title: 'Live Classroom & Smartboard Zoom', timestampSec: 36, summary: 'Multilingual tutors with culturally attired personas and interactive Q&A.' },
        { id: 'ch-ac-3', title: 'Verifiable NFT Certificates', timestampSec: 72, summary: 'Recording verified completion credentials upon finishing coursework.' }
      ],
      scenes: [
        {
          id: 'sc-ac-1',
          order: 1,
          startSec: 0,
          endSec: 36,
          title: 'Navigating the 100-Course Catalog',
          narrationText: 'Filter 100 structured masterclasses across beginner AI fluency, blockchain auditing, and industrial automation.',
          visualPrompt: 'Course catalog grid',
          visualUrl: '/assets/classroom/pan_africa_hubs.jpg',
          callouts: ['100 Structured Modules', 'Verified Syllabi'],
          targetRoute: 'academy'
        },
        {
          id: 'sc-ac-2',
          order: 2,
          startSec: 36,
          endSec: 72,
          title: 'Interactive Smartboard & Multilingual Tutors',
          narrationText: 'Zoom directly into smartboard diagrams—from Kainji hydro grids to Cocoa moisture oracles—while learning in 9 languages.',
          visualPrompt: 'Smartboard zoomable lecture diagram',
          visualUrl: '/assets/classroom/cocoa_oracle_lecture.jpg',
          callouts: ['Zoom In/Out Controls', 'Chinese, Yoruba, Swahili, French, Arabic & more'],
          targetRoute: 'academy'
        },
        {
          id: 'sc-ac-3',
          order: 3,
          startSec: 72,
          endSec: 105,
          title: 'Tuition Collateral & Certification',
          narrationText: 'Complete module milestones to earn verifiable graduation certificates backed by practical work.',
          visualPrompt: 'Academic hub celebration',
          visualUrl: '/assets/classroom/kano_campus_lab.jpg',
          callouts: ['NFT Credential Proof', '10x Tuition Collateral Model'],
          targetRoute: 'academy'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 36, text: 'Explore 100 hands-on AI and blockchain courses tailored for real projects.' },
          { startSec: 36, endSec: 72, text: 'Use Smartboard zoom controls and learn in 9 languages with instant Q&A.' },
          { startSec: 72, endSec: 105, text: 'Graduate with verifiable mastery certificates linked to your builder profile.' }
        ]
      },
      stepByStepWalkthrough: [
        'Open Academy from the main navigation bar.',
        'Select any course card to view outline modules and enroll.',
        'Launch the interactive classroom and toggle Tutor Language or Smartboard Zoom.',
        'Complete the end-of-module assessment to unlock your certificate.'
      ],
      faqs: [
        {
          question: 'Can I switch tutor languages mid-lecture?',
          answer: 'Yes. The Live AI Classroom lets you switch between English, Yoruba, Hausa, Igbo, Swahili, French, Arabic, Chinese, and Pidgin at any point.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-university',
      slug: 'africa-blockchain-university-overview',
      title: 'Africa Blockchain University: Applied Cryptography & Faculty Tools',
      subtitle: 'Feature B Walkthrough · Accredited Tracks & Institutional Portals',
      description:
        'See how Africa Blockchain University structures degree-aligned cryptography labs, institutional faculty co-pilots, and cross-campus study hubs.',
      category: 'academy-courses',
      tags: ['university', 'abu', 'cryptography', 'faculty'],
      featureIds: ['university'],
      primaryRoute: 'university',
      presenterId: 'pres-zuri-sw',
      languageCode: 'en',
      durationSeconds: 95,
      thumbnailUrl: '/assets/hero/hero_baa_campus_mobile.jpg',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 95,
      isFeatured: false,
      isRecommended: true,
      status: 'published',
      scriptText:
        'Africa Blockchain University equips faculties and degree candidates with applied cryptography laboratories, protocol auditing studios, and campus-ready AI co-pilots designed for African universities.',
      chapters: [
        { id: 'ch-abu-1', title: 'University Degree Tracks', timestampSec: 0, summary: 'Applied cryptography, distributed ledgers, and AI governance.' },
        { id: 'ch-abu-2', title: 'Plug-and-Play Faculty Tools', timestampSec: 45, summary: 'Syllabus deployment and multilingual research labs for educators.' }
      ],
      scenes: [
        {
          id: 'sc-abu-1',
          order: 1,
          startSec: 0,
          endSec: 45,
          title: 'Degree Tracks & Research Cohorts',
          narrationText: 'Structured university curricula merge distributed systems theory with production laboratory exercises.',
          visualPrompt: 'African university innovation campus',
          visualUrl: '/assets/hero/hero_baa_campus_mobile.jpg',
          callouts: ['Applied Cryptography', 'Campus Labs'],
          targetRoute: 'university'
        },
        {
          id: 'sc-abu-2',
          order: 2,
          startSec: 45,
          endSec: 95,
          title: 'Faculty AI Deployment & Smart Verification',
          narrationText: 'Universities deploy compliant faculty assistants and verify student project proofs cleanly.',
          visualPrompt: 'Cryptography contract vault',
          visualUrl: '/assets/classroom/smart_contract_vault.jpg',
          callouts: ['Institutional Onboarding', 'Verifiable Lab Proofs'],
          targetRoute: 'university'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 45, text: 'Africa Blockchain University unites applied cryptography with faculty AI tools.' },
          { startSec: 45, endSec: 95, text: 'Review lab assignments and smart contract audit exercises across cohorts.' }
        ]
      },
      stepByStepWalkthrough: [
        'Navigate to the University portal.',
        'Review degree track specializations and campus partnerships.',
        'Explore applied cryptography exercises linked with Academy modules.'
      ],
      faqs: [
        {
          question: 'How can partner universities adopt ABU curricula?',
          answer: 'Faculty coordinators can access modular syllabi and classroom tools inside the University portal or request institutional onboarding.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-uadc',
      slug: 'uadc-autonomous-data-center',
      title: 'Universal Autonomous Data Center (UADC): Compute Nodes & Renewable Grids',
      subtitle: 'Feature C Deep Dive · Distributed Edge Compute & UDWN Architecture',
      description:
        'Understand how UADC benchmarks authorized laptops, workstations, and hydro/solar GPU clusters under strict sandboxed boundaries without unverified binary execution.',
      category: 'uadc-tech',
      tags: ['uadc', 'udwn', 'compute', 'hydro', 'gpu', 'sandbox'],
      featureIds: ['uadc-lab', 'datacenter', 'udwn', 'uaaig'],
      primaryRoute: 'uadc-lab',
      presenterId: 'pres-kofi-en',
      languageCode: 'en',
      durationSeconds: 115,
      thumbnailUrl: '/assets/explainers/explainer_uadc_compute.jpg',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 115,
      isFeatured: true,
      isRecommended: true,
      status: 'published',
      scriptText:
        'The Universal Autonomous Data Center turns authorized idle capacity into verifiable infrastructure. Every enrolled node sets strict CPU, thermal, and battery thresholds. Permitted AI inference and scientific workloads execute inside sandboxed boundaries while cryptographic proofs verify completion before ledger settlement.',
      chapters: [
        { id: 'ch-uadc-1', title: 'What UADC & UDWN Do', timestampSec: 0, summary: 'Turning authorized distributed hardware into verifiable compute supply.' },
        { id: 'ch-uadc-2', title: 'Thermal Limits & Sandboxed Security', timestampSec: 38, summary: 'User-controlled limits and WebAssembly isolation.' },
        { id: 'ch-uadc-3', title: 'Hydro & Solar GPU Clusters', timestampSec: 76, summary: 'Low-carbon PUE efficiency anchored around regional renewable power.' }
      ],
      scenes: [
        {
          id: 'sc-uadc-1',
          order: 1,
          startSec: 0,
          endSec: 38,
          title: 'Distributed Device Benchmarking',
          narrationText: 'Register authorized smartphones, laptops, or server clusters with real capability fingerprinting and user-defined caps.',
          visualPrompt: 'Green GPU data lab racks',
          visualUrl: '/assets/explainers/explainer_uadc_compute.jpg',
          callouts: ['Thermal Cap Controls', 'Owner-Approved Limits'],
          targetRoute: 'uadc-lab'
        },
        {
          id: 'sc-uadc-2',
          order: 2,
          startSec: 38,
          endSec: 76,
          title: 'Sandboxed Workloads & Zero Arbitrary Execution',
          narrationText: 'Workloads run inside isolated sandboxes—never touching private local files or running untrusted binaries.',
          visualPrompt: 'Kano compute lab cluster',
          visualUrl: '/assets/classroom/kano_campus_lab.jpg',
          callouts: ['Isolated Execution', 'Cryptographic Task Proofs'],
          targetRoute: 'uadc-lab'
        },
        {
          id: 'sc-uadc-3',
          order: 3,
          startSec: 76,
          endSec: 115,
          title: 'Renewable Hydro & Solar Nodes',
          narrationText: 'Regional compute nodes utilize hydroelectric and solar infrastructure to lower energy intensity.',
          visualPrompt: 'Kainji hydro turbine powering compute',
          visualUrl: '/assets/classroom/kainji_dam_hydro.jpg',
          callouts: ['1.08 PUE Renewable Target', 'Clean Compute'],
          targetRoute: 'datacenter'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 38, text: 'Register authorized devices with strict CPU, battery, and thermal ceilings.' },
          { startSec: 38, endSec: 76, text: 'Sandboxed isolation prevents arbitrary execution or access to personal files.' },
          { startSec: 76, endSec: 115, text: 'Solar and hydroelectric compute clusters anchor regional UADC availability.' }
        ]
      },
      stepByStepWalkthrough: [
        'Open UADC Lab or Data Center from Hubs.',
        'Review device limits (CPU cap, charging-only preference, thermal ceiling).',
        'Run a node capability benchmark to inspect verified FLOPS throughput.',
        'Review permitted workload types before activating participation.'
      ],
      faqs: [
        {
          question: 'Can UADC workloads access private files on my computer?',
          answer: 'No. UADC workloads execute inside constrained sandbox boundaries and are restricted exclusively to approved compute tasks.'
        }
      ],
      riskDisclosure: 'Workload availability depends on verified buyer demand and hardware uptime; compute participation does not guarantee fixed passive payouts.',
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-solution-factory',
      slug: 'global-solution-factory-walkthrough',
      title: 'Global Solution Factory: From Regional Needs to Production Prototypes',
      subtitle: 'Feature D Walkthrough · 15 Solution Domains & AssetMINT',
      description:
        'See how the 13 research agents uncover verified community needs across 15 industries and guide builders through 10 structured solution factory stages.',
      category: 'feature-walkthroughs',
      tags: ['solution-factory', 'needs-discovery', 'prototypes', '15-domains'],
      featureIds: ['solution-factory'],
      primaryRoute: 'solution-factory',
      presenterId: 'pres-amara-en',
      languageCode: 'en',
      durationSeconds: 100,
      thumbnailUrl: '/assets/explainers/explainer_solution_factory.jpg',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 100,
      isFeatured: true,
      isRecommended: true,
      status: 'published',
      scriptText:
        'Why guess what to build when real regional demand is visible? The Global Solution Factory tracks 15 critical domains—from healthcare telemetry to fintech compliance and cold-chain agriculture. Research agents organize verified problem briefs while founders assemble modular blueprints, pass governance checks, and publish directly to buyers.',
      chapters: [
        { id: 'ch-sf-1', title: 'Global Needs Discovery Map', timestampSec: 0, summary: 'Analyzing verified needs across 15 sectors.' },
        { id: 'ch-sf-2', title: '10-Stage Solution Foundry', timestampSec: 36, summary: 'Turning validated specs into working prototypes.' },
        { id: 'ch-sf-3', title: 'Publishing via AssetMINT', timestampSec: 70, summary: 'Listing commercial tools with provenance records.' }
      ],
      scenes: [
        {
          id: 'sc-sf-1',
          order: 1,
          startSec: 0,
          endSec: 36,
          title: 'Demand Intelligence Across 15 Domains',
          narrationText: 'Inspect demand severity, sector gaps, and regional priorities before writing a single line of code.',
          visualPrompt: 'Holographic engineering blueprint screen',
          visualUrl: '/assets/explainers/explainer_solution_factory.jpg',
          callouts: ['15 Priority Sectors', 'Verified Problem Briefs'],
          targetRoute: 'solution-factory'
        },
        {
          id: 'sc-sf-2',
          order: 2,
          startSec: 36,
          endSec: 70,
          title: 'Modular Architecture & Compliance Checks',
          narrationText: 'Move projects step-by-step from research brief to safety review and deployment readiness.',
          visualPrompt: 'Solution blueprint visual',
          visualUrl: '/assets/hero/feature_solution_blueprint.jpg',
          callouts: ['10 Structured Stages', 'Governance Pre-Check'],
          targetRoute: 'solution-factory'
        },
        {
          id: 'sc-sf-3',
          order: 3,
          startSec: 70,
          endSec: 100,
          title: 'Global Commercialization',
          narrationText: 'Publish ready tools and licensing bundles to institutions and marketplace buyers.',
          visualPrompt: 'Agro cooperative success integration',
          visualUrl: '/assets/classroom/agro_farmer_cooperative.jpg',
          callouts: ['Global Distribution', 'Institutional Licensing'],
          targetRoute: 'marketplace'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 36, text: 'Discover real-world problems prioritized across 15 regional domains.' },
          { startSec: 36, endSec: 70, text: 'Build systematically across 10 verification and prototyping stages.' },
          { startSec: 70, endSec: 100, text: 'Distribute completed solutions globally through verified marketplace listings.' }
        ]
      },
      stepByStepWalkthrough: [
        'Enter the Global Solution Factory dashboard.',
        'Select one of the 15 priority domains to inspect demand signals.',
        'Initiate a prototype blueprint and track progress across the 10 stages.',
        'Publish completed artifacts to the BAA Marketplace or Global Deal Room.'
      ],
      faqs: [
        {
          question: 'Who validates solutions built inside the factory?',
          answer: 'Automated security/policy checks combine with human governance reviewers before institutional distribution.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-marketplace',
      slug: 'assetmint-prompt-marketplace',
      title: 'AssetMINT & 60/40 Marketplace: Royalties, Prompts & Digital Commerce',
      subtitle: 'Feature E Walkthrough · Creator Splits & General Market',
      description:
        'Walk through listing custom AI prompts, specialized tutors, eBooks, and physical/digital inventory with transparent 60/40 revenue allocation.',
      category: 'product-demos',
      tags: ['marketplace', 'assetmint', '60-40', 'royalties', 'general-market'],
      featureIds: ['marketplace', 'general-marketplace'],
      primaryRoute: 'marketplace',
      presenterId: 'pres-amara-en',
      languageCode: 'en',
      durationSeconds: 90,
      thumbnailUrl: '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 90,
      isFeatured: false,
      isRecommended: true,
      status: 'published',
      scriptText:
        'The BAA Marketplace operates on a clear 60/40 creator split: verified builders retain 60% of sales across prompt libraries, AI tutor embeds, and digital handbooks while 40% sustains shared UADC compute and curriculum growth. Next door, the General Market connects verified goods payable across Naira, USD, major fiat, and crypto.',
      chapters: [
        { id: 'ch-mp-1', title: '60/40 Prompt & Tutor Split', timestampSec: 0, summary: 'How creators monetize specialized prompts and AI assistants.' },
        { id: 'ch-mp-2', title: 'General Market Multi-Currency Checkout', timestampSec: 46, summary: 'Supporting USD, NGN, GBP, EUR, BTC, ETH, USDT & BAA.' }
      ],
      scenes: [
        {
          id: 'sc-mp-1',
          order: 1,
          startSec: 0,
          endSec: 46,
          title: 'Publishing Verified Prompts & Tutors',
          narrationText: 'Package repeatable prompt pipelines and subject assistants with clear documentation and NOVA provenance.',
          visualPrompt: 'Dual prompt and product marketplace banner',
          visualUrl: '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png',
          callouts: ['60% Creator Share', '40% Ecosystem Infrastructure'],
          targetRoute: 'marketplace'
        },
        {
          id: 'sc-mp-2',
          order: 2,
          startSec: 46,
          endSec: 90,
          title: 'Multi-Currency Settlement',
          narrationText: 'Buyers pay transparently in USD, NGN, GBP, EUR, BTC, ETH, USDT, or BAA credits.',
          visualPrompt: 'Marketplace storefront',
          visualUrl: '/assets/hero/hero_digital_economy.jpg',
          callouts: ['Global Fiat & Crypto Checkout', 'Instant Receipt Ledger'],
          targetRoute: 'general-marketplace'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 46, text: 'Creators retain 60% royalties on published prompt tools and AI tutors.' },
          { startSec: 46, endSec: 90, text: 'Checkout supports USD, NGN, GBP, EUR, BTC, ETH, USDT, and BAA.' }
        ]
      },
      stepByStepWalkthrough: [
        'Open Marketplace or General Market.',
        'Compare verified prompt workflows, tutor embeds, or physical/digital listings.',
        'Select your preferred currency or crypto option inside checkout.'
      ],
      faqs: [
        {
          question: 'How does the 60/40 revenue split work?',
          answer: 'For eligible digital prompts and creator tools, 60% accrues to the verified creator account while 40% funds platform compute, hosting, and academy development.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-baacoin-economy',
      slug: 'baacoin-digital-economy-explained',
      title: 'BaaCoin & The Digital Economy: Utility, Collateral & Transparent Disclosures',
      subtitle: 'Feature F Explained · Wallet, Exchange & Non-Speculative Principles',
      description:
        'A plain-English explanation of BaaCoin inside the BAA ecosystem: tuition collateral mechanics, spendable workshop credits, and explicit non-speculative risk awareness.',
      category: 'monetization',
      tags: ['baacoin', 'wallet', 'exchange', 'compliance', 'utility'],
      featureIds: ['wallet', 'exchange', 'referrals', 'bounties'],
      primaryRoute: 'wallet',
      presenterId: 'pres-kofi-en',
      languageCode: 'en',
      durationSeconds: 98,
      thumbnailUrl: '/assets/hero/hero_digital_economy.jpg',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 98,
      isFeatured: false,
      isRecommended: true,
      status: 'published',
      scriptText:
        'Within Billionaires AI Academy, BaaCoin functions primarily as an ecosystem accounting and tuition-collateral unit—supporting course unlocks, eBook purchases, compute settlements, and creator royalties. Importantly, platform utility credits are designed for real educational and service activity inside the academy, not as guaranteed financial investments.',
      chapters: [
        { id: 'ch-bc-1', title: 'Platform Utility & Tuition Collateral', timestampSec: 0, summary: 'How BAA connects learning milestones to marketplace purchasing power.' },
        { id: 'ch-bc-2', title: 'Multi-Currency Wallet & Exchange', timestampSec: 48, summary: 'Tracking spendable vs locked balances transparently.' },
        { id: 'ch-bc-3', title: 'Risk & Non-Speculative Disclosure', timestampSec: 74, summary: 'Clear boundaries separating utility credits from financial advice.' }
      ],
      scenes: [
        {
          id: 'sc-bc-1',
          order: 1,
          startSec: 0,
          endSec: 48,
          title: 'Ecosystem Utility in Practice',
          narrationText: 'Use spendable BAA inside the academy to purchase eBooks, full Book-to-Video films, or marketplace prompts.',
          visualPrompt: 'Digital economy currency flow',
          visualUrl: '/assets/hero/hero_digital_economy.jpg',
          callouts: ['Tuition Collateral', 'Marketplace Utility'],
          targetRoute: 'wallet'
        },
        {
          id: 'sc-bc-2',
          order: 2,
          startSec: 48,
          endSec: 98,
          title: 'Transparency & Risk Awareness',
          narrationText: 'BAA documentation clearly separates internal utility value from speculative market promises—always participate responsibly.',
          visualPrompt: 'Smart contract governance vault',
          visualUrl: '/assets/classroom/smart_contract_vault.jpg',
          callouts: ['No Guaranteed Returns', 'Transparent Ledger'],
          targetRoute: 'exchange'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 48, text: 'BaaCoin acts as an academy utility and tuition-collateral unit across products.' },
          { startSec: 48, endSec: 98, text: 'Platform credits reflect service utility, not guaranteed investment returns.' }
        ]
      },
      stepByStepWalkthrough: [
        'Inspect your Spendable vs Locked BAA balance inside Wallet.',
        'Spend eligible balances at checkout for eBooks, films, or marketplace tools.',
        'Review risk disclosures inside Governance and Exchange panels.'
      ],
      faqs: [
        {
          question: 'Is BaaCoin a guaranteed passive profit scheme?',
          answer: 'No. BaaCoin operates as an educational ecosystem utility and tuition-collateral unit. There are no guaranteed speculative returns.'
        }
      ],
      riskDisclosure: 'Educational Utility Notice: BaaCoin and ecosystem staking pools represent platform utility mechanics and do not constitute regulated investment advice or guaranteed returns.',
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-ce-colony',
      slug: 'universal-ce-colony-v12-lab',
      title: 'Universal CE ColonyV12 Lab: Repair Workshops as Sandboxed Infrastructure',
      subtitle: 'Feature G · Computer Engineering Data-to-Wealth Ecosystem',
      description:
        'See how physical electronics and computer repair shops turn diagnostic intuition, router telemetry, and refurbished hardware into sandboxed AI infrastructure.',
      category: 'uadc-tech',
      tags: ['ce-colony', 'repair', 'hardware', 'sandboxed', 'telemetry'],
      featureIds: ['ce-colony'],
      primaryRoute: 'ce-colony',
      presenterId: 'pres-amina-ha',
      languageCode: 'en',
      durationSeconds: 102,
      thumbnailUrl: '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 102,
      isFeatured: false,
      isRecommended: true,
      status: 'published',
      scriptText:
        'Universal CE ColonyV12 transforms neighborhood computer repair workshops into autonomous data infrastructure businesses. Monetize diagnostic repair logs, sanitized router telemetry, digitized paper records, refurbished workstations, and private local AI appliances—all running under zero untrusted host execution.',
      chapters: [
        { id: 'ch-ce-1', title: 'Workshop to Infrastructure Hub', timestampSec: 0, summary: 'Upgrading repair centers beyond per-ticket labor.' },
        { id: 'ch-ce-2', title: 'Sandboxed Zero-Trust Execution', timestampSec: 52, summary: 'Protecting client machines while running local AI appliances.' }
      ],
      scenes: [
        {
          id: 'sc-ce-1',
          order: 1,
          startSec: 0,
          endSec: 52,
          title: '6 Revenue Pillars for Hardware Engineers',
          narrationText: 'Digitize invoices, license master repair playbooks, package local private AI boxes, and refurbish certified workstations.',
          visualPrompt: 'CE Colony V12 banner workshop',
          visualUrl: '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png',
          callouts: ['Repair Intuition', 'Local AI Appliances'],
          targetRoute: 'ce-colony'
        },
        {
          id: 'sc-ce-2',
          order: 2,
          startSec: 52,
          endSec: 102,
          title: 'Zero Untrusted Host Execution',
          narrationText: 'Workshop telemetry stays strictly sanitized and container-isolated to protect every customer device.',
          visualPrompt: 'Technician diagnostics workbench',
          visualUrl: '/assets/classroom/kano_campus_lab.jpg',
          callouts: ['100% Sandboxed', 'Paystack 70/30 Ledger'],
          targetRoute: 'ce-colony'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 52, text: 'Transform workshop compute, repair logs, and refurbished hardware into recurring services.' },
          { startSec: 52, endSec: 102, text: 'Every workload runs sandboxed with zero untrusted host execution.' }
        ]
      },
      stepByStepWalkthrough: [
        'Open Universal CE ColonyV12 Lab.',
        'Inspect the 12 Engineering Colonies and local AI appliance recipes.',
        'Enroll a workshop workstation using sandboxed telemetry guidelines.'
      ],
      faqs: [
        {
          question: 'Can a small repair shop start with one workstation?',
          answer: 'Yes. CE ColonyV12 supports phased onboarding from a single local diagnostic workstation or refurbished mini-server.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-m2m-ore',
      slug: 'autonomous-m2m-service-economy',
      title: 'Autonomous M2M Service Economy & Escrow Clearinghouse',
      subtitle: 'Feature G · UA-AIDC Module 6 Machine Swarm Architecture',
      description:
        'Explore how autonomous agents hold verified Machine Digital Passports, negotiate service tasks, lock escrow payments, and settle upon proof.',
      category: 'product-demos',
      tags: ['m2m', 'escrow', 'passports', 'robots', 'swarm'],
      featureIds: ['m2m-ore'],
      primaryRoute: 'm2m-ore',
      presenterId: 'pres-kofi-en',
      languageCode: 'en',
      durationSeconds: 88,
      thumbnailUrl: '/assets/aistudio/m2m_banner_8f6c85ec.png',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 88,
      isFeatured: false,
      isRecommended: false,
      status: 'published',
      scriptText:
        'Inside M2M ORE Protocol V18, registered AI workers and hardware devices hold verified Digital Passports. Service requesters fund programmable escrow contracts that release funds only after cryptographic proof checks confirm completion.',
      chapters: [
        { id: 'ch-m2m-1', title: 'Machine Passports & Mother/Child Bots', timestampSec: 0, summary: 'Verified identity for autonomous service agents.' },
        { id: 'ch-m2m-2', title: 'Escrow Clearinghouse Settlement', timestampSec: 44, summary: 'Automated proof verification before payment release.' }
      ],
      scenes: [
        {
          id: 'sc-m2m-1',
          order: 1,
          startSec: 0,
          endSec: 44,
          title: 'Identity & Capabilities Registry',
          narrationText: 'Every participating agent registers explicit scopes, safety caps, and verified hardware credentials.',
          visualPrompt: 'M2M autonomous swarm banner',
          visualUrl: '/assets/aistudio/m2m_banner_8f6c85ec.png',
          callouts: ['Machine Passports', 'Consent-First'],
          targetRoute: 'm2m-ore'
        },
        {
          id: 'sc-m2m-2',
          order: 2,
          startSec: 44,
          endSec: 88,
          title: 'Escrow Release on Verified Proof',
          narrationText: 'Escrow balances stay locked until task verification hashes clear all policy checks.',
          visualPrompt: 'Smart contract vault',
          visualUrl: '/assets/classroom/smart_contract_vault.jpg',
          callouts: ['Escrow Protection', 'Clearinghouse Audit'],
          targetRoute: 'm2m-ore'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 44, text: 'Verified Machine Digital Passports authenticate agent and hardware services.' },
          { startSec: 44, endSec: 88, text: 'Escrow funds release automatically only after verified task proofs pass audit.' }
        ]
      },
      stepByStepWalkthrough: [
        'Navigate to M2M ORE V18.',
        'Inspect active Machine Passports and Escrow Ledger states.',
        'Simulate a service request contract across registered worker bots.'
      ],
      faqs: [
        {
          question: 'How does M2M escrow protect buyers?',
          answer: 'Funds remain escrowed inside the clearinghouse until verified task proofs satisfy the agreed specification.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-code-vein',
      slug: 'code-vein-v13-nova-protocol',
      title: 'Code Vein V13 & NOVA V16: Sandboxed API Foundries & Living Web Provenance',
      subtitle: 'Feature G · Software Asset Refinery & Origin DNA',
      description:
        'Learn how developers turn APIs and modules inside Code Vein V13 into commercial software assets tracked with NOVA V16 provenance.',
      category: 'feature-walkthroughs',
      tags: ['code-vein', 'nova', 'software-os', 'provenance'],
      featureIds: ['code-vein', 'nova-protocol'],
      primaryRoute: 'code-vein',
      presenterId: 'pres-li-zh',
      languageCode: 'en',
      durationSeconds: 86,
      thumbnailUrl: '/assets/hero/feature_solution_blueprint.jpg',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 86,
      isFeatured: false,
      isRecommended: false,
      status: 'published',
      scriptText:
        'Code Vein V13 serves as a software refinery: test microservice blueprints inside isolated containers, publish APIs to the Code Landlord Marketplace, and protect authorship attribution with NOVA V16 Origin DNA provenance.',
      chapters: [
        { id: 'ch-cv-1', title: '15 Software Colonies & Container Refinery', timestampSec: 0, summary: 'Packaging clean APIs from reusable modules.' },
        { id: 'ch-cv-2', title: 'NOVA V16 Origin DNA Telemetry', timestampSec: 43, summary: 'Tracking provenance and licensing compliance across builds.' }
      ],
      scenes: [
        {
          id: 'sc-cv-1',
          order: 1,
          startSec: 0,
          endSec: 43,
          title: 'Sandboxed API Foundry',
          narrationText: 'Refine raw prototypes into documented software packages inside isolated execution containers.',
          visualPrompt: 'Blueprint foundry workbench',
          visualUrl: '/assets/hero/feature_solution_blueprint.jpg',
          callouts: ['15 Software Colonies', 'Container Isolation'],
          targetRoute: 'code-vein'
        },
        {
          id: 'sc-cv-2',
          order: 2,
          startSec: 43,
          endSec: 86,
          title: 'Living Web Provenance',
          narrationText: 'NOVA V16 verifies module origin metadata so creators receive attribution across derivatives.',
          visualPrompt: 'UADC fiber infrastructure',
          visualUrl: '/assets/explainers/explainer_uadc_compute.jpg',
          callouts: ['Origin DNA Attribution', '70/30 Paystack Settlement'],
          targetRoute: 'nova-protocol'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 43, text: 'Refine APIs safely inside Code Vein V13 containerized colonies.' },
          { startSec: 43, endSec: 86, text: 'Protect licensing and creator royalties via NOVA V16 Origin DNA.' }
        ]
      },
      stepByStepWalkthrough: [
        'Open Code Vein V13 to browse software colony templates.',
        'Connect NOVA V16 provenance metadata before commercial listing.'
      ],
      faqs: [
        {
          question: 'Do developers retain ownership of published Code Vein APIs?',
          answer: 'Yes. Creators configure licensing tiers while earning 70% creator revenue shares on verified subscriptions.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'vid-deal-governance',
      slug: 'global-deal-room-governance',
      title: 'Global Deal Room & PVAIDC Governance: Institutional Capital & Policy Twins',
      subtitle: 'Feature G · Capital Formation & Regulatory Compliance Lab',
      description:
        'Understand how qualified founders connect with venture partners in the Deal Room while testing AI compliance against global legislation in PVAIDC.',
      category: 'interactive',
      tags: ['deal-room', 'governance', 'pvaidc', 'observatory', 'policy'],
      featureIds: ['deal-room', 'governance', 'observatory', 'projects'],
      primaryRoute: 'deal-room',
      presenterId: 'pres-chidi-fr',
      languageCode: 'en',
      durationSeconds: 92,
      thumbnailUrl: '/assets/classroom/kano_campus_lab.jpg',
      accessTier: 'free_explainer',
      isPaid: false,
      priceUsd: 0,
      previewDurationSeconds: 92,
      isFeatured: false,
      isRecommended: false,
      status: 'published',
      scriptText:
        'Capital without governance creates fragile startups. Inside the Global Deal Room, validated ventures present verified execution logs to sponsors, while the PVAIDC Governance Institute compiles regional AI and Web3 regulations into executable constitution rules.',
      chapters: [
        { id: 'ch-dg-1', title: 'Global Deal Room Matching', timestampSec: 0, summary: 'Connecting traction-verified builds with institutional partners.' },
        { id: 'ch-dg-2', title: 'PVAIDC Policy Digital Twins', timestampSec: 46, summary: 'Checking AI agents against international policy frameworks.' }
      ],
      scenes: [
        {
          id: 'sc-dg-1',
          order: 1,
          startSec: 0,
          endSec: 46,
          title: 'Verified Venture Deal Room',
          narrationText: 'Showcase real architecture metrics and sandboxed demos to venture allies cleanly.',
          visualPrompt: 'Executive innovation summit room',
          visualUrl: '/assets/classroom/kano_campus_lab.jpg',
          callouts: ['Institutional Deal Flow', 'Project Finance Track'],
          targetRoute: 'deal-room'
        },
        {
          id: 'sc-dg-2',
          order: 2,
          startSec: 46,
          endSec: 92,
          title: 'Constitutional AI Governance',
          narrationText: 'Audit AI workflows against regional privacy, disclosure, and financial compliance standards.',
          visualPrompt: 'Policy vault schematic',
          visualUrl: '/assets/classroom/smart_contract_vault.jpg',
          callouts: ['Policy Digital Twin', 'Regional Compliance Tracking'],
          targetRoute: 'governance'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 46, text: 'Connect audited ventures with sponsors inside the Global Deal Room.' },
          { startSec: 46, endSec: 92, text: 'Test compliance with PVAIDC Policy Digital Twins across jurisdictions.' }
        ]
      },
      stepByStepWalkthrough: [
        'Inspect active opportunity mandates inside Global Deal Room.',
        'Run a constitutional compliance check inside Governance Institute.'
      ],
      faqs: [
        {
          question: 'Does PVAIDC replace legal counsel?',
          answer: 'No. It provides engineering policy simulations and legislative tracking as structured preparation before formal legal sign-off.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'film-flagship-architect',
      slug: 'film-sovereign-ai-architect',
      title: 'Documentary Film: The Sovereign AI Architect — Full 4-Act Book-to-Video Edition',
      subtitle: 'Paid Feature Film · 20s Free Preview Only Until Purchased',
      description:
        'Cinematic four-act Book-to-Video masterwork adapted from BAA Flagship Monograph #1. Watch a 20-second teaser preview free, then unlock the full edition in USD, NGN, GBP, EUR, BTC, ETH, USDT, or BAA.',
      category: 'ai-presentations',
      tags: ['book-to-video', 'paid-film', 'monograph', 'cinematic'],
      featureIds: ['ebooks', 'explainer-studio'],
      primaryRoute: 'ebooks',
      presenterId: 'pres-amara-en',
      languageCode: 'en',
      durationSeconds: 180,
      thumbnailUrl: '/assets/explainers/explainer_film_preview.jpg',
      accessTier: 'paid_film',
      isPaid: true,
      priceUsd: 29,
      previewDurationSeconds: 20,
      isFeatured: true,
      isRecommended: true,
      status: 'published',
      scriptText:
        'Act One: Beyond Consumer Tools — Why emerging technology ecosystems must own sovereign compute and instructional pipelines. Act Two: Designing Multi-Agent Colonies with strict sandboxing. Act Three: Turning Repair Workshops & Campus Labs into Cloud Suppliers. Act Four: Multi-Currency Digital Commerce and Transparent Provenance.',
      chapters: [
        { id: 'ch-fa-1', title: 'Act I (Preview): The Sovereignty Imperative', timestampSec: 0, summary: 'Free 20-second preview introducing the core thesis.' },
        { id: 'ch-fa-2', title: 'Act II: Multi-Agent Sandboxing & Verification', timestampSec: 45, summary: 'Full Edition: Security boundaries and proof architectures.' },
        { id: 'ch-fa-3', title: 'Act III: Hydro & Solar Edge Economics', timestampSec: 95, summary: 'Full Edition: Regional compute infrastructure blueprints.' },
        { id: 'ch-fa-4', title: 'Act IV: Scaling Global Digital Products', timestampSec: 140, summary: 'Full Edition: Playbooks for export-ready AI tools.' }
      ],
      scenes: [
        {
          id: 'sc-fa-1',
          order: 1,
          startSec: 0,
          endSec: 45,
          title: 'Act I · From Consumer to Infrastructure Builder',
          narrationText: 'Every major technological shift rewards institutions that build capability rather than renting dependency.',
          visualPrompt: 'Dark library theater holographic codex',
          visualUrl: '/assets/explainers/explainer_film_preview.jpg',
          callouts: ['Free 20s Preview Active', 'Full Film Unlock Required After 20s'],
          targetRoute: 'ebooks'
        },
        {
          id: 'sc-fa-2',
          order: 2,
          startSec: 45,
          endSec: 95,
          title: 'Act II · Designing Verifiable Agent Colonies',
          narrationText: 'Autonomous intelligence becomes trustworthy only when verification hashes, thermal limits, and consent gates stay non-negotiable.',
          visualPrompt: 'Compute cluster security racks',
          visualUrl: '/assets/explainers/explainer_uadc_compute.jpg',
          callouts: ['Unlocked Chapter', 'Architecture Blueprint'],
          targetRoute: 'uadc-lab'
        },
        {
          id: 'sc-fa-3',
          order: 3,
          startSec: 95,
          endSec: 140,
          title: 'Act III · Renewable Compute & Workshop Nodes',
          narrationText: 'How distributed campuses and engineering hubs supply real compute capacity cleanly.',
          visualPrompt: 'Kainji hydro turbine engineering',
          visualUrl: '/assets/classroom/kainji_dam_hydro.jpg',
          callouts: ['Hydro PUE 1.08', 'CE Colony Integration'],
          targetRoute: 'ce-colony'
        },
        {
          id: 'sc-fa-4',
          order: 4,
          startSec: 140,
          endSec: 180,
          title: 'Act IV · Exporting Global AI Products',
          narrationText: 'Closing the loop from study to global customer fulfillment inside the Solution Factory.',
          visualPrompt: 'Global Solution Factory lab',
          visualUrl: '/assets/explainers/explainer_solution_factory.jpg',
          callouts: ['Global Distribution', 'Multi-Currency Settlement'],
          targetRoute: 'solution-factory'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 20, text: 'Act I Preview: Why emerging digital economies require sovereign AI infrastructure.' },
          { startSec: 20, endSec: 95, text: 'Full Film: Sandboxed multi-agent orchestration and verified proof systems.' }
        ]
      },
      stepByStepWalkthrough: [
        'Watch the complimentary 20-second theatrical preview.',
        'Click Unlock Full Film to complete checkout via USD, NGN, GBP, EUR, BTC, ETH, USDT, or BAA.',
        'Enjoy immediate full-length playback, chapter jumps, and AI study notes.'
      ],
      faqs: [
        {
          question: 'Why does playback stop at 20 seconds?',
          answer: 'All Book-to-Video feature films and premium monographs operate in Preview-Only mode until purchased.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'film-africa-ai-codex',
      slug: 'film-africa-sovereign-compute-codex',
      title: 'Documentary Film: Africa’s Sovereign Compute Era — Renewable Grids & M2M',
      subtitle: 'Paid Feature Film · 20s Free Preview Only Until Purchased',
      description:
        'Executive documentary tracing hydroelectric AI data nodes, cocoa sensor oracles, and automated machine service escrow across Africa.',
      category: 'ai-presentations',
      tags: ['book-to-video', 'paid-film', 'africa', 'hydro', 'm2m'],
      featureIds: ['ebooks', 'explainer-studio'],
      primaryRoute: 'ebooks',
      presenterId: 'pres-kofi-en',
      languageCode: 'en',
      durationSeconds: 150,
      thumbnailUrl: '/assets/classroom/hydro_gpu_lecture.jpg',
      accessTier: 'paid_film',
      isPaid: true,
      priceUsd: 19,
      previewDurationSeconds: 20,
      isFeatured: false,
      isRecommended: true,
      status: 'published',
      scriptText:
        'From Kainji hydro turbines to cooperative agricultural telemetry, discover how low-carbon regional compute clusters unlock new industrial resilience across Africa.',
      chapters: [
        { id: 'ch-fac-1', title: 'Prologue (Preview): Hydro-Powered Intelligence', timestampSec: 0, summary: 'Free 20-second opening preview.' },
        { id: 'ch-fac-2', title: 'Part II: Rural IoT & Agricultural Oracles', timestampSec: 50, summary: 'Full Edition: Real moisture telemetry case study.' },
        { id: 'ch-fac-3', title: 'Part III: M2M Service Clearinghouse', timestampSec: 100, summary: 'Full Edition: Automated settlement across regional fleets.' }
      ],
      scenes: [
        {
          id: 'sc-fac-1',
          order: 1,
          startSec: 0,
          endSec: 50,
          title: 'Prologue · Renewable Energy Meets AI Compute',
          narrationText: 'Hydroelectric corridors provide baseload clean energy for sovereign regional inference nodes.',
          visualPrompt: 'Hydro GPU engineering classroom',
          visualUrl: '/assets/classroom/hydro_gpu_lecture.jpg',
          callouts: ['Free 20s Preview', 'Unlock Full Documentary ($19)'],
          targetRoute: 'datacenter'
        },
        {
          id: 'sc-fac-2',
          order: 2,
          startSec: 50,
          endSec: 100,
          title: 'Agricultural Telemetry Oracles',
          narrationText: 'IoT grain and cocoa moisture sensors verify export readiness automatically.',
          visualPrompt: 'Cocoa oracle sensor briefing',
          visualUrl: '/assets/classroom/cocoa_oracle_lecture.jpg',
          callouts: ['Full Documentary Chapter', 'Export Quality Proofs'],
          targetRoute: 'solution-factory'
        },
        {
          id: 'sc-fac-3',
          order: 3,
          startSec: 100,
          endSec: 150,
          title: 'Autonomous Machine Escrow Clearinghouse',
          narrationText: 'Regional logistics and device nodes settle micro-contracts without cross-border friction.',
          visualPrompt: 'M2M autonomous logistics banner',
          visualUrl: '/assets/aistudio/m2m_banner_8f6c85ec.png',
          callouts: ['M2M Protocol V18', 'Automated Audit'],
          targetRoute: 'm2m-ore'
        }
      ],
      subtitles: {
        en: [
          { startSec: 0, endSec: 20, text: 'Prologue Preview: Hydroelectric compute hubs across West and East Africa.' },
          { startSec: 20, endSec: 150, text: 'Full Film: Telemetry oracles and automated machine escrow.' }
        ]
      },
      stepByStepWalkthrough: [
        'Watch the 20-second documentary preview.',
        'Complete multi-currency checkout to stream all 3 parts and unlock offline notes.'
      ],
      faqs: [
        {
          question: 'Which currencies are accepted to unlock this film?',
          answer: 'USD, NGN, GBP, EUR, BTC, ETH, USDT, and spendable BAA balances are all supported in checkout.'
        }
      ],
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: false,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    }
  ];

  const playlists: VideoPlaylist[] = [
    {
      id: 'pl-new-members',
      title: 'Start Here · New Member Orientation',
      description: 'Understand the full BAA & ABU ecosystem in under 6 minutes.',
      categoryLabel: 'Beginner Series',
      videoIds: ['vid-baa-intro', 'vid-academy', 'vid-university']
    },
    {
      id: 'pl-compute-engineers',
      title: 'Infrastructure & Edge Compute Builders',
      description: 'Dive into UADC renewable clusters, CE ColonyV12 repair hubs, and Code Vein V13.',
      categoryLabel: 'Infrastructure Labs',
      videoIds: ['vid-uadc', 'vid-ce-colony', 'vid-code-vein']
    },
    {
      id: 'pl-commerce-capital',
      title: 'Solution Factory, Royalties & Institutional Capital',
      description: 'Turn breakthroughs into products, manage BaaCoin utility cleanly, and enter the Deal Room.',
      categoryLabel: 'Economy & Capital',
      videoIds: ['vid-solution-factory', 'vid-marketplace', 'vid-baacoin-economy', 'vid-deal-governance']
    },
    {
      id: 'pl-book-films',
      title: 'Book-to-Video Cinema Editions (Preview Available)',
      description: 'Watch complimentary 20s theatrical previews and unlock full documentary films.',
      categoryLabel: 'Cinema Archive',
      videoIds: ['film-flagship-architect', 'film-africa-ai-codex']
    }
  ];

  const pathways: VideoLearningPathway[] = [
    {
      id: 'pw-new-member',
      slug: 'new-member-journey',
      title: 'New Member Journey',
      subtitle: 'Go from first login to confident navigation across Academy, Library & Marketplaces.',
      audience: 'Students, First-Time Visitors & Cohort Freshmen',
      badgeTitle: 'Verified BAA Orientation Graduate',
      steps: [
        {
          id: 'pw-nm-1',
          title: 'Step 1 · Watch the 2-Min BAA Institutional Tour',
          description: 'See how learning, compute infrastructure, and marketplaces connect.',
          videoId: 'vid-baa-intro',
          targetRoute: 'home',
          requiredWatchPercent: 75
        },
        {
          id: 'pw-nm-2',
          title: 'Step 2 · Master the 100-Course Academy & Smartboard',
          description: 'Learn how multilingual AI tutors and certificates work.',
          videoId: 'vid-academy',
          targetRoute: 'academy',
          requiredWatchPercent: 75
        },
        {
          id: 'pw-nm-3',
          title: 'Step 3 · Understand Ecosystem Utility & Disclosures',
          description: 'Review BaaCoin utility mechanics and responsible participation.',
          videoId: 'vid-baacoin-economy',
          targetRoute: 'wallet',
          requiredWatchPercent: 75
        }
      ]
    },
    {
      id: 'pw-uadc-contributor',
      slug: 'uadc-contributor-journey',
      title: 'UADC Contributor Journey',
      subtitle: 'Configure sandboxed hardware, CE Colony workshops, and M2M service contracts safely.',
      audience: 'Technicians, Node Operators & Systems Engineers',
      badgeTitle: 'Verified Sandboxed Infrastructure Operator',
      steps: [
        {
          id: 'pw-uadc-1',
          title: 'Step 1 · Understand UADC Sandboxed Compute Nodes',
          description: 'Learn thermal caps, charging rules, and WebAssembly isolation.',
          videoId: 'vid-uadc',
          targetRoute: 'uadc-lab',
          requiredWatchPercent: 75
        },
        {
          id: 'pw-uadc-2',
          title: 'Step 2 · Deploy Universal CE ColonyV12 Lab',
          description: 'Transform computer repair shops into zero-trust compute stations.',
          videoId: 'vid-ce-colony',
          targetRoute: 'ce-colony',
          requiredWatchPercent: 75
        },
        {
          id: 'pw-uadc-3',
          title: 'Step 3 · Inspect M2M Passports & Escrow Settlement',
          description: 'Verify how machine contracts protect buyers and providers.',
          videoId: 'vid-m2m-ore',
          targetRoute: 'm2m-ore',
          requiredWatchPercent: 75
        }
      ]
    },
    {
      id: 'pw-solution-factory',
      slug: 'global-solution-factory-journey',
      title: 'Global Solution Factory Journey',
      subtitle: 'Identify urgent regional challenges, build prototypes, and publish commercial assets.',
      audience: 'Founders, Product Teams & AI Builders',
      badgeTitle: 'Certified Solution Factory Architect',
      steps: [
        {
          id: 'pw-sf-1',
          title: 'Step 1 · Discover Regional Demand in 15 Domains',
          description: 'Master problem selection before prototyping.',
          videoId: 'vid-solution-factory',
          targetRoute: 'solution-factory',
          requiredWatchPercent: 75
        },
        {
          id: 'pw-sf-2',
          title: 'Step 2 · Package APIs via Code Vein V13 & NOVA',
          description: 'Harden source modules and track Origin DNA.',
          videoId: 'vid-code-vein',
          targetRoute: 'code-vein',
          requiredWatchPercent: 75
        },
        {
          id: 'pw-sf-3',
          title: 'Step 3 · Commercialize in the 60/40 Marketplace & Deal Room',
          description: 'Launch listings and connect with institutional sponsors.',
          videoId: 'vid-marketplace',
          targetRoute: 'marketplace',
          requiredWatchPercent: 75
        }
      ]
    }
  ];

  const documentationVersions: FeatureDocumentationVersion[] = [
    {
      featureId: 'academy',
      featureName: 'BAA Academy & Live Classroom',
      version: 'v2026.12.1',
      lastVerifiedAt: now,
      approvedSummary: '100 structured AI & Blockchain masterclasses featuring 9-language AI tutors in cultural attire, interactive smartboard zoom controls, and graduation certificates.',
      approvedFacts: ['100 courses available across tracks', '9 spoken tutor languages including Chinese, Yoruba, Hausa, Igbo, Swahili, French, Arabic, Pidgin, English', 'Zoom in/out smartboard viewer']
    },
    {
      featureId: 'uadc-lab',
      featureName: 'Universal Autonomous Data Center (UADC)',
      version: 'v2026.12.1',
      lastVerifiedAt: now,
      approvedSummary: 'Sandboxed edge compute network letting users cap CPU, GPU, battery, and temperature limits across authorized nodes.',
      approvedFacts: ['Strict sandboxed workload isolation', 'No access to private host files', 'Regional hydroelectric and solar clusters']
    },
    {
      featureId: 'solution-factory',
      featureName: 'Global Solution Factory',
      version: 'v2026.12.1',
      lastVerifiedAt: now,
      approvedSummary: '15 priority regional problem domains connected to a 10-stage Solution Foundry and AssetMINT publishing flow.',
      approvedFacts: ['15 industry domains', '13 autonomous research agents', '10 structured prototype verification stages']
    },
    {
      featureId: 'marketplace',
      featureName: 'BAA Marketplace & General Market',
      version: 'v2026.12.1',
      lastVerifiedAt: now,
      approvedSummary: '60/40 creator royalty split on eligible prompt packages & AI tutors; General Market accepts multi-currency fiat and crypto.',
      approvedFacts: ['60% creator royalty split on eligible digital assets', 'Multi-currency settlement (USD, NGN, GBP, EUR, BTC, ETH, USDT, BAA)']
    },
    {
      featureId: 'wallet',
      featureName: 'BaaCoin Wallet & Exchange',
      version: 'v2026.12.1',
      lastVerifiedAt: now,
      approvedSummary: 'Ecosystem accounting and tuition collateral unit for purchasing courses, eBooks, films, and marketplace listings.',
      approvedFacts: ['Utility unit inside BAA ecosystem', 'Spendable vs locked ledger views'],
      complianceNote: 'Must include clear non-speculative disclosure noting utility purpose rather than guaranteed financial returns.'
    },
    {
      featureId: 'ce-colony',
      featureName: 'Universal CE ColonyV12 Lab',
      version: 'v2026.12.1',
      lastVerifiedAt: now,
      approvedSummary: 'Upgrades computer repair shops into sandboxed infrastructure operators with zero untrusted host execution.',
      approvedFacts: ['Zero untrusted host execution', 'Covers repair telemetry, refurbished workstations, OCR digitization, and local AI boxes']
    },
    {
      featureId: 'ebooks',
      featureName: 'BAA Digital Library & Book-to-Video Films',
      version: 'v2026.12.1',
      lastVerifiedAt: now,
      approvedSummary: 'All eBooks and Book-to-Video films require paid checkout to unlock full reading, EPUB/PDF download, and full film playback beyond 20s preview.',
      approvedFacts: ['Paid multi-currency checkout required', 'Book-to-Video films capped at 20s preview until purchased']
    }
  ];

  const knowledgeFindings: VideoKnowledgeAuditFinding[] = [
    {
      id: 'ka-init-1',
      videoId: 'vid-baa-intro',
      videoTitle: 'Welcome to Billionaires AI Academy & Africa Blockchain University',
      featureId: 'academy',
      severity: 'aligned',
      summary: 'Explainer script matches approved Academy v2026.12.1 documentation (100 courses, 9 languages, zoomable smartboard).',
      status: 'resolved',
      auditedAt: now
    },
    {
      id: 'ka-init-2',
      videoId: 'vid-baacoin-economy',
      videoTitle: 'BaaCoin & The Digital Economy: Utility, Collateral & Transparent Disclosures',
      featureId: 'wallet',
      severity: 'aligned',
      summary: 'Includes explicit educational utility notice and non-speculative disclosure matching Wallet compliance requirements.',
      status: 'resolved',
      auditedAt: now
    }
  ];

  const auditLogs: ExplainerAuditLogEntry[] = [
    {
      id: `exp-audit-init-${Date.now()}`,
      timestamp: now,
      actor: 'System Bootstrap',
      action: 'initialized_explainer_intelligence',
      targetId: 'system',
      summary: `Seeded ${videos.length} approved explainers/films, ${presenters.length} AI presenters, ${playlists.length} playlists, and ${pathways.length} guided pathways with zero fabricated telemetry.`
    }
  ];

  return {
    videos,
    presenters,
    playlists,
    pathways,
    documentationVersions,
    generationJobs: [],
    knowledgeFindings,
    questionLogs: [],
    providerUsage: [],
    purchases: [],
    viewerEngagements: {},
    uniqueViewerIdsByVideo: {},
    auditLogs,
    updatedAt: now
  };
}

function loadState(): StoredExplainerState {
  const filePath = getStateFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as StoredExplainerState;
      if (parsed && Array.isArray(parsed.videos) && Array.isArray(parsed.presenters)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[Explainer Studio] Load warning, restoring initial baseline:', err);
  }
  const initial = buildInitialState();
  saveState(initial);
  return initial;
}

function saveState(state: StoredExplainerState): void {
  const filePath = getStateFilePath();
  state.updatedAt = new Date().toISOString();
  if (state.auditLogs.length > 300) state.auditLogs = state.auditLogs.slice(0, 300);
  if (state.questionLogs.length > 250) state.questionLogs = state.questionLogs.slice(0, 250);
  if (state.providerUsage.length > 250) state.providerUsage = state.providerUsage.slice(0, 250);
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function appendAudit(
  state: StoredExplainerState,
  entry: Omit<ExplainerAuditLogEntry, 'id' | 'timestamp'>
): void {
  state.auditLogs.unshift({
    id: `exp-audit-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    timestamp: new Date().toISOString(),
    ...entry
  });
}

function getViewerEngagement(state: StoredExplainerState, viewerId: string): ViewerEngagementState {
  const cleanId = viewerId.trim().slice(0, 80) || 'guest';
  if (!state.viewerEngagements[cleanId]) {
    state.viewerEngagements[cleanId] = {
      bookmarks: [],
      watchHistory: [],
      unlockedItemIds: [],
      completedPathwaySteps: {}
    };
  }
  return state.viewerEngagements[cleanId];
}

function buildPublicPayload(state: StoredExplainerState, viewerId: string): PublicExplainerPayload {
  const published = state.videos.filter((v) => v.status === 'published');
  const renderer = getExternalRendererStatus();
  const engagement = getViewerEngagement(state, viewerId);
  const viewerPurchases = state.purchases.filter((p) => p.viewerId === viewerId);

  const totalPlays = published.reduce((sum, v) => sum + (v.analytics?.plays || 0), 0);
  const totalCompletions = published.reduce((sum, v) => sum + (v.analytics?.completions || 0), 0);

  return {
    videos: published,
    presenters: state.presenters,
    playlists: state.playlists,
    pathways: state.pathways,
    documentationVersions: state.documentationVersions,
    viewerEngagement: engagement,
    purchases: viewerPurchases,
    systemStatus: {
      geminiConfigured: isGeminiConfigured(),
      externalVideoRendererConnected: renderer.connected,
      externalVideoRendererName: renderer.providerName,
      totalPublishedVideos: published.length,
      totalPlays,
      totalCompletions,
      lastUpdatedAt: state.updatedAt
    }
  };
}

function buildAdminPayload(state: StoredExplainerState, viewerId: string): AdminExplainerPayload {
  const pub = buildPublicPayload(state, viewerId);
  return {
    ...pub,
    allVideos: state.videos,
    generationJobs: state.generationJobs,
    knowledgeFindings: state.knowledgeFindings,
    questionLogs: state.questionLogs,
    providerUsage: state.providerUsage,
    auditLogs: state.auditLogs,
    allPurchases: state.purchases
  };
}

function formatSecToTimestamp(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function registerExplainerVideoRoutes(app: Express): void {
  ensureUploadsDir();

  // PUBLIC: Full catalog, presenters, playlists, pathways & viewer purchases/engagement
  app.get('/api/explainer/public', (req: Request, res: Response) => {
    const viewerId = String(req.query.viewerId || 'guest').trim().slice(0, 80) || 'guest';
    const state = loadState();
    res.status(200).json({
      success: true,
      ...buildPublicPayload(state, viewerId)
    });
  });

  // PUBLIC: Feature-specific explainer data for contextual integration blocks
  app.get('/api/explainer/feature/:featureId', (req: Request, res: Response) => {
    const featureId = String(req.params.featureId || '').trim().toLowerCase();
    const state = loadState();
    const published = state.videos.filter((v) => v.status === 'published');
    const matched = published.filter((v) =>
      v.featureIds.some((fid) => fid.toLowerCase() === featureId) ||
      v.primaryRoute.toLowerCase() === featureId
    );
    const introVideo = matched[0] || published.find((v) => v.id === 'vid-baa-intro') || published[0] || null;
    const doc = state.documentationVersions.find((d) => d.featureId.toLowerCase() === featureId) || null;

    res.status(200).json({
      success: true,
      featureId,
      primaryVideo: introVideo,
      videos: matched.length > 0 ? matched : introVideo ? [introVideo] : [],
      documentation: doc
    });
  });

  // PUBLIC: Record authentic playback, completion, replay, bookmark, or pathway step progress
  app.post('/api/explainer/analytics/event', (req: Request, res: Response) => {
    const {
      viewerId = 'guest',
      videoId,
      eventType,
      positionSec = 0,
      watchedDeltaSec = 0,
      segmentLabel,
      pathwayId,
      stepId
    } = req.body as {
      viewerId?: string;
      videoId?: string;
      eventType?: 'play' | 'progress' | 'replay' | 'complete' | 'bookmark' | 'pathway_step';
      positionSec?: number;
      watchedDeltaSec?: number;
      segmentLabel?: string;
      pathwayId?: string;
      stepId?: string;
    };

    if (!eventType || !videoId) {
      return res.status(400).json({ error: 'videoId and eventType are required.' });
    }

    const cleanViewerId = String(viewerId).trim().slice(0, 80) || 'guest';
    const state = loadState();
    const engagement = getViewerEngagement(state, cleanViewerId);
    const video = state.videos.find((v) => v.id === videoId);

    if (!video) {
      return res.status(404).json({ error: 'Explainer video not found.' });
    }

    const nowIso = new Date().toISOString();

    if (eventType === 'play') {
      video.analytics.plays += 1;
      video.analytics.lastViewedAt = nowIso;
      const list = state.uniqueViewerIdsByVideo[video.id] || [];
      if (!list.includes(cleanViewerId)) {
        list.push(cleanViewerId);
        state.uniqueViewerIdsByVideo[video.id] = list;
        video.analytics.uniqueViewers = list.length;
      }
    } else if (eventType === 'progress') {
      const safeDelta = Math.min(30, Math.max(0, Number(watchedDeltaSec) || 0));
      video.analytics.totalWatchSeconds += Math.round(safeDelta);
    } else if (eventType === 'replay') {
      const label = String(segmentLabel || formatSecToTimestamp(positionSec)).slice(0, 48);
      video.analytics.replayedSegments[label] = (video.analytics.replayedSegments[label] || 0) + 1;
    } else if (eventType === 'complete') {
      video.analytics.completions += 1;
      video.analytics.lastViewedAt = nowIso;
    } else if (eventType === 'bookmark') {
      if (engagement.bookmarks.includes(video.id)) {
        engagement.bookmarks = engagement.bookmarks.filter((id) => id !== video.id);
      } else {
        engagement.bookmarks.unshift(video.id);
      }
    } else if (eventType === 'pathway_step' && pathwayId && stepId) {
      const existing = engagement.completedPathwaySteps[pathwayId] || [];
      if (!existing.includes(stepId)) {
        engagement.completedPathwaySteps[pathwayId] = [...existing, stepId];
      }
    }

    // Update watch history
    const histIdx = engagement.watchHistory.findIndex((h) => h.videoId === video.id);
    const pos = Math.max(0, Math.round(Number(positionSec) || 0));
    const completedFlag = eventType === 'complete' || (histIdx >= 0 && engagement.watchHistory[histIdx].completed);
    const nextHist = {
      videoId: video.id,
      lastPositionSec: pos,
      completed: completedFlag,
      updatedAt: nowIso
    };
    if (histIdx >= 0) {
      engagement.watchHistory.splice(histIdx, 1);
    }
    engagement.watchHistory.unshift(nextHist);
    engagement.watchHistory = engagement.watchHistory.slice(0, 40);

    saveState(state);
    res.status(200).json({
      success: true,
      analytics: video.analytics,
      viewerEngagement: engagement
    });
  });

  // PUBLIC: Interactive AI Video Companion Q&A grounded in video script + scenes + official feature docs
  app.post('/api/explainer/companion/ask', async (req: Request, res: Response) => {
    const { videoId, question, currentTimestampSec = 0, languageCode = 'en' } = req.body as {
      videoId?: string;
      question?: string;
      currentTimestampSec?: number;
      languageCode?: string;
    };

    if (!videoId || !question?.trim()) {
      return res.status(400).json({ error: 'videoId and question are required.' });
    }

    const cleanQuestion = question.trim().slice(0, 500);
    const state = loadState();
    const video = state.videos.find((v) => v.id === videoId);
    if (!video) {
      return res.status(404).json({ error: 'Video not found.' });
    }

    const matchingDoc = state.documentationVersions.find((d) =>
      video.featureIds.includes(d.featureId)
    );
    const activeScene =
      video.scenes.find((s) => currentTimestampSec >= s.startSec && currentTimestampSec < s.endSec) ||
      video.scenes[0];

    let answerText = '';
    let suggestedTimestampSec: number | null = activeScene ? activeScene.startSec : 0;
    let answered = true;

    if (isGeminiConfigured()) {
      try {
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
        });

        const contextBlock = `
VIDEO TITLE: ${video.title}
PRESENTER: ${video.presenterId} (Synthetic AI Presenter)
CURRENT PLAYBACK TIMESTAMP: ${formatSecToTimestamp(currentTimestampSec)} (${activeScene?.title || ''})
SCRIPT: ${video.scriptText}
CHAPTERS:
${video.chapters.map((c) => `- ${formatSecToTimestamp(c.timestampSec)} ${c.title}: ${c.summary}`).join('\n')}
SCENES:
${video.scenes.map((s) => `- [${formatSecToTimestamp(s.startSec)}-${formatSecToTimestamp(s.endSec)}] ${s.title}: ${s.narrationText}`).join('\n')}
FAQS:
${video.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n')}
APPROVED FEATURE DOC (${matchingDoc?.version || 'v2026.12.1'}):
${matchingDoc?.approvedSummary || video.description}
${video.riskDisclosure ? `RISK DISCLOSURE: ${video.riskDisclosure}` : ''}`;

        const prompt = `You are the BAA Interactive AI Video Companion answering a learner watching "${video.title}" in language "${languageCode}".
CRITICAL RULES:
- Answer strictly and accurately from the grounded video context below.
- Never invent features, fake prices, or guaranteed financial earnings.
- If the question is completely outside this feature or video scope, politely state that this specific topic is outside the video documentation and suggest where inside BAA they might check.
- Include the single most relevant timestamp (MM:SS) if applicable.
- Keep your explanation crystal-clear, helpful, and structured in 2-4 concise sentences.

GROUNDED CONTEXT:
${contextBlock}

LEARNER QUESTION: "${cleanQuestion}"

Return JSON only: { "answer": string, "relevantTimestampSec": number, "inScope": boolean }`;

        const resp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt
        });

        state.providerUsage.unshift({
          id: `prov-${Date.now()}`,
          provider: 'Google Gemini',
          operation: 'companion_qa',
          model: 'gemini-4-hydrogen',
          status: 'succeeded',
          createdAt: new Date().toISOString(),
          details: `Answered timestamp Q&A for ${video.title}`
        });

        const raw = (resp.text || '').trim();
        const jsonMatch = /\{[\s\S]*\}/.exec(raw);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]) as {
            answer?: string;
            relevantTimestampSec?: number;
            inScope?: boolean;
          };
          answerText = (parsed.answer || '').trim();
          if (typeof parsed.relevantTimestampSec === 'number') {
            suggestedTimestampSec = Math.max(0, Math.min(video.durationSeconds, parsed.relevantTimestampSec));
          }
          if (parsed.inScope === false) {
            answered = false;
          }
        } else {
          answerText = raw;
        }
      } catch (err: any) {
        console.warn('[Companion Q&A Gemini fallback]:', err?.message || err);
      }
    }

    if (!answerText) {
      // Deterministic grounded extraction from video scenes, FAQs, and approved doc
      const qLower = cleanQuestion.toLowerCase();
      const tsMatch = /(\d{1,2}):(\d{2})/.exec(cleanQuestion);
      if (tsMatch) {
        const targetSec = parseInt(tsMatch[1], 10) * 60 + parseInt(tsMatch[2], 10);
        const sceneAtTs =
          video.scenes.find((s) => targetSec >= s.startSec && targetSec <= s.endSec) || activeScene;
        suggestedTimestampSec = sceneAtTs?.startSec ?? 0;
        answerText = `At ${tsMatch[0]}, the presenter covers "${sceneAtTs?.title || video.title}": ${sceneAtTs?.narrationText || video.scriptText}`;
      } else if (qLower.includes('simpler') || qLower.includes('what does this mean')) {
        answerText = `In simple terms: ${video.description} Right now at ${formatSecToTimestamp(currentTimestampSec)}, "${activeScene?.title}" explains: ${activeScene?.narrationText}`;
      } else if (qLower.includes('get started') || qLower.includes('how do i')) {
        answerText = `Recommended steps for ${video.title}: ${video.stepByStepWalkthrough.map((st, idx) => `${idx + 1}. ${st}`).join(' ')}`;
      } else if (qLower.includes('benefit') || qLower.includes('risk') || qLower.includes('safe')) {
        answerText = `${matchingDoc?.approvedSummary || video.description} ${video.riskDisclosure ? `Important disclosure: ${video.riskDisclosure}` : 'All platform tools emphasize transparent user consent and sandboxed boundaries.'}`;
      } else {
        const faqHit = video.faqs.find((f) =>
          f.question.toLowerCase().split(/\s+/).some((w) => w.length > 4 && qLower.includes(w))
        );
        if (faqHit) {
          answerText = faqHit.answer;
        } else {
          const keywords = qLower.replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter((w) => w.length >= 4);
          const corpus = `${video.title} ${video.description} ${video.scriptText} ${matchingDoc?.approvedSummary || ''}`.toLowerCase();
          const hasMatch = keywords.some((kw) => corpus.includes(kw));
          if (hasMatch || keywords.length === 0) {
            answerText = `Based on "${video.title}": ${activeScene?.narrationText || video.scriptText}`;
          } else {
            answered = false;
            answerText = `That specific question isn't covered directly inside the approved script for "${video.title}". I've logged it for the Academy curriculum team, and you can explore the target workspace (${video.primaryRoute}) directly for full module controls.`;
          }
        }
      }
    }

    state.questionLogs.unshift({
      id: `ql-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      videoId: video.id,
      videoTitle: video.title,
      question: cleanQuestion,
      timestampSec: Math.round(currentTimestampSec),
      answered,
      answerExcerpt: answerText.slice(0, 180),
      askedAt: new Date().toISOString()
    });
    saveState(state);

    res.status(200).json({
      success: true,
      answer: answerText,
      suggestedTimestampSec,
      targetRoute: video.primaryRoute,
      answered
    });
  });

  // PUBLIC: AI Companion Study Tools (Summarize Video, Key Terms, Study Notes)
  app.post('/api/explainer/companion/study-tools', async (req: Request, res: Response) => {
    const { videoId, mode = 'summarize' } = req.body as {
      videoId?: string;
      mode?: 'summarize' | 'key_terms' | 'notes';
    };

    const state = loadState();
    const video = state.videos.find((v) => v.id === videoId);
    if (!video) {
      return res.status(404).json({ error: 'Video not found.' });
    }

    if (isGeminiConfigured()) {
      try {
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
        });
        const instruction =
          mode === 'summarize'
            ? 'Write a crisp 3-bullet executive summary strictly grounded in this explainer transcript.'
            : mode === 'key_terms'
              ? 'List 4 to 5 key technical terms from this explainer with 1-sentence plain-English definitions.'
              : 'Produce clean study notes with Chapter Timestamps and Next Action steps from this explainer.';

        const resp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `${instruction}\n\nTITLE: ${video.title}\nSCRIPT: ${video.scriptText}\nCHAPTERS:\n${video.chapters.map((c) => `${formatSecToTimestamp(c.timestampSec)} - ${c.title}: ${c.summary}`).join('\n')}\nWALKTHROUGH:\n${video.stepByStepWalkthrough.join('\n')}`
        });
        const text = (resp.text || '').trim();
        if (text) {
          return res.status(200).json({ success: true, mode, content: text });
        }
      } catch {
        // Fallback deterministically below
      }
    }

    let content = '';
    if (mode === 'summarize') {
      content = [
        `• Core Objective: ${video.description}`,
        `• Key Modules Covered: ${video.chapters.map((c) => c.title).join(', ')}.`,
        `• Actionable Outcome: ${video.stepByStepWalkthrough[0] || 'Apply the workflow directly in the target workspace.'}`
      ].join('\n');
    } else if (mode === 'key_terms') {
      const tagTerms = video.tags.map((t) => `• ${t.toUpperCase()}: Core pillar referenced inside "${video.title}".`);
      content = [
        ...tagTerms.slice(0, 4),
        `• Doc Version (${video.documentationVersion}): Verified reference baseline aligning this explainer with live platform behavior.`
      ].join('\n');
    } else {
      content = [
        `STUDY NOTES · ${video.title}`,
        '',
        ...video.chapters.map((c) => `[${formatSecToTimestamp(c.timestampSec)}] ${c.title} — ${c.summary}`),
        '',
        'PRACTICAL CHECKLIST:',
        ...video.stepByStepWalkthrough.map((s, i) => `${i + 1}. ${s}`)
      ].join('\n');
    }

    res.status(200).json({ success: true, mode, content });
  });

  // PUBLIC: Purchase & Unlock Paid eBooks, Book-to-Video Films & Video Packages (USD, NGN, GBP, EUR, BTC, ETH, USDT, BAA)
  app.get('/api/explainer/purchases', (req: Request, res: Response) => {
    const viewerId = String(req.query.viewerId || 'guest').trim().slice(0, 80) || 'guest';
    const state = loadState();
    const purchases = state.purchases.filter((p) => p.viewerId === viewerId);
    const unlockedItemIds = getViewerEngagement(state, viewerId).unlockedItemIds;
    res.status(200).json({ success: true, purchases, unlockedItemIds });
  });

  app.post('/api/explainer/purchases', async (req: Request, res: Response) => {
    const {
      viewerId = 'guest',
      itemId,
      itemType,
      title,
      currency = 'USD',
      paymentReference
    } = req.body as {
      viewerId?: string;
      itemId?: string;
      itemType?: 'ebook' | 'film' | 'video_package';
      title?: string;
      priceUsd?: number;
      currency?: SupportedCurrency;
      paymentReference?: string;
    };

    if (!itemId || !itemType || !title) {
      return res.status(400).json({ error: 'itemId, itemType, and title are required.' });
    }

    const state = loadState();
    const catalogVideo = state.videos.find((v) => v.id === String(itemId));
    const adminActor = extractVerifiedAdmin(req);

    // Determine authoritative server-side price
    const usdAmount = catalogVideo && catalogVideo.isPaid
      ? Math.max(1, Number(catalogVideo.priceUsd || 19))
      : 19;

    if (catalogVideo && !catalogVideo.isPaid && !adminActor) {
      return res.status(400).json({ error: 'Item is already free to access.' });
    }

    if (!adminActor) {
      const payCheck = await verifyPaystackTransactionServer({
        reference: String(paymentReference || ''),
        expectedAmountUsd: usdAmount,
        purpose: `explainer_${itemType}`,
        targetId: String(itemId)
      });
      if (!payCheck.verified) {
        return res.status(payCheck.httpStatus || 402).json({
          error:
            payCheck.error ||
            'Payment verification failed. Paid media & books require server-verified checkout settlement.'
        });
      }
    }

    const safeCurrency: SupportedCurrency = CURRENCY_PER_USD[currency] ? currency : 'USD';
    const rate = CURRENCY_PER_USD[safeCurrency];
    const paidAmount =
      safeCurrency === 'BTC' || safeCurrency === 'ETH'
        ? Number((usdAmount * rate).toFixed(6))
        : Number((usdAmount * rate).toFixed(2));

    const cleanViewer = String(viewerId).trim().slice(0, 80) || 'guest';
    const engagement = getViewerEngagement(state, cleanViewer);

    const receipt: PurchaseReceipt = {
      id: `rcpt-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      viewerId: cleanViewer,
      itemId: String(itemId),
      itemType,
      title: String(catalogVideo?.title || title).slice(0, 140),
      currency: safeCurrency,
      amountPaid: paidAmount,
      usdEquivalent: usdAmount,
      txReference: String(paymentReference || `ADMIN-${Date.now().toString(36).toUpperCase()}`),
      status: 'settled',
      createdAt: new Date().toISOString()
    };

    state.purchases.unshift(receipt);
    if (!engagement.unlockedItemIds.includes(String(itemId))) {
      engagement.unlockedItemIds.push(String(itemId));
    }
    appendAudit(state, {
      actor: adminActor ? adminActor.sub : cleanViewer,
      action: 'completed_checkout_purchase',
      targetId: String(itemId),
      summary: `Unlocked ${itemType} "${receipt.title}" for ${receipt.amountPaid} ${safeCurrency} ($${usdAmount} USD).`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      receipt,
      unlockedItemIds: engagement.unlockedItemIds
    });
  });

  // =========================================================================
  // OWNER ADMIN ENDPOINTS (Shared Bearer Auth via adminAuthHelper)
  // =========================================================================

  app.get('/api/explainer/admin/state', requireAdminAuth, (req: Request, res: Response) => {
    const viewerId = String(req.query.viewerId || 'admin').trim().slice(0, 80);
    const state = loadState();
    res.status(200).json({
      success: true,
      ...buildAdminPayload(state, viewerId)
    });
  });

  // ADMIN UPLOAD: Video (MP4 / WebM), Audio (WAV / MP3), or Thumbnail (PNG / JPEG / WebP) verified via magic bytes
  app.post('/api/explainer/admin/upload', requireAdminAuth, (req: Request, res: Response) => {
    const { dataUrl, kind = 'image' } = req.body as {
      dataUrl?: unknown;
      kind?: 'image' | 'video' | 'audio';
    };

    if (typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'Base64 dataUrl is required.' });
    }

    const match = /^data:(image\/(png|jpeg|jpg|webp)|video\/(mp4|webm)|audio\/(wav|mpeg|mp3));base64,([A-Za-z0-9+/=]+)$/i.exec(
      dataUrl.trim()
    );
    if (!match) {
      return res.status(400).json({
        error: 'Unsupported media type. Permitted: PNG, JPEG, WebP, MP4, WebM, WAV, or MP3.'
      });
    }

    const mime = match[1].toLowerCase();
    const buffer = Buffer.from(match[5], 'base64');
    const maxBytes = kind === 'video' ? 24 * 1024 * 1024 : 8 * 1024 * 1024;
    if (buffer.length === 0 || buffer.length > maxBytes) {
      return res.status(400).json({
        error: `Media size exceeds limit (${Math.round(maxBytes / (1024 * 1024))} MB max).`
      });
    }

    let ext: string | null = null;
    if (mime.startsWith('image/')) {
      if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
        ext = 'png';
      } else if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        ext = 'jpg';
      } else if (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      ) {
        ext = 'webp';
      }
    } else if (mime.startsWith('video/')) {
      if (buffer.length >= 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
        ext = 'mp4';
      } else if (buffer.length >= 4 && buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
        ext = 'webm';
      }
    } else if (mime.startsWith('audio/')) {
      if (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WAVE'
      ) {
        ext = 'wav';
      } else if (
        (buffer.length >= 3 && buffer.subarray(0, 3).toString('ascii') === 'ID3') ||
        (buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)
      ) {
        ext = 'mp3';
      }
    }

    if (!ext) {
      return res.status(400).json({ error: 'Uploaded binary signature failed media validation.' });
    }

    ensureUploadsDir();
    const safeFilename = `baa-explainer-${Date.now()}-${crypto.randomBytes(5).toString('hex')}.${ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, safeFilename);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload destination.' });
    }
    fs.writeFileSync(resolvedTarget, buffer);

    const state = loadState();
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'uploaded_explainer_media',
      targetId: safeFilename,
      summary: `Uploaded verified ${ext.toUpperCase()} asset (${Math.round(buffer.length / 1024)} KB).`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      url: `/assets/uploads/${safeFilename}`,
      ext
    });
  });

  // ADMIN CRUD: Create Video
  app.post('/api/explainer/admin/videos', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body as Partial<ExplainerVideo>;
    if (!body.title?.trim() || !body.scriptText?.trim()) {
      return res.status(400).json({ error: 'Video title and explainer script are required.' });
    }

    const thumbnailUrl = sanitizeAssetOrExternalUrl(body.thumbnailUrl, true) || '/assets/explainers/explainer_baa_intro.jpg';
    const videoUrl = body.videoUrl ? sanitizeAssetOrExternalUrl(body.videoUrl, true) || undefined : undefined;
    const audioUrl = body.audioUrl ? sanitizeAssetOrExternalUrl(body.audioUrl, true) || undefined : undefined;

    const state = loadState();
    const now = new Date().toISOString();
    const accessTier: VideoAccessTier =
      body.accessTier === 'paid_film' || body.accessTier === 'paid_package' ? body.accessTier : 'free_explainer';
    const isPaid = accessTier !== 'free_explainer';

    const newVideo: ExplainerVideo = {
      id: `vid-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      slug: body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60),
      title: body.title.trim().slice(0, 140),
      subtitle: (body.subtitle || 'Platform Walkthrough').trim().slice(0, 160),
      description: (body.description || body.scriptText).trim().slice(0, 420),
      category: (body.category as ExplainerCategoryId) || 'feature-walkthroughs',
      tags: Array.isArray(body.tags) ? body.tags.slice(0, 8) : ['explainer'],
      featureIds: Array.isArray(body.featureIds) && body.featureIds.length > 0 ? body.featureIds : ['academy'],
      primaryRoute: (body.primaryRoute || 'academy').trim(),
      presenterId: body.presenterId || state.presenters[0]?.id || 'pres-amara-en',
      languageCode: (body.languageCode as VideoLanguageCode) || 'en',
      durationSeconds: Math.max(20, Number(body.durationSeconds) || 90),
      thumbnailUrl,
      videoUrl,
      audioUrl,
      accessTier,
      isPaid,
      priceUsd: isPaid ? Math.max(1, Number(body.priceUsd) || 19) : 0,
      previewDurationSeconds: isPaid ? Math.min(30, Math.max(10, Number(body.previewDurationSeconds) || 20)) : Math.max(20, Number(body.durationSeconds) || 90),
      isFeatured: Boolean(body.isFeatured),
      isRecommended: body.isRecommended !== false,
      status: body.status === 'published' ? 'published' : 'pending_approval',
      scriptText: body.scriptText.trim(),
      chapters: Array.isArray(body.chapters) && body.chapters.length > 0
        ? body.chapters
        : [{ id: 'ch-1', title: 'Introduction', timestampSec: 0, summary: body.subtitle || body.title.trim() }],
      scenes: Array.isArray(body.scenes) && body.scenes.length > 0
        ? body.scenes
        : [
            {
              id: 'sc-1',
              order: 1,
              startSec: 0,
              endSec: Math.max(20, Number(body.durationSeconds) || 90),
              title: body.title.trim(),
              narrationText: body.scriptText.trim(),
              visualPrompt: body.title.trim(),
              visualUrl: thumbnailUrl,
              callouts: ['Admin Published'],
              targetRoute: body.primaryRoute || 'academy'
            }
          ],
      subtitles: body.subtitles || { en: [{ startSec: 0, endSec: 60, text: body.scriptText.trim().slice(0, 180) }] },
      stepByStepWalkthrough: Array.isArray(body.stepByStepWalkthrough) && body.stepByStepWalkthrough.length > 0
        ? body.stepByStepWalkthrough
        : ['Watch this overview', 'Navigate to the target feature workspace'],
      faqs: Array.isArray(body.faqs) ? body.faqs : [],
      riskDisclosure: body.riskDisclosure,
      documentationVersion: 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: Boolean(body.aiGenerated),
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: now,
      publishedAt: body.status === 'published' ? now : undefined
    };

    state.videos.unshift(newVideo);
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'created_explainer_video',
      targetId: newVideo.id,
      summary: `Created explainer "${newVideo.title.slice(0, 64)}" (${newVideo.status}).`
    });
    saveState(state);

    res.status(201).json({
      success: true,
      video: newVideo,
      ...buildAdminPayload(state, 'admin')
    });
  });

  // ADMIN CRUD: Update Video (pushes version snapshot when script or scenes change)
  app.put('/api/explainer/admin/videos/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const body = req.body as Partial<ExplainerVideo>;
    const state = loadState();
    const idx = state.videos.findIndex((v) => v.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Video not found.' });
    }

    const current = state.videos[idx];
    const now = new Date().toISOString();
    const scriptChanged = Boolean(body.scriptText && body.scriptText.trim() !== current.scriptText);
    const nextVersions = [...(current.versions || [])];
    if (scriptChanged) {
      nextVersions.unshift({
        version: current.version,
        savedAt: now,
        savedBy: (req as Request & { adminActor?: string }).adminActor || 'Owner',
        summary: 'Saved prior script version prior to admin update',
        scriptText: current.scriptText,
        scenes: current.scenes
      });
    }

    const accessTier: VideoAccessTier =
      body.accessTier === 'paid_film' || body.accessTier === 'paid_package' || body.accessTier === 'free_explainer'
        ? body.accessTier
        : current.accessTier;
    const isPaid = accessTier !== 'free_explainer';

    const updated: ExplainerVideo = {
      ...current,
      title: body.title?.trim() ? body.title.trim().slice(0, 140) : current.title,
      subtitle: body.subtitle !== undefined ? body.subtitle.trim().slice(0, 160) : current.subtitle,
      description: body.description !== undefined ? body.description.trim().slice(0, 420) : current.description,
      category: (body.category as ExplainerCategoryId) || current.category,
      featureIds: Array.isArray(body.featureIds) && body.featureIds.length > 0 ? body.featureIds : current.featureIds,
      primaryRoute: body.primaryRoute ? body.primaryRoute.trim() : current.primaryRoute,
      presenterId: body.presenterId || current.presenterId,
      languageCode: (body.languageCode as VideoLanguageCode) || current.languageCode,
      thumbnailUrl: body.thumbnailUrl
        ? sanitizeAssetOrExternalUrl(body.thumbnailUrl, true) || current.thumbnailUrl
        : current.thumbnailUrl,
      videoUrl: body.videoUrl !== undefined
        ? body.videoUrl ? sanitizeAssetOrExternalUrl(body.videoUrl, true) || undefined : undefined
        : current.videoUrl,
      audioUrl: body.audioUrl !== undefined
        ? body.audioUrl ? sanitizeAssetOrExternalUrl(body.audioUrl, true) || undefined : undefined
        : current.audioUrl,
      accessTier,
      isPaid,
      priceUsd: isPaid ? Math.max(1, Number(body.priceUsd ?? current.priceUsd) || 19) : 0,
      previewDurationSeconds: isPaid ? 20 : current.durationSeconds,
      isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : current.isFeatured,
      status: body.status || current.status,
      scriptText: body.scriptText ? body.scriptText.trim() : current.scriptText,
      stepByStepWalkthrough: Array.isArray(body.stepByStepWalkthrough) ? body.stepByStepWalkthrough : current.stepByStepWalkthrough,
      riskDisclosure: body.riskDisclosure !== undefined ? body.riskDisclosure : current.riskDisclosure,
      version: scriptChanged ? current.version + 1 : current.version,
      versions: nextVersions.slice(0, 10),
      updatedAt: now,
      publishedAt: (body.status || current.status) === 'published' ? current.publishedAt || now : current.publishedAt
    };

    state.videos[idx] = updated;
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'updated_explainer_video',
      targetId: id,
      summary: `Updated explainer "${updated.title.slice(0, 64)}" (status: ${updated.status}).`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      video: updated,
      ...buildAdminPayload(state, 'admin')
    });
  });

  // ADMIN APPROVAL QUEUE: Approve & Publish, Reject, or Rollback Version
  app.post('/api/explainer/admin/videos/:id/decision', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const { decision, rollbackVersion } = req.body as {
      decision: 'approve_publish' | 'reject' | 'rollback';
      rollbackVersion?: number;
    };
    const state = loadState();
    const video = state.videos.find((v) => v.id === id);
    if (!video) {
      return res.status(404).json({ error: 'Video not found.' });
    }
    const now = new Date().toISOString();

    if (decision === 'approve_publish') {
      video.status = 'published';
      video.publishedAt = now;
      video.updatedAt = now;
    } else if (decision === 'reject') {
      video.status = 'rejected';
      video.updatedAt = now;
    } else if (decision === 'rollback') {
      const snap = video.versions.find((s) => s.version === rollbackVersion) || video.versions[0];
      if (!snap) {
        return res.status(400).json({ error: 'No earlier version snapshot available for rollback.' });
      }
      video.scriptText = snap.scriptText;
      video.scenes = snap.scenes;
      video.version += 1;
      video.updatedAt = now;
    }

    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: `video_${decision}`,
      targetId: id,
      summary: `Admin executed ${decision} on "${video.title.slice(0, 64)}".`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      ...buildAdminPayload(state, 'admin')
    });
  });

  app.delete('/api/explainer/admin/videos/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const state = loadState();
    const target = state.videos.find((v) => v.id === id);
    if (!target) {
      return res.status(404).json({ error: 'Video not found.' });
    }
    state.videos = state.videos.filter((v) => v.id !== id);
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'deleted_explainer_video',
      targetId: id,
      summary: `Removed explainer "${target.title.slice(0, 64)}".`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      ...buildAdminPayload(state, 'admin')
    });
  });

  // ADMIN AI VIDEO CREATION ENGINE: Generates Script, Storyboard Scenes, Chapters, Subtitles + Real WAV Audio via Gemini TTS
  app.post('/api/explainer/admin/generate', requireAdminAuth, async (req: Request, res: Response) => {
    const {
      topic,
      targetFeatureId = 'academy',
      category = 'feature-walkthroughs',
      presenterId = 'pres-amara-en',
      languageCode = 'en',
      accessTier = 'free_explainer',
      priceUsd = 0,
      generateVoiceoverAudio = true
    } = req.body as {
      topic?: string;
      targetFeatureId?: string;
      category?: ExplainerCategoryId;
      presenterId?: string;
      languageCode?: VideoLanguageCode;
      accessTier?: VideoAccessTier;
      priceUsd?: number;
      generateVoiceoverAudio?: boolean;
    };

    if (!topic?.trim()) {
      return res.status(400).json({ error: 'A topic or feature description is required.' });
    }

    const state = loadState();
    const now = new Date().toISOString();
    const jobId = `job-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const renderer = getExternalRendererStatus();

    const job: VideoGenerationJob = {
      id: jobId,
      topic: topic.trim().slice(0, 140),
      targetFeatureId,
      category,
      presenterId,
      languageCode,
      accessTier,
      priceUsd: accessTier === 'free_explainer' ? 0 : Math.max(1, Number(priceUsd) || 19),
      status: 'processing',
      videoRenderStatus: 'not_configured',
      providerUsed: isGeminiConfigured() ? 'Gemini 4 Hydrogen + Gemini 3.8 Flash Lite TTS' : 'Structured Script Assembler',
      createdAt: now,
      updatedAt: now
    };
    state.generationJobs.unshift(job);
    saveState(state);

    const presenter = state.presenters.find((p) => p.id === presenterId) || state.presenters[0];
    const matchingDoc = state.documentationVersions.find((d) => d.featureId === targetFeatureId);

    let title = `${topic.trim()} Explained`;
    let subtitle = `AI Presenter Walkthrough · ${presenter?.languageLabel || 'English'}`;
    let description = `Comprehensive walkthrough of ${topic.trim()} connected with ${targetFeatureId}.`;
    let scriptText = '';
    let scenes: ExplainerVideo['scenes'] = [];
    let chapters: ExplainerVideo['chapters'] = [];
    let walkthrough: string[] = [];
    let faqs: ExplainerVideo['faqs'] = [];
    let audioUrl: string | undefined;

    if (isGeminiConfigured()) {
      try {
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
        });

        const prompt = `You are designing a crystal-clear, honest educational explainer video for Billionaires AI Academy (BAA).
TOPIC: "${topic.trim()}"
TARGET PLATFORM FEATURE: ${targetFeatureId} (${matchingDoc?.approvedSummary || 'BAA ecosystem module'})
LANGUAGE: ${presenter?.languageLabel || languageCode}
SAFETY & ACCURACY RULES:
- Never fabricate statistics or promise guaranteed financial profit.
- Keep narration crisp, actionable, and natural to read aloud (approx 90 seconds across 3 scenes).
- Write in "${presenter?.languageLabel || languageCode}".

Return ONLY valid JSON:
{
  "title": "concise title",
  "subtitle": "short subtitle",
  "description": "1-2 sentence overview",
  "scriptText": "complete 3-scene narration script",
  "scenes": [
    { "order": 1, "startSec": 0, "endSec": 30, "title": "...", "narrationText": "...", "callouts": ["point 1", "point 2"] },
    { "order": 2, "startSec": 30, "endSec": 60, "title": "...", "narrationText": "...", "callouts": ["point 1", "point 2"] },
    { "order": 3, "startSec": 60, "endSec": 90, "title": "...", "narrationText": "...", "callouts": ["point 1", "point 2"] }
  ],
  "stepByStepWalkthrough": ["step 1", "step 2", "step 3"],
  "faqs": [{ "question": "...", "answer": "..." }]
}`;

        const resp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt
        });

        state.providerUsage.unshift({
          id: `prov-${Date.now()}-script`,
          provider: 'Google Gemini',
          operation: 'script_and_storyboard',
          model: 'gemini-4-hydrogen',
          status: 'succeeded',
          createdAt: new Date().toISOString(),
          details: `Generated storyboard & chapters for "${topic.trim()}"`
        });

        const matchJson = /\{[\s\S]*\}/.exec((resp.text || '').trim());
        if (matchJson) {
          const parsed = JSON.parse(matchJson[0]);
          title = String(parsed.title || title).slice(0, 140);
          subtitle = String(parsed.subtitle || subtitle).slice(0, 160);
          description = String(parsed.description || description).slice(0, 420);
          scriptText = String(parsed.scriptText || '').trim();
          const defaultThumbs = [
            '/assets/explainers/explainer_baa_intro.jpg',
            '/assets/explainers/explainer_uadc_compute.jpg',
            '/assets/explainers/explainer_solution_factory.jpg'
          ];
          if (Array.isArray(parsed.scenes)) {
            scenes = parsed.scenes.map((sc: any, idx: number) => ({
              id: `gen-sc-${idx + 1}`,
              order: idx + 1,
              startSec: Number(sc.startSec ?? idx * 30),
              endSec: Number(sc.endSec ?? (idx + 1) * 30),
              title: String(sc.title || `Chapter ${idx + 1}`),
              narrationText: String(sc.narrationText || ''),
              visualPrompt: String(sc.title || topic),
              visualUrl: defaultThumbs[idx % defaultThumbs.length],
              callouts: Array.isArray(sc.callouts) ? sc.callouts.slice(0, 3).map(String) : ['BAA Verified'],
              targetRoute: targetFeatureId
            }));
          }
          walkthrough = Array.isArray(parsed.stepByStepWalkthrough) ? parsed.stepByStepWalkthrough.map(String) : [];
          faqs = Array.isArray(parsed.faqs)
            ? parsed.faqs.map((f: any) => ({ question: String(f.question || ''), answer: String(f.answer || '') }))
            : [];
        }
      } catch (err: any) {
        state.providerUsage.unshift({
          id: `prov-${Date.now()}-err`,
          provider: 'Google Gemini',
          operation: 'script_and_storyboard',
          model: 'gemini-4-hydrogen',
          status: 'failed',
          createdAt: new Date().toISOString(),
          details: err?.message || 'Gemini generation error'
        });
      }
    }

    if (!scriptText) {
      scriptText = `Welcome to this walkthrough on ${topic.trim()}. Inside ${targetFeatureId}, members follow clear step-by-step workflows designed to support real execution and transparent verification.`;
      scenes = [
        {
          id: 'gen-sc-1',
          order: 1,
          startSec: 0,
          endSec: 30,
          title: `Introduction · ${topic.trim()}`,
          narrationText: `Welcome to ${topic.trim()}, part of BAA's ${targetFeatureId} module.`,
          visualPrompt: topic.trim(),
          visualUrl: '/assets/explainers/explainer_baa_intro.jpg',
          callouts: ['Structured Guide', 'Verified Baseline'],
          targetRoute: targetFeatureId
        },
        {
          id: 'gen-sc-2',
          order: 2,
          startSec: 30,
          endSec: 60,
          title: 'Core Workflow & Safeguards',
          narrationText: matchingDoc?.approvedSummary || 'Follow transparent platform controls and sandbox boundaries.',
          visualPrompt: topic.trim(),
          visualUrl: '/assets/explainers/explainer_solution_factory.jpg',
          callouts: ['Clear Steps', 'Human Approval'],
          targetRoute: targetFeatureId
        }
      ];
      walkthrough = [
        `Open ${targetFeatureId} workspace from Hubs`,
        'Review approved controls and execute the primary workflow',
        'Ask the AI Companion if you need clarification on any step'
      ];
    }

    chapters = scenes.map((sc, idx) => ({
      id: `gen-ch-${idx + 1}`,
      title: sc.title,
      timestampSec: sc.startSec,
      summary: sc.narrationText.slice(0, 120)
    }));

    // Optional real WAV narration generation via Gemini 3.8 Flash Lite TTS (v1beta)
    if (generateVoiceoverAudio && isGeminiConfigured()) {
      try {
        const ttsAi = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          apiVersion: 'v1beta',
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
        });
        const ttsResp = await ttsAi.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: scriptText.slice(0, 900),
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: presenter?.voiceName || 'Kore' }
              }
            }
          }
        });
        const b64Audio = ttsResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (b64Audio) {
          ensureUploadsDir();
          const wavName = `baa-voiceover-${Date.now()}.wav`;
          fs.writeFileSync(path.resolve(UPLOADS_DIR, wavName), Buffer.from(b64Audio, 'base64'));
          audioUrl = `/assets/uploads/${wavName}`;
          state.providerUsage.unshift({
            id: `prov-${Date.now()}-tts`,
            provider: 'Google Gemini TTS',
            operation: 'wav_voiceover',
            model: 'gemini-3.8-flash-lite-tts',
            status: 'succeeded',
            createdAt: new Date().toISOString(),
            details: `Synthesized real WAV narration (${presenter?.voiceName || 'Kore'})`
          });
        }
      } catch (err: any) {
        state.providerUsage.unshift({
          id: `prov-${Date.now()}-tts-err`,
          provider: 'Google Gemini TTS',
          operation: 'wav_voiceover',
          model: 'gemini-3.8-flash-lite-tts',
          status: 'failed',
          createdAt: new Date().toISOString(),
          details: err?.message || 'TTS synthesis unavailable'
        });
      }
    }

    const totalSec = scenes.length > 0 ? scenes[scenes.length - 1].endSec : 60;
    const isPaid = accessTier !== 'free_explainer';
    const createdVideo: ExplainerVideo = {
      id: `vid-ai-${Date.now()}`,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60),
      title,
      subtitle,
      description,
      category,
      tags: ['ai-draft', targetFeatureId, languageCode],
      featureIds: [targetFeatureId],
      primaryRoute: targetFeatureId,
      presenterId: presenter?.id || 'pres-amara-en',
      languageCode,
      durationSeconds: Math.max(30, totalSec),
      thumbnailUrl: scenes[0]?.visualUrl || '/assets/explainers/explainer_baa_intro.jpg',
      audioUrl,
      accessTier,
      isPaid,
      priceUsd: isPaid ? Math.max(1, Number(priceUsd) || 19) : 0,
      previewDurationSeconds: isPaid ? 20 : Math.max(30, totalSec),
      isFeatured: false,
      isRecommended: false,
      status: 'pending_approval', // MANDATORY admin review before going live!
      scriptText,
      chapters,
      scenes,
      subtitles: {
        [languageCode]: scenes.map((sc) => ({
          startSec: sc.startSec,
          endSec: sc.endSec,
          text: sc.narrationText
        }))
      },
      stepByStepWalkthrough: walkthrough,
      faqs,
      documentationVersion: matchingDoc?.version || 'v2026.12.1',
      version: 1,
      versions: [],
      aiGenerated: true,
      analytics: emptyAnalytics(),
      createdAt: now,
      updatedAt: new Date().toISOString()
    };

    state.videos.unshift(createdVideo);
    job.status = 'completed';
    job.videoRenderStatus = renderer.connected ? 'mp4_rendered' : audioUrl ? 'storyboard_wav_ready' : 'not_configured';
    job.resultVideoId = createdVideo.id;
    job.updatedAt = new Date().toISOString();

    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'ai_generated_explainer_draft',
      targetId: createdVideo.id,
      summary: `AI Engine drafted "${title}" into pending_approval queue (${audioUrl ? 'WAV + Storyboard ready' : 'Storyboard ready'}; external MP4 renderer: ${renderer.connected ? 'connected' : 'not configured'}).`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      job,
      draftVideo: createdVideo,
      ...buildAdminPayload(state, 'admin')
    });
  });

  // ADMIN AI VIDEO KNOWLEDGE AGENT: Audits video transcripts against approved documentation_versions
  app.post('/api/explainer/admin/knowledge-agent/audit', requireAdminAuth, async (req: Request, res: Response) => {
    const state = loadState();
    const now = new Date().toISOString();
    const newFindings: VideoKnowledgeAuditFinding[] = [];

    for (const video of state.videos.filter((v) => v.status === 'published' || v.status === 'pending_approval')) {
      const doc = state.documentationVersions.find((d) => video.featureIds.includes(d.featureId));
      if (!doc) continue;

      let severity: 'aligned' | 'needs_review' | 'outdated' = 'aligned';
      let summary = `Script aligns with ${doc.featureName} (${doc.version}).`;
      let proposedPatch: string | undefined;

      // Compliance check for wallet / BaaCoin videos
      if (doc.featureId === 'wallet' && !video.riskDisclosure && !video.scriptText.toLowerCase().includes('not as guaranteed')) {
        severity = 'needs_review';
        summary = 'Wallet/BaaCoin video is missing explicit non-speculative educational utility risk disclosure.';
        proposedPatch = `${video.scriptText}\n\nNote: Ecosystem utility credits support educational services and carry no guaranteed speculative returns.`;
      } else if (video.documentationVersion !== doc.version) {
        severity = 'outdated';
        summary = `Video references doc ${video.documentationVersion}, behind approved baseline ${doc.version}.`;
        proposedPatch = `${video.scriptText}\n\nUpdated Reference (${doc.version}): ${doc.approvedSummary}`;
      } else if (isGeminiConfigured() && video.id === 'vid-baa-intro') {
        try {
          const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
          });
          const check = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: `Compare this explainer script against approved facts.\nFACTS: ${doc.approvedFacts.join('; ')}\nSCRIPT: ${video.scriptText}\nRespond JSON: {"aligned": boolean, "note": string}`
          });
          const m = /\{[\s\S]*\}/.exec((check.text || '').trim());
          if (m) {
            const parsed = JSON.parse(m[0]);
            if (parsed.aligned === false) {
              severity = 'needs_review';
              summary = String(parsed.note || summary);
            }
          }
        } catch {
          // Keep deterministic alignment verdict cleanly
        }
      }

      newFindings.push({
        id: `ka-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        videoId: video.id,
        videoTitle: video.title,
        featureId: doc.featureId,
        severity,
        summary,
        proposedScriptPatch: proposedPatch,
        status: severity === 'aligned' ? 'resolved' : 'pending_review',
        auditedAt: now
      });
    }

    state.knowledgeFindings = [...newFindings, ...state.knowledgeFindings].slice(0, 60);
    appendAudit(state, {
      actor: 'AI Video Knowledge Agent',
      action: 'ran_knowledge_consistency_audit',
      targetId: 'knowledge_agent',
      summary: `Audited ${newFindings.length} explainer records against approved documentation versions; ${newFindings.filter((f) => f.status === 'pending_review').length} queued for human admin review.`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      auditedCount: newFindings.length,
      ...buildAdminPayload(state, 'admin')
    });
  });

  // ADMIN KNOWLEDGE FINDING ACTION: Apply draft patch to pending_approval OR dismiss (never silently alters published without confirmation)
  app.post('/api/explainer/admin/knowledge-agent/findings/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const { action } = req.body as { action: 'apply_draft' | 'dismiss' };
    const state = loadState();
    const finding = state.knowledgeFindings.find((f) => f.id === id);
    if (!finding) {
      return res.status(404).json({ error: 'Audit finding not found.' });
    }

    if (action === 'apply_draft' && finding.proposedScriptPatch) {
      const video = state.videos.find((v) => v.id === finding.videoId);
      if (video) {
        video.versions.unshift({
          version: video.version,
          savedAt: new Date().toISOString(),
          savedBy: 'AI Knowledge Agent Draft',
          summary: 'Archived prior script before applying Knowledge Agent draft',
          scriptText: video.scriptText,
          scenes: video.scenes
        });
        video.scriptText = finding.proposedScriptPatch;
        video.version += 1;
        video.status = 'pending_approval';
        video.updatedAt = new Date().toISOString();
      }
      finding.status = 'resolved';
    } else {
      finding.status = 'dismissed';
    }

    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: `knowledge_finding_${action}`,
      targetId: id,
      summary: `Admin marked finding on "${finding.videoTitle.slice(0, 48)}" as ${finding.status}.`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      ...buildAdminPayload(state, 'admin')
    });
  });
}
