import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  FileText,
  Globe2,
  Layers,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Wrench
} from 'lucide-react';
import type {
  BoothMediaItem,
  BoothMeetingBooking,
  CityCategoryId,
  EventDeliveryFormat,
  ExhibitionBooth,
  ExhibitionCity,
  ExhibitorPackage,
  ExhibitorProfile,
  ExpoversePaymentRecord,
  VisitorEnquiry
} from '../../types/expoverse';
import type { ExpoverseTab } from '../../components/expoverse/ExpoverseNavBar';
import { ExpoverseMediaFrame } from '../../components/expoverse/ExpoverseVisualScene';

interface ExpoverseExhibitorPortalProps {
  cities: ExhibitionCity[];
  packages: ExhibitorPackage[];
  publishedBooths?: ExhibitionBooth[];
  programmesCount?: number;
  paystackConfigured: boolean;
  geminiConfigured?: boolean;
  exhibitorToken: string | null;
  onSetExhibitorToken: (token: string | null) => void;
  onOpenBooth: (boothSlug: string) => void;
  onNavigateTab?: (tab: ExpoverseTab) => void;
  onRefreshUniverse: () => void;
}

type PublicPortalView = 'overview' | 'booth_forge_details' | 'packages_matrix';
type WorkspaceTab = 'overview' | 'booth_forge' | 'booths_editor' | 'leads_meetings' | 'billing';

const SUPPORTED_LANGUAGES = [
  'English',
  'Yoruba',
  'Hausa',
  'Igbo',
  'Swahili',
  'French',
  'Arabic',
  'Chinese'
];

export const ExpoverseExhibitorPortal: React.FC<ExpoverseExhibitorPortalProps> = ({
  cities,
  packages,
  publishedBooths = [],
  programmesCount = 24,
  paystackConfigured,
  geminiConfigured = false,
  exhibitorToken,
  onSetExhibitorToken,
  onOpenBooth,
  onNavigateTab,
  onRefreshUniverse
}) => {
  const [publicView, setPublicView] = useState<PublicPortalView>('overview');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('overview');
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Auth form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [citySlug, setCitySlug] = useState<CityCategoryId>('ai-innovation');
  const [sector, setSector] = useState('Applied AI Systems');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [selectedPkgId, setSelectedPkgId] = useState(packages[0]?.id || 'pkg-discovery');

  // Interactive BOOTH FORGE blueprint previewer (for pre-login inspection)
  const [previewCityId, setPreviewCityId] = useState<CityCategoryId>('ai-innovation');
  const [previewOrgName, setPreviewOrgName] = useState('Aurora Robotics & Clean Grid');
  const [previewSector, setPreviewSector] = useState('Autonomous Energy & IoT');

  // Authenticated workspace state
  const [profile, setProfile] = useState<ExhibitorProfile | null>(null);
  const [booths, setBooths] = useState<ExhibitionBooth[]>([]);
  const [enquiries, setEnquiries] = useState<VisitorEnquiry[]>([]);
  const [meetings, setMeetings] = useState<BoothMeetingBooking[]>([]);
  const [payments, setPayments] = useState<ExpoversePaymentRecord[]>([]);
  const [workspacePackages, setWorkspacePackages] = useState<ExhibitorPackage[]>(packages);

  // BOOTH FORGE AI Studio state
  const [forgeCityId, setForgeCityId] = useState<CityCategoryId>('ai-innovation');
  const [forgeSummary, setForgeSummary] = useState('');
  const [forgeLanguages, setForgeLanguages] = useState<string[]>(['English', 'French', 'Swahili', 'Yoruba']);
  const [forgeLoading, setForgeLoading] = useState(false);

  // Manual Custom Draft Booth builder
  const [manualName, setManualName] = useState('');
  const [manualTagline, setManualTagline] = useState('');
  const [manualDescription, setManualDescription] = useState('');
  const [manualCityId, setManualCityId] = useState<CityCategoryId>('ai-innovation');
  const [manualCategory, setManualCategory] = useState('');
  const [manualWebsite, setManualWebsite] = useState('');
  const [manualLoading, setManualLoading] = useState(false);

  // Inline booth editors
  const [activeToolByBooth, setActiveToolByBooth] = useState<
    Record<string, 'none' | 'edit_profile' | 'add_product' | 'add_media' | 'edit_ambassador'>
  >({});

  // Booth profile editor fields
  const [editBoothName, setEditBoothName] = useState('');
  const [editBoothTagline, setEditBoothTagline] = useState('');
  const [editBoothDesc, setEditBoothDesc] = useState('');
  const [editBoothWebsite, setEditBoothWebsite] = useState('');
  const [editBoothBanner, setEditBoothBanner] = useState('');

  // Add product fields
  const [prodTitle, setProdTitle] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodSummary, setProdSummary] = useState('');
  const [prodPriceLabel, setProdPriceLabel] = useState('Request Demo');

  // Add media fields
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaType, setMediaType] = useState<BoothMediaItem['mediaType']>('video_demo');
  const [mediaUrl, setMediaUrl] = useState('/assets/expoverse/expoverse_autonomous_booth.jpg');
  const [mediaDelivery, setMediaDelivery] = useState<EventDeliveryFormat>('prerecorded');
  const [mediaDuration, setMediaDuration] = useState('4 min walkthrough');

  // AI Ambassador editor fields
  const [ambEnabled, setAmbEnabled] = useState(true);
  const [ambName, setAmbName] = useState('');
  const [ambGreeting, setAmbGreeting] = useState('');
  const [ambSpec, setAmbSpec] = useState('');
  const [ambEmail, setAmbEmail] = useState('');
  const [ambLanguages, setAmbLanguages] = useState<string[]>(['English']);

  // Leads filters
  const [leadSearch, setLeadSearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<'ALL' | 'new' | 'escalated'>('ALL');

  // Paystack verification reference
  const [verifyRef, setVerifyRef] = useState('');

  const fetchMyWorkspace = useCallback(
    async (token: string) => {
      setLoading(true);
      try {
        const resp = await fetch('/api/expoverse/exhibitor/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!resp.ok) {
          if (resp.status === 401) {
            onSetExhibitorToken(null);
            setProfile(null);
          }
          return;
        }
        const data = await resp.json();
        setProfile(data.exhibitor);
        setBooths(data.booths || []);
        setEnquiries(data.enquiries || []);
        setMeetings(data.meetings || []);
        setPayments(data.payments || []);
        if (Array.isArray(data.packages)) setWorkspacePackages(data.packages);
        if (data.exhibitor?.citySlug) {
          setForgeCityId(data.exhibitor.citySlug);
          setManualCityId(data.exhibitor.citySlug);
        }
      } catch {
        setStatusMessage({ type: 'err', text: 'Unable to load exhibitor workspace right now. Please retry.' });
      } finally {
        setLoading(false);
      }
    },
    [onSetExhibitorToken]
  );

  useEffect(() => {
    if (exhibitorToken) {
      fetchMyWorkspace(exhibitorToken);
    } else {
      setProfile(null);
    }
  }, [exhibitorToken, fetchMyWorkspace]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);
    try {
      const endpoint =
        authMode === 'register' ? '/api/expoverse/auth/register' : '/api/expoverse/auth/login';
      const body =
        authMode === 'register'
          ? {
              email,
              password,
              fullName,
              organizationName,
              country,
              citySlug,
              sector,
              websiteUrl,
              packageId: selectedPkgId
            }
          : { email, password };

      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await resp.json();
      if (!resp.ok || !data.token) {
        setStatusMessage({ type: 'err', text: data.error || 'Authentication failed.' });
        return;
      }
      onSetExhibitorToken(data.token);
      setWorkspaceTab('overview');
      setStatusMessage({
        type: 'ok',
        text:
          authMode === 'register'
            ? 'Exhibitor workspace created. Open the BOOTH FORGE Studio tab to generate your first exhibition draft.'
            : 'Signed in to your Exhibitor Command Dashboard.'
      });
    } catch {
      setStatusMessage({ type: 'err', text: 'Network error while connecting to EXPOVERSE.' });
    } finally {
      setLoading(false);
    }
  };

  const toggleForgeLang = (lang: string) => {
    setForgeLanguages((prev) =>
      prev.includes(lang) ? (prev.length > 1 ? prev.filter((l) => l !== lang) : prev) : [...prev, lang]
    );
  };

  const handleRunBoothForge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exhibitorToken) return;
    setForgeLoading(true);
    setStatusMessage(null);
    try {
      const resp = await fetch('/api/expoverse/exhibitor/booth-forge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${exhibitorToken}`
        },
        body: JSON.stringify({
          cityId: forgeCityId,
          productSummary: forgeSummary,
          preferredLanguages: forgeLanguages
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        setStatusMessage({ type: 'err', text: data.error || 'BOOTH FORGE failed.' });
        return;
      }
      setForgeSummary('');
      setStatusMessage({
        type: 'ok',
        text: `${data.notice} (${data.aiProvider === 'gemini-4-hydrogen' ? 'Gemini AI' : 'Structured Catalog Blueprint'})`
      });
      await fetchMyWorkspace(exhibitorToken);
      setWorkspaceTab('booths_editor');
    } finally {
      setForgeLoading(false);
    }
  };

  const handleCreateManualBooth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exhibitorToken) return;
    setManualLoading(true);
    setStatusMessage(null);
    try {
      const resp = await fetch('/api/expoverse/exhibitor/booths', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${exhibitorToken}`
        },
        body: JSON.stringify({
          name: manualName,
          tagline: manualTagline,
          description: manualDescription,
          cityId: manualCityId,
          category: manualCategory || profile?.sector || 'Technology',
          websiteUrl: manualWebsite || profile?.websiteUrl || ''
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        setStatusMessage({ type: 'err', text: data.error || 'Could not create custom draft booth.' });
        return;
      }
      setManualName('');
      setManualTagline('');
      setManualDescription('');
      setStatusMessage({
        type: 'ok',
        text: `Created custom draft booth "${data.booth.name}". Review and submit it for Owner moderation when ready.`
      });
      await fetchMyWorkspace(exhibitorToken);
      setWorkspaceTab('booths_editor');
    } finally {
      setManualLoading(false);
    }
  };

  const openBoothTool = (
    booth: ExhibitionBooth,
    tool: 'none' | 'edit_profile' | 'add_product' | 'add_media' | 'edit_ambassador'
  ) => {
    const current = activeToolByBooth[booth.id] || 'none';
    const next = current === tool ? 'none' : tool;
    setActiveToolByBooth((prev) => ({ ...prev, [booth.id]: next }));
    if (next === 'edit_profile') {
      setEditBoothName(booth.name);
      setEditBoothTagline(booth.tagline);
      setEditBoothDesc(booth.description);
      setEditBoothWebsite(booth.websiteUrl || '');
      setEditBoothBanner(booth.bannerUrl || '');
    } else if (next === 'edit_ambassador') {
      setAmbEnabled(booth.ambassador.enabled);
      setAmbName(booth.ambassador.ambassadorName);
      setAmbGreeting(booth.ambassador.greeting);
      setAmbSpec(booth.ambassador.specialization);
      setAmbEmail(booth.ambassador.escalationEmail);
      setAmbLanguages(booth.ambassador.languages || ['English']);
    }
  };

  const handleSaveBoothProfile = async (e: React.FormEvent, boothId: string) => {
    e.preventDefault();
    if (!exhibitorToken) return;
    const resp = await fetch(`/api/expoverse/exhibitor/booths/${boothId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${exhibitorToken}`
      },
      body: JSON.stringify({
        name: editBoothName,
        tagline: editBoothTagline,
        description: editBoothDesc,
        websiteUrl: editBoothWebsite,
        bannerUrl: editBoothBanner
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setStatusMessage({ type: 'err', text: data.error || 'Could not save booth details.' });
      return;
    }
    setActiveToolByBooth((prev) => ({ ...prev, [boothId]: 'none' }));
    setStatusMessage({ type: 'ok', text: 'Booth profile updated.' });
    await fetchMyWorkspace(exhibitorToken);
  };

  const handleSaveAmbassador = async (e: React.FormEvent, booth: ExhibitionBooth) => {
    e.preventDefault();
    if (!exhibitorToken) return;
    const resp = await fetch(`/api/expoverse/exhibitor/booths/${booth.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${exhibitorToken}`
      },
      body: JSON.stringify({
        ambassador: {
          ...booth.ambassador,
          enabled: ambEnabled,
          ambassadorName: ambName,
          greeting: ambGreeting,
          specialization: ambSpec,
          escalationEmail: ambEmail,
          languages: ambLanguages.length ? ambLanguages : ['English']
        }
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setStatusMessage({ type: 'err', text: data.error || 'Could not update AI Ambassador configuration.' });
      return;
    }
    setActiveToolByBooth((prev) => ({ ...prev, [booth.id]: 'none' }));
    setStatusMessage({ type: 'ok', text: 'AI Booth Ambassador settings saved.' });
    await fetchMyWorkspace(exhibitorToken);
  };

  const handleAddProduct = async (e: React.FormEvent, boothId: string) => {
    e.preventDefault();
    if (!exhibitorToken) return;
    const resp = await fetch(`/api/expoverse/exhibitor/booths/${boothId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${exhibitorToken}`
      },
      body: JSON.stringify({
        newProduct: {
          title: prodTitle,
          category: prodCategory || profile?.sector || 'Technology',
          summary: prodSummary,
          priceLabel: prodPriceLabel,
          ctaLabel: 'Request Demo'
        }
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setStatusMessage({ type: 'err', text: data.error || 'Could not add product.' });
      return;
    }
    setProdTitle('');
    setProdSummary('');
    setActiveToolByBooth((prev) => ({ ...prev, [boothId]: 'none' }));
    setStatusMessage({ type: 'ok', text: 'Product demo card added to your booth.' });
    await fetchMyWorkspace(exhibitorToken);
  };

  const handleAddMedia = async (e: React.FormEvent, boothId: string) => {
    e.preventDefault();
    if (!exhibitorToken) return;
    const resp = await fetch(`/api/expoverse/exhibitor/booths/${boothId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${exhibitorToken}`
      },
      body: JSON.stringify({
        newMedia: {
          title: mediaTitle,
          mediaType,
          assetUrl: mediaUrl,
          deliveryFormat: mediaDelivery,
          durationLabel: mediaDuration
        }
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setStatusMessage({ type: 'err', text: data.error || 'Could not add media asset.' });
      return;
    }
    setMediaTitle('');
    setActiveToolByBooth((prev) => ({ ...prev, [boothId]: 'none' }));
    setStatusMessage({ type: 'ok', text: 'Demo media item added to your booth.' });
    await fetchMyWorkspace(exhibitorToken);
  };

  const handleSubmitForModeration = async (boothId: string) => {
    if (!exhibitorToken) return;
    setStatusMessage(null);
    const resp = await fetch(`/api/expoverse/exhibitor/booths/${boothId}/submit-review`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${exhibitorToken}` }
    });
    const data = await resp.json();
    if (!resp.ok) {
      setStatusMessage({ type: 'err', text: data.error || 'Submission failed.' });
      return;
    }
    setStatusMessage({ type: 'ok', text: data.message });
    await fetchMyWorkspace(exhibitorToken);
    onRefreshUniverse();
  };

  const handleInitPaystackUpgrade = async (pkgId: string) => {
    if (!exhibitorToken) return;
    setStatusMessage(null);
    const resp = await fetch('/api/expoverse/payments/initialize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${exhibitorToken}`
      },
      body: JSON.stringify({ packageId: pkgId })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setStatusMessage({ type: 'err', text: data.error || 'Checkout locked.' });
      return;
    }
    setVerifyRef(data.reference);
    setStatusMessage({
      type: 'ok',
      text: `Checkout initialized (Ref: ${data.reference}) for ${data.currency} ${Number(data.authoritativeAmountMajor).toLocaleString()}. Complete payment at: ${data.authorization_url}`
    });
    await fetchMyWorkspace(exhibitorToken);
  };

  const handleVerifyPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exhibitorToken || !verifyRef.trim()) return;
    const resp = await fetch('/api/expoverse/payments/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${exhibitorToken}`
      },
      body: JSON.stringify({ reference: verifyRef.trim() })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setStatusMessage({ type: 'err', text: data.error || 'Payment not verified.' });
      return;
    }
    setStatusMessage({ type: 'ok', text: 'Payment verified and exhibitor tier upgraded.' });
    await fetchMyWorkspace(exhibitorToken);
    onRefreshUniverse();
  };

  const handleMeetingAction = async (
    meetingId: string,
    status: 'confirmed' | 'cancelled' | 'completed'
  ) => {
    if (!exhibitorToken) return;
    const resp = await fetch(`/api/expoverse/exhibitor/meetings/${meetingId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${exhibitorToken}`
      },
      body: JSON.stringify({ status })
    });
    if (resp.ok) {
      setStatusMessage({ type: 'ok', text: `Meeting status updated to ${status}.` });
      await fetchMyWorkspace(exhibitorToken);
    }
  };

  const formatPackagePrice = (pkg: ExhibitorPackage) => {
    if (pkg.billingCycle === 'free') return 'Free Tier';
    if (pkg.billingCycle === 'custom') return 'Custom Terms';
    return pkg.currencyDisplay === 'USD'
      ? `$${pkg.priceUsd.toLocaleString()} / mo`
      : `₦${pkg.priceNgn.toLocaleString()} / mo`;
  };

  const selectedPkg = useMemo(
    () => packages.find((p) => p.id === selectedPkgId) || packages[0],
    [packages, selectedPkgId]
  );

  const previewCity = useMemo(
    () => cities.find((c) => c.id === previewCityId) || cities[0],
    [cities, previewCityId]
  );

  const activePackage = useMemo(
    () => workspacePackages.find((p) => p.id === profile?.packageId) || workspacePackages[0],
    [workspacePackages, profile?.packageId]
  );

  const filteredEnquiries = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (enquiryStatusFilter !== 'ALL' && item.status !== enquiryStatusFilter) return false;
      if (!q) return true;
      return (
        item.visitorName.toLowerCase().includes(q) ||
        item.visitorEmail.toLowerCase().includes(q) ||
        item.visitorOrg.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, leadSearch, enquiryStatusFilter]);

  const filteredMeetings = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    if (!q) return meetings;
    return meetings.filter(
      (m) =>
        m.visitorName.toLowerCase().includes(q) ||
        m.visitorEmail.toLowerCase().includes(q) ||
        m.topic.toLowerCase().includes(q)
    );
  }, [meetings, leadSearch]);

  // =========================================================================
  // PRE-LOGIN PORTAL: COMPLETE DETAILS, BOOTH FORGE STUDIO OVERVIEW & ONBOARDING
  // =========================================================================
  if (!exhibitorToken || !profile) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
        {/* Hero Header + Live Ecosystem Metrics */}
        <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 lg:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono text-[#FFD700] uppercase tracking-wider">
                BAA EXPOVERSE · Exhibitor Portal &amp; BOOTH FORGE Studio
              </div>
              <h1 className="text-2xl sm:text-4xl font-heading font-bold text-white tracking-tight">
                Build, Manage &amp; Publish Your Permanent Virtual Exhibition Booth
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Launch a permanent organizational pavilion across 12 Exhibition Cities and connect with 24 Global Innovation Summits. Use BOOTH FORGE to assemble structured product cards, demo media, and an 8-language AI Booth Ambassador before submitting for Platform Owner verification.
              </p>
            </div>

            {loading && exhibitorToken ? (
              <div className="text-xs font-mono text-[#38BDF8] px-3 py-2 border border-[#1E273B] rounded-lg bg-[#07090F]">
                Restoring workspace session...
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('cities')}
                    className="px-3.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-slate-200 cursor-pointer transition whitespace-nowrap shrink-0"
                  >
                    Browse 12 Exhibition Cities
                  </button>
                )}
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('programmes')}
                    className="px-3.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#FFD700] text-xs font-semibold text-[#FFD700] cursor-pointer transition whitespace-nowrap shrink-0"
                  >
                    View {programmesCount} Global Summits
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 4-Column Ecosystem Readiness Strip (Live Counts Only) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5 border-t border-[#1E273B]">
            <div className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B]">
              <div className="text-xs text-slate-400">Permanent Exhibition Cities</div>
              <div className="text-xl font-mono font-bold text-white tabular-nums mt-1">
                {cities.length} Cities
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">AI, Web3, Compute, Fintech &amp; more</div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B]">
              <div className="text-xs text-slate-400">Live Published Pavilions</div>
              <div className="text-xl font-mono font-bold text-[#38BDF8] tabular-nums mt-1">
                {publishedBooths.length} Active
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Owner-moderated directory</div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B]">
              <div className="text-xs text-slate-400">BOOTH FORGE AI Builder</div>
              <div className="text-xl font-mono font-bold text-[#FFD700] tabular-nums mt-1">
                {geminiConfigured ? 'Gemini Active' : 'Blueprint Engine'}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Draft-first with Owner gate</div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B]">
              <div className="text-xs text-slate-400">Package Tiers &amp; Settlement</div>
              <div className="text-xl font-mono font-bold text-emerald-400 tabular-nums mt-1">
                {packages.length} Tiers
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {paystackConfigured ? 'Paystack verification active' : 'Discovery free · Paystack key pending'}
              </div>
            </div>
          </div>
        </section>

        {/* Public Portal Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#1E273B] pb-3">
          {(
            [
              { id: 'overview', label: '01. Portal Dashboard & Onboarding', icon: Layers },
              { id: 'booth_forge_details', label: '02. BOOTH FORGE Studio Details & Blueprint', icon: Sparkles },
              { id: 'packages_matrix', label: '03. Package Tiers & Quota Matrix', icon: CreditCard }
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = publicView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPublicView(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#FFD700] text-[#07090F] border-[#FFD700]'
                    : 'bg-[#0E131F] text-slate-300 border-[#1E273B] hover:border-[#38BDF8]/60 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* =============================================================== */}
        {/* SUBVIEW 1: OVERVIEW DASHBOARD + REGISTER / SIGN IN              */}
        {/* =============================================================== */}
        {publicView === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Operational Capabilities, Workflow & Reference Booths */}
            <div className="lg:col-span-7 space-y-6">
              {/* What You Get in Your Exhibitor Command Dashboard */}
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-5">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#38BDF8] uppercase">
                    Inside Your Exhibitor Workspace
                  </div>
                  <h2 className="text-xl font-heading font-bold text-white">
                    Complete Digital Pavilion Management &amp; Lead Capture
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Every verified organization receives an isolated command dashboard backed by the BAA EXPOVERSE database.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-1.5">
                    <div className="flex items-center gap-2 font-heading font-bold text-white">
                      <Sparkles className="w-4 h-4 text-[#FFD700]" />
                      <span>BOOTH FORGE AI Draft Generator</span>
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                      Converts a brief technology description into a structured draft pavilion, product demo cards, and an AI guide configuration ready for human review.
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-1.5">
                    <div className="flex items-center gap-2 font-heading font-bold text-white">
                      <Bot className="w-4 h-4 text-[#38BDF8]" />
                      <span>Multilingual AI Booth Ambassador</span>
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                      Answers visitor questions in 8 languages (English, Yoruba, Hausa, Igbo, Swahili, French, Arabic, Chinese) with transparent AI disclosure and direct human escalation.
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-1.5">
                    <div className="flex items-center gap-2 font-heading font-bold text-white">
                      <Mail className="w-4 h-4 text-emerald-400" />
                      <span>Enquiry Inbox &amp; 1-on-1 Briefings</span>
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                      Capture visitor enquiries, track escalated human requests, and confirm or decline timezone-aware 1-on-1 meeting slots from one dashboard.
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-1.5">
                    <div className="flex items-center gap-2 font-heading font-bold text-white">
                      <ShieldCheck className="w-4 h-4 text-[#FFD700]" />
                      <span>Platform Owner Moderation Gate</span>
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                      Draft booths remain private until you review, add your media/product cards, and explicitly submit them for Platform Owner approval.
                    </p>
                  </div>
                </div>

                {/* 4-Step Admission Workflow */}
                <div className="pt-4 border-t border-[#1E273B] space-y-3">
                  <div className="text-xs font-mono text-slate-400 uppercase">
                    4-Step Exhibitor Admission &amp; Publication Pipeline
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {[
                      {
                        step: '01. Account & Tier',
                        desc: 'Register your organization and select a package tier (starts free with Discovery Booth).'
                      },
                      {
                        step: '02. BOOTH FORGE Draft',
                        desc: 'Run BOOTH FORGE or compose a manual booth draft inside your target Exhibition City.'
                      },
                      {
                        step: '03. Catalog & Ambassador',
                        desc: 'Add product cards, prerecorded/live demo links, and customize AI Ambassador responses.'
                      },
                      {
                        step: '04. Owner Verification',
                        desc: 'Submit your approved draft for Platform Owner review to publish live in the City Hall.'
                      }
                    ].map((s) => (
                      <div key={s.step} className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B]">
                        <div className="font-mono font-bold text-[#FFD700]">{s.step}</div>
                        <p className="text-slate-300 mt-1 leading-snug">{s.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Published Anchor & Reference Booths */}
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-heading font-bold text-white">
                      Inspect Live Published Reference Pavilions ({publishedBooths.length})
                    </h2>
                    <p className="text-xs text-slate-400">
                      Preview how approved booths, product kiosks, and AI Ambassadors appear to global visitors.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPublicView('booth_forge_details')}
                    className="text-xs font-semibold text-[#38BDF8] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>Explore BOOTH FORGE Blueprint</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {publishedBooths.length === 0 ? (
                  <div className="p-4 rounded-lg bg-[#07090F] border border-[#1E273B] text-xs text-slate-400">
                    Connect to the EXPOVERSE server to browse published anchor pavilions, or register below to build the next pavilion.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {publishedBooths.slice(0, 4).map((booth) => (
                      <button
                        key={booth.id}
                        type="button"
                        onClick={() => onOpenBooth(booth.slug)}
                        className="text-left p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B] hover:border-[#38BDF8] transition cursor-pointer space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                          <span className="text-[#FFD700] truncate">{booth.category}</span>
                          <span>{booth.country}</span>
                        </div>
                        <div className="text-sm font-heading font-bold text-white truncate">
                          {booth.name}
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-2">{booth.tagline}</p>
                        <div className="pt-1 text-[11px] font-semibold text-[#38BDF8] flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          <span>Inspect Live Booth</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Registration & Sign-In Card */}
            <div className="lg:col-span-5 bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-mono text-[#FFD700] uppercase">
                  Exhibitor Access Portal
                </div>
                <h2 className="text-lg font-heading font-bold text-white">
                  {authMode === 'register' ? 'Create Exhibitor Workspace' : 'Sign In to Your Dashboard'}
                </h2>
              </div>

              <div className="flex items-center gap-2 border-b border-[#1E273B] pb-4">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setStatusMessage(null);
                  }}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    authMode === 'register'
                      ? 'bg-[#FFD700] text-[#07090F]'
                      : 'bg-[#07090F] text-slate-300 border border-[#1E273B]'
                  }`}
                >
                  Register New Exhibitor
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setStatusMessage(null);
                  }}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    authMode === 'login'
                      ? 'bg-[#38BDF8] text-[#07090F]'
                      : 'bg-[#07090F] text-slate-300 border border-[#1E273B]'
                  }`}
                >
                  Sign In to Existing Booth
                </button>
              </div>

              {authMode === 'register' && selectedPkg && (
                <div className="p-3.5 rounded-lg bg-[#07090F] border border-[#243047] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-bold text-white">
                      Selected Tier: {selectedPkg.name}
                    </span>
                    <span className="font-mono font-bold text-[#FFD700] tabular-nums">
                      {formatPackagePrice(selectedPkg)}
                    </span>
                  </div>
                  <div className="text-slate-400">
                    Up to {selectedPkg.maxProducts} product cards · {selectedPkg.maxMediaAssets} media assets ·{' '}
                    {selectedPkg.aiAmbassadorIncluded ? 'AI Ambassador included' : 'BOOTH FORGE draft eligible'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPublicView('packages_matrix')}
                    className="text-[#38BDF8] font-semibold hover:underline cursor-pointer"
                  >
                    Compare or switch across all {packages.length} packages →
                  </button>
                </div>
              )}

              {statusMessage && (
                <div
                  className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                    statusMessage.type === 'ok'
                      ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                      : 'bg-red-950/60 border-red-500/40 text-red-200'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{statusMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Work Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="founder@company.com"
                    className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Password (min 8 characters) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Strong password"
                    className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>

                {authMode === 'register' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Contact Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Amara Okafor"
                          className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Organization / Brand *
                        </label>
                        <input
                          type="text"
                          required
                          value={organizationName}
                          onChange={(e) => setOrganizationName(e.target.value)}
                          placeholder="SolarGrid Africa Ltd"
                          className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">Country *</label>
                        <input
                          type="text"
                          required
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">Sector *</label>
                        <input
                          type="text"
                          required
                          value={sector}
                          onChange={(e) => setSector(e.target.value)}
                          placeholder="Clean Energy / AI"
                          className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Primary Exhibition City *
                      </label>
                      <select
                        value={citySlug}
                        onChange={(e) => setCitySlug(e.target.value as CityCategoryId)}
                        className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                      >
                        {cities.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Package Tier *
                      </label>
                      <select
                        value={selectedPkgId}
                        onChange={(e) => setSelectedPkgId(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                      >
                        {packages.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — {formatPackagePrice(p)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Official Website URL (optional)
                      </label>
                      <input
                        type="url"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://example.org"
                        className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-sm transition cursor-pointer disabled:opacity-60"
                >
                  {loading
                    ? 'Processing...'
                    : authMode === 'register'
                    ? 'Create Exhibitor Workspace'
                    : 'Sign In to Exhibitor Dashboard'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* SUBVIEW 2: BOOTH FORGE STUDIO DETAILS & LIVE BLUEPRINT SIMULATOR */}
        {/* =============================================================== */}
        {publicView === 'booth_forge_details' && (
          <div className="space-y-6">
            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-4">
                <div className="text-xs font-mono text-[#38BDF8] uppercase">
                  BOOTH FORGE · Autonomous Exhibition Pavilion Builder
                </div>
                <h2 className="text-2xl font-heading font-bold text-white">
                  Inspect Exact BOOTH FORGE Output &amp; Safeguards
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  BOOTH FORGE builds a complete private draft pavilion inside your chosen City. Customize the preview parameters below to inspect the exact booth structure generated before you register.
                </p>

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Preview Organization Name
                    </label>
                    <input
                      type="text"
                      value={previewOrgName}
                      onChange={(e) => setPreviewOrgName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Preview Sector
                      </label>
                      <input
                        type="text"
                        value={previewSector}
                        onChange={(e) => setPreviewSector(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Target Exhibition City
                      </label>
                      <select
                        value={previewCityId}
                        onChange={(e) => setPreviewCityId(e.target.value as CityCategoryId)}
                        className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white"
                      >
                        {cities.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="pt-2 space-y-2 text-xs text-slate-300">
                  <div className="font-mono text-[#FFD700]">Mandatory Guardrails Built Into BOOTH FORGE:</div>
                  <div>· Never fabricates partnerships, revenue claims, certifications, or financial guarantees.</div>
                  <div>· Always saves strictly as an unpublished DRAFT (`isPublished: false`) until exhibitor &amp; Owner approval.</div>
                  <div>· Configures mandatory AI Ambassador disclosure and direct human escalation contact.</div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCitySlug(previewCityId);
                    setOrganizationName(previewOrgName);
                    setSector(previewSector);
                    setPublicView('overview');
                    setAuthMode('register');
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs cursor-pointer"
                >
                  Register Organization &amp; Launch BOOTH FORGE
                </button>
              </div>

              {/* Blueprint Output Preview Card */}
              <div className="lg:col-span-6 rounded-xl bg-[#07090F] border border-[#243047] overflow-hidden">
                <ExpoverseMediaFrame
                  src={previewCity?.featuredVisualUrl || '/assets/expoverse/expoverse_autonomous_booth.jpg'}
                  svgSceneId={previewCity?.svgSceneId || 'ai-nexus'}
                  alt={`${previewOrgName} blueprint preview`}
                  className="border-x-0 border-t-0"
                />
                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#FFD700]">DRAFT BLUEPRINT PREVIEW</span>
                    <span className="text-[#38BDF8]">{previewCity?.name}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-heading font-bold text-white">
                      {previewOrgName || 'Your Organization'} Pavilion
                    </h3>
                    <p className="text-xs text-[#38BDF8] mt-0.5">
                      {previewSector || 'Technology'} Showcase in {previewCity?.name}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0E131F] border border-[#1E273B] text-xs space-y-1">
                    <div className="font-mono text-[11px] text-slate-400">Generated Product Kiosk Sample</div>
                    <div className="font-bold text-white">
                      {previewOrgName || 'Your Organization'} Flagship Solution
                    </div>
                    <div className="text-slate-300">
                      Action Button: Request Quote / Book 1-on-1 Briefing
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0E131F] border border-[#1E273B] text-xs space-y-1">
                    <div className="font-mono text-[11px] text-emerald-400">
                      AI Booth Ambassador Auto-Configured
                    </div>
                    <div className="text-slate-300">
                      Languages: English, French, Swahili, Yoruba · AI-disclosed + Human Escalation Desk
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* SUBVIEW 3: 5-TIER PACKAGES & QUOTA MATRIX                       */}
        {/* =============================================================== */}
        {publicView === 'packages_matrix' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {packages.map((pkg) => {
                const isSelected = selectedPkgId === pkg.id;
                return (
                  <div
                    key={pkg.id}
                    className={`p-5 rounded-xl border flex flex-col justify-between transition ${
                      isSelected
                        ? 'bg-[#12192A] border-[#FFD700]'
                        : 'bg-[#0E131F] border-[#1E273B]'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#FFD700] uppercase">{pkg.billingCycle}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-[#FFD700]" />}
                      </div>
                      <h3 className="text-base font-heading font-bold text-white">{pkg.name}</h3>
                      <div className="text-lg font-mono font-bold text-white tabular-nums">
                        {formatPackagePrice(pkg)}
                      </div>
                      <p className="text-xs text-slate-400 leading-snug">{pkg.targetAudience}</p>
                      <ul className="pt-2 space-y-1.5 text-xs text-slate-300 border-t border-[#1E273B]">
                        {pkg.features.map((f, idx) => (
                          <li key={idx} className="leading-snug">
                            · {f}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#1E273B] space-y-3">
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                        Max {pkg.maxProducts} products · {pkg.maxMediaAssets} media
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPkgId(pkg.id);
                          setPublicView('overview');
                          setAuthMode('register');
                        }}
                        className={`w-full py-2 rounded-lg text-xs font-bold cursor-pointer transition ${
                          isSelected
                            ? 'bg-[#FFD700] text-[#07090F]'
                            : 'bg-[#07090F] border border-[#243047] text-white hover:border-[#FFD700]'
                        }`}
                      >
                        {isSelected ? 'Selected for Registration' : 'Choose Package & Register'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Structured Comparison Matrix Table */}
            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#1E273B] text-slate-400 font-mono">
                  <tr>
                    <th className="py-3 px-4">Package Tier</th>
                    <th className="py-3 px-4">Pricing</th>
                    <th className="py-3 px-4 text-right">Product Cards</th>
                    <th className="py-3 px-4 text-right">Media Assets</th>
                    <th className="py-3 px-4">AI Ambassador</th>
                    <th className="py-3 px-4">Featured Placement</th>
                    <th className="py-3 px-4">Terms</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E273B] text-slate-200">
                  {packages.map((pkg) => (
                    <tr key={pkg.id} className="hover:bg-[#07090F]/60">
                      <td className="py-3 px-4 font-heading font-bold text-white whitespace-nowrap">
                        {pkg.name}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#FFD700] whitespace-nowrap">
                        {formatPackagePrice(pkg)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{pkg.maxProducts}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{pkg.maxMediaAssets}</td>
                      <td className="py-3 px-4">
                        {pkg.aiAmbassadorIncluded ? 'Included' : 'Standard Listing'}
                      </td>
                      <td className="py-3 px-4">
                        {pkg.featuredPlacement ? 'Priority City Hall' : 'Standard Directory'}
                      </td>
                      <td className="py-3 px-4 text-slate-400 min-w-[240px]">{pkg.customTerms}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED EXHIBITOR COMMAND DASHBOARD
  // =========================================================================
  const publishedCount = booths.filter((b) => b.isPublished).length;
  const totalViews = booths.reduce((acc, b) => acc + (b.viewCount || 0), 0);
  const totalProducts = booths.reduce((acc, b) => acc + (b.products?.length || 0), 0);
  const totalMedia = booths.reduce((acc, b) => acc + (b.media?.length || 0), 0);
  const submittedOrLive = booths.filter(
    (b) => b.moderationStatus === 'pending_review' || b.moderationStatus === 'approved' || b.isPublished
  ).length;

  const checklist = [
    { label: 'Exhibitor workspace registered & authenticated', done: true },
    { label: 'First virtual pavilion created (via BOOTH FORGE or manual builder)', done: booths.length > 0 },
    { label: 'At least 1 product / technology showcase card added', done: totalProducts > 0 },
    { label: 'Booth draft approved & submitted for Platform Owner review', done: submittedOrLive > 0 },
    { label: 'Organization KYC & Exhibitor account verified by Owner', done: profile.verificationStatus === 'verified' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-6">
      {/* Workspace Header */}
      <header className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-[#FFD700] font-semibold">EXHIBITOR COMMAND DASHBOARD</span>
            <span>·</span>
            <span>Verification: {profile.verificationStatus.toUpperCase()}</span>
            <span>·</span>
            <span>
              Tier: {activePackage?.name || profile.packageId} ({profile.packageStatus})
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-white">
            {profile.organizationName}
          </h1>
          <p className="text-xs text-slate-400">
            {profile.contactName} · {profile.contactEmail} · {profile.country} · Sector: {profile.sector}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchMyWorkspace(exhibitorToken)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setProfile(null);
              onSetExhibitorToken(null);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* 6-Metric Live KPI Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Booths', value: String(booths.length), sub: `${publishedCount} published live`, tone: 'text-white' },
          { label: 'In Moderation', value: String(booths.filter((b) => b.moderationStatus === 'pending_review').length), sub: 'Awaiting Owner', tone: 'text-[#38BDF8]' },
          { label: 'Total Views', value: totalViews.toLocaleString(), sub: 'Across all booths', tone: 'text-[#FFD700]' },
          { label: 'Visitor Enquiries', value: String(enquiries.length), sub: `${enquiries.filter((e) => e.status === 'escalated').length} escalated`, tone: 'text-emerald-400' },
          { label: '1-on-1 Meetings', value: String(meetings.length), sub: `${meetings.filter((m) => m.status === 'requested').length} pending reply`, tone: 'text-white' },
          { label: 'Catalog Quota', value: `${totalProducts}/${activePackage?.maxProducts ?? 2}`, sub: `${totalMedia}/${activePackage?.maxMediaAssets ?? 2} media`, tone: 'text-[#38BDF8]' }
        ].map((kpi) => (
          <div key={kpi.label} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
            <div className="text-[11px] text-slate-400">{kpi.label}</div>
            <div className={`text-xl font-mono font-bold tabular-nums mt-1 ${kpi.tone}`}>{kpi.value}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {statusMessage && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-start justify-between gap-3 ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
              : 'bg-red-950/60 border-red-500/40 text-red-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{statusMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Workspace Command Tabs */}
      <nav className="flex flex-wrap gap-2 border-b border-[#1E273B] pb-3" aria-label="Exhibitor workspace tabs">
        {(
          [
            { id: 'overview', label: '01. Dashboard Overview', icon: Layers },
            { id: 'booth_forge', label: '02. BOOTH FORGE Studio', icon: Sparkles },
            { id: 'booths_editor', label: `03. My Booths & Ambassador (${booths.length})`, icon: Building2 },
            { id: 'leads_meetings', label: `04. Enquiries & Meetings (${enquiries.length + meetings.length})`, icon: Mail },
            { id: 'billing', label: '05. Packages & Billing', icon: CreditCard }
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = workspaceTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWorkspaceTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#FFD700] text-[#07090F] border-[#FFD700]'
                  : 'bg-[#0E131F] text-slate-300 border-[#1E273B] hover:border-[#38BDF8]/60 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ================================================================= */}
      {/* TAB 1: DASHBOARD OVERVIEW & READINESS CHECKLIST                   */}
      {/* ================================================================= */}
      {workspaceTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-heading font-bold text-white">
                    Pavilion Publication Readiness Checklist
                  </h2>
                  <p className="text-xs text-slate-400">
                    Track real database status from onboarding through Platform Owner approval.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('booth_forge')}
                  className="px-3.5 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  Open BOOTH FORGE
                </button>
              </div>

              <div className="space-y-2.5">
                {checklist.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B] flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${item.done ? 'text-emerald-400' : 'text-slate-600'}`}
                      />
                      <span className={item.done ? 'text-slate-100' : 'text-slate-400'}>{item.label}</span>
                    </div>
                    <span className={`font-mono text-[11px] ${item.done ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {item.done ? 'COMPLETE' : 'PENDING'}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-heading font-bold text-white">
                  Quick Navigation Across EXPOVERSE
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('booths_editor')}
                  className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B] hover:border-[#38BDF8] text-left cursor-pointer"
                >
                  <div className="font-bold text-white">Manage Booths &amp; AI Ambassador</div>
                  <div className="text-slate-400 mt-1">
                    Edit descriptions, add products/media, or submit drafts for review.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('leads_meetings')}
                  className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B] hover:border-[#FFD700] text-left cursor-pointer"
                >
                  <div className="font-bold text-white">Respond to Enquiries &amp; Meetings</div>
                  <div className="text-slate-400 mt-1">
                    {enquiries.length} enquiries and {meetings.length} meeting requests logged.
                  </div>
                </button>
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('programmes')}
                    className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B] hover:border-[#FFD700] text-left cursor-pointer"
                  >
                    <div className="font-bold text-[#FFD700]">Apply to {programmesCount} Global Summits</div>
                    <div className="text-slate-400 mt-1">
                      Submit exhibitor applications for upcoming international summits.
                    </div>
                  </button>
                )}
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('cities')}
                    className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B] hover:border-[#38BDF8] text-left cursor-pointer"
                  >
                    <div className="font-bold text-[#38BDF8]">Inspect 12 Exhibition Cities</div>
                    <div className="text-slate-400 mt-1">
                      Explore permanent pavilions and connected BAA ecosystem labs.
                    </div>
                  </button>
                )}
              </div>
            </section>
          </div>

          {/* Right: Recent Leads Activity */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-heading font-bold text-white">Recent Lead &amp; Meeting Activity</h2>
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('leads_meetings')}
                  className="text-xs font-semibold text-[#38BDF8] hover:underline cursor-pointer"
                >
                  View All →
                </button>
              </div>

              {enquiries.length === 0 && meetings.length === 0 ? (
                <div className="p-6 rounded-lg bg-[#07090F] border border-[#1E273B] text-center space-y-2 text-xs">
                  <Mail className="w-6 h-6 text-slate-500 mx-auto" />
                  <div className="text-slate-300 font-medium">No visitor leads recorded yet</div>
                  <p className="text-slate-400">
                    Once your booth is submitted and published by the Platform Owner, visitor enquiries and 1-on-1 meeting requests appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {enquiries.slice(0, 3).map((q) => (
                    <div key={q.id} className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">{q.visitorName}</span>
                        <span className="font-mono text-[#FFD700]">{q.status.toUpperCase()}</span>
                      </div>
                      <p className="text-slate-400 line-clamp-2">{q.message}</p>
                    </div>
                  ))}
                  {meetings.slice(0, 3).map((m) => (
                    <div key={m.id} className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">{m.visitorName}</span>
                        <span className="font-mono text-[#38BDF8] tabular-nums">{m.preferredDate}</span>
                      </div>
                      <div className="text-slate-400">Topic: {m.topic}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: BOOTH FORGE AI STUDIO + MANUAL BOOTH BUILDER               */}
      {/* ================================================================= */}
      {workspaceTab === 'booth_forge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* AI Booth Forge Generator */}
          <section className="lg:col-span-7 bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8]">
                <Sparkles className="w-4 h-4" />
                <span>BOOTH FORGE AUTONOMOUS BUILDER</span>
              </div>
              <h2 className="text-xl font-heading font-bold text-white">
                Generate a Structured Exhibition Booth Draft
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Provide your city placement, preferred ambassador languages, and product summary. BOOTH FORGE creates an unpublished draft with product showcase cards and an AI Ambassador ready for your inspection.
              </p>
            </div>

            <form onSubmit={handleRunBoothForge} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Target Permanent Exhibition City
                </label>
                <select
                  value={forgeCityId}
                  onChange={(e) => setForgeCityId(e.target.value as CityCategoryId)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white"
                >
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.subtitle}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  AI Ambassador Languages
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const checked = forgeLanguages.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => toggleForgeLang(lang)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition ${
                          checked
                            ? 'bg-[#38BDF8] text-[#07090F] border-[#38BDF8] font-bold'
                            : 'bg-[#07090F] text-slate-300 border-[#243047]'
                        }`}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Product / Technology Summary (min 10 characters) *
                </label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={forgeSummary}
                  onChange={(e) => setForgeSummary(e.target.value)}
                  placeholder="Describe your flagship technology, research lab, software platform, or hardware system accurately without exaggerated claims..."
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white focus:border-[#FFD700] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={forgeLoading}
                className="px-5 py-3 rounded-lg bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs cursor-pointer disabled:opacity-60"
              >
                {forgeLoading ? 'Generating Booth Draft...' : 'Run BOOTH FORGE (Creates Private Draft)'}
              </button>
            </form>
          </section>

          {/* Manual Custom Draft Booth Form */}
          <section className="lg:col-span-5 bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-[#FFD700]">
                <Wrench className="w-4 h-4" />
                <span>MANUAL PAVILION COMPOSER</span>
              </div>
              <h2 className="text-lg font-heading font-bold text-white">Create Custom Draft Directly</h2>
              <p className="text-xs text-slate-400">
                Write your exact booth title, tagline, and description without AI copy generation.
              </p>
            </div>

            <form onSubmit={handleCreateManualBooth} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Booth Name *</label>
                <input
                  type="text"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder={`${profile.organizationName} Pavilion`}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Tagline *</label>
                <input
                  type="text"
                  required
                  value={manualTagline}
                  onChange={(e) => setManualTagline(e.target.value)}
                  placeholder="Concise one-line technical summary"
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Exhibition City</label>
                  <select
                    value={manualCityId}
                    onChange={(e) => setManualCityId(e.target.value as CityCategoryId)}
                    className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  >
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                  <input
                    type="text"
                    value={manualCategory}
                    onChange={(e) => setManualCategory(e.target.value)}
                    placeholder={profile.sector}
                    className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Website URL (optional)</label>
                <input
                  type="url"
                  value={manualWebsite}
                  onChange={(e) => setManualWebsite(e.target.value)}
                  placeholder="https://example.org"
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={manualDescription}
                  onChange={(e) => setManualDescription(e.target.value)}
                  placeholder="Detailed factual overview of your showcase..."
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
              </div>
              <button
                type="submit"
                disabled={manualLoading}
                className="w-full py-2.5 rounded-lg bg-[#38BDF8] text-[#07090F] font-heading font-bold text-xs cursor-pointer disabled:opacity-60"
              >
                {manualLoading ? 'Saving Draft...' : 'Save Custom Draft Booth'}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: MY BOOTHS, PRODUCTS, MEDIA & AI AMBASSADOR EDITOR          */}
      {/* ================================================================= */}
      {workspaceTab === 'booths_editor' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-heading font-bold text-white">
                Your Exhibition Booths ({booths.length})
              </h2>
              <p className="text-xs text-slate-400">
                Customize copy, add products or demo media, configure your AI Ambassador, and submit drafts for Owner moderation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWorkspaceTab('booth_forge')}
              className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
            >
              + New Booth Draft
            </button>
          </div>

          {booths.length === 0 ? (
            <div className="p-10 rounded-xl bg-[#0E131F] border border-[#1E273B] text-center space-y-3">
              <Building2 className="w-9 h-9 text-slate-500 mx-auto" />
              <div className="text-base font-heading font-bold text-white">No exhibition booths created yet</div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Use BOOTH FORGE or the Manual Pavilion Composer to generate your organization’s first draft booth.
              </p>
              <button
                type="button"
                onClick={() => setWorkspaceTab('booth_forge')}
                className="px-5 py-2.5 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
              >
                Launch BOOTH FORGE Studio
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {booths.map((booth) => {
                const activeTool = activeToolByBooth[booth.id] || 'none';
                const cityName = cities.find((c) => c.id === booth.cityId)?.name || booth.cityId;
                return (
                  <div
                    key={booth.id}
                    className="rounded-xl bg-[#0E131F] border border-[#1E273B] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <ExpoverseMediaFrame
                        src={booth.bannerUrl}
                        alt={booth.name}
                        className="border-x-0 border-t-0"
                      />
                      <div className="p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                          <span
                            className={
                              booth.isPublished
                                ? 'text-emerald-400 font-bold'
                                : booth.moderationStatus === 'pending_review'
                                ? 'text-[#38BDF8] font-bold'
                                : 'text-[#FFD700] font-bold'
                            }
                          >
                            {booth.isPublished ? 'PUBLISHED LIVE' : booth.moderationStatus.toUpperCase()}
                          </span>
                          <span className="text-slate-400 tabular-nums">
                            {cityName} · Views: {booth.viewCount} · Enquiries: {booth.enquiryCount}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg font-heading font-bold text-white">{booth.name}</h3>
                          <p className="text-xs text-[#38BDF8] font-medium mt-0.5">{booth.tagline}</p>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{booth.description}</p>

                        <div className="pt-2 border-t border-[#1E273B] grid grid-cols-2 gap-2 text-xs text-slate-300">
                          <div>
                            <span className="text-slate-400">Products:</span>{' '}
                            <span className="font-mono tabular-nums">{(booth.products || []).length}</span>
                          </div>
                          <div>
                            <span className="text-slate-400">Media Assets:</span>{' '}
                            <span className="font-mono tabular-nums">{(booth.media || []).length}</span>
                          </div>
                          <div className="col-span-2 truncate">
                            <span className="text-slate-400">AI Ambassador:</span>{' '}
                            {booth.ambassador.enabled
                              ? `${booth.ambassador.ambassadorName} (${(booth.ambassador.languages || []).join(', ')})`
                              : 'Disabled'}
                          </div>
                        </div>

                        {(booth.products || []).length > 0 && (
                          <div className="pt-2 space-y-1.5">
                            <div className="text-[11px] font-mono text-slate-400">Configured Product Kiosks</div>
                            {(booth.products || []).map((prod) => (
                              <div
                                key={prod.id}
                                className="p-2.5 rounded-lg bg-[#07090F] border border-[#1E273B] text-xs flex items-center justify-between gap-2"
                              >
                                <span className="font-semibold text-white truncate">{prod.title}</span>
                                <span className="text-slate-400 shrink-0">{prod.priceLabel}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {(booth.media || []).length > 0 && (
                          <div className="pt-1 space-y-1.5">
                            <div className="text-[11px] font-mono text-slate-400">Demo Media &amp; Downloads</div>
                            {(booth.media || []).map((m) => (
                              <div
                                key={m.id}
                                className="p-2 rounded-lg bg-[#07090F] border border-[#1E273B] text-xs flex items-center justify-between gap-2"
                              >
                                <span className="text-slate-200 truncate">{m.title}</span>
                                <span className="font-mono text-[11px] text-[#38BDF8] shrink-0">
                                  {m.mediaType} · {m.deliveryFormat}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-5 pt-3 border-t border-[#1E273B] space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenBooth(booth.slug)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-white cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#38BDF8]" />
                          <span>Preview Booth</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openBoothTool(booth, 'edit_profile')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#FFD700] text-xs font-semibold text-white cursor-pointer"
                        >
                          <Wrench className="w-3.5 h-3.5 text-[#FFD700]" />
                          <span>Edit Details</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openBoothTool(booth, 'add_product')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#FFD700] text-xs font-semibold text-white cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#FFD700]" />
                          <span>Add Product</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openBoothTool(booth, 'add_media')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-white cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#38BDF8]" />
                          <span>Add Media</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openBoothTool(booth, 'edit_ambassador')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] hover:border-emerald-400 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Bot className="w-3.5 h-3.5 text-emerald-400" />
                          <span>AI Ambassador</span>
                        </button>

                        {booth.moderationStatus === 'draft' && (
                          <button
                            type="button"
                            onClick={() => handleSubmitForModeration(booth.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] text-xs font-bold cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Approve Draft &amp; Submit for Review</span>
                          </button>
                        )}
                      </div>

                      {activeTool === 'edit_profile' && (
                        <form
                          onSubmit={(e) => handleSaveBoothProfile(e, booth.id)}
                          className="p-3.5 rounded-lg bg-[#07090F] border border-[#243047] space-y-2.5"
                        >
                          <div className="text-xs font-mono text-[#FFD700]">Edit Booth Profile</div>
                          <input
                            type="text"
                            required
                            value={editBoothName}
                            onChange={(e) => setEditBoothName(e.target.value)}
                            placeholder="Booth Name"
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <input
                            type="text"
                            required
                            value={editBoothTagline}
                            onChange={(e) => setEditBoothTagline(e.target.value)}
                            placeholder="Tagline"
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <textarea
                            required
                            rows={3}
                            value={editBoothDesc}
                            onChange={(e) => setEditBoothDesc(e.target.value)}
                            placeholder="Description"
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="url"
                              value={editBoothWebsite}
                              onChange={(e) => setEditBoothWebsite(e.target.value)}
                              placeholder="Official Website URL"
                              className="px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                            />
                            <input
                              type="text"
                              value={editBoothBanner}
                              onChange={(e) => setEditBoothBanner(e.target.value)}
                              placeholder="/assets/... or https://..."
                              className="px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                            />
                          </div>
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 rounded bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                          >
                            Save Booth Details
                          </button>
                        </form>
                      )}

                      {activeTool === 'add_product' && (
                        <form
                          onSubmit={(e) => handleAddProduct(e, booth.id)}
                          className="p-3.5 rounded-lg bg-[#07090F] border border-[#243047] space-y-2"
                        >
                          <div className="text-xs font-mono text-[#FFD700]">Add Product / Technology Card</div>
                          <input
                            type="text"
                            required
                            placeholder="Product / Technology Title"
                            value={prodTitle}
                            onChange={(e) => setProdTitle(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <input
                            type="text"
                            placeholder="Category (e.g., Robotics)"
                            value={prodCategory}
                            onChange={(e) => setProdCategory(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Short factual product summary"
                            value={prodSummary}
                            onChange={(e) => setProdSummary(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Price label"
                              value={prodPriceLabel}
                              onChange={(e) => setProdPriceLabel(e.target.value)}
                              className="flex-1 px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                            />
                            <button
                              type="submit"
                              className="px-3 py-1.5 rounded bg-[#38BDF8] text-[#07090F] font-bold text-xs cursor-pointer"
                            >
                              Save Product
                            </button>
                          </div>
                        </form>
                      )}

                      {activeTool === 'add_media' && (
                        <form
                          onSubmit={(e) => handleAddMedia(e, booth.id)}
                          className="p-3.5 rounded-lg bg-[#07090F] border border-[#243047] space-y-2"
                        >
                          <div className="text-xs font-mono text-[#38BDF8]">Add Demo Video / Whitepaper Asset</div>
                          <input
                            type="text"
                            required
                            value={mediaTitle}
                            onChange={(e) => setMediaTitle(e.target.value)}
                            placeholder="Media / Datasheet Title"
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={mediaType}
                              onChange={(e) => setMediaType(e.target.value as BoothMediaItem['mediaType'])}
                              className="px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                            >
                              <option value="video_demo">Video Demo</option>
                              <option value="whitepaper">Whitepaper / PDF</option>
                              <option value="interactive_tour">Interactive Tour</option>
                              <option value="dataset_sample">Dataset Sample</option>
                            </select>
                            <select
                              value={mediaDelivery}
                              onChange={(e) => setMediaDelivery(e.target.value as EventDeliveryFormat)}
                              className="px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                            >
                              <option value="prerecorded">Prerecorded Showcase</option>
                              <option value="ai_guided">AI-Guided Walkthrough</option>
                              <option value="live_human">Live Human Session</option>
                            </select>
                          </div>
                          <input
                            type="text"
                            required
                            value={mediaUrl}
                            onChange={(e) => setMediaUrl(e.target.value)}
                            placeholder="https://... or /assets/..."
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={mediaDuration}
                              onChange={(e) => setMediaDuration(e.target.value)}
                              placeholder="Duration / Length label"
                              className="flex-1 px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                            />
                            <button
                              type="submit"
                              className="px-3 py-1.5 rounded bg-[#38BDF8] text-[#07090F] font-bold text-xs cursor-pointer"
                            >
                              Save Media
                            </button>
                          </div>
                        </form>
                      )}

                      {activeTool === 'edit_ambassador' && (
                        <form
                          onSubmit={(e) => handleSaveAmbassador(e, booth)}
                          className="p-3.5 rounded-lg bg-[#07090F] border border-[#243047] space-y-2.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono text-emerald-400">Configure AI Booth Ambassador</span>
                            <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={ambEnabled}
                                onChange={(e) => setAmbEnabled(e.target.checked)}
                              />
                              <span>Enabled</span>
                            </label>
                          </div>
                          <input
                            type="text"
                            required
                            value={ambName}
                            onChange={(e) => setAmbName(e.target.value)}
                            placeholder="Ambassador Display Name"
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <input
                            type="text"
                            required
                            value={ambSpec}
                            onChange={(e) => setAmbSpec(e.target.value)}
                            placeholder="Specialization focus"
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <textarea
                            required
                            rows={2}
                            value={ambGreeting}
                            onChange={(e) => setAmbGreeting(e.target.value)}
                            placeholder="Initial AI greeting"
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <input
                            type="email"
                            required
                            value={ambEmail}
                            onChange={(e) => setAmbEmail(e.target.value)}
                            placeholder="Human Escalation Email"
                            className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                          />
                          <div className="flex flex-wrap gap-1.5">
                            {SUPPORTED_LANGUAGES.map((lang) => {
                              const activeLang = ambLanguages.includes(lang);
                              return (
                                <button
                                  key={lang}
                                  type="button"
                                  onClick={() =>
                                    setAmbLanguages((prev) =>
                                      prev.includes(lang)
                                        ? prev.length > 1
                                          ? prev.filter((l) => l !== lang)
                                          : prev
                                        : [...prev, lang]
                                    )
                                  }
                                  className={`px-2 py-1 rounded text-[11px] border cursor-pointer ${
                                    activeLang
                                      ? 'bg-emerald-500 text-[#07090F] border-emerald-500 font-bold'
                                      : 'bg-[#0E131F] text-slate-300 border-[#1E273B]'
                                  }`}
                                >
                                  {lang}
                                </button>
                              );
                            })}
                          </div>
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 rounded bg-emerald-500 text-[#07090F] font-bold text-xs cursor-pointer"
                          >
                            Save AI Ambassador
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 4: ENQUIRIES & 1-ON-1 MEETINGS                                */}
      {/* ================================================================= */}
      {workspaceTab === 'leads_meetings' && (
        <div className="space-y-5">
          {/* Search & Filter Toolbar */}
          <div className="flex flex-wrap items-center gap-3 bg-[#0E131F] p-4 rounded-xl border border-[#1E273B]">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="Search visitor name, email, organization, or topic..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {(['ALL', 'new', 'escalated'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setEnquiryStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    enquiryStatusFilter === status
                      ? 'bg-[#38BDF8] text-[#07090F]'
                      : 'bg-[#07090F] border border-[#243047] text-slate-300'
                  }`}
                >
                  {status === 'ALL' ? 'All Enquiries' : status.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
              <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#38BDF8]" />
                <span>Visitor Enquiries ({filteredEnquiries.length})</span>
              </h3>
              {filteredEnquiries.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">No matching enquiries submitted to your booths yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto">
                  {filteredEnquiries.map((q) => (
                    <div key={q.id} className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">{q.visitorName}</span>
                        <span className="font-mono text-[#FFD700]">{q.status.toUpperCase()}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {q.visitorEmail} {q.visitorOrg ? `· ${q.visitorOrg}` : ''} · {q.boothName}
                      </div>
                      <p className="text-xs text-slate-300 pt-1 leading-relaxed">{q.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
              <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FFD700]" />
                <span>1-on-1 Meeting Requests ({filteredMeetings.length})</span>
              </h3>
              {filteredMeetings.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">No matching meeting slots booked yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto">
                  {filteredMeetings.map((m) => (
                    <div key={m.id} className="p-3.5 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">{m.visitorName}</span>
                        <span className="font-mono text-[#38BDF8] tabular-nums">
                          {m.preferredDate} · {m.preferredSlot}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {m.visitorEmail} · {m.visitorTimezone} · Status: {m.status.toUpperCase()}
                      </div>
                      <p className="text-xs text-slate-300">{m.topic}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {m.status === 'requested' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleMeetingAction(m.id, 'confirmed')}
                              className="px-2.5 py-1 rounded bg-emerald-500 text-[#07090F] text-xs font-bold cursor-pointer"
                            >
                              Confirm Meeting
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMeetingAction(m.id, 'cancelled')}
                              className="px-2.5 py-1 rounded bg-zinc-800 text-slate-200 text-xs cursor-pointer"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {m.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleMeetingAction(m.id, 'completed')}
                            className="px-2.5 py-1 rounded bg-[#38BDF8] text-[#07090F] text-xs font-bold cursor-pointer"
                          >
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: PACKAGES, LIMITS & PAYSTACK BILLING LEDGER                 */}
      {/* ================================================================= */}
      {workspaceTab === 'billing' && (
        <div className="space-y-6">
          <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#FFD700]" />
                  <span>Active Package Quotas &amp; Server-Verified Paystack Upgrades</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {paystackConfigured
                    ? 'Paystack server verification active. Package totals are locked authoritatively on the server.'
                    : 'Paystack live checkout is locked until PAYSTACK_SECRET_KEY is configured by the Platform Owner.'}
                </p>
              </div>
              <div className="text-xs font-mono text-slate-300 tabular-nums">
                Active Tier: {activePackage?.name || profile.packageId} · Verified Payments:{' '}
                {payments.filter((p) => p.status === 'verified').length}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {workspacePackages
                .filter((p) => p.billingCycle === 'monthly')
                .map((pkg) => (
                  <div key={pkg.id} className="p-4 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-heading font-bold text-white">{pkg.name}</span>
                      <span className="text-xs font-mono font-bold text-[#FFD700] tabular-nums">
                        {formatPackagePrice(pkg)}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                      Max {pkg.maxProducts} products · {pkg.maxMediaAssets} media
                    </div>
                    <p className="text-xs text-slate-400">{pkg.customTerms}</p>
                    <button
                      type="button"
                      disabled={!paystackConfigured}
                      onClick={() => handleInitPaystackUpgrade(pkg.id)}
                      className="w-full py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {paystackConfigured
                        ? `Upgrade via Paystack (${formatPackagePrice(pkg)})`
                        : 'Paystack Key Required'}
                    </button>
                  </div>
                ))}
            </div>

            {paystackConfigured && (
              <form onSubmit={handleVerifyPayment} className="flex flex-wrap gap-2 pt-2">
                <input
                  type="text"
                  value={verifyRef}
                  onChange={(e) => setVerifyRef(e.target.value)}
                  placeholder="Enter Paystack transaction reference to confirm"
                  className="flex-1 min-w-[240px] px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white font-mono"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-500 text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Verify Reference
                </button>
              </form>
            )}
          </section>

          {/* Exhibitor Payment Ledger */}
          <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-3">
            <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-[#38BDF8]" />
              <span>Exhibitor Payment History ({payments.length})</span>
            </h3>
            {payments.length === 0 ? (
              <p className="text-xs text-slate-400">No payment transactions recorded for this workspace yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#1E273B] text-slate-400 font-mono">
                    <tr>
                      <th className="py-2 pr-4">Reference</th>
                      <th className="py-2 pr-4">Package</th>
                      <th className="py-2 pr-4 text-right">Amount</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E273B] text-slate-200">
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 pr-4 font-mono">{p.reference}</td>
                        <td className="py-2.5 pr-4">{p.packageName}</td>
                        <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
                          {p.currency} {p.amountMajor.toLocaleString()}
                        </td>
                        <td className="py-2.5 pr-4 font-mono">{p.status.toUpperCase()}</td>
                        <td className="py-2.5 font-mono text-slate-400">
                          {p.createdAt.slice(0, 10)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default ExpoverseExhibitorPortal;
