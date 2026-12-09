import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  LogOut,
  Mail,
  Plus,
  Send,
  Sparkles,
  Wrench
} from 'lucide-react';
import type {
  BoothMeetingBooking,
  CityCategoryId,
  ExhibitionBooth,
  ExhibitionCity,
  ExhibitorPackage,
  ExhibitorProfile,
  ExpoversePaymentRecord,
  VisitorEnquiry
} from '../../types/expoverse';
import { ExpoverseMediaFrame } from '../../components/expoverse/ExpoverseVisualScene';

interface ExpoverseExhibitorPortalProps {
  cities: ExhibitionCity[];
  packages: ExhibitorPackage[];
  paystackConfigured: boolean;
  exhibitorToken: string | null;
  onSetExhibitorToken: (token: string | null) => void;
  onOpenBooth: (boothSlug: string) => void;
  onRefreshUniverse: () => void;
}

export const ExpoverseExhibitorPortal: React.FC<ExpoverseExhibitorPortalProps> = ({
  cities,
  packages,
  paystackConfigured,
  exhibitorToken,
  onSetExhibitorToken,
  onOpenBooth,
  onRefreshUniverse
}) => {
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
  const [selectedPkgId, setSelectedPkgId] = useState('pkg-discovery');

  // Authenticated workspace state
  const [profile, setProfile] = useState<ExhibitorProfile | null>(null);
  const [booths, setBooths] = useState<ExhibitionBooth[]>([]);
  const [enquiries, setEnquiries] = useState<VisitorEnquiry[]>([]);
  const [meetings, setMeetings] = useState<BoothMeetingBooking[]>([]);
  const [payments, setPayments] = useState<ExpoversePaymentRecord[]>([]);
  const [workspacePackages, setWorkspacePackages] = useState<ExhibitorPackage[]>(packages);

  // BOOTH FORGE state
  const [forgeCityId, setForgeCityId] = useState<CityCategoryId>('ai-innovation');
  const [forgeSummary, setForgeSummary] = useState('');
  const [forgeLoading, setForgeLoading] = useState(false);

  // Add product modal/inline form
  const [activeEditBoothId, setActiveEditBoothId] = useState<string | null>(null);
  const [prodTitle, setProdTitle] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodSummary, setProdSummary] = useState('');
  const [prodPriceLabel, setProdPriceLabel] = useState('Request Demo');

  // Manual Paystack verify helper
  const [verifyRef, setVerifyRef] = useState('');

  const fetchMyWorkspace = useCallback(async (token: string) => {
    setLoading(true);
    try {
      const resp = await fetch('/api/expoverse/exhibitor/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!resp.ok) {
        if (resp.status === 401) {
          onSetExhibitorToken(null);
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
      if (data.exhibitor?.citySlug) setForgeCityId(data.exhibitor.citySlug);
    } finally {
      setLoading(false);
    }
  }, [onSetExhibitorToken]);

  useEffect(() => {
    if (exhibitorToken) {
      fetchMyWorkspace(exhibitorToken);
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
      setStatusMessage({
        type: 'ok',
        text:
          authMode === 'register'
            ? 'Exhibitor account registered. Build your draft booth below using BOOTH FORGE.'
            : 'Signed in to your Exhibitor Workspace.'
      });
    } catch {
      setStatusMessage({ type: 'err', text: 'Network error while connecting to EXPOVERSE.' });
    } finally {
      setLoading(false);
    }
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
          productSummary: forgeSummary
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
    } finally {
      setForgeLoading(false);
    }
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
    setActiveEditBoothId(null);
    setStatusMessage({ type: 'ok', text: 'Product demo card added to your booth.' });
    await fetchMyWorkspace(exhibitorToken);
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

  const handleMeetingAction = async (meetingId: string, status: 'confirmed' | 'cancelled') => {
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

  if (!exhibitorToken || !profile) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-mono uppercase tracking-wider text-[#FFD700]">
            Global Exhibitor Onboarding &amp; Booth Economy
          </p>
          <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white tracking-tight">
            Register &amp; Build Your Permanent Virtual Exhibition Booth
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Choose a configurable exhibition package, generate a structured booth draft with BOOTH FORGE, configure an AI Ambassador, and submit for Platform Owner moderation review before publishing.
          </p>
        </div>

        {/* Packages Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {packages.map((pkg) => {
            const isSelected = selectedPkgId === pkg.id;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedPkgId(pkg.id)}
                className={`text-left p-4 rounded-xl border flex flex-col justify-between transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#12192A] border-[#FFD700]'
                    : 'bg-[#0E131F] border-[#1E273B] hover:border-[#38BDF8]/60'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-[#FFD700] uppercase">
                      {pkg.billingCycle}
                    </span>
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
                <div className="pt-3 mt-3 border-t border-[#1E273B] text-[11px] font-mono text-slate-400">
                  Max {pkg.maxProducts} products · {pkg.maxMediaAssets} assets
                </div>
              </button>
            );
          })}
        </div>

        {/* Auth Card */}
        <div className="max-w-2xl bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-[#1E273B] pb-4">
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setStatusMessage(null);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                authMode === 'register'
                  ? 'bg-[#FFD700] text-[#07090F]'
                  : 'bg-[#090D16] text-slate-300 border border-[#1E273B]'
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
              className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                authMode === 'login'
                  ? 'bg-[#38BDF8] text-[#07090F]'
                  : 'bg-[#090D16] text-slate-300 border border-[#1E273B]'
              }`}
            >
              Sign In to Existing Booth
            </button>
          </div>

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

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            </div>

            {authMode === 'register' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                      Organization / Brand Name *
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                : 'Sign In to Exhibitor Workspace'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E273B] pb-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-[#FFD700] font-semibold">EXHIBITOR WORKSPACE</span>
            <span>·</span>
            <span>Verification: {profile.verificationStatus.toUpperCase()}</span>
            <span>·</span>
            <span>Package: {profile.packageId} ({profile.packageStatus})</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-white">
            {profile.organizationName}
          </h1>
          <p className="text-xs text-slate-400">
            {profile.contactName} · {profile.contactEmail} · {profile.country}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSetExhibitorToken(null)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0E131F] border border-[#243047] text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-start gap-2.5 ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
              : 'bg-red-950/60 border-red-500/40 text-red-200'
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* BOOTH FORGE Generator */}
      <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8]">
              <Sparkles className="w-4 h-4" />
              <span>BOOTH FORGE AUTONOMOUS BUILDER</span>
            </div>
            <h2 className="text-lg font-heading font-bold text-white">
              Generate a Draft Exhibition Booth
            </h2>
            <p className="text-xs text-slate-400">
              BOOTH FORGE creates an unpublished draft with product cards and an AI Ambassador configuration. You review and submit it to Owner Moderation before anything goes live.
            </p>
          </div>
        </div>

        <form onSubmit={handleRunBoothForge} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Target City</label>
            <select
              value={forgeCityId}
              onChange={(e) => setForgeCityId(e.target.value as CityCategoryId)}
              className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white"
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
              Product / Technology Summary (for draft copy) *
            </label>
            <input
              type="text"
              required
              minLength={10}
              value={forgeSummary}
              onChange={(e) => setForgeSummary(e.target.value)}
              placeholder="e.g., Solar cold-chain IoT monitoring for rural clinics"
              className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={forgeLoading}
            className="px-4 py-2.5 rounded-lg bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs cursor-pointer disabled:opacity-60"
          >
            {forgeLoading ? 'Generating Draft...' : 'Run BOOTH FORGE (Draft Only)'}
          </button>
        </form>
      </section>

      {/* Exhibitor Booths List */}
      <section className="space-y-4">
        <h2 className="text-xl font-heading font-bold text-white">
          Your Exhibition Booths ({booths.length})
        </h2>

        {booths.length === 0 ? (
          <div className="p-8 rounded-xl bg-[#0E131F] border border-[#1E273B] text-center space-y-2">
            <Building2 className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm text-slate-300">No booths created yet.</p>
            <p className="text-xs text-slate-400">
              Use BOOTH FORGE above to generate your first exhibition booth draft.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {booths.map((booth) => (
              <div
                key={booth.id}
                className="rounded-xl bg-[#0E131F] border border-[#1E273B] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <ExpoverseMediaFrame src={booth.bannerUrl} alt={booth.name} className="border-x-0 border-t-0" />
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
                        Views: {booth.viewCount} · Enquiries: {booth.enquiryCount}
                      </span>
                    </div>

                    <h3 className="text-lg font-heading font-bold text-white">{booth.name}</h3>
                    <p className="text-xs text-[#38BDF8] font-medium">{booth.tagline}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">{booth.description}</p>

                    <div className="text-xs text-slate-400">
                      Products: {(booth.products || []).length} · AI Ambassador:{' '}
                      {booth.ambassador.enabled ? booth.ambassador.ambassadorName : 'Disabled'}
                    </div>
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
                      onClick={() =>
                        setActiveEditBoothId(activeEditBoothId === booth.id ? null : booth.id)
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#FFD700] text-xs font-semibold text-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#FFD700]" />
                      <span>Add Product Card</span>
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

                  {activeEditBoothId === booth.id && (
                    <form
                      onSubmit={(e) => handleAddProduct(e, booth.id)}
                      className="p-3 rounded-lg bg-[#07090F] border border-[#243047] space-y-2"
                    >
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
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Package Billing & Server-Verified Paystack Upgrade */}
      <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#FFD700]" />
              <span>Exhibitor Packages &amp; Paystack Checkout</span>
            </h2>
            <p className="text-xs text-slate-400">
              {paystackConfigured
                ? 'Paystack server verification active. Package totals are locked authoritatively on the server.'
                : 'Paystack live checkout is currently locked until PAYSTACK_SECRET_KEY is configured by the Platform Owner.'}
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Verified Payments: {payments.filter((p) => p.status === 'verified').length}
          </span>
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
                <p className="text-xs text-slate-400">{pkg.customTerms}</p>
                <button
                  type="button"
                  disabled={!paystackConfigured}
                  onClick={() => handleInitPaystackUpgrade(pkg.id)}
                  className="w-full py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {paystackConfigured ? `Upgrade via Paystack (${formatPackagePrice(pkg)})` : 'Paystack Key Required'}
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

      {/* Leads & Meeting Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
          <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#38BDF8]" />
            <span>Visitor Enquiries ({enquiries.length})</span>
          </h3>
          {enquiries.length === 0 ? (
            <p className="text-xs text-slate-400">No enquiries submitted to your booths yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {enquiries.map((q) => (
                <div key={q.id} className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{q.visitorName}</span>
                    <span className="font-mono text-[#FFD700]">{q.status.toUpperCase()}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {q.visitorEmail} {q.visitorOrg ? `· ${q.visitorOrg}` : ''} · {q.boothName}
                  </div>
                  <p className="text-xs text-slate-300 pt-1">{q.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
          <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#FFD700]" />
            <span>1-on-1 Meeting Requests ({meetings.length})</span>
          </h3>
          {meetings.length === 0 ? (
            <p className="text-xs text-slate-400">No meeting slots booked yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {meetings.map((m) => (
                <div key={m.id} className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B] space-y-2">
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
                  {m.status === 'requested' && (
                    <div className="flex gap-2">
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
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
