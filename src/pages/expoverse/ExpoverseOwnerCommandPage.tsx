import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bot,
  Calendar,
  CheckCircle2,
  Coins,
  FileCheck2,
  Globe2,
  Lock,
  PauseCircle,
  PlayCircle,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Sparkles,
  XCircle
} from 'lucide-react';
import { ExpoverseAcquisitionCommandSection } from '../../components/expoverse/ExpoverseAcquisitionCommandSection';
import { getAdminAuthHeaders } from '../../lib/adminSession';
import type {
  ExhibitionBooth,
  ExhibitionCity,
  ExhibitionEvent,
  ExhibitionLegion,
  ExhibitorPackage,
  ExhibitorProfile,
  ExpoverseAuditLog,
  ExpoversePaymentRecord,
  GlobalExhibitionProgramme,
  GlobalProgrammeStatus,
  LegionId,
  LegionTaskRecord,
  ProgrammeInterestSubmission,
  SponsorshipProposal,
  SponsorshipTier
} from '../../types/expoverse';
import { GLOBAL_EVENT_CATEGORIES } from '../../data/expoverseCatalog';
import {
  PROGRAMME_INTEREST_LABELS,
  PROGRAMME_STATUS_META
} from '../../data/expoverseGlobalProgrammesCatalog';

interface OwnerSnapshotResponse {
  exhibitors: ExhibitorProfile[];
  booths: ExhibitionBooth[];
  packages: ExhibitorPackage[];
  events: ExhibitionEvent[];
  sponsorships: SponsorshipTier[];
  sponsorProposals: SponsorshipProposal[];
  legions: ExhibitionLegion[];
  legionTasks: LegionTaskRecord[];
  payments: ExpoversePaymentRecord[];
  auditLogs: ExpoverseAuditLog[];
  globalProgrammes: GlobalExhibitionProgramme[];
  programmeInterestSubmissions: ProgrammeInterestSubmission[];
  revenueTotals: {
    verifiedPaymentsCount: number;
    verifiedRevenueNgn: number;
    verifiedRevenueUsd: number;
  };
  engagementTotals: {
    totalEnquiries: number;
    totalMeetings: number;
    totalEventRegistrations: number;
  };
  paystackConfigured: boolean;
  geminiConfigured: boolean;
}

interface VitalisHealthResponse {
  database: { ok: boolean; path: string; sizeBytes: number };
  assetsTotalChecked: number;
  assetsHealthy: number;
  brokenAssets: Array<{ storyId: string; title: string; assetPath: string }>;
  paystackConfigured: boolean;
  geminiConfigured: boolean;
  commsConfigured?: boolean;
  aegisSummary: {
    connected: boolean;
    activeIncidents?: number;
    blockedEntities?: number;
    watchdogStatus?: string;
  };
  checkedAt: string;
}

interface ExpoverseOwnerCommandPageProps {
  cities: ExhibitionCity[];
  onBack: () => void;
}

type OwnerTab =
  | 'acquisition'
  | 'moderation'
  | 'programmes'
  | 'legions'
  | 'pricing'
  | 'events_sponsors'
  | 'revenue_vitalis';

export const ExpoverseOwnerCommandPage: React.FC<ExpoverseOwnerCommandPageProps> = ({ cities, onBack }) => {
  const [activeTab, setActiveTab] = useState<OwnerTab>('programmes');
  const [snapshot, setSnapshot] = useState<OwnerSnapshotResponse | null>(null);
  const [vitalis, setVitalis] = useState<VitalisHealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  // Price editing map
  const [priceEdits, setPriceEdits] = useState<
    Record<string, { priceNgn: string; priceUsd: string; currencyDisplay: 'NGN' | 'USD'; customTerms: string }>
  >({});

  // New Event form
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCity, setEvtCity] = useState(cities[0]?.id || 'global-education');
  const [evtCategory, setEvtCategory] = useState(GLOBAL_EVENT_CATEGORIES[0]);
  const [evtSpeaker, setEvtSpeaker] = useState('');
  const [evtFormat, setEvtFormat] = useState<'live_human' | 'prerecorded' | 'ai_guided'>('live_human');
  const [evtTimezone, setEvtTimezone] = useState('Africa/Lagos (WAT)');
  const [evtCapacity, setEvtCapacity] = useState('300');
  const [evtDescription, setEvtDescription] = useState('');

  // Dynamic Create New Exhibition Programme form
  const [newProgTitle, setNewProgTitle] = useState('');
  const [newProgCategory, setNewProgCategory] = useState('');
  const [newProgShort, setNewProgShort] = useState('');
  const [newProgFull, setNewProgFull] = useState('');
  const [newProgCity, setNewProgCity] = useState(cities[0]?.id || 'ai-innovation');
  const [newProgBanner, setNewProgBanner] = useState('');
  const [progBannerEdits, setProgBannerEdits] = useState<Record<string, string>>({});

  const loadOwnerData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = getAdminAuthHeaders();
      const [ovResp, vitResp] = await Promise.all([
        fetch('/api/expoverse/owner/overview', { headers }),
        fetch('/api/expoverse/owner/vitalis-health', { headers })
      ]);
      if (ovResp.ok) {
        const data = (await ovResp.json()) as OwnerSnapshotResponse;
        setSnapshot(data);
        const map: Record<
          string,
          { priceNgn: string; priceUsd: string; currencyDisplay: 'NGN' | 'USD'; customTerms: string }
        > = {};
        for (const p of data.packages || []) {
          map[p.id] = {
            priceNgn: String(p.priceNgn),
            priceUsd: String(p.priceUsd),
            currencyDisplay: p.currencyDisplay,
            customTerms: p.customTerms
          };
        }
        setPriceEdits(map);
      }
      if (vitResp.ok) {
        setVitalis((await vitResp.json()) as VitalisHealthResponse);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOwnerData();
  }, [loadOwnerData]);

  const handleModerateBooth = async (
    boothId: string,
    status: 'approved' | 'rejected' | 'suspended',
    publish: boolean,
    featured = false
  ) => {
    const resp = await fetch(`/api/expoverse/owner/booths/${boothId}/moderation`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status, publish, featured })
    });
    if (resp.ok) {
      setNotice(`Booth moderation updated (${status}${publish ? ' · published' : ''}).`);
      await loadOwnerData();
    }
  };

  const handleVerifyExhibitor = async (exhibitorId: string, status: 'verified' | 'suspended' | 'rejected') => {
    const resp = await fetch(`/api/expoverse/owner/exhibitors/${exhibitorId}/status`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status })
    });
    if (resp.ok) {
      setNotice(`Exhibitor verification set to ${status}.`);
      await loadOwnerData();
    }
  };

  const handleToggleLegion = async (legionId: LegionId, paused: boolean) => {
    const resp = await fetch(`/api/expoverse/owner/legions/${legionId}/toggle`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ paused })
    });
    if (resp.ok) {
      setNotice(`Legion ${legionId} ${paused ? 'paused' : 'resumed'}.`);
      await loadOwnerData();
    }
  };

  const handleRunLegion = async (legionId: LegionId) => {
    const resp = await fetch(`/api/expoverse/owner/legions/${legionId}/run`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({})
    });
    const data = await resp.json();
    if (!resp.ok) {
      setNotice(data.error || 'Unable to execute legion task.');
      return;
    }
    setNotice(data.message);
    await loadOwnerData();
  };

  const handleDecideTask = async (taskId: string, decision: 'approved' | 'rejected') => {
    const resp = await fetch(`/api/expoverse/owner/tasks/${taskId}/decide`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ decision })
    });
    if (resp.ok) {
      setNotice(`Legion task ${decision}.`);
      await loadOwnerData();
    }
  };

  const handleSavePackage = async (pkgId: string) => {
    const edit = priceEdits[pkgId];
    if (!edit) return;
    const resp = await fetch(`/api/expoverse/owner/packages/${pkgId}`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        priceNgn: Number(edit.priceNgn),
        priceUsd: Number(edit.priceUsd),
        currencyDisplay: edit.currencyDisplay,
        customTerms: edit.customTerms
      })
    });
    if (resp.ok) {
      setNotice('Package pricing and currency configuration saved live.');
      await loadOwnerData();
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const resp = await fetch('/api/expoverse/owner/events', {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        cityId: evtCity,
        categoryName: evtCategory,
        title: evtTitle,
        speakerName: evtSpeaker,
        deliveryFormat: evtFormat,
        timezone: evtTimezone,
        capacity: Number(evtCapacity) || 250,
        description: evtDescription,
        startIso: new Date(Date.now() + 86400000 * 2).toISOString(),
        durationMinutes: 60,
        streamUrlOrRoute: 'tv'
      })
    });
    if (resp.ok) {
      setEvtTitle('');
      setEvtDescription('');
      setNotice('New scheduled exhibition event published.');
      await loadOwnerData();
    }
  };

  const handleDecideSponsor = async (proposalId: string, decision: 'approved' | 'rejected') => {
    const resp = await fetch(`/api/expoverse/owner/sponsor-proposals/${proposalId}`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ decision })
    });
    if (resp.ok) {
      setNotice(`Sponsorship proposal ${decision}.`);
      await loadOwnerData();
    }
  };

  const handleUpdateProgramme = async (
    progId: string,
    patch: { status?: GlobalProgrammeStatus; commercialActivationEnabled?: boolean; bannerUrl?: string }
  ) => {
    const resp = await fetch(`/api/expoverse/owner/programmes/${encodeURIComponent(progId)}`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(patch)
    });
    const data = await resp.json();
    if (!resp.ok) {
      setNotice(data.error || 'Could not update programme.');
      return;
    }
    setNotice(`Updated "${data.programme.title}" (${PROGRAMME_STATUS_META[data.programme.status as GlobalProgrammeStatus].label}).`);
    await loadOwnerData();
  };

  const handleRunProgrammeAgent = async (progId: string) => {
    const resp = await fetch(`/api/expoverse/owner/programmes/${encodeURIComponent(progId)}/agent-plan`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({})
    });
    const data = await resp.json();
    if (!resp.ok) {
      setNotice(data.error || 'Programme agent could not execute.');
      return;
    }
    setNotice(data.message || 'Programme Intelligence Agent logged a proposal awaiting Owner approval.');
    await loadOwnerData();
  };

  const handleDecideInterest = async (submissionId: string, status: 'under_review' | 'approved' | 'declined') => {
    const resp = await fetch(`/api/expoverse/owner/programme-interest/${encodeURIComponent(submissionId)}`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status })
    });
    if (resp.ok) {
      setNotice(`Interest submission marked ${status}.`);
      await loadOwnerData();
    }
  };

  const handleCreateProgramme = async (e: React.FormEvent) => {
    e.preventDefault();
    const resp = await fetch('/api/expoverse/owner/programmes', {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        title: newProgTitle,
        category: newProgCategory,
        shortDescription: newProgShort,
        fullDescription: newProgFull,
        connectedCityIds: [newProgCity],
        bannerUrl: newProgBanner
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setNotice(data.error || 'Could not create exhibition programme.');
      return;
    }
    setNewProgTitle('');
    setNewProgCategory('');
    setNewProgShort('');
    setNewProgFull('');
    setNewProgBanner('');
    setNotice(`Created Programme #${data.programme.programmeNumber}: ${data.programme.title} (Coming Soon).`);
    await loadOwnerData();
  };

  const handleManualBackup = async () => {
    const resp = await fetch('/api/expoverse/owner/backup', {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' })
    });
    const data = await resp.json();
    if (resp.ok) {
      setNotice(`SQLite hot backup saved: ${data.backupPath}`);
    } else {
      setNotice(data.error || 'Backup creation failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E273B] pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>RESTRICTED PRIVATE OWNER COMMAND CENTRE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-white">
              BAA EXPOVERSE Governance, 15 Legions &amp; Ledger Control
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadOwnerData}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0E131F] border border-[#243047] text-xs font-semibold text-white cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0E131F] border border-[#243047] text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#FFD700]" />
              <span>Back to EXPOVERSE</span>
            </button>
          </div>
        </div>

        {notice && (
          <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="text-emerald-300 underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Real Verified Operational Telemetry Strip */}
        {snapshot && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[11px] font-mono text-slate-400">VERIFIED PAYMENTS</div>
              <div className="text-xl font-mono font-bold text-white tabular-nums mt-1">
                {snapshot.revenueTotals.verifiedPaymentsCount}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[11px] font-mono text-slate-400">VERIFIED REVENUE (NGN)</div>
              <div className="text-xl font-mono font-bold text-[#FFD700] tabular-nums mt-1">
                ₦{snapshot.revenueTotals.verifiedRevenueNgn.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[11px] font-mono text-slate-400">PENDING BOOTH REVIEW</div>
              <div className="text-xl font-mono font-bold text-[#38BDF8] tabular-nums mt-1">
                {snapshot.booths.filter((b) => b.moderationStatus === 'pending_review').length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[11px] font-mono text-slate-400">VISITOR ENQUIRIES / MTGS</div>
              <div className="text-xl font-mono font-bold text-white tabular-nums mt-1">
                {snapshot.engagementTotals.totalEnquiries} / {snapshot.engagementTotals.totalMeetings}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[11px] font-mono text-slate-400">LEGION PENDING APPROVALS</div>
              <div className="text-xl font-mono font-bold text-emerald-400 tabular-nums mt-1">
                {snapshot.legionTasks.filter((t) => t.approvalStatus === 'pending_owner').length}
              </div>
            </div>
          </div>
        )}

        {/* Sub-Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-[#1E273B] pb-3">
          {[
            { id: 'acquisition' as OwnerTab, label: 'Global Acquisition Intelligence (6 Agents)', icon: Sparkles },
            { id: 'programmes' as OwnerTab, label: `Global Programmes (${snapshot?.globalProgrammes?.length || 24})`, icon: Globe2 },
            { id: 'moderation' as OwnerTab, label: 'Booth Moderation & Exhibitors', icon: FileCheck2 },
            { id: 'legions' as OwnerTab, label: '15 AI Legions & Approvals', icon: Bot },
            { id: 'pricing' as OwnerTab, label: 'Package Pricing & Currency', icon: Sliders },
            { id: 'events_sponsors' as OwnerTab, label: 'Events & Sponsorships', icon: Calendar },
            { id: 'revenue_vitalis' as OwnerTab, label: 'Payments, VITALIS & Audit Log', icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                  activeTab === tab.id
                    ? 'bg-[#FFD700] text-[#07090F] border-[#FFD700]'
                    : 'bg-[#0E131F] text-slate-300 border-[#1E273B] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 0: 24+ GLOBAL EXHIBITION PROGRAMMES & WAITLIST GOVERNANCE */}
        {activeTab === 'programmes' && snapshot && (
          <div className="space-y-8">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                <div className="text-[11px] font-mono text-slate-400">TOTAL GLOBAL PROGRAMMES</div>
                <div className="text-xl font-mono font-bold text-[#FFD700] tabular-nums mt-1">
                  {(snapshot.globalProgrammes || []).length}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                <div className="text-[11px] font-mono text-slate-400">BANNERS GENERATED / PENDING</div>
                <div className="text-xl font-mono font-bold text-white tabular-nums mt-1">
                  {(snapshot.globalProgrammes || []).filter((p) => p.bannerAssetStatus !== 'architectural_preview_pending_render').length}{' '}
                  /{' '}
                  {(snapshot.globalProgrammes || []).filter((p) => p.bannerAssetStatus === 'architectural_preview_pending_render').length}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                <div className="text-[11px] font-mono text-slate-400">TOTAL WAITLIST &amp; INTEREST</div>
                <div className="text-xl font-mono font-bold text-[#38BDF8] tabular-nums mt-1">
                  {(snapshot.programmeInterestSubmissions || []).length}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                <div className="text-[11px] font-mono text-slate-400">PENDING REVIEW SUBMISSIONS</div>
                <div className="text-xl font-mono font-bold text-emerald-400 tabular-nums mt-1">
                  {(snapshot.programmeInterestSubmissions || []).filter((s) => s.status === 'recorded' || s.status === 'under_review').length}
                </div>
              </div>
            </div>

            {/* Create Additional Programme Form (No Source Code Changes Needed) */}
            <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-[#FFD700]" />
                <h2 className="text-base font-heading font-bold text-white">
                  Create New International Exhibition or Summit Programme
                </h2>
              </div>
              <form onSubmit={handleCreateProgramme} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Official Programme Title *"
                    value={newProgTitle}
                    onChange={(e) => setNewProgTitle(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Sector Category (e.g. Robotics / Health) *"
                    value={newProgCategory}
                    onChange={(e) => setNewProgCategory(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                  <select
                    value={newProgCity}
                    onChange={(e) => setNewProgCity(e.target.value as typeof newProgCity)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  >
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        Connect City: {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Short Card Summary *"
                    value={newProgShort}
                    onChange={(e) => setNewProgShort(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Optional Banner Image URL (/assets/... or https://...)"
                    value={newProgBanner}
                    onChange={(e) => setNewProgBanner(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Full Official Programme Overview *"
                  value={newProgFull}
                  onChange={(e) => setNewProgFull(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Create Programme (Starts Coming Soon)
                </button>
              </form>
            </div>

            {/* 24+ Programmes Lifecycle & Commercial Gate Controls */}
            <div className="space-y-4">
              <h2 className="text-lg font-heading font-bold text-white">
                Manage Lifecycle, Banners &amp; Commercial Readiness ({(snapshot.globalProgrammes || []).length} Programmes)
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {(snapshot.globalProgrammes || []).map((prog) => {
                  const stMeta = PROGRAMME_STATUS_META[prog.status] || PROGRAMME_STATUS_META.coming_soon;
                  const counts = prog.interestCounts;
                  const bannerInput = progBannerEdits[prog.id] !== undefined ? progBannerEdits[prog.id] : prog.bannerUrl;

                  return (
                    <div key={prog.id} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-slate-400">
                          PROGRAMME {String(prog.programmeNumber).padStart(2, '0')} ·{' '}
                          {prog.bannerAssetStatus === 'generated'
                            ? 'BANNER READY'
                            : prog.bannerAssetStatus === 'custom_uploaded'
                            ? 'OWNER BANNER'
                            : 'SVG ARCHITECTURAL PREVIEW'}
                        </span>
                        <span className={`px-2 py-0.5 rounded border font-bold ${stMeta.toneClass}`}>
                          {stMeta.badgeText}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm font-heading font-bold text-white">{prog.title}</h3>
                        <p className="text-[11px] text-[#38BDF8]">{prog.category}</p>
                      </div>

                      {/* Real DB Interest Breakdown */}
                      <div className="grid grid-cols-4 gap-2 p-2.5 rounded-lg bg-[#07090F] border border-[#1E273B] text-[11px] font-mono tabular-nums">
                        <div>
                          <span className="text-slate-400 block">Total</span>
                          <span className="text-white font-bold">{counts?.total || 0}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Notify</span>
                          <span className="text-[#FFD700] font-bold">{counts?.notifyCount || 0}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Exhibitors</span>
                          <span className="text-[#38BDF8] font-bold">{counts?.exhibitorCount || 0}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Spon / Inst</span>
                          <span className="text-emerald-400 font-bold">
                            {(counts?.sponsorCount || 0) + (counts?.institutionalCount || 0)}
                          </span>
                        </div>
                      </div>

                      {/* Lifecycle Status + Commercial Activation */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 mb-1">OFFICIAL STATUS</label>
                          <select
                            value={prog.status}
                            onChange={(e) =>
                              handleUpdateProgramme(prog.id, { status: e.target.value as GlobalProgrammeStatus })
                            }
                            className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
                          >
                            {(Object.keys(PROGRAMME_STATUS_META) as GlobalProgrammeStatus[]).map((st) => (
                              <option key={st} value={st}>
                                {PROGRAMME_STATUS_META[st].label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateProgramme(prog.id, {
                                commercialActivationEnabled: !prog.commercialActivationEnabled
                              })
                            }
                            className={`w-full px-3 py-1.5 rounded border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                              prog.commercialActivationEnabled
                                ? 'bg-emerald-500 text-[#07090F] border-emerald-400'
                                : 'bg-[#07090F] text-amber-300 border-[#243047]'
                            }`}
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>
                              {prog.commercialActivationEnabled
                                ? 'Commercial Pathways: Active'
                                : 'Commercial Locked (Enable Only When Open)'}
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Banner Override + Autonomous Programme Agent */}
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={bannerInput}
                          onChange={(e) =>
                            setProgBannerEdits((prev) => ({ ...prev, [prog.id]: e.target.value }))
                          }
                          placeholder="/assets/expoverse/programmes/..."
                          className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-[11px] text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateProgramme(prog.id, { bannerUrl: bannerInput })}
                          className="px-3 py-1.5 rounded bg-[#07090F] border border-[#243047] hover:border-[#38BDF8] text-xs text-white font-semibold cursor-pointer"
                        >
                          Save Banner
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRunProgrammeAgent(prog.id)}
                          className="px-3 py-1.5 rounded bg-[#38BDF8] text-[#07090F] text-xs font-bold cursor-pointer"
                        >
                          Run AI Agent Plan
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Waitlist, Exhibitor, Sponsor, Speaker & Topic Submissions Review Queue */}
            <div className="space-y-4">
              <h2 className="text-lg font-heading font-bold text-white">
                Recorded Programme Interest, Exhibitor &amp; Proposal Submissions (
                {(snapshot.programmeInterestSubmissions || []).length})
              </h2>

              {(snapshot.programmeInterestSubmissions || []).length === 0 ? (
                <p className="text-xs text-slate-400 p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                  Zero submissions recorded yet. Public registrations submitted on any programme landing page will appear here immediately.
                </p>
              ) : (
                <div className="space-y-3">
                  {(snapshot.programmeInterestSubmissions || []).map((sub) => (
                    <div key={sub.id} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-[#FFD700] font-bold">
                          {PROGRAMME_INTEREST_LABELS[sub.interestType]?.title || sub.interestType}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={sub.confirmationSent ? 'text-emerald-400' : 'text-amber-300'}>
                            {sub.confirmationSent ? 'EMAIL SENT' : 'DB SAVED · NO EMAIL DISPATCH'}
                          </span>
                          <span className="text-slate-300 uppercase">[{sub.status}]</span>
                        </div>
                      </div>

                      <div className="text-sm font-bold text-white">
                        {sub.programmeTitle} — {sub.fullName} ({sub.email})
                      </div>

                      {(sub.organization || sub.country || sub.roleTitle) && (
                        <div className="text-xs text-slate-400">
                          {sub.organization || 'Independent'} · {sub.roleTitle || 'Applicant'} · {sub.country || 'Global'}
                        </div>
                      )}

                      {(sub.proposalTitle || sub.notes) && (
                        <div className="p-2.5 rounded bg-[#07090F] border border-[#1E273B] text-xs text-slate-200 space-y-1">
                          {sub.proposalTitle && <div className="font-semibold text-[#38BDF8]">{sub.proposalTitle}</div>}
                          {sub.notes && <p>{sub.notes}</p>}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-mono text-slate-500">{sub.confirmationProviderNote}</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleDecideInterest(sub.id, 'under_review')}
                            className="px-2.5 py-1 rounded bg-[#07090F] border border-[#243047] text-xs text-slate-200 cursor-pointer"
                          >
                            Under Review
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecideInterest(sub.id, 'approved')}
                            className="px-2.5 py-1 rounded bg-emerald-500 text-[#07090F] text-xs font-bold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecideInterest(sub.id, 'declined')}
                            className="px-2.5 py-1 rounded bg-red-900/70 text-red-200 text-xs font-bold cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 1: MODERATION */}
        {activeTab === 'moderation' && snapshot && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="text-lg font-heading font-bold text-white">
                Exhibition Booths Moderation Queue ({snapshot.booths.length})
              </h2>
              <div className="space-y-3">
                {snapshot.booths.map((booth) => (
                  <div key={booth.id} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-[#FFD700] font-bold">{booth.moderationStatus.toUpperCase()}</span>
                      <span className="text-slate-400">
                        {booth.isPublished ? 'LIVE' : 'UNPUBLISHED'} · {booth.cityId}
                      </span>
                    </div>
                    <h3 className="text-sm font-heading font-bold text-white">{booth.name}</h3>
                    <p className="text-xs text-slate-400">
                      Exhibitor: {booth.exhibitorName} · {booth.tagline}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleModerateBooth(booth.id, 'approved', true, booth.isFeatured)}
                        className="px-2.5 py-1 rounded bg-emerald-500 text-[#07090F] text-xs font-bold cursor-pointer"
                      >
                        Approve &amp; Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerateBooth(booth.id, 'approved', true, !booth.isFeatured)}
                        className="px-2.5 py-1 rounded bg-[#38BDF8] text-[#07090F] text-xs font-bold cursor-pointer"
                      >
                        {booth.isFeatured ? 'Unfeature' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerateBooth(booth.id, 'suspended', false, false)}
                        className="px-2.5 py-1 rounded bg-red-900/70 text-red-200 border border-red-500/40 text-xs font-semibold cursor-pointer"
                      >
                        Suspend
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-heading font-bold text-white">
                Registered Exhibitors ({snapshot.exhibitors.length})
              </h2>
              <div className="space-y-3">
                {snapshot.exhibitors.map((ex) => (
                  <div key={ex.id} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#38BDF8] font-bold">{ex.verificationStatus.toUpperCase()}</span>
                      <span className="text-slate-400">{ex.packageId}</span>
                    </div>
                    <h3 className="text-sm font-heading font-bold text-white">{ex.organizationName}</h3>
                    <p className="text-xs text-slate-400">
                      {ex.contactName} ({ex.contactEmail}) · {ex.country}
                    </p>
                    {!ex.isBaaAnchor && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleVerifyExhibitor(ex.id, 'verified')}
                          className="px-2.5 py-1 rounded bg-emerald-500 text-[#07090F] text-xs font-bold cursor-pointer"
                        >
                          Verify Exhibitor
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVerifyExhibitor(ex.id, 'suspended')}
                          className="px-2.5 py-1 rounded bg-zinc-800 text-slate-200 text-xs cursor-pointer"
                        >
                          Suspend
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 15 AI LEGIONS */}
        {activeTab === 'legions' && snapshot && (
          <div className="space-y-8">
            {/* Pending Owner Approvals */}
            <div className="space-y-3">
              <h2 className="text-lg font-heading font-bold text-white">
                Autonomous Legion Approval Queue
              </h2>
              {snapshot.legionTasks.filter((t) => t.approvalStatus === 'pending_owner').length === 0 ? (
                <p className="text-xs text-slate-400 p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                  No legion tasks waiting for approval. Run EXHIBITOR HUNTER or SPONSOR MAGNET to generate owner-gated outreach or sponsorship proposals.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {snapshot.legionTasks
                    .filter((t) => t.approvalStatus === 'pending_owner')
                    .map((task) => (
                      <div key={task.id} className="p-4 rounded-xl bg-[#0E131F] border border-[#FFD700]/40 space-y-2">
                        <div className="text-xs font-mono text-[#FFD700] font-bold">
                          {task.legionId.toUpperCase()} · {task.actionType}
                        </div>
                        <p className="text-xs text-slate-200">{task.summary}</p>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleDecideTask(task.id, 'approved')}
                            className="flex items-center gap-1 px-3 py-1 rounded bg-emerald-500 text-[#07090F] text-xs font-bold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecideTask(task.id, 'rejected')}
                            className="flex items-center gap-1 px-3 py-1 rounded bg-red-900/70 text-red-200 text-xs font-bold cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* All 15 Legions Grid */}
            <div className="space-y-3">
              <h2 className="text-lg font-heading font-bold text-white">
                All 15 Autonomous Exhibition AI Legions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {snapshot.legions.map((legion) => (
                  <div
                    key={legion.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                      legion.paused
                        ? 'bg-[#090C14] border-red-500/40'
                        : 'bg-[#0E131F] border-[#1E273B]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#FFD700] font-bold">{legion.codeName}</span>
                        <span className={legion.paused ? 'text-red-400' : 'text-emerald-400'}>
                          {legion.paused ? 'PAUSED' : 'ACTIVE'}
                        </span>
                      </div>
                      <h3 className="text-sm font-heading font-bold text-white">{legion.title}</h3>
                      <p className="text-xs text-slate-300 leading-snug">{legion.mandate}</p>
                      <p className="text-[11px] text-slate-400 border-t border-[#1E273B] pt-2">
                        Safeguard: {legion.safeguardRule}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#1E273B]">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                        <span>Tasks: {legion.tasksCompleted}</span>
                        <span>Pending: {legion.pendingApprovals}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={legion.paused}
                          onClick={() => handleRunLegion(legion.id)}
                          className="flex-1 py-1.5 rounded bg-[#38BDF8] text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-40"
                        >
                          Execute Task
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleLegion(legion.id, !legion.paused)}
                          className="px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
                        >
                          {legion.paused ? (
                            <>
                              <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Resume</span>
                            </>
                          ) : (
                            <>
                              <PauseCircle className="w-3.5 h-3.5 text-amber-400" />
                              <span>Pause</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PACKAGE PRICING */}
        {activeTab === 'pricing' && snapshot && (
          <div className="space-y-4">
            <h2 className="text-lg font-heading font-bold text-white">
              Configurable Exhibitor Packages (No Code Changes Required)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {snapshot.packages.map((pkg) => {
                const edit = priceEdits[pkg.id] || {
                  priceNgn: String(pkg.priceNgn),
                  priceUsd: String(pkg.priceUsd),
                  currencyDisplay: pkg.currencyDisplay,
                  customTerms: pkg.customTerms
                };
                return (
                  <div key={pkg.id} className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-heading font-bold text-white">{pkg.name}</h3>
                      <span className="text-xs font-mono text-[#FFD700] uppercase">{pkg.billingCycle}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">NGN Price</label>
                        <input
                          type="number"
                          value={edit.priceNgn}
                          onChange={(e) =>
                            setPriceEdits((prev) => ({
                              ...prev,
                              [pkg.id]: { ...edit, priceNgn: e.target.value }
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">USD Price</label>
                        <input
                          type="number"
                          value={edit.priceUsd}
                          onChange={(e) =>
                            setPriceEdits((prev) => ({
                              ...prev,
                              [pkg.id]: { ...edit, priceUsd: e.target.value }
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Active Currency</label>
                        <select
                          value={edit.currencyDisplay}
                          onChange={(e) =>
                            setPriceEdits((prev) => ({
                              ...prev,
                              [pkg.id]: { ...edit, currencyDisplay: e.target.value as 'NGN' | 'USD' }
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
                        >
                          <option value="NGN">NGN</option>
                          <option value="USD">USD</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Custom Package Terms</label>
                      <input
                        type="text"
                        value={edit.customTerms}
                        onChange={(e) =>
                          setPriceEdits((prev) => ({
                            ...prev,
                            [pkg.id]: { ...edit, customTerms: e.target.value }
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSavePackage(pkg.id)}
                      className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                    >
                      Save Configuration
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: EVENTS & SPONSORSHIPS */}
        {activeTab === 'events_sponsors' && snapshot && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-heading font-bold text-white">Schedule Exhibition Event</h2>
              <form onSubmit={handleCreateEvent} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Event Title"
                  value={evtTitle}
                  onChange={(e) => setEvtTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={evtCity}
                    onChange={(e) => setEvtCity(e.target.value as typeof evtCity)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  >
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={evtCategory}
                    onChange={(e) => setEvtCategory(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  >
                    {GLOBAL_EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Speaker Name"
                    value={evtSpeaker}
                    onChange={(e) => setEvtSpeaker(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                  <select
                    value={evtFormat}
                    onChange={(e) => setEvtFormat(e.target.value as typeof evtFormat)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  >
                    <option value="live_human">Live Human</option>
                    <option value="prerecorded">Prerecorded</option>
                    <option value="ai_guided">AI-Guided</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Capacity"
                    value={evtCapacity}
                    onChange={(e) => setEvtCapacity(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  value={evtTimezone}
                  onChange={(e) => setEvtTimezone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Session abstract..."
                  value={evtDescription}
                  onChange={(e) => setEvtDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Publish Scheduled Event
                </button>
              </form>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-heading font-bold text-white">
                Sponsorship Proposals ({snapshot.sponsorProposals.length})
              </h2>
              {snapshot.sponsorProposals.length === 0 ? (
                <p className="text-xs text-slate-400 p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                  No sponsorship proposals submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {snapshot.sponsorProposals.map((p) => (
                    <div key={p.id} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#FFD700] font-bold">{p.tierName}</span>
                        <span className="text-slate-300">{p.approvalStatus.toUpperCase()}</span>
                      </div>
                      <div className="text-sm font-bold text-white">{p.organizationName}</div>
                      <div className="text-xs text-slate-400">
                        {p.contactEmail} · Preferred City: {p.cityPreference}
                      </div>
                      <p className="text-xs text-slate-300">{p.notes}</p>
                      {p.approvalStatus === 'pending_owner' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleDecideSponsor(p.id, 'approved')}
                            className="px-3 py-1 rounded bg-emerald-500 text-[#07090F] text-xs font-bold cursor-pointer"
                          >
                            Approve Commitment
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecideSponsor(p.id, 'rejected')}
                            className="px-3 py-1 rounded bg-red-900/70 text-red-200 text-xs font-bold cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: VITALIS HEALTH, PAYMENTS & AUDIT TRAIL */}
        {activeTab === 'revenue_vitalis' && snapshot && (
          <div className="space-y-6">
            {vitalis && (
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-4">
                <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>VITALIS Asset Verification &amp; AEGIS Integration Health</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                  <div className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B]">
                    <div className="text-slate-400 font-mono">SQLITE WAL DATABASE</div>
                    <div className="text-sm font-bold text-emerald-400 mt-1">
                      {vitalis.database.ok ? 'HEALTHY' : 'ERROR'} ({Math.round(vitalis.database.sizeBytes / 1024)} KB)
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B]">
                    <div className="text-slate-400 font-mono">VISUAL STORY ASSETS</div>
                    <div className="text-sm font-bold text-white mt-1 tabular-nums">
                      {vitalis.assetsHealthy} / {vitalis.assetsTotalChecked} Verified on Disk
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B]">
                    <div className="text-slate-400 font-mono">AEGIS NEXUS SENTINEL</div>
                    <div className="text-sm font-bold text-[#38BDF8] mt-1">
                      {vitalis.aegisSummary.connected
                        ? `Connected · ${vitalis.aegisSummary.activeIncidents || 0} Active Incidents`
                        : 'Disconnected'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B]">
                    <div className="text-slate-400 font-mono">PAYSTACK / GEMINI ENV</div>
                    <div className="text-sm font-bold text-slate-200 mt-1">
                      Paystack: {vitalis.paystackConfigured ? 'Configured' : 'Locked'} · Gemini:{' '}
                      {vitalis.geminiConfigured ? 'Live' : 'Fallback'}
                    </div>
                  </div>
                </div>
                {vitalis.brokenAssets.length > 0 && (
                  <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Broken assets detected: {vitalis.brokenAssets.map((b) => b.assetPath).join(', ')}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1E273B] text-xs">
                  <span className="text-slate-400">
                    Outbound Email (RESEND_API_KEY): {vitalis.commsConfigured ? 'Configured' : 'Not Configured (Registry Only)'}
                  </span>
                  <button
                    type="button"
                    onClick={handleManualBackup}
                    className="px-3.5 py-1.5 rounded-lg bg-[#FFD700] text-[#07090F] font-bold cursor-pointer"
                  >
                    Create Hot SQLite Backup
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
                <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
                  <Coins className="w-4 h-4 text-[#FFD700]" />
                  <span>Server Payment Records ({snapshot.payments.length})</span>
                </h3>
                {snapshot.payments.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Zero payments recorded. Revenue metrics reflect verified server transactions only.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {snapshot.payments.map((pay) => (
                      <div key={pay.id} className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B] text-xs">
                        <div className="flex justify-between font-mono">
                          <span className="text-white font-bold">{pay.reference}</span>
                          <span className="text-emerald-400">{pay.status.toUpperCase()}</span>
                        </div>
                        <div className="text-slate-400 mt-1 tabular-nums">
                          {pay.currency} {pay.amountMajor.toLocaleString()} · {pay.packageName} · {pay.payerEmail}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
                <h3 className="text-base font-heading font-bold text-white">
                  Append-Only Audit Trail ({snapshot.auditLogs.length})
                </h3>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {snapshot.auditLogs.map((log) => (
                    <div key={log.id} className="p-2.5 rounded-lg bg-[#07090F] border border-[#1E273B] text-xs">
                      <div className="flex justify-between font-mono text-[11px] text-[#38BDF8]">
                        <span>{log.action}</span>
                        <span className="text-slate-500">{log.createdAt.slice(0, 19).replace('T', ' ')}</span>
                      </div>
                      <div className="text-slate-200 mt-0.5">{log.details}</div>
                      <div className="text-[11px] text-slate-500 font-mono">Actor: {log.actor}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: GLOBAL OPPORTUNITY & ACQUISITION INTELLIGENCE (PHASE 2) */}
        {activeTab === 'acquisition' && snapshot && (
          <ExpoverseAcquisitionCommandSection
            programmes={snapshot.globalProgrammes || []}
            onRefreshParent={loadOwnerData}
          />
        )}
      </div>
    </div>
  );
};
