import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  FileClock,
  Flag,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  Newspaper,
  Plus,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  XCircle
} from 'lucide-react';
import { useHomepageSpotlight } from '../../context/HomepageSpotlightContext';
import type {
  HeroAccentTheme,
  HeroBannerSlide,
  HeroFocalPoint,
  HeroTransitionStyle,
  NewsCategory,
  NewsModerationStatus,
  NewsSectionTag,
  NewsStoryKind,
  SpotlightNewsStory
} from '../../types/homepageSpotlight';

interface BannerSpotlightManagerProps {
  onNavigate?: (page: string) => void;
  embedded?: boolean;
}

const INTERNAL_DESTINATIONS: Array<{ value: string; label: string }> = [
  { value: 'academy', label: '100 AI Masterclasses (academy)' },
  { value: 'university', label: 'Africa Blockchain University (university)' },
  { value: 'uadc-lab', label: '4D Autonomous Data Center Lab (uadc-lab)' },
  { value: 'solution-factory', label: 'Global Solution Factory (solution-factory)' },
  { value: 'marketplace', label: '60/40 Prompt Marketplace (marketplace)' },
  { value: 'general-marketplace', label: 'General Market (general-marketplace)' },
  { value: 'ce-colony', label: 'Universal CE ColonyV12 Lab (ce-colony)' },
  { value: 'code-vein', label: 'Code Vein V13 Software OS (code-vein)' },
  { value: 'm2m-ore', label: 'Autonomous M2M Economy (m2m-ore)' },
  { value: 'ai-workforce', label: '24/7 AI Workforce (ai-workforce)' },
  { value: 'nova-protocol', label: 'NOVA V16 Protocol (nova-protocol)' },
  { value: 'wallet', label: 'BaaCoin Wallet & Staking (wallet)' },
  { value: 'deal-room', label: 'Global Deal Room (deal-room)' },
  { value: 'news-centre', label: 'BAA AI News Centre (news-centre)' },
  { value: 'free', label: 'Free Builder Resources (free)' }
];

const NEWS_CATEGORIES: NewsCategory[] = [
  'AI',
  'Blockchain',
  'Africa',
  'Education',
  'Business',
  'Innovation',
  'UADC',
  'BAA Announcement'
];

const NEWS_SECTIONS: Array<{ value: NewsSectionTag; label: string }> = [
  { value: 'featured', label: 'Featured Stories' },
  { value: 'latest', label: 'Latest Updates' },
  { value: 'trending', label: 'Trending Innovations' },
  { value: 'africa', label: 'Africa Tech Spotlight' },
  { value: 'uadc', label: 'UADC News & Updates' }
];

const EMPTY_BANNER_DRAFT: Partial<HeroBannerSlide> = {
  themeLabel: 'Featured Campaign Banner',
  title: '',
  subtitle: '',
  description: '',
  ctaLabel: 'Explore Now',
  destinationType: 'internal',
  destinationTarget: 'academy',
  desktopImageUrl: '',
  mobileImageUrl: '',
  focalPoint: 'center',
  accentTheme: 'gold',
  isActive: true
};

const EMPTY_NEWS_DRAFT: Partial<SpotlightNewsStory> = {
  headline: '',
  summary: '',
  fullContent: '',
  storyKind: 'baa_announcement',
  category: 'BAA Announcement',
  sectionTag: 'featured',
  sourceName: 'Billionaires AI Academy',
  sourceUrl: '',
  publishedDate: new Date().toISOString().slice(0, 10),
  internalRoute: 'academy',
  internalActionLabel: 'Open Workspace',
  imageUrl: '',
  status: 'published',
  isFeatured: true
};

export const BannerSpotlightManager: React.FC<BannerSpotlightManagerProps> = ({
  onNavigate,
  embedded = false
}) => {
  const {
    authStatus,
    adminBanners,
    carouselSettings,
    adminNewsStories,
    adminAuditLogs,
    adminStatus,
    setupAdminPasskey,
    loginAdminPasskey,
    logoutAdminPasskey,
    refreshAdminState,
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
  } = useHomepageSpotlight();

  const [activeTab, setActiveTab] = useState<'banners' | 'editorial' | 'audit'>('banners');
  const [passkeyInput, setPasskeyInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Banner editing state
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerDraft, setBannerDraft] = useState<Partial<HeroBannerSlide>>(EMPTY_BANNER_DRAFT);
  const [uploadingField, setUploadingField] = useState<'desktop' | 'mobile' | null>(null);
  const [savingBanner, setSavingBanner] = useState(false);

  // Motion settings draft
  const [motionDraft, setMotionDraft] = useState(carouselSettings);
  const [savingMotion, setSavingMotion] = useState(false);

  // News editorial state
  const [discoveryFocus, setDiscoveryFocus] = useState(
    'Artificial Intelligence, Blockchain Infrastructure, and African Tech Innovation'
  );
  const [discovering, setDiscovering] = useState(false);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [newsDraft, setNewsDraft] = useState<Partial<SpotlightNewsStory>>(EMPTY_NEWS_DRAFT);
  const [storyStatusFilter, setStoryStatusFilter] = useState<'all' | NewsModerationStatus>('all');
  const [savingStory, setSavingStory] = useState(false);

  useEffect(() => {
    setMotionDraft(carouselSettings);
  }, [carouselSettings]);

  useEffect(() => {
    if (authStatus.authenticated) {
      void refreshAdminState();
    }
  }, [authStatus.authenticated, refreshAdminState]);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setFeedbackBanner({ type, text });
    window.setTimeout(() => {
      setFeedbackBanner((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    const res = authStatus.needsSetup
      ? await setupAdminPasskey(passkeyInput)
      : await loginAdminPasskey(passkeyInput);
    setAuthSubmitting(false);

    if (!res.success) {
      setAuthError(res.error || 'Authentication error.');
      return;
    }
    setPasskeyInput('');
  };

  const handleFileUpload = async (
    file: File | undefined,
    targetField: 'desktopImageUrl' | 'mobileImageUrl' | 'newsImageUrl'
  ) => {
    if (!file) return;
    setUploadingField(targetField === 'mobileImageUrl' ? 'mobile' : 'desktop');
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const res = await uploadBannerImage(dataUrl);
      setUploadingField(null);
      if (!res.success || !res.url) {
        showToast('err', res.error || 'Could not upload artwork.');
        return;
      }
      if (targetField === 'newsImageUrl') {
        setNewsDraft((prev) => ({ ...prev, imageUrl: res.url }));
      } else {
        setBannerDraft((prev) => ({ ...prev, [targetField]: res.url }));
      }
      showToast('ok', 'Artwork verified and stored cleanly.');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBanner(true);
    const res = editingBannerId
      ? await updateBanner(editingBannerId, bannerDraft)
      : await createBanner(bannerDraft);
    setSavingBanner(false);

    if (!res.success) {
      showToast('err', res.error || 'Could not save banner.');
      return;
    }
    showToast('ok', editingBannerId ? 'Banner slide updated and published.' : 'New hero banner added.');
    setEditingBannerId(null);
    setBannerDraft(EMPTY_BANNER_DRAFT);
  };

  const handleMoveBanner = async (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= adminBanners.length) return;
    const ids = adminBanners.map((b) => b.id);
    const [moved] = ids.splice(idx, 1);
    ids.splice(targetIdx, 0, moved);
    const res = await reorderBanners(ids);
    if (!res.success) {
      showToast('err', res.error || 'Could not reorder banners.');
    } else {
      showToast('ok', 'Banner display order updated.');
    }
  };

  const handleSaveMotion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMotion(true);
    const res = await updateCarouselSettings(motionDraft);
    setSavingMotion(false);
    if (!res.success) {
      showToast('err', res.error || 'Could not update animation settings.');
    } else {
      showToast('ok', 'Carousel animation settings saved.');
    }
  };

  const handleRunAiDiscovery = async () => {
    setDiscovering(true);
    const res = await discoverNewsWithAI(discoveryFocus);
    setDiscovering(false);
    if (!res.success) {
      showToast('err', res.error || 'AI discovery unavailable.');
    } else {
      showToast(
        'ok',
        `Discovered ${res.discoveredCount ?? 0} Search-Grounded candidate stories for editorial review.`
      );
    }
  };

  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStory(true);
    const res = editingStoryId
      ? await updateNewsStory(editingStoryId, newsDraft)
      : await createNewsStory(newsDraft);
    setSavingStory(false);

    if (!res.success) {
      showToast('err', res.error || 'Could not save news story.');
      return;
    }
    showToast('ok', editingStoryId ? 'Story updated.' : 'Story saved.');
    setEditingStoryId(null);
    setNewsDraft(EMPTY_NEWS_DRAFT);
  };

  const filteredStories = adminNewsStories.filter(
    (s) => storyStatusFilter === 'all' || s.status === storyStatusFilter
  );

  // Unauthenticated Owner Gate UI
  if (!authStatus.authenticated) {
    return (
      <div
        className={`${
          embedded ? '' : 'min-h-screen bg-[#07090F] py-14 px-4 sm:px-6 lg:px-8'
        } text-slate-100`}
      >
        <div className="max-w-lg mx-auto rounded-2xl bg-[#0E131F] border border-[#243047] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FFD700]/10 border border-[#FFD700]/40 flex items-center justify-center text-[#FFD700]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-heading font-bold text-white">
                {authStatus.needsSetup
                  ? 'Initialize Owner Editorial Passkey'
                  : 'Banner & Spotlight Studio Sign-In'}
              </h2>
              <p className="text-xs text-slate-400">
                {authStatus.envConfigured
                  ? 'Protected by server ADMIN_ACCESS_KEY verification.'
                  : authStatus.needsSetup
                  ? 'First-run setup: set your private owner passkey (stored hashed with scrypt on server).'
                  : 'Enter your administrator passkey to edit banners and moderate AI Spotlight news.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {authStatus.needsSetup ? 'Create Owner Passkey (min 8 chars)' : 'Owner Passkey'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={authStatus.needsSetup ? 8 : 1}
                  value={passkeyInput}
                  onChange={(e) => setPasskeyInput(e.target.value)}
                  placeholder="Enter passkey..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#07090F] border border-[#243047] focus:border-[#FFD700] text-sm text-white outline-none"
                />
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={authSubmitting || authStatus.loading}
                className="flex-1 py-2.5 px-5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs uppercase tracking-wider transition cursor-pointer disabled:opacity-60"
              >
                {authSubmitting
                  ? 'Verifying...'
                  : authStatus.needsSetup
                  ? 'Save Passkey & Open Studio'
                  : 'Unlock Studio'}
              </button>

              {onNavigate && !embedded && (
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="px-4 py-2.5 rounded-xl bg-[#131B2E] border border-[#243047] text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer"
                >
                  Back Home
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${
        embedded ? '' : 'min-h-screen bg-[#07090F] py-8 px-4 sm:px-6 lg:px-8'
      } text-slate-100`}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Studio Header */}
        <div className="rounded-2xl bg-[#0E131F] border border-[#243047] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#38BDF8]">
              <ShieldCheck className="w-4 h-4" />
              <span>Owner-Controlled CMS &amp; Editorial Intelligence</span>
            </div>
            <h1 className="text-2xl font-heading font-bold text-white mt-1">
              Homepage Banners &amp; Live AI News Studio
            </h1>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {adminStatus?.activeBannersCount ?? adminBanners.length} active hero banners ·{' '}
              {adminStatus?.publishedStoriesCount ?? 0} published spotlight stories ·{' '}
              {adminStatus?.pendingReviewCount ?? 0} pending review ·{' '}
              {adminStatus?.flaggedCount ?? 0} flagged
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-3.5 py-2 rounded-xl bg-[#07090F] border border-[#243047] hover:border-slate-400 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>View Homepage</span>
              </button>
            )}

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('news-centre')}
                className="px-3.5 py-2 rounded-xl bg-[#07090F] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Newspaper className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>News Centre</span>
              </button>
            )}

            <button
              type="button"
              onClick={logoutAdminPasskey}
              className="px-3.5 py-2 rounded-xl bg-[#07090F] border border-[#243047] hover:border-red-500/60 text-xs font-semibold text-slate-300 hover:text-red-300 flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Session</span>
            </button>
          </div>
        </div>

        {/* Status Feedback */}
        {feedbackBanner && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
              feedbackBanner.type === 'ok'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                : 'bg-red-950/60 border-red-500/40 text-red-300'
            }`}
          >
            {feedbackBanner.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedbackBanner.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#0E131F] border border-[#1E273B] w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('banners')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'banners'
                ? 'bg-[#FFD700] text-[#07090F] font-bold'
                : 'text-slate-300 hover:text-white hover:bg-[#161D2F]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Hero Banners &amp; Motion ({adminBanners.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('editorial')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'editorial'
                ? 'bg-[#38BDF8] text-[#07090F] font-bold'
                : 'text-slate-300 hover:text-white hover:bg-[#161D2F]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI News Editorial Intelligence ({adminNewsStories.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-slate-200 text-[#07090F] font-bold'
                : 'text-slate-300 hover:text-white hover:bg-[#161D2F]'
            }`}
          >
            <FileClock className="w-3.5 h-3.5" />
            <span>Audit Logs ({adminAuditLogs.length})</span>
          </button>
        </div>

        {/* TAB 1: HERO BANNERS & MOTION */}
        {activeTab === 'banners' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Existing Slides + Animation Settings */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl bg-[#0E131F] border border-[#1E273B] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-heading font-bold text-white">
                    Rotating Homepage Banners
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBannerId(null);
                      setBannerDraft(EMPTY_BANNER_DRAFT);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#FFD700]/10 border border-[#FFD700]/40 text-[#FFD700] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Slide</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {adminBanners.map((banner, idx) => (
                    <div
                      key={banner.id}
                      className={`p-3.5 rounded-xl bg-[#090D16] border transition flex flex-col sm:flex-row gap-4 items-start sm:items-center ${
                        banner.isActive ? 'border-[#243047]' : 'border-[#1A2030] opacity-70'
                      }`}
                    >
                      <div className="w-full sm:w-36 h-20 rounded-lg overflow-hidden bg-[#050811] border border-[#1E273B] shrink-0">
                        <img
                          src={banner.desktopImageUrl}
                          alt={banner.title}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="font-semibold text-[#38BDF8]">{banner.themeLabel}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${
                              banner.isActive
                                ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30'
                                : 'bg-slate-900 text-slate-400 border-slate-700'
                            }`}
                          >
                            {banner.isActive ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                        <div className="text-sm font-heading font-bold text-white truncate">
                          {banner.title}
                        </div>
                        <div className="text-xs text-slate-400 truncate">
                          Target: {banner.destinationType} → {banner.destinationTarget}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleMoveBanner(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move banner up"
                          className="p-2 rounded-lg bg-[#0E131F] border border-[#1E273B] text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleMoveBanner(idx, 1)}
                          disabled={idx === adminBanners.length - 1}
                          aria-label="Move banner down"
                          className="p-2 rounded-lg bg-[#0E131F] border border-[#1E273B] text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void updateBanner(banner.id, { isActive: !banner.isActive })}
                          aria-label={banner.isActive ? 'Deactivate banner' : 'Activate banner'}
                          className="p-2 rounded-lg bg-[#0E131F] border border-[#1E273B] text-slate-300 hover:text-[#FFD700] cursor-pointer"
                        >
                          {banner.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBannerId(banner.id);
                            setBannerDraft(banner);
                          }}
                          aria-label="Edit banner"
                          className="p-2 rounded-lg bg-[#0E131F] border border-[#1E273B] text-[#38BDF8] hover:border-[#38BDF8] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteBanner(banner.id)}
                          disabled={adminBanners.length <= 1}
                          aria-label="Delete banner"
                          className="p-2 rounded-lg bg-[#0E131F] border border-[#1E273B] text-red-400 hover:border-red-500 disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Carousel Animation Controls */}
              <form
                onSubmit={handleSaveMotion}
                className="rounded-2xl bg-[#0E131F] border border-[#1E273B] p-5 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#FFD700]" />
                  <h3 className="text-base font-heading font-bold text-white">
                    Carousel Animation Settings
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <label className="space-y-1.5">
                    <span className="text-slate-300 font-medium block">Transition Effect</span>
                    <select
                      value={motionDraft.transitionStyle}
                      onChange={(e) =>
                        setMotionDraft((prev) => ({
                          ...prev,
                          transitionStyle: e.target.value as HeroTransitionStyle
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    >
                      <option value="fade_zoom">Fade &amp; Subtle Zoom</option>
                      <option value="slide">Smooth Horizontal Slide</option>
                      <option value="crossfade">Pure Crossfade</option>
                    </select>
                  </label>

                  <label className="space-y-1.5">
                    <span className="text-slate-300 font-medium block">Rotation Interval (sec)</span>
                    <input
                      type="number"
                      min={3}
                      max={20}
                      step={0.5}
                      value={(motionDraft.intervalMs / 1000).toFixed(1)}
                      onChange={(e) =>
                        setMotionDraft((prev) => ({
                          ...prev,
                          intervalMs: Math.round(Number(e.target.value) * 1000)
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <span className="text-slate-300 font-medium block">Transition Speed (ms)</span>
                    <input
                      type="number"
                      min={250}
                      max={2000}
                      step={50}
                      value={motionDraft.transitionDurationMs}
                      onChange={(e) =>
                        setMotionDraft((prev) => ({
                          ...prev,
                          transitionDurationMs: Number(e.target.value)
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={motionDraft.autoRotate}
                        onChange={(e) =>
                          setMotionDraft((prev) => ({ ...prev, autoRotate: e.target.checked }))
                        }
                        className="accent-[#FFD700]"
                      />
                      <span>Auto-rotate banners</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={motionDraft.pauseOnHover}
                        onChange={(e) =>
                          setMotionDraft((prev) => ({ ...prev, pauseOnHover: e.target.checked }))
                        }
                        className="accent-[#FFD700]"
                      />
                      <span>Pause on hover</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingMotion}
                    className="px-4 py-2 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs cursor-pointer"
                  >
                    {savingMotion ? 'Saving...' : 'Save Motion Settings'}
                  </button>
                </div>
              </form>
            </div>

            {/* Right: Create / Edit Banner Form */}
            <form
              onSubmit={handleSaveBanner}
              className="lg:col-span-5 rounded-2xl bg-[#0E131F] border border-[#243047] p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-heading font-bold text-white">
                  {editingBannerId ? 'Edit Selected Banner' : 'Add New Hero Banner'}
                </h3>
                {editingBannerId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBannerId(null);
                      setBannerDraft(EMPTY_BANNER_DRAFT);
                    }}
                    className="text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">Banner Theme Label</span>
                  <input
                    type="text"
                    required
                    value={bannerDraft.themeLabel || ''}
                    onChange={(e) => setBannerDraft((p) => ({ ...p, themeLabel: e.target.value }))}
                    placeholder="e.g. Banner 5 · Global Hackathon"
                    className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">Main Headline</span>
                  <input
                    type="text"
                    required
                    value={bannerDraft.title || ''}
                    onChange={(e) => setBannerDraft((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Headline text..."
                    className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">Tagline / Subtitle</span>
                  <input
                    type="text"
                    value={bannerDraft.subtitle || ''}
                    onChange={(e) => setBannerDraft((p) => ({ ...p, subtitle: e.target.value }))}
                    placeholder="Learn Today. Lead Tomorrow..."
                    className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">Description</span>
                  <textarea
                    rows={2}
                    value={bannerDraft.description || ''}
                    onChange={(e) => setBannerDraft((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Concise statement visible over contrast scrim..."
                    className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none resize-none"
                  />
                </label>

                {/* Desktop Image Upload + URL */}
                <div className="space-y-1.5">
                  <span className="text-slate-300 font-medium block">Desktop Banner Artwork *</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={bannerDraft.desktopImageUrl || ''}
                      onChange={(e) =>
                        setBannerDraft((p) => ({ ...p, desktopImageUrl: e.target.value }))
                      }
                      placeholder="/assets/hero/... or https://..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                    <label className="px-3 py-2 rounded-xl bg-[#131B2E] border border-[#2C3A57] hover:border-[#FFD700] text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#FFD700]" />
                      <span>{uploadingField === 'desktop' ? 'Uploading' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => void handleFileUpload(e.target.files?.[0], 'desktopImageUrl')}
                      />
                    </label>
                  </div>
                </div>

                {/* Mobile Crop Image Upload + URL */}
                <div className="space-y-1.5">
                  <span className="text-slate-300 font-medium block">
                    Mobile Crop / Portrait Artwork (optional)
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={bannerDraft.mobileImageUrl || ''}
                      onChange={(e) =>
                        setBannerDraft((p) => ({ ...p, mobileImageUrl: e.target.value }))
                      }
                      placeholder="Optional mobile portrait asset..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                    <label className="px-3 py-2 rounded-xl bg-[#131B2E] border border-[#2C3A57] hover:border-[#38BDF8] text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#38BDF8]" />
                      <span>{uploadingField === 'mobile' ? 'Uploading' : 'Mobile'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => void handleFileUpload(e.target.files?.[0], 'mobileImageUrl')}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-slate-300 font-medium">Focal Position</span>
                    <select
                      value={bannerDraft.focalPoint || 'center'}
                      onChange={(e) =>
                        setBannerDraft((p) => ({ ...p, focalPoint: e.target.value as HeroFocalPoint }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    >
                      <option value="center">Center</option>
                      <option value="top">Top</option>
                      <option value="bottom">Bottom</option>
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-slate-300 font-medium">Accent Theme</span>
                    <select
                      value={bannerDraft.accentTheme || 'gold'}
                      onChange={(e) =>
                        setBannerDraft((p) => ({
                          ...p,
                          accentTheme: e.target.value as HeroAccentTheme
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    >
                      <option value="gold">Metallic Gold</option>
                      <option value="cyan">Electric Blue</option>
                      <option value="emerald">Emerald Green</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-slate-300 font-medium">CTA Button Text</span>
                    <input
                      type="text"
                      value={bannerDraft.ctaLabel || ''}
                      onChange={(e) => setBannerDraft((p) => ({ ...p, ctaLabel: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-slate-300 font-medium">Destination Type</span>
                    <select
                      value={bannerDraft.destinationType || 'internal'}
                      onChange={(e) =>
                        setBannerDraft((p) => ({
                          ...p,
                          destinationType: e.target.value as 'internal' | 'external',
                          destinationTarget:
                            e.target.value === 'internal' ? 'academy' : 'https://'
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    >
                      <option value="internal">Internal Platform Hub</option>
                      <option value="external">External HTTPS Link</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">Click Destination Target</span>
                  {bannerDraft.destinationType === 'external' ? (
                    <input
                      type="url"
                      required
                      value={bannerDraft.destinationTarget || ''}
                      onChange={(e) =>
                        setBannerDraft((p) => ({ ...p, destinationTarget: e.target.value }))
                      }
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                  ) : (
                    <select
                      value={bannerDraft.destinationTarget || 'academy'}
                      onChange={(e) =>
                        setBannerDraft((p) => ({ ...p, destinationTarget: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    >
                      {INTERNAL_DESTINATIONS.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  )}
                </label>
              </div>

              <button
                type="submit"
                disabled={savingBanner}
                className="w-full py-2.5 px-5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs uppercase tracking-wider transition cursor-pointer disabled:opacity-60"
              >
                {savingBanner
                  ? 'Saving Banner...'
                  : editingBannerId
                  ? 'Update Hero Banner'
                  : 'Add Banner Slide'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: AI NEWS EDITORIAL INTELLIGENCE */}
        {activeTab === 'editorial' && (
          <div className="space-y-6">
            {/* Search-Grounded Discovery Bar */}
            <div className="rounded-2xl bg-[#0E131F] border border-[#243047] p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#38BDF8]" />
                    <span>Search-Grounded AI News Editorial Intelligence</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Uses live Google Search grounding to gather real external news, check duplicate URLs/headlines, flag missing dates or unverified claims, and queue drafts for your approval.
                  </p>
                </div>

                <div
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold shrink-0 ${
                    adminStatus?.geminiConfigured
                      ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                  }`}
                >
                  {adminStatus?.geminiConfigured
                    ? 'Search Grounding Active (GEMINI_API_KEY Ready)'
                    : 'GEMINI_API_KEY Not Configured — Manual Publishing Ready'}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={discoveryFocus}
                    onChange={(e) => setDiscoveryFocus(e.target.value)}
                    placeholder="Editorial topic focus..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#07090F] border border-[#243047] focus:border-[#38BDF8] text-xs text-white outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleRunAiDiscovery()}
                  disabled={discovering}
                  className="px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F] font-heading font-bold text-xs whitespace-nowrap transition cursor-pointer disabled:opacity-60"
                >
                  {discovering ? 'Scanning Grounded Sources...' : 'Discover & Verify News'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Moderation Queue */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-heading font-bold text-white">
                    Spotlight Moderation Queue
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        'all',
                        'published',
                        'pending_review',
                        'flagged',
                        'scheduled',
                        'draft'
                      ] as const
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStoryStatusFilter(st)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                          storyStatusFilter === st
                            ? 'bg-[#FFD700] text-[#07090F]'
                            : 'bg-[#0E131F] border border-[#1E273B] text-slate-300'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredStories.map((story) => (
                    <div
                      key={story.id}
                      className="rounded-xl bg-[#0E131F] border border-[#1E273B] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded border font-semibold ${
                              story.storyKind === 'baa_announcement'
                                ? 'bg-[#FFD700]/10 text-[#FFD700] border-[#FFD700]/30'
                                : 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/30'
                            }`}
                          >
                            {story.storyKind === 'baa_announcement' ? 'BAA Official' : 'External News'}
                          </span>
                          <span className="text-slate-300 font-medium">{story.category}</span>
                          <span className="text-slate-500 tabular-nums">{story.publishedDate}</span>
                        </div>

                        <span className="px-2 py-0.5 rounded bg-[#07090F] border border-[#243047] text-slate-200 uppercase text-[10px] font-semibold">
                          {story.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm font-heading font-bold text-white">
                          {story.headline}
                        </h4>
                        <p className="text-xs text-slate-400 mt-1">{story.summary}</p>
                        <div className="text-[11px] text-slate-400 mt-1">
                          Source: <span className="text-slate-200">{story.sourceName}</span>
                          {story.sourceUrl && (
                            <span className="ml-2 text-[#38BDF8] truncate">{story.sourceUrl}</span>
                          )}
                        </div>
                      </div>

                      {story.aiVerification?.flaggedClaims?.length > 0 && (
                        <div className="p-2.5 rounded-lg bg-amber-950/50 border border-amber-500/40 text-[11px] text-amber-200 space-y-1">
                          {story.aiVerification.flaggedClaims.map((flag, i) => (
                            <div key={i} className="flex items-start gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>{flag}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {story.status !== 'published' && (
                          <button
                            type="button"
                            onClick={() => void updateNewsStory(story.id, { status: 'published' })}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#07090F] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Publish Live</span>
                          </button>
                        )}
                        {story.status === 'published' && (
                          <button
                            type="button"
                            onClick={() => void updateNewsStory(story.id, { status: 'draft' })}
                            className="px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] text-slate-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Unpublish</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStoryId(story.id);
                            setNewsDraft(story);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] text-[#38BDF8] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit / Schedule</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void updateNewsStory(story.id, { status: 'flagged' })}
                          className="px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] text-amber-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" />
                          <span>Flag</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void updateNewsStory(story.id, { status: 'rejected' })}
                          className="px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] text-slate-400 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteNewsStory(story.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] text-red-400 text-[11px] font-semibold ml-auto cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Manual Composer & Editor */}
              <form
                onSubmit={handleSaveStory}
                className="lg:col-span-5 rounded-2xl bg-[#0E131F] border border-[#243047] p-5 space-y-3.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-heading font-bold text-white">
                    {editingStoryId ? 'Edit Spotlight Story' : 'Publish Announcement or News'}
                  </h3>
                  {editingStoryId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStoryId(null);
                        setNewsDraft(EMPTY_NEWS_DRAFT);
                      }}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      New Story
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium">Story Classification</span>
                    <select
                      value={newsDraft.storyKind || 'baa_announcement'}
                      onChange={(e) =>
                        setNewsDraft((p) => ({
                          ...p,
                          storyKind: e.target.value as NewsStoryKind
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    >
                      <option value="baa_announcement">BAA Announcement</option>
                      <option value="external_news">Verified External News</option>
                    </select>
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium">Moderation Status</span>
                    <select
                      value={newsDraft.status || 'published'}
                      onChange={(e) =>
                        setNewsDraft((p) => ({
                          ...p,
                          status: e.target.value as NewsModerationStatus
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    >
                      <option value="published">Publish Immediately</option>
                      <option value="scheduled">Schedule Publication</option>
                      <option value="pending_review">Pending Review</option>
                      <option value="draft">Save Draft</option>
                    </select>
                  </label>
                </div>

                {newsDraft.status === 'scheduled' && (
                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#FFD700]" />
                      <span>Schedule Date &amp; Time</span>
                    </span>
                    <input
                      type="datetime-local"
                      required
                      value={newsDraft.scheduledFor ? newsDraft.scheduledFor.slice(0, 16) : ''}
                      onChange={(e) =>
                        setNewsDraft((p) => ({
                          ...p,
                          scheduledFor: e.target.value ? new Date(e.target.value).toISOString() : ''
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                  </label>
                )}

                <label className="space-y-1 block">
                  <span className="text-slate-300 font-medium">Headline *</span>
                  <input
                    type="text"
                    required
                    value={newsDraft.headline || ''}
                    onChange={(e) => setNewsDraft((p) => ({ ...p, headline: e.target.value }))}
                    placeholder="Concise factual headline..."
                    className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-slate-300 font-medium">Summary *</span>
                  <textarea
                    rows={2}
                    required
                    value={newsDraft.summary || ''}
                    onChange={(e) => setNewsDraft((p) => ({ ...p, summary: e.target.value }))}
                    placeholder="Short ticker & card summary..."
                    className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none resize-none"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-slate-300 font-medium">Full Article Text</span>
                  <textarea
                    rows={3}
                    value={newsDraft.fullContent || ''}
                    onChange={(e) => setNewsDraft((p) => ({ ...p, fullContent: e.target.value }))}
                    placeholder="Full editorial copy displayed in AI News Centre..."
                    className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none resize-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium">Category</span>
                    <select
                      value={newsDraft.category || 'AI'}
                      onChange={(e) =>
                        setNewsDraft((p) => ({ ...p, category: e.target.value as NewsCategory }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    >
                      {NEWS_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium">News Centre Section</span>
                    <select
                      value={newsDraft.sectionTag || 'featured'}
                      onChange={(e) =>
                        setNewsDraft((p) => ({
                          ...p,
                          sectionTag: e.target.value as NewsSectionTag
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    >
                      {NEWS_SECTIONS.map((sec) => (
                        <option key={sec.value} value={sec.value}>
                          {sec.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium">Source Name</span>
                    <input
                      type="text"
                      value={newsDraft.sourceName || ''}
                      onChange={(e) => setNewsDraft((p) => ({ ...p, sourceName: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium">Published Date</span>
                    <input
                      type="date"
                      value={newsDraft.publishedDate || ''}
                      onChange={(e) =>
                        setNewsDraft((p) => ({ ...p, publishedDate: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                  </label>
                </div>

                {newsDraft.storyKind === 'external_news' && (
                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium">Verified Source URL *</span>
                    <input
                      type="url"
                      required
                      value={newsDraft.sourceUrl || ''}
                      onChange={(e) => setNewsDraft((p) => ({ ...p, sourceUrl: e.target.value }))}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                  </label>
                )}

                <div className="space-y-1.5">
                  <span className="text-slate-300 font-medium block">Article Image (optional)</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newsDraft.imageUrl || ''}
                      onChange={(e) => setNewsDraft((p) => ({ ...p, imageUrl: e.target.value }))}
                      placeholder="/assets/... or upload"
                      className="flex-1 px-3 py-2 rounded-xl bg-[#07090F] border border-[#243047] text-white outline-none"
                    />
                    <label className="px-3 py-2 rounded-xl bg-[#131B2E] border border-[#2C3A57] text-slate-200 font-semibold flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#FFD700]" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => void handleFileUpload(e.target.files?.[0], 'newsImageUrl')}
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingStory}
                  className="w-full py-2.5 px-5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-60"
                >
                  {savingStory
                    ? 'Saving...'
                    : editingStoryId
                    ? 'Save Story Changes'
                    : 'Submit News Story'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: EDITORIAL AUDIT LOGS */}
        {activeTab === 'audit' && (
          <div className="rounded-2xl bg-[#0E131F] border border-[#1E273B] overflow-hidden">
            <div className="p-4 border-b border-[#1E273B]">
              <h2 className="text-base font-heading font-bold text-white">
                Persistent Publication &amp; Banner Audit Log
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090D16] text-slate-400 border-b border-[#1E273B]">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#182032]">
                  {adminAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#12192A]/50">
                      <td className="py-3 px-4 text-slate-400 tabular-nums whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#38BDF8] whitespace-nowrap">
                        {log.actor}
                      </td>
                      <td className="py-3 px-4 text-[#FFD700] font-medium whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 text-slate-200">{log.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BannerSpotlightManager;
