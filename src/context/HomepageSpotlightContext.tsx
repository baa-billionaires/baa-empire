import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getInMemoryAdminToken,
  setInMemoryAdminToken,
  subscribeAdminTokenSync
} from '../lib/adminSession';
import type {
  AdminHomepagePayload,
  EditorialAuditLogEntry,
  HeroBannerSlide,
  HeroCarouselSettings,
  PublicHomepagePayload,
  SpotlightNewsStory
} from '../types/homepageSpotlight';

export interface HomepageAuthStatus {
  envConfigured: boolean;
  hasClaimedCredential: boolean;
  needsSetup: boolean;
  authenticated: boolean;
  loading: boolean;
}

interface HomepageSpotlightContextValue {
  banners: HeroBannerSlide[];
  carouselSettings: HeroCarouselSettings;
  newsStories: SpotlightNewsStory[];
  publicStatus: PublicHomepagePayload['systemStatus'];
  loadingPublic: boolean;
  selectedNewsArticleId: string | null;
  setSelectedNewsArticleId: (id: string | null) => void;
  refreshPublic: () => Promise<void>;

  // Owner-controlled admin auth (token kept strictly in React memory)
  adminToken: string | null;
  authStatus: HomepageAuthStatus;
  adminBanners: HeroBannerSlide[];
  adminNewsStories: SpotlightNewsStory[];
  adminAuditLogs: EditorialAuditLogEntry[];
  adminStatus: AdminHomepagePayload['systemStatus'] | null;
  refreshAuthStatus: () => Promise<void>;
  refreshAdminState: (tokenOverride?: string | null) => Promise<void>;
  setupAdminPasskey: (password: string) => Promise<{ success: boolean; error?: string }>;
  loginAdminPasskey: (password: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdminPasskey: () => void;

  // Banner CRUD
  uploadBannerImage: (dataUrl: string) => Promise<{ success: boolean; url?: string; error?: string }>;
  createBanner: (payload: Partial<HeroBannerSlide>) => Promise<{ success: boolean; error?: string }>;
  updateBanner: (id: string, payload: Partial<HeroBannerSlide>) => Promise<{ success: boolean; error?: string }>;
  reorderBanners: (orderedIds: string[]) => Promise<{ success: boolean; error?: string }>;
  deleteBanner: (id: string) => Promise<{ success: boolean; error?: string }>;
  updateCarouselSettings: (payload: Partial<HeroCarouselSettings>) => Promise<{ success: boolean; error?: string }>;

  // News & AI Editorial Intelligence
  discoverNewsWithAI: (focusArea: string) => Promise<{
    success: boolean;
    discoveredCount?: number;
    error?: string;
    configured?: boolean;
  }>;
  createNewsStory: (payload: Partial<SpotlightNewsStory>) => Promise<{ success: boolean; error?: string }>;
  updateNewsStory: (id: string, payload: Partial<SpotlightNewsStory>) => Promise<{ success: boolean; error?: string }>;
  deleteNewsStory: (id: string) => Promise<{ success: boolean; error?: string }>;
}

const DEFAULT_CAROUSEL_SETTINGS: HeroCarouselSettings = {
  autoRotate: true,
  intervalMs: 6500,
  transitionDurationMs: 700,
  transitionStyle: 'fade_zoom',
  pauseOnHover: true
};

const DEFAULT_BANNERS: HeroBannerSlide[] = [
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
    createdAt: '',
    updatedAt: ''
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
    createdAt: '',
    updatedAt: ''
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
    createdAt: '',
    updatedAt: ''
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
    createdAt: '',
    updatedAt: ''
  }
];

const HomepageSpotlightContext = createContext<HomepageSpotlightContextValue | undefined>(undefined);

export const HomepageSpotlightProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [banners, setBanners] = useState<HeroBannerSlide[]>(DEFAULT_BANNERS);
  const [carouselSettings, setCarouselSettings] = useState<HeroCarouselSettings>(DEFAULT_CAROUSEL_SETTINGS);
  const [newsStories, setNewsStories] = useState<SpotlightNewsStory[]>([]);
  const [publicStatus, setPublicStatus] = useState<PublicHomepagePayload['systemStatus']>({
    geminiConfigured: false,
    activeBannersCount: DEFAULT_BANNERS.length,
    publishedStoriesCount: 0,
    lastUpdatedAt: ''
  });
  const [loadingPublic, setLoadingPublic] = useState<boolean>(true);
  const [selectedNewsArticleId, setSelectedNewsArticleId] = useState<string | null>(null);

  const [adminToken, setAdminToken] = useState<string | null>(() => getInMemoryAdminToken());
  const [authStatus, setAuthStatus] = useState<HomepageAuthStatus>({
    envConfigured: false,
    hasClaimedCredential: false,
    needsSetup: false,
    authenticated: Boolean(getInMemoryAdminToken()),
    loading: true
  });

  useEffect(() => {
    return subscribeAdminTokenSync((syncedToken) => {
      setAdminToken(syncedToken);
      setAuthStatus((prev) => ({
        ...prev,
        authenticated: Boolean(syncedToken)
      }));
    });
  }, []);
  const [adminBanners, setAdminBanners] = useState<HeroBannerSlide[]>([]);
  const [adminNewsStories, setAdminNewsStories] = useState<SpotlightNewsStory[]>([]);
  const [adminAuditLogs, setAdminAuditLogs] = useState<EditorialAuditLogEntry[]>([]);
  const [adminStatus, setAdminStatus] = useState<AdminHomepagePayload['systemStatus'] | null>(null);

  const applyPublicPayload = useCallback((data: PublicHomepagePayload) => {
    if (Array.isArray(data.banners) && data.banners.length > 0) {
      setBanners(data.banners);
    }
    if (data.carouselSettings) {
      setCarouselSettings(data.carouselSettings);
    }
    if (Array.isArray(data.newsStories)) {
      setNewsStories(data.newsStories);
    }
    if (data.systemStatus) {
      setPublicStatus(data.systemStatus);
    }
  }, []);

  const applyAdminPayload = useCallback((data: AdminHomepagePayload) => {
    if (Array.isArray(data.banners)) setAdminBanners(data.banners);
    if (data.carouselSettings) setCarouselSettings(data.carouselSettings);
    if (Array.isArray(data.newsStories)) setAdminNewsStories(data.newsStories);
    if (Array.isArray(data.auditLogs)) setAdminAuditLogs(data.auditLogs);
    if (data.systemStatus) setAdminStatus(data.systemStatus);
  }, []);

  const refreshPublic = useCallback(async () => {
    try {
      const res = await fetch('/api/homepage/public');
      if (!res.ok) return;
      const data = (await res.json()) as PublicHomepagePayload;
      applyPublicPayload(data);
    } catch {
      // Keep current baseline banners cleanly on transient network interruption
    } finally {
      setLoadingPublic(false);
    }
  }, [applyPublicPayload]);

  const refreshAuthStatus = useCallback(
    async (tokenOverride?: string | null) => {
      const activeToken = tokenOverride !== undefined ? tokenOverride : adminToken;
      try {
        const res = await fetch('/api/homepage/admin/auth/status', {
          headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : {}
        });
        if (!res.ok) return;
        const data = (await res.json()) as Omit<HomepageAuthStatus, 'loading'>;
        setAuthStatus({
          envConfigured: Boolean(data.envConfigured),
          hasClaimedCredential: Boolean(data.hasClaimedCredential),
          needsSetup: Boolean(data.needsSetup),
          authenticated: Boolean(data.authenticated),
          loading: false
        });
        if (!data.authenticated && activeToken) {
          setAdminToken(null);
        }
      } catch {
        setAuthStatus((prev) => ({ ...prev, loading: false }));
      }
    },
    [adminToken]
  );

  const refreshAdminState = useCallback(
    async (tokenOverride?: string | null) => {
      const activeToken = tokenOverride !== undefined ? tokenOverride : adminToken;
      if (!activeToken) return;
      try {
        const res = await fetch('/api/homepage/admin/state', {
          headers: { Authorization: `Bearer ${activeToken}` }
        });
        if (res.status === 401) {
          setAdminToken(null);
          setAuthStatus((prev) => ({ ...prev, authenticated: false }));
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as AdminHomepagePayload;
        applyAdminPayload(data);
      } catch {
        // Ignore transient failure
      }
    },
    [adminToken, applyAdminPayload]
  );

  useEffect(() => {
    void refreshPublic();
    void refreshAuthStatus(null);
  }, [refreshPublic, refreshAuthStatus]);

  const setupAdminPasskey = useCallback(
    async (password: string) => {
      try {
        const res = await fetch('/api/homepage/admin/auth/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password })
        });
        const data = await res.json();
        if (!res.ok || !data.token) {
          return { success: false, error: data.error || 'Could not configure admin passkey.' };
        }
        setInMemoryAdminToken(data.token);
        setAdminToken(data.token);
        setAuthStatus((prev) => ({
          ...prev,
          hasClaimedCredential: true,
          needsSetup: false,
          authenticated: true
        }));
        await refreshAdminState(data.token);
        return { success: true };
      } catch {
        return { success: false, error: 'Network error while saving administrator passkey.' };
      }
    },
    [refreshAdminState]
  );

  const loginAdminPasskey = useCallback(
    async (password: string) => {
      try {
        const res = await fetch('/api/homepage/admin/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password })
        });
        const data = await res.json();
        if (!res.ok || !data.token) {
          return { success: false, error: data.error || 'Authentication failed.' };
        }
        setInMemoryAdminToken(data.token);
        setAdminToken(data.token);
        setAuthStatus((prev) => ({ ...prev, authenticated: true }));
        await refreshAdminState(data.token);
        return { success: true };
      } catch {
        return { success: false, error: 'Network error while verifying administrator passkey.' };
      }
    },
    [refreshAdminState]
  );

  const logoutAdminPasskey = useCallback(() => {
    setInMemoryAdminToken(null);
    setAdminToken(null);
    setAdminBanners([]);
    setAdminNewsStories([]);
    setAdminAuditLogs([]);
    setAuthStatus((prev) => ({ ...prev, authenticated: false }));
  }, []);

  const authorizedFetch = useCallback(
    async (url: string, init: RequestInit) => {
      if (!adminToken) {
        return { ok: false, status: 401, data: { error: 'Please sign in as owner administrator first.' } };
      }
      const res = await fetch(url, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init.headers || {}),
          Authorization: `Bearer ${adminToken}`
        }
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAdminToken(null);
        setAuthStatus((prev) => ({ ...prev, authenticated: false }));
      }
      return { ok: res.ok, status: res.status, data };
    },
    [adminToken]
  );

  const uploadBannerImage = useCallback(
    async (dataUrl: string) => {
      const result = await authorizedFetch('/api/homepage/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl })
      });
      if (!result.ok) {
        return { success: false, error: result.data.error || 'Image upload failed.' };
      }
      await refreshAdminState();
      return { success: true, url: result.data.url as string };
    },
    [authorizedFetch, refreshAdminState]
  );

  const createBanner = useCallback(
    async (payload: Partial<HeroBannerSlide>) => {
      const result = await authorizedFetch('/api/homepage/admin/banners', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (!result.ok) {
        return { success: false, error: result.data.error || 'Could not add banner.' };
      }
      applyAdminPayload(result.data as AdminHomepagePayload);
      await refreshPublic();
      return { success: true };
    },
    [authorizedFetch, applyAdminPayload, refreshPublic]
  );

  const updateBanner = useCallback(
    async (id: string, payload: Partial<HeroBannerSlide>) => {
      const result = await authorizedFetch(`/api/homepage/admin/banners/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      if (!result.ok) {
        return { success: false, error: result.data.error || 'Could not update banner.' };
      }
      applyAdminPayload(result.data as AdminHomepagePayload);
      await refreshPublic();
      return { success: true };
    },
    [authorizedFetch, applyAdminPayload, refreshPublic]
  );

  const reorderBanners = useCallback(
    async (orderedIds: string[]) => {
      const result = await authorizedFetch('/api/homepage/admin/banners/reorder', {
        method: 'PUT',
        body: JSON.stringify({ orderedIds })
      });
      if (!result.ok) {
        return { success: false, error: result.data.error || 'Could not reorder banners.' };
      }
      applyAdminPayload(result.data as AdminHomepagePayload);
      await refreshPublic();
      return { success: true };
    },
    [authorizedFetch, applyAdminPayload, refreshPublic]
  );

  const deleteBanner = useCallback(
    async (id: string) => {
      const result = await authorizedFetch(`/api/homepage/admin/banners/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
      if (!result.ok) {
        return { success: false, error: result.data.error || 'Could not delete banner.' };
      }
      applyAdminPayload(result.data as AdminHomepagePayload);
      await refreshPublic();
      return { success: true };
    },
    [authorizedFetch, applyAdminPayload, refreshPublic]
  );

  const updateCarouselSettings = useCallback(
    async (payload: Partial<HeroCarouselSettings>) => {
      const result = await authorizedFetch('/api/homepage/admin/carousel-settings', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      if (!result.ok) {
        return { success: false, error: result.data.error || 'Could not update carousel settings.' };
      }
      applyAdminPayload(result.data as AdminHomepagePayload);
      await refreshPublic();
      return { success: true };
    },
    [authorizedFetch, applyAdminPayload, refreshPublic]
  );

  const discoverNewsWithAI = useCallback(
    async (focusArea: string) => {
      const result = await authorizedFetch('/api/homepage/admin/news/discover', {
        method: 'POST',
        body: JSON.stringify({ focusArea })
      });
      if (!result.ok) {
        return {
          success: false,
          configured: result.data.configured !== false,
          error: result.data.error || 'Search-grounded discovery failed.'
        };
      }
      applyAdminPayload(result.data as AdminHomepagePayload);
      return {
        success: true,
        discoveredCount: Number(result.data.discoveredCount || 0)
      };
    },
    [authorizedFetch, applyAdminPayload]
  );

  const createNewsStory = useCallback(
    async (payload: Partial<SpotlightNewsStory>) => {
      const result = await authorizedFetch('/api/homepage/admin/news', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (!result.ok) {
        return { success: false, error: result.data.error || 'Could not create news story.' };
      }
      applyAdminPayload(result.data as AdminHomepagePayload);
      await refreshPublic();
      return { success: true };
    },
    [authorizedFetch, applyAdminPayload, refreshPublic]
  );

  const updateNewsStory = useCallback(
    async (id: string, payload: Partial<SpotlightNewsStory>) => {
      const result = await authorizedFetch(`/api/homepage/admin/news/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      if (!result.ok) {
        return { success: false, error: result.data.error || 'Could not update news story.' };
      }
      applyAdminPayload(result.data as AdminHomepagePayload);
      await refreshPublic();
      return { success: true };
    },
    [authorizedFetch, applyAdminPayload, refreshPublic]
  );

  const deleteNewsStory = useCallback(
    async (id: string) => {
      const result = await authorizedFetch(`/api/homepage/admin/news/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
      if (!result.ok) {
        return { success: false, error: result.data.error || 'Could not delete news story.' };
      }
      applyAdminPayload(result.data as AdminHomepagePayload);
      await refreshPublic();
      return { success: true };
    },
    [authorizedFetch, applyAdminPayload, refreshPublic]
  );

  return (
    <HomepageSpotlightContext.Provider
      value={{
        banners,
        carouselSettings,
        newsStories,
        publicStatus,
        loadingPublic,
        selectedNewsArticleId,
        setSelectedNewsArticleId,
        refreshPublic,
        adminToken,
        authStatus,
        adminBanners,
        adminNewsStories,
        adminAuditLogs,
        adminStatus,
        refreshAuthStatus,
        refreshAdminState,
        setupAdminPasskey,
        loginAdminPasskey,
        logoutAdminPasskey,
        uploadBannerImage,
        createBanner,
        updateBanner,
        reorderBanners,
        deleteBanner,
        updateCarouselSettings,
        discoverNewsWithAI,
        createNewsStory,
        updateNewsStory,
        deleteNewsStory
      }}
    >
      {children}
    </HomepageSpotlightContext.Provider>
  );
};

export function useHomepageSpotlight(): HomepageSpotlightContextValue {
  const ctx = useContext(HomepageSpotlightContext);
  if (!ctx) {
    throw new Error('useHomepageSpotlight must be used within HomepageSpotlightProvider');
  }
  return ctx;
}
