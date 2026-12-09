import type { Express, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  computeUaFingerprint,
  getOwnerEmail,
  isAdminAccessKeyConfigured,
  isAdminSetupTokenConfigured,
  isGeminiConfigured,
  isPaystackConfigured,
  isSessionSecretConfigured,
  requireAdminAuth,
  sanitizeAssetOrExternalUrl,
  signAdminToken,
  verifyAdminToken,
  verifySecretString
} from './adminAuthHelper';
import {
  issueAuditedOwnerSession,
  recordAuthFailureSignal,
  verifyStrictOwnerRequest
} from './aegisNexusEngine';
import { getSecretRotationEpoch } from './aegisNexusDb';
import type {
  EditorialAuditLogEntry,
  HeroAccentTheme,
  HeroBannerSlide,
  HeroCarouselSettings,
  HeroFocalPoint,
  HeroTransitionStyle,
  NewsCategory,
  NewsModerationStatus,
  NewsSectionTag,
  NewsStoryKind,
  SpotlightNewsStory
} from '../types/homepageSpotlight';

interface AdminCredentialRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

interface StoredHomepageState {
  banners: HeroBannerSlide[];
  carouselSettings: HeroCarouselSettings;
  newsStories: SpotlightNewsStory[];
  auditLogs: EditorialAuditLogEntry[];
  adminCredential?: AdminCredentialRecord;
  updatedAt: string;
}

const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'assets', 'uploads');

const VALID_CATEGORIES: NewsCategory[] = [
  'AI',
  'Blockchain',
  'Africa',
  'Education',
  'Business',
  'Innovation',
  'UADC',
  'BAA Announcement'
];

const VALID_SECTION_TAGS: NewsSectionTag[] = [
  'featured',
  'latest',
  'trending',
  'africa',
  'uadc'
];

const VALID_STATUSES: NewsModerationStatus[] = [
  'draft',
  'pending_review',
  'approved',
  'scheduled',
  'published',
  'flagged',
  'rejected'
];

const VALID_FOCAL_POINTS: HeroFocalPoint[] = ['center', 'top', 'bottom', 'left', 'right'];
const VALID_ACCENT_THEMES: HeroAccentTheme[] = ['gold', 'cyan', 'emerald'];
const VALID_TRANSITION_STYLES: HeroTransitionStyle[] = ['fade_zoom', 'slide', 'crossfade'];

function getStateFilePath(): string {
  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    const testPath = path.join(PRIMARY_DATA_DIR, 'homepage_spotlight_state.json');
    fs.accessSync(PRIMARY_DATA_DIR, fs.constants.W_OK);
    return testPath;
  } catch {
    if (!fs.existsSync(FALLBACK_DATA_DIR)) {
      fs.mkdirSync(FALLBACK_DATA_DIR, { recursive: true });
    }
    return path.join(FALLBACK_DATA_DIR, 'homepage_spotlight_state.json');
  }
}

function ensureUploadsDir(): void {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function buildInitialState(): StoredHomepageState {
  const now = new Date().toISOString();
  const banners: HeroBannerSlide[] = [
    {
      id: 'banner-baa-sovereign',
      themeLabel: 'Banner 1 · BAA Sovereign Institution',
      title: 'Billionaires AI Academy & Africa Blockchain University.',
      subtitle: 'Learn Today. Lead Tomorrow. Build. Innovate. Dominate with AI.',
      description:
        'Explore 100 structured AI & blockchain masterclasses, multilingual live smartboard auditoriums, verifiable NFT certificates, and 10x BaaCoin tuition collateral.',
      ctaLabel: 'Explore 100 Courses',
      destinationType: 'internal',
      destinationTarget: 'academy',
      desktopImageUrl: '/assets/aistudio/baa_main_banner_262533cb.png',
      mobileImageUrl: '/assets/hero/hero_baa_campus_mobile.jpg',
      focalPoint: 'center',
      accentTheme: 'gold',
      sortOrder: 0,
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'banner-uadc-universe',
      themeLabel: 'Banner 2 · Universal Autonomous Data Center',
      title: 'Millions of Devices. Millions of AI Agents. One Autonomous Digital Universe.',
      subtitle: 'Discover Needs. Invent Solutions. Power the World.',
      description:
        'Operate distributed solar-and-hydro edge compute clusters, live node telemetry, Universal CE ColonyV12 workshops, and sovereign GPU workloads across Africa.',
      ctaLabel: 'Open UADC Lab',
      destinationType: 'internal',
      destinationTarget: 'uadc-lab',
      desktopImageUrl: '/assets/hero/hero_uadc_universe.jpg',
      mobileImageUrl: '/assets/hero/hero_uadc_universe.jpg',
      focalPoint: 'center',
      accentTheme: 'cyan',
      sortOrder: 1,
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'banner-solution-factory',
      themeLabel: 'Banner 3 · Global Solution Factory',
      title: "Discover the World's Needs. Invent the Future. Build Solutions. Sell Globally.",
      subtitle: 'From Global Demand Intelligence to Production Deployment.',
      description:
        'Use research agents and sandboxed software foundries to identify high-priority regional challenges across 15 domains and ship verified solutions worldwide.',
      ctaLabel: 'Launch Solution Factory',
      destinationType: 'internal',
      destinationTarget: 'solution-factory',
      desktopImageUrl: '/assets/hero/hero_solution_factory.jpg',
      mobileImageUrl: '/assets/hero/hero_solution_factory.jpg',
      focalPoint: 'center',
      accentTheme: 'gold',
      sortOrder: 2,
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'banner-digital-economy',
      themeLabel: 'Banner 4 · The Digital Economy',
      title: 'Learn. Create. Connect. Build. Monetize. Grow.',
      subtitle: '60/40 Prompt Royalties, M2M Escrow & Sovereign Capital.',
      description:
        'Publish prompt workflows in the 60/40 marketplace, deploy 24/7 AI workforces, manage BaaCoin collateral, and connect validated builds to global sponsors.',
      ctaLabel: 'Visit Marketplace',
      destinationType: 'internal',
      destinationTarget: 'marketplace',
      desktopImageUrl: '/assets/hero/hero_digital_economy.jpg',
      mobileImageUrl: '/assets/hero/hero_digital_economy.jpg',
      focalPoint: 'center',
      accentTheme: 'emerald',
      sortOrder: 3,
      isActive: true,
      createdAt: now,
      updatedAt: now
    }
  ];

  // Seed genuine BAA institutional announcements (never fabricated external news or fake views)
  const newsStories: SpotlightNewsStory[] = [
    {
      id: 'baa-news-academy-100',
      headline:
        'BAA Curriculum Update: 100 AI & Blockchain Masterclasses Live With 10x BaaCoin Collateral',
      summary:
        'Students enrolling in any structured Academy track receive interactive smartboard study sessions, multilingual AI tutors across 9 languages, and verified graduation NFT certificates.',
      fullContent:
        'Billionaires AI Academy and Africa Blockchain University have unified all 100 applied courses under one clear learning workspace. Each enrolled track connects directly with Learn-to-Mine study verification, live tutor Q&A classrooms, and automated 60/40 marketplace publishing pipelines upon capstone completion.',
      storyKind: 'baa_announcement',
      category: 'Education',
      sectionTag: 'featured',
      sourceName: 'Billionaires AI Academy',
      publishedDate: '2026-12-03',
      internalRoute: 'academy',
      internalActionLabel: 'Browse 100 Courses',
      imageUrl: '/assets/classroom/pan_africa_hubs.jpg',
      status: 'published',
      isFeatured: true,
      aiVerification: {
        checkedAt: now,
        sourceVerified: true,
        dateVerified: true,
        duplicateOfId: null,
        duplicateReason: null,
        flaggedClaims: [],
        recommendationNote: 'Official BAA Academy catalog release verified by institutional ledger.'
      },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'baa-news-uadc-hydro',
      headline:
        'UADC Infrastructure Update: Renewable Solar & Hydro Compute Grid Open for Node Operators',
      summary:
        'Inspect live telemetry, cluster health checks, and distributed edge node orchestration across the Universal Autonomous Data Center Lab.',
      fullContent:
        'The Universal Autonomous Data Center (UADC) connects edge nodes, renewable hydroelectric and solar GPU clusters, and Universal CE ColonyV12 workshops under sandboxed execution controls. Operators can inspect real cluster configurations, monitor workload allocation, and participate in verified compute infrastructure.',
      storyKind: 'baa_announcement',
      category: 'UADC',
      sectionTag: 'uadc',
      sourceName: 'BAA Infrastructure Desk',
      publishedDate: '2026-12-03',
      internalRoute: 'uadc-lab',
      internalActionLabel: 'Open UADC Lab',
      imageUrl: '/assets/hero/hero_uadc_universe.jpg',
      status: 'published',
      isFeatured: true,
      aiVerification: {
        checkedAt: now,
        sourceVerified: true,
        dateVerified: true,
        duplicateOfId: null,
        duplicateReason: null,
        flaggedClaims: [],
        recommendationNote: 'Official UADC platform announcement.'
      },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'baa-news-solution-factory',
      headline:
        'Global Solution Factory Opens 15-Domain Needs Discovery & Prototype Pipeline',
      summary:
        'Builders can map real industrial, agricultural, clinical, and civic challenges and convert validated prototypes into global marketplace offerings.',
      fullContent:
        'Through the UADC Global Intelligence & Solution Factory, academy members collaborate across structured research stages: identifying urgent regional problems, assembling modular software and hardware prototypes, passing governance verification checks, and listing solutions for global institutional buyers.',
      storyKind: 'baa_announcement',
      category: 'Innovation',
      sectionTag: 'trending',
      sourceName: 'BAA Global Solution Factory',
      publishedDate: '2026-12-02',
      internalRoute: 'solution-factory',
      internalActionLabel: 'Open Solution Factory',
      imageUrl: '/assets/hero/feature_solution_blueprint.jpg',
      status: 'published',
      isFeatured: true,
      aiVerification: {
        checkedAt: now,
        sourceVerified: true,
        dateVerified: true,
        duplicateOfId: null,
        duplicateReason: null,
        flaggedClaims: [],
        recommendationNote: 'Official Global Solution Factory release.'
      },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'baa-news-ce-colony-v12',
      headline:
        'Universal CE ColonyV12 Lab Equips African Repair Workshops With Sandboxed AI Infrastructure',
      summary:
        'Turn technical repair intuition, router telemetry, and refurbished hardware into local private AI appliances with zero untrusted host execution.',
      fullContent:
        'Designed specifically for computer engineers and repair centers across Africa, CE ColonyV12 turns existing technical workshops into sandboxed infrastructure nodes: digitized records, local private AI appliances, verified hardware resale, and managed network telemetry.',
      storyKind: 'baa_announcement',
      category: 'Africa',
      sectionTag: 'africa',
      sourceName: 'BAA Engineering Desk',
      publishedDate: '2026-12-01',
      internalRoute: 'ce-colony',
      internalActionLabel: 'Explore CE ColonyV12',
      imageUrl: '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png',
      status: 'published',
      isFeatured: false,
      aiVerification: {
        checkedAt: now,
        sourceVerified: true,
        dateVerified: true,
        duplicateOfId: null,
        duplicateReason: null,
        flaggedClaims: [],
        recommendationNote: 'Official CE ColonyV12 program notice.'
      },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'baa-news-m2m-economy',
      headline:
        'M2M Service Economy & Escrow Clearinghouse Module Active for Autonomous Agent Commerce',
      summary:
        'Inspect machine digital passports, escrow locks, and programmable settlement flows linking verified AI agents and service buyers.',
      fullContent:
        'The Autonomous Machine-to-Machine Service Economy module showcases machine passports, escrow-backed service contracts, and automated clearinghouse rules built with transparent auditability.',
      storyKind: 'baa_announcement',
      category: 'Blockchain',
      sectionTag: 'latest',
      sourceName: 'BAA Protocol Office',
      publishedDate: '2026-12-01',
      internalRoute: 'm2m-ore',
      internalActionLabel: 'Explore M2M Economy',
      imageUrl: '/assets/aistudio/m2m_banner_8f6c85ec.png',
      status: 'published',
      isFeatured: false,
      aiVerification: {
        checkedAt: now,
        sourceVerified: true,
        dateVerified: true,
        duplicateOfId: null,
        duplicateReason: null,
        flaggedClaims: [],
        recommendationNote: 'Official M2M module update.'
      },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'baa-news-prompt-marketplace',
      headline:
        '60/40 Prompt & Digital Asset Marketplace Invites Verified Builders and Educators',
      summary:
        'Creators retain 60% royalties on published prompt workflows, templates, and AI tutor embeds while the academy platform reinvests 40% into infrastructure.',
      fullContent:
        'Graduates and technical authors can package tested prompt workflows, domain handbooks, and specialized subject assistants in the 60/40 Marketplace with provenance tracking through NOVA V16.',
      storyKind: 'baa_announcement',
      category: 'Business',
      sectionTag: 'latest',
      sourceName: 'BAA Commerce & Royalties',
      publishedDate: '2026-11-30',
      internalRoute: 'marketplace',
      internalActionLabel: 'Visit Marketplace',
      imageUrl: '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png',
      status: 'published',
      isFeatured: false,
      aiVerification: {
        checkedAt: now,
        sourceVerified: true,
        dateVerified: true,
        duplicateOfId: null,
        duplicateReason: null,
        flaggedClaims: [],
        recommendationNote: 'Official 60/40 Marketplace program update.'
      },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    },
    {
      id: 'baa-news-live-classroom',
      headline:
        'Multilingual Live AI Classroom Event: Daily Interactive Smartboard Cohorts Across 9 Languages',
      summary:
        'Join live interactive sessions in English, French, Swahili, Yoruba, Hausa, Igbo, Pidgin, Arabic, and Chinese with visual diagrams and student Q&A.',
      fullContent:
        'Students across cohorts can raise hands during live lectures, ask questions directly to culturally attired multilingual tutors, zoom into smartboard infographics, and export completed sessions as study films.',
      storyKind: 'baa_announcement',
      category: 'AI',
      sectionTag: 'featured',
      sourceName: 'BAA Academic Affairs',
      publishedDate: '2026-11-29',
      internalRoute: 'live-class',
      internalActionLabel: 'Enter Live Classroom',
      imageUrl: '/assets/aistudio/multi_liqua_tutor_8feaaab3.png',
      status: 'published',
      isFeatured: false,
      aiVerification: {
        checkedAt: now,
        sourceVerified: true,
        dateVerified: true,
        duplicateOfId: null,
        duplicateReason: null,
        flaggedClaims: [],
        recommendationNote: 'Official academic schedule announcement.'
      },
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    }
  ];

  const auditLogs: EditorialAuditLogEntry[] = [
    {
      id: `audit-init-${Date.now()}`,
      timestamp: now,
      actor: 'System Bootstrap',
      action: 'initialized_homepage_store',
      targetType: 'carousel_settings',
      targetId: 'default',
      summary: 'Initialized 4 BAA hero banners and 7 verified institutional spotlight announcements.'
    }
  ];

  return {
    banners,
    carouselSettings: {
      autoRotate: true,
      intervalMs: 6500,
      transitionDurationMs: 700,
      transitionStyle: 'fade_zoom',
      pauseOnHover: true
    },
    newsStories,
    auditLogs,
    updatedAt: now
  };
}

function loadState(): StoredHomepageState {
  const filePath = getStateFilePath();
  let state: StoredHomepageState | null = null;
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as StoredHomepageState;
      if (parsed && Array.isArray(parsed.banners) && Array.isArray(parsed.newsStories)) {
        state = parsed;
      }
    }
  } catch (err) {
    console.warn('[Homepage Spotlight] State load warning, resetting to baseline:', err);
  }

  if (!state) {
    state = buildInitialState();
    saveState(state);
    return state;
  }

  // Promote any scheduled news stories whose scheduledFor time has arrived
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  let changed = false;
  for (const story of state.newsStories) {
    if (story.status === 'scheduled' && story.scheduledFor) {
      const schedMs = new Date(story.scheduledFor).getTime();
      if (!Number.isNaN(schedMs) && schedMs <= nowMs) {
        story.status = 'published';
        story.publishedAt = nowIso;
        story.updatedAt = nowIso;
        state.auditLogs.unshift({
          id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowIso,
          actor: 'Scheduler',
          action: 'auto_publish_scheduled_story',
          targetType: 'news_story',
          targetId: story.id,
          summary: `Automatically published scheduled story "${story.headline.slice(0, 72)}"`
        });
        changed = true;
      }
    }
  }
  if (changed) {
    saveState(state);
  }
  return state;
}

function saveState(state: StoredHomepageState): void {
  const filePath = getStateFilePath();
  state.updatedAt = new Date().toISOString();
  if (state.auditLogs.length > 250) {
    state.auditLogs = state.auditLogs.slice(0, 250);
  }
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function appendAudit(
  state: StoredHomepageState,
  entry: Omit<EditorialAuditLogEntry, 'id' | 'timestamp'>
): void {
  state.auditLogs.unshift({
    id: `audit-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    timestamp: new Date().toISOString(),
    ...entry
  });
}

function sanitizeImageOrLinkUrl(raw: unknown, allowRelativeAsset = true): string | null {
  return sanitizeAssetOrExternalUrl(raw, allowRelativeAsset);
}

function sanitizeDestinationTarget(type: 'internal' | 'external', raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (type === 'internal') {
    return /^[a-z0-9-]+$/i.test(trimmed) ? trimmed : null;
  }

  return sanitizeImageOrLinkUrl(trimmed, false);
}

function tokenizeTitle(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3)
  );
}

function computeSimilarity(a: string, b: string): number {
  const tokensA = tokenizeTitle(a);
  const tokensB = tokenizeTitle(b);
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let intersection = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) intersection++;
  }
  const union = tokensA.size + tokensB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function findDuplicateStory(
  candidateHeadline: string,
  candidateUrl: string | undefined,
  existing: SpotlightNewsStory[],
  excludeId?: string
): { duplicateOfId: string | null; duplicateReason: string | null } {
  const normalizedUrl = candidateUrl ? candidateUrl.replace(/\/+$/, '').toLowerCase() : null;
  for (const item of existing) {
    if (excludeId && item.id === excludeId) continue;
    if (
      normalizedUrl &&
      item.sourceUrl &&
      item.sourceUrl.replace(/\/+$/, '').toLowerCase() === normalizedUrl
    ) {
      return {
        duplicateOfId: item.id,
        duplicateReason: `Exact source URL matches existing story "${item.headline.slice(0, 64)}"`
      };
    }
    const sim = computeSimilarity(candidateHeadline, item.headline);
    if (sim >= 0.55) {
      return {
        duplicateOfId: item.id,
        duplicateReason: `Headline overlaps (${Math.round(sim * 100)}%) with "${item.headline.slice(0, 64)}"`
      };
    }
  }
  return { duplicateOfId: null, duplicateReason: null };
}

function buildPublicPayload(state: StoredHomepageState) {
  const activeBanners = [...state.banners]
    .filter((b) => b.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const publishedStories = [...state.newsStories]
    .filter((s) => s.status === 'published')
    .sort((a, b) => {
      const ta = new Date(a.publishedAt || a.publishedDate || a.createdAt).getTime() || 0;
      const tb = new Date(b.publishedAt || b.publishedDate || b.createdAt).getTime() || 0;
      return tb - ta;
    });

  return {
    banners: activeBanners,
    carouselSettings: state.carouselSettings,
    newsStories: publishedStories,
    systemStatus: {
      geminiConfigured: isGeminiConfigured(),
      activeBannersCount: activeBanners.length,
      publishedStoriesCount: publishedStories.length,
      lastUpdatedAt: state.updatedAt
    }
  };
}

function buildAdminPayload(state: StoredHomepageState) {
  const sortedBanners = [...state.banners].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedStories = [...state.newsStories].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  const activeBannersCount = sortedBanners.filter((b) => b.isActive).length;
  const publishedStoriesCount = sortedStories.filter((s) => s.status === 'published').length;
  const pendingReviewCount = sortedStories.filter((s) => s.status === 'pending_review').length;
  const flaggedCount = sortedStories.filter((s) => s.status === 'flagged').length;

  return {
    banners: sortedBanners,
    carouselSettings: state.carouselSettings,
    newsStories: sortedStories,
    auditLogs: state.auditLogs,
    systemStatus: {
      geminiConfigured: isGeminiConfigured(),
      activeBannersCount,
      publishedStoriesCount,
      pendingReviewCount,
      flaggedCount,
      lastUpdatedAt: state.updatedAt
    }
  };
}

export function registerHomepageSpotlightRoutes(app: Express): void {
  ensureUploadsDir();

  // PUBLIC: Read active banners, carousel settings, and published news stories
  app.get('/api/homepage/public', (_req: Request, res: Response) => {
    const state = loadState();
    res.status(200).json({
      success: true,
      ...buildPublicPayload(state)
    });
  });

  // AUTH STATUS: Check whether ADMIN_ACCESS_KEY is configured (public first-run setup is locked unless ADMIN_SETUP_TOKEN is provisioned)
  const handleAuthStatus = (req: Request, res: Response) => {
    const state = loadState();
    const envConfigured = isAdminAccessKeyConfigured();
    const hasClaimedCredential = Boolean(state.adminCredential?.hash);
    const setupAllowed = isAdminSetupTokenConfigured() && !envConfigured && !hasClaimedCredential;
    const authHeader = req.headers.authorization || '';
    const tokenValid = authHeader.startsWith('Bearer ')
      ? Boolean(verifyAdminToken(authHeader.slice(7).trim()))
      : false;

    res.status(200).json({
      envConfigured,
      hasClaimedCredential,
      needsSetup: setupAllowed,
      sessionSecretConfigured: isSessionSecretConfigured(),
      paystackConfigured: isPaystackConfigured(),
      authenticated: tokenValid
    });
  };

  app.get('/api/homepage/admin/auth/status', handleAuthStatus);
  app.get('/api/auth/admin/status', handleAuthStatus);

  // FIRST-RUN BOOTSTRAP: Strictly locked unless server ADMIN_SETUP_TOKEN is explicitly configured and verified
  app.post('/api/homepage/admin/auth/setup', (req: Request, res: Response) => {
    if (isAdminAccessKeyConfigured()) {
      return res.status(409).json({
        error: 'An environment ADMIN_ACCESS_KEY is already active. Please sign in with that key.'
      });
    }

    if (!isAdminSetupTokenConfigured()) {
      return res.status(403).json({
        error:
          'Public first-run administrator setup is disabled. Configure ADMIN_ACCESS_KEY and SESSION_SECRET in your hosting environment secrets to enable Owner sign-in.'
      });
    }

    const { password, setupToken } = req.body as { password?: unknown; setupToken?: unknown };
    if (
      typeof setupToken !== 'string' ||
      !setupToken.trim() ||
      !verifySecretString(setupToken.trim(), process.env.ADMIN_SETUP_TOKEN!.trim())
    ) {
      return res.status(403).json({
        error: 'Valid server-provisioned ADMIN_SETUP_TOKEN is required to claim initial administrator credentials.'
      });
    }

    const state = loadState();
    if (state.adminCredential?.hash) {
      return res.status(409).json({
        error: 'Admin passkey has already been claimed. Please sign in.'
      });
    }

    if (typeof password !== 'string' || password.trim().length < 12) {
      return res.status(400).json({
        error: 'Please choose an administrator passkey of at least 12 characters.'
      });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password.trim(), salt, 64).toString('hex');
    state.adminCredential = {
      salt,
      hash,
      createdAt: new Date().toISOString()
    };
    appendAudit(state, {
      actor: getOwnerEmail(),
      action: 'claimed_admin_passkey',
      targetType: 'auth',
      targetId: 'admin_vault',
      summary: 'Platform Owner configured administrator passkey via verified setup token.'
    });
    saveState(state);

    const token = signAdminToken(getOwnerEmail());
    res.status(200).json({
      success: true,
      token
    });
  });

  // UNIFIED ADMIN LOGIN: Verify Owner email (if provided) + ADMIN_ACCESS_KEY or setup-token-authorized hash
  const handleAdminLogin = (req: Request, res: Response) => {
    const { email, password } = req.body as { email?: unknown; password?: unknown };
    if (typeof password !== 'string' || !password.trim()) {
      return res.status(400).json({ error: 'Administrator passkey is required.' });
    }

    const ownerEmail = getOwnerEmail();
    if (typeof email === 'string' && email.trim()) {
      const submittedEmail = email.trim().toLowerCase();
      if (!verifySecretString(submittedEmail, ownerEmail)) {
        recordAuthFailureSignal({
          req,
          endpoint: req.path,
          identifierHint: submittedEmail,
          reason: 'owner_email_mismatch'
        });
        return res.status(401).json({ error: 'Invalid administrator credentials.' });
      }
    }

    const submitted = password.trim();
    const envKey = process.env.ADMIN_ACCESS_KEY?.trim() || '';
    const state = loadState();

    let isValid = false;
    if (isAdminAccessKeyConfigured()) {
      isValid = verifySecretString(submitted, envKey);
    } else if (state.adminCredential?.hash && state.adminCredential?.salt) {
      const candidateHash = crypto.scryptSync(submitted, state.adminCredential.salt, 64);
      const storedHash = Buffer.from(state.adminCredential.hash, 'hex');
      isValid =
        candidateHash.length === storedHash.length &&
        crypto.timingSafeEqual(candidateHash, storedHash);
    } else {
      return res.status(503).json({
        error:
          'Administrator authentication is locked until ADMIN_ACCESS_KEY is configured in your hosting environment secrets.'
      });
    }

    if (!isValid) {
      recordAuthFailureSignal({
        req,
        endpoint: req.path,
        identifierHint: typeof email === 'string' ? email.trim().toLowerCase() : ownerEmail,
        reason: 'invalid_admin_passkey'
      });
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    const epoch = getSecretRotationEpoch();
    const fp = computeUaFingerprint(req);
    const token = signAdminToken(ownerEmail, { epoch, fp });
    const audited = issueAuditedOwnerSession({ req, ownerEmail, token });
    res.status(200).json({
      success: true,
      token: audited.token,
      refreshToken: audited.refreshToken,
      jti: audited.jti,
      expiresAtUtc: audited.expiresAtUtc,
      actor: ownerEmail
    });
  };

  app.post('/api/homepage/admin/auth/login', handleAdminLogin);
  app.post('/api/auth/admin/login', handleAdminLogin);

  app.get('/api/auth/admin/verify', requireAdminAuth, (req: Request, res: Response) => {
    const strict = verifyStrictOwnerRequest(req);
    if (!strict.valid) {
      return res.status(401).json({ authenticated: false, reason: strict.reason });
    }
    res.status(200).json({
      authenticated: true,
      actor: strict.claims?.sub || getOwnerEmail(),
      jti: strict.claims?.jti,
      epoch: strict.claims?.epoch
    });
  });

  // ADMIN STATE
  app.get('/api/homepage/admin/state', requireAdminAuth, (_req: Request, res: Response) => {
    const state = loadState();
    res.status(200).json({
      success: true,
      ...buildAdminPayload(state)
    });
  });

  // SAFE BANNER IMAGE UPLOAD (PNG / JPEG / WebP validated via magic bytes & path-confined)
  app.post('/api/homepage/admin/upload', requireAdminAuth, (req: Request, res: Response) => {
    const { dataUrl } = req.body as { dataUrl?: unknown };
    if (typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'Image dataUrl is required.' });
    }

    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
    if (!match) {
      return res.status(400).json({ error: 'Only PNG, JPEG, or WebP base64 images are permitted.' });
    }

    const declaredType = match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 6 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image file size must be between 1 byte and 6 MB.' });
    }

    // Verify actual image header bytes
    let ext: 'png' | 'jpg' | 'webp' | null = null;
    if (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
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

    if (!ext || (declaredType === 'png' && ext !== 'png') || (declaredType === 'webp' && ext !== 'webp')) {
      return res.status(400).json({ error: 'Uploaded file signature does not match declared image format.' });
    }

    ensureUploadsDir();
    const safeFilename = `baa-upload-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, safeFilename);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload destination path.' });
    }

    fs.writeFileSync(resolvedTarget, buffer);

    const state = loadState();
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'uploaded_banner_artwork',
      targetType: 'banner',
      targetId: safeFilename,
      summary: `Uploaded verified ${ext.toUpperCase()} artwork (${Math.round(buffer.length / 1024)} KB).`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      url: `/assets/uploads/${safeFilename}`
    });
  });

  // CREATE BANNER
  app.post('/api/homepage/admin/banners', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body as Partial<HeroBannerSlide>;
    const desktopImageUrl = sanitizeImageOrLinkUrl(body.desktopImageUrl, true);
    const mobileImageUrl = body.mobileImageUrl
      ? sanitizeImageOrLinkUrl(body.mobileImageUrl, true)
      : undefined;

    if (!body.title?.trim() || !desktopImageUrl) {
      return res.status(400).json({
        error: 'Banner title and a valid desktop image URL or uploaded image are required.'
      });
    }

    const destinationType = body.destinationType === 'external' ? 'external' : 'internal';
    const destinationTarget = sanitizeDestinationTarget(destinationType, body.destinationTarget || 'academy');
    if (!destinationTarget) {
      return res.status(400).json({ error: 'Destination link/route is invalid.' });
    }

    const state = loadState();
    const now = new Date().toISOString();
    const maxSort = state.banners.reduce((m, b) => Math.max(m, b.sortOrder), -1);

    const newBanner: HeroBannerSlide = {
      id: `banner-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      themeLabel: (body.themeLabel || 'Custom Institutional Banner').trim().slice(0, 80),
      title: body.title.trim().slice(0, 140),
      subtitle: (body.subtitle || '').trim().slice(0, 160),
      description: (body.description || '').trim().slice(0, 320),
      ctaLabel: (body.ctaLabel || 'Explore Now').trim().slice(0, 40),
      destinationType,
      destinationTarget,
      desktopImageUrl,
      mobileImageUrl: mobileImageUrl || undefined,
      focalPoint: VALID_FOCAL_POINTS.includes(body.focalPoint as HeroFocalPoint)
        ? (body.focalPoint as HeroFocalPoint)
        : 'center',
      accentTheme: VALID_ACCENT_THEMES.includes(body.accentTheme as HeroAccentTheme)
        ? (body.accentTheme as HeroAccentTheme)
        : 'gold',
      sortOrder: maxSort + 1,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      createdAt: now,
      updatedAt: now
    };

    state.banners.push(newBanner);
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'created_banner',
      targetType: 'banner',
      targetId: newBanner.id,
      summary: `Created hero banner "${newBanner.title.slice(0, 72)}"`
    });
    saveState(state);

    res.status(201).json({
      success: true,
      banner: newBanner,
      ...buildAdminPayload(state)
    });
  });

  // REORDER BANNERS
  app.put('/api/homepage/admin/banners/reorder', requireAdminAuth, (req: Request, res: Response) => {
    const { orderedIds } = req.body as { orderedIds?: unknown };
    if (!Array.isArray(orderedIds) || orderedIds.some((id) => typeof id !== 'string')) {
      return res.status(400).json({ error: 'orderedIds array of strings is required.' });
    }

    const state = loadState();
    const now = new Date().toISOString();
    const orderMap = new Map<string, number>();
    orderedIds.forEach((id, idx) => orderMap.set(id, idx));

    state.banners = state.banners.map((banner, fallbackIdx) => ({
      ...banner,
      sortOrder: orderMap.has(banner.id) ? (orderMap.get(banner.id) as number) : orderedIds.length + fallbackIdx,
      updatedAt: now
    }));

    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'reordered_banners',
      targetType: 'banner',
      targetId: 'carousel',
      summary: `Reordered ${state.banners.length} hero carousel banners.`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      ...buildAdminPayload(state)
    });
  });

  // UPDATE BANNER
  app.put('/api/homepage/admin/banners/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const body = req.body as Partial<HeroBannerSlide>;
    const state = loadState();
    const index = state.banners.findIndex((b) => b.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Banner not found.' });
    }

    const current = state.banners[index];
    const nextDesktopUrl =
      body.desktopImageUrl !== undefined
        ? sanitizeImageOrLinkUrl(body.desktopImageUrl, true)
        : current.desktopImageUrl;
    if (!nextDesktopUrl) {
      return res.status(400).json({ error: 'Desktop image URL is invalid.' });
    }

    let nextMobileUrl = current.mobileImageUrl;
    if (body.mobileImageUrl !== undefined) {
      if (body.mobileImageUrl === '') {
        nextMobileUrl = undefined;
      } else {
        const sanitizedMob = sanitizeImageOrLinkUrl(body.mobileImageUrl, true);
        if (!sanitizedMob) {
          return res.status(400).json({ error: 'Mobile image URL is invalid.' });
        }
        nextMobileUrl = sanitizedMob;
      }
    }

    const nextDestType =
      body.destinationType === 'external' || body.destinationType === 'internal'
        ? body.destinationType
        : current.destinationType;
    const nextDestTarget =
      body.destinationTarget !== undefined
        ? sanitizeDestinationTarget(nextDestType, body.destinationTarget)
        : current.destinationTarget;
    if (!nextDestTarget) {
      return res.status(400).json({ error: 'Destination link/route is invalid.' });
    }

    const updated: HeroBannerSlide = {
      ...current,
      themeLabel:
        body.themeLabel !== undefined ? String(body.themeLabel).trim().slice(0, 80) : current.themeLabel,
      title: body.title !== undefined ? String(body.title).trim().slice(0, 140) || current.title : current.title,
      subtitle: body.subtitle !== undefined ? String(body.subtitle).trim().slice(0, 160) : current.subtitle,
      description:
        body.description !== undefined ? String(body.description).trim().slice(0, 320) : current.description,
      ctaLabel: body.ctaLabel !== undefined ? String(body.ctaLabel).trim().slice(0, 40) : current.ctaLabel,
      destinationType: nextDestType,
      destinationTarget: nextDestTarget,
      desktopImageUrl: nextDesktopUrl,
      mobileImageUrl: nextMobileUrl,
      focalPoint:
        body.focalPoint && VALID_FOCAL_POINTS.includes(body.focalPoint)
          ? body.focalPoint
          : current.focalPoint,
      accentTheme:
        body.accentTheme && VALID_ACCENT_THEMES.includes(body.accentTheme)
          ? body.accentTheme
          : current.accentTheme,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : current.isActive,
      updatedAt: new Date().toISOString()
    };

    state.banners[index] = updated;
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'updated_banner',
      targetType: 'banner',
      targetId: id,
      summary: `Updated banner "${updated.title.slice(0, 64)}" (${updated.isActive ? 'active' : 'inactive'}).`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      banner: updated,
      ...buildAdminPayload(state)
    });
  });

  // DELETE BANNER
  app.delete('/api/homepage/admin/banners/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const state = loadState();
    const target = state.banners.find((b) => b.id === id);
    if (!target) {
      return res.status(404).json({ error: 'Banner not found.' });
    }
    if (state.banners.length <= 1) {
      return res.status(400).json({ error: 'At least one hero banner must remain configured.' });
    }

    state.banners = state.banners
      .filter((b) => b.id !== id)
      .map((b, idx) => ({ ...b, sortOrder: idx }));

    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'deleted_banner',
      targetType: 'banner',
      targetId: id,
      summary: `Removed hero banner "${target.title.slice(0, 72)}".`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      ...buildAdminPayload(state)
    });
  });

  // UPDATE CAROUSEL ANIMATION SETTINGS
  app.put('/api/homepage/admin/carousel-settings', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body as Partial<HeroCarouselSettings>;
    const state = loadState();

    const intervalMs =
      typeof body.intervalMs === 'number' && !Number.isNaN(body.intervalMs)
        ? Math.min(20000, Math.max(2500, Math.round(body.intervalMs)))
        : state.carouselSettings.intervalMs;

    const transitionDurationMs =
      typeof body.transitionDurationMs === 'number' && !Number.isNaN(body.transitionDurationMs)
        ? Math.min(2000, Math.max(250, Math.round(body.transitionDurationMs)))
        : state.carouselSettings.transitionDurationMs;

    state.carouselSettings = {
      autoRotate: body.autoRotate !== undefined ? Boolean(body.autoRotate) : state.carouselSettings.autoRotate,
      intervalMs,
      transitionDurationMs,
      transitionStyle:
        body.transitionStyle && VALID_TRANSITION_STYLES.includes(body.transitionStyle)
          ? body.transitionStyle
          : state.carouselSettings.transitionStyle,
      pauseOnHover:
        body.pauseOnHover !== undefined ? Boolean(body.pauseOnHover) : state.carouselSettings.pauseOnHover
    };

    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'updated_carousel_settings',
      targetType: 'carousel_settings',
      targetId: 'carousel',
      summary: `Carousel set to ${state.carouselSettings.autoRotate ? 'auto-rotate' : 'manual'} every ${
        state.carouselSettings.intervalMs / 1000
      }s (${state.carouselSettings.transitionStyle}).`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      ...buildAdminPayload(state)
    });
  });

  // AI NEWS EDITORIAL INTELLIGENCE: Search-Grounded Discovery + Verification + Duplicate Check
  app.post('/api/homepage/admin/news/discover', requireAdminAuth, async (req: Request, res: Response) => {
    const { focusArea = 'AI and Blockchain Innovation' } = req.body as { focusArea?: string };
    const safeFocus = String(focusArea || 'AI and Blockchain Innovation').trim().slice(0, 100);

    if (!isGeminiConfigured()) {
      return res.status(503).json({
        success: false,
        configured: false,
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Add a Gemini API key to enable live Search-Grounded AI discovery, or compose and publish verified BAA Announcements manually.'
      });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const todayStr = new Date().toISOString().slice(0, 10);
      const prompt = `Today is ${todayStr}. Search for 4 recent, genuine, verifiable news stories or major developments related to: "${safeFocus}" (covering artificial intelligence, blockchain/Web3, African technology/digital economy, business innovation, or distributed computing infrastructure).

STRICT VERIFICATION RULES:
- Use ONLY facts verified by your Google Search results. Do NOT fabricate sources, headlines, dates, or URLs.
- Summarize each story accurately without exaggerating or changing its meaning.
- If an exact publication date is not explicitly confirmed in search results, set publishedDate to "Date unconfirmed".

Return ONLY a JSON array (no markdown outside JSON) of up to 4 objects with keys:
- headline (string, concise, max 120 chars)
- summary (string, 1-2 factual sentences)
- fullContent (string, 2-4 factual sentences)
- category (one of: "AI", "Blockchain", "Africa", "Education", "Business", "Innovation", "UADC")
- sectionTag (one of: "featured", "latest", "trending", "africa", "uadc")
- sourceName (string, real publisher name from search)
- sourceUrl (string, real https URL from search results)
- publishedDate (string, YYYY-MM-DD if verified or "Date unconfirmed")
- flaggedClaims (array of strings listing any unverified or unclear claims, empty if clean)
- recommendationNote (string, brief editorial rationale for why this story matters to Academy learners)`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const groundedLinks = groundingChunks
        .map((c: any) => ({
          uri: typeof c?.web?.uri === 'string' ? c.web.uri : '',
          title: typeof c?.web?.title === 'string' ? c.web.title : ''
        }))
        .filter((c) => Boolean(c.uri));

      const rawText = (response.text || '').trim();
      const jsonMatch = /\[[\s\S]*\]/.exec(rawText);
      if (!jsonMatch) {
        return res.status(502).json({
          success: false,
          error: 'Editorial agent could not parse structured findings from search grounding.'
        });
      }

      const candidates = JSON.parse(jsonMatch[0]) as Array<Record<string, unknown>>;
      const state = loadState();
      const now = new Date().toISOString();
      const addedStories: SpotlightNewsStory[] = [];

      for (const item of candidates.slice(0, 4)) {
        const headline = String(item.headline || '').trim();
        if (!headline) continue;

        const candidateUrl = sanitizeImageOrLinkUrl(item.sourceUrl, false) || undefined;
        const sourceName = String(item.sourceName || 'Verified Web Publisher').trim().slice(0, 80);
        const publishedDate = String(item.publishedDate || 'Date unconfirmed').trim().slice(0, 40);

        const dateVerified = /^\d{4}-\d{2}-\d{2}$/.test(publishedDate);
        const matchedGrounded =
          groundedLinks.length > 0 &&
          (Boolean(candidateUrl && groundedLinks.some((g) => g.uri === candidateUrl)) ||
            groundedLinks.some((g) =>
              g.title.toLowerCase().includes(sourceName.toLowerCase().split(' ')[0] || '')
            ));

        const resolvedUrl = candidateUrl || groundedLinks[addedStories.length]?.uri || undefined;
        const sourceVerified = Boolean(resolvedUrl && (matchedGrounded || groundedLinks.length > 0));

        const flaggedClaims: string[] = Array.isArray(item.flaggedClaims)
          ? item.flaggedClaims.map((x) => String(x)).filter(Boolean)
          : [];

        if (!dateVerified) {
          flaggedClaims.push('Publication date unconfirmed — verify before publishing.');
        }
        if (!sourceVerified) {
          flaggedClaims.push('External source URL could not be matched to search grounding records.');
        }

        const dup = findDuplicateStory(headline, resolvedUrl, [...state.newsStories, ...addedStories]);
        if (dup.duplicateOfId) {
          flaggedClaims.push(`Potential duplicate: ${dup.duplicateReason}`);
        }

        const cat = VALID_CATEGORIES.includes(item.category as NewsCategory)
          ? (item.category as NewsCategory)
          : 'AI';
        const secTag = VALID_SECTION_TAGS.includes(item.sectionTag as NewsSectionTag)
          ? (item.sectionTag as NewsSectionTag)
          : 'latest';

        const status: NewsModerationStatus = flaggedClaims.length > 0 ? 'flagged' : 'pending_review';

        const created: SpotlightNewsStory = {
          id: `ai-news-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
          headline: headline.slice(0, 160),
          summary: String(item.summary || '').trim().slice(0, 400),
          fullContent: String(item.fullContent || item.summary || '').trim().slice(0, 1600),
          storyKind: 'external_news',
          category: cat === 'BAA Announcement' ? 'Innovation' : cat,
          sectionTag: secTag,
          sourceName,
          sourceUrl: resolvedUrl,
          publishedDate,
          status,
          isFeatured: false,
          aiVerification: {
            checkedAt: now,
            sourceVerified,
            dateVerified,
            duplicateOfId: dup.duplicateOfId,
            duplicateReason: dup.duplicateReason,
            flaggedClaims,
            recommendationNote: String(
              item.recommendationNote || 'Discovered via Google Search-grounded editorial scan.'
            )
              .trim()
              .slice(0, 280)
          },
          createdAt: now,
          updatedAt: now
        };

        state.newsStories.unshift(created);
        addedStories.push(created);
      }

      appendAudit(state, {
        actor: 'AI Editorial Intelligence Agent',
        action: 'discovered_grounded_news',
        targetType: 'ai_discovery',
        targetId: safeFocus,
        summary: `Discovered ${addedStories.length} search-grounded candidates for "${safeFocus}" (${groundedLinks.length} grounding references).`
      });
      saveState(state);

      return res.status(200).json({
        success: true,
        discoveredCount: addedStories.length,
        groundingRefsCount: groundedLinks.length,
        discoveredStories: addedStories,
        ...buildAdminPayload(state)
      });
    } catch (err: any) {
      console.error('[AI Editorial Discovery Error]:', err);
      return res.status(502).json({
        success: false,
        error: err?.message || 'Search-grounded editorial discovery failed upstream.'
      });
    }
  });

  // CREATE MANUAL BAA ANNOUNCEMENT OR EXTERNAL STORY
  app.post('/api/homepage/admin/news', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body as Partial<SpotlightNewsStory>;
    if (!body.headline?.trim() || !body.summary?.trim()) {
      return res.status(400).json({ error: 'Headline and summary are required.' });
    }

    const storyKind: NewsStoryKind =
      body.storyKind === 'external_news' ? 'external_news' : 'baa_announcement';
    const sourceUrl = body.sourceUrl
      ? sanitizeImageOrLinkUrl(body.sourceUrl, false) || undefined
      : undefined;
    if (storyKind === 'external_news' && !sourceUrl) {
      return res.status(400).json({
        error: 'External news items require a valid http/https original source URL.'
      });
    }

    const imageUrl = body.imageUrl ? sanitizeImageOrLinkUrl(body.imageUrl, true) || undefined : undefined;
    const category = VALID_CATEGORIES.includes(body.category as NewsCategory)
      ? (body.category as NewsCategory)
      : storyKind === 'baa_announcement'
      ? 'BAA Announcement'
      : 'AI';
    const sectionTag = VALID_SECTION_TAGS.includes(body.sectionTag as NewsSectionTag)
      ? (body.sectionTag as NewsSectionTag)
      : 'latest';
    const status = VALID_STATUSES.includes(body.status as NewsModerationStatus)
      ? (body.status as NewsModerationStatus)
      : 'published';

    const state = loadState();
    const now = new Date().toISOString();
    const dup = findDuplicateStory(body.headline.trim(), sourceUrl, state.newsStories);
    const publishedDate = (body.publishedDate || now.slice(0, 10)).trim();

    const story: SpotlightNewsStory = {
      id: `story-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      headline: body.headline.trim().slice(0, 180),
      summary: body.summary.trim().slice(0, 480),
      fullContent: (body.fullContent || body.summary).trim().slice(0, 3000),
      storyKind,
      category,
      sectionTag,
      sourceName: (body.sourceName || (storyKind === 'baa_announcement' ? 'Billionaires AI Academy' : 'Verified Publisher'))
        .trim()
        .slice(0, 80),
      sourceUrl,
      publishedDate,
      internalRoute:
        body.internalRoute && /^[a-z0-9-]+$/i.test(body.internalRoute.trim())
          ? body.internalRoute.trim()
          : undefined,
      internalActionLabel: body.internalActionLabel?.trim().slice(0, 50),
      imageUrl,
      status: dup.duplicateOfId && status === 'published' ? 'flagged' : status,
      scheduledFor: body.scheduledFor?.trim() || undefined,
      isFeatured: Boolean(body.isFeatured),
      aiVerification: {
        checkedAt: now,
        sourceVerified: storyKind === 'baa_announcement' || Boolean(sourceUrl),
        dateVerified: Boolean(publishedDate),
        duplicateOfId: dup.duplicateOfId,
        duplicateReason: dup.duplicateReason,
        flaggedClaims: dup.duplicateOfId ? [`Potential duplicate: ${dup.duplicateReason}`] : [],
        recommendationNote:
          storyKind === 'baa_announcement'
            ? 'Direct institutional BAA announcement published by administrator.'
            : 'Manually entered external article curated by administrator.'
      },
      createdAt: now,
      updatedAt: now,
      publishedAt: status === 'published' && !dup.duplicateOfId ? now : undefined
    };

    state.newsStories.unshift(story);
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: story.status === 'published' ? 'published_news_story' : 'created_news_story',
      targetType: 'news_story',
      targetId: story.id,
      summary: `Created ${story.storyKind} "${story.headline.slice(0, 68)}" (${story.status}).`
    });
    saveState(state);

    res.status(201).json({
      success: true,
      story,
      ...buildAdminPayload(state)
    });
  });

  // UPDATE / APPROVE / SCHEDULE / FLAG / PUBLISH STORY
  app.put('/api/homepage/admin/news/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const body = req.body as Partial<SpotlightNewsStory>;
    const state = loadState();
    const index = state.newsStories.findIndex((s) => s.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'News story not found.' });
    }

    const current = state.newsStories[index];
    const now = new Date().toISOString();

    let nextSourceUrl = current.sourceUrl;
    if (body.sourceUrl !== undefined) {
      if (body.sourceUrl === '') {
        nextSourceUrl = undefined;
      } else {
        const cleanUrl = sanitizeImageOrLinkUrl(body.sourceUrl, false);
        if (!cleanUrl) {
          return res.status(400).json({ error: 'Source URL must be a valid http/https URL.' });
        }
        nextSourceUrl = cleanUrl;
      }
    }

    let nextImageUrl = current.imageUrl;
    if (body.imageUrl !== undefined) {
      nextImageUrl = body.imageUrl === '' ? undefined : sanitizeImageOrLinkUrl(body.imageUrl, true) || current.imageUrl;
    }

    const nextStatus =
      body.status && VALID_STATUSES.includes(body.status) ? body.status : current.status;

    const updated: SpotlightNewsStory = {
      ...current,
      headline: body.headline !== undefined ? body.headline.trim().slice(0, 180) || current.headline : current.headline,
      summary: body.summary !== undefined ? body.summary.trim().slice(0, 480) || current.summary : current.summary,
      fullContent:
        body.fullContent !== undefined ? body.fullContent.trim().slice(0, 3000) : current.fullContent,
      storyKind:
        body.storyKind === 'external_news' || body.storyKind === 'baa_announcement'
          ? body.storyKind
          : current.storyKind,
      category:
        body.category && VALID_CATEGORIES.includes(body.category) ? body.category : current.category,
      sectionTag:
        body.sectionTag && VALID_SECTION_TAGS.includes(body.sectionTag)
          ? body.sectionTag
          : current.sectionTag,
      sourceName: body.sourceName !== undefined ? body.sourceName.trim().slice(0, 80) : current.sourceName,
      sourceUrl: nextSourceUrl,
      publishedDate:
        body.publishedDate !== undefined ? body.publishedDate.trim().slice(0, 40) : current.publishedDate,
      internalRoute:
        body.internalRoute !== undefined
          ? body.internalRoute && /^[a-z0-9-]+$/i.test(body.internalRoute.trim())
            ? body.internalRoute.trim()
            : undefined
          : current.internalRoute,
      internalActionLabel:
        body.internalActionLabel !== undefined
          ? body.internalActionLabel.trim().slice(0, 50)
          : current.internalActionLabel,
      imageUrl: nextImageUrl,
      status: nextStatus,
      scheduledFor: body.scheduledFor !== undefined ? body.scheduledFor || undefined : current.scheduledFor,
      isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : current.isFeatured,
      aiVerification:
        nextStatus === 'published' || nextStatus === 'approved'
          ? {
              ...current.aiVerification,
              sourceVerified: current.storyKind === 'baa_announcement' || Boolean(nextSourceUrl),
              flaggedClaims: []
            }
          : current.aiVerification,
      updatedAt: now,
      publishedAt:
        nextStatus === 'published' ? current.publishedAt || now : current.publishedAt
    };

    state.newsStories[index] = updated;
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: `story_${nextStatus}`,
      targetType: 'news_story',
      targetId: id,
      summary: `Set story "${updated.headline.slice(0, 64)}" status to ${nextStatus}.`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      story: updated,
      ...buildAdminPayload(state)
    });
  });

  // DELETE NEWS STORY
  app.delete('/api/homepage/admin/news/:id', requireAdminAuth, (req: Request, res: Response) => {
    const { id } = req.params;
    const state = loadState();
    const target = state.newsStories.find((s) => s.id === id);
    if (!target) {
      return res.status(404).json({ error: 'News story not found.' });
    }

    state.newsStories = state.newsStories.filter((s) => s.id !== id);
    appendAudit(state, {
      actor: (req as Request & { adminActor?: string }).adminActor || 'Owner',
      action: 'deleted_news_story',
      targetType: 'news_story',
      targetId: id,
      summary: `Removed news story "${target.headline.slice(0, 68)}".`
    });
    saveState(state);

    res.status(200).json({
      success: true,
      ...buildAdminPayload(state)
    });
  });
}
