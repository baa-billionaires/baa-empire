import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  Coins,
  Download,
  Globe2,
  Mail,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users
} from 'lucide-react';
import {
  ACQUISITION_EXHIBITOR_INDUSTRIES,
  ACQUISITION_SPONSOR_SECTORS,
  OUTREACH_TYPE_LABELS,
  PIPELINE_EXCEPTION_STAGES,
  PIPELINE_MAIN_STAGES,
  SPONSORSHIP_PACKAGE_TYPES
} from '../../data/expoverseAcquisitionCatalog';
import { getAdminAuthHeaders } from '../../lib/adminSession';
import type { GlobalExhibitionProgramme } from '../../types/expoverse';
import type {
  AcquisitionAgentId,
  AcquisitionPipelineStage,
  AcquisitionProspect,
  GlobalAcquisitionOverview,
  OutreachCommunicationType,
  PipelineTransitionRecord,
  SponsorshipPackageType
} from '../../types/expoverseAcquisition';

type SubPanel =
  | 'exhibitors'
  | 'sponsors'
  | 'participants'
  | 'coverage'
  | 'agents_outreach'
  | 'commercial';

interface ExpoverseAcquisitionCommandSectionProps {
  programmes: GlobalExhibitionProgramme[];
  onRefreshParent?: () => void;
}

export const ExpoverseAcquisitionCommandSection: React.FC<ExpoverseAcquisitionCommandSectionProps> = ({
  programmes,
  onRefreshParent
}) => {
  const [subPanel, setSubPanel] = useState<SubPanel>('exhibitors');
  const [overview, setOverview] = useState<GlobalAcquisitionOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Filters
  const [prospectSearch, setProspectSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('ALL');

  // Discovery Console State
  const [discAgent, setDiscAgent] = useState<'exhibitor-scout' | 'sponsor-magnet-acq'>('exhibitor-scout');
  const [discMode, setDiscMode] = useState<'public_url_inspect' | 'operator_intake' | 'gemini_search'>(
    'public_url_inspect'
  );
  const [discIndustry, setDiscIndustry] = useState<string>(ACQUISITION_EXHIBITOR_INDUSTRIES[0]);
  const [discCountry, setDiscCountry] = useState('Nigeria');
  const [discProgSlug, setDiscProgSlug] = useState(programmes[0]?.slug || '');
  const [discUrl, setDiscUrl] = useState('');
  const [discOrgName, setDiscOrgName] = useState('');
  const [discProducts, setDiscProducts] = useState('');
  const [discContact, setDiscContact] = useState('');
  const [discSponsorTier, setDiscSponsorTier] = useState<SponsorshipPackageType>('Technology Sponsorship');
  const [discRunning, setDiscRunning] = useState(false);

  // Transition & Curation Drawer
  const [selectedProspect, setSelectedProspect] = useState<AcquisitionProspect | null>(null);
  const [transitions, setTransitions] = useState<PipelineTransitionRecord[]>([]);
  const [outreachType, setOutreachType] = useState<OutreachCommunicationType>('exhibitor_invitation');
  const [outreachProgSlug, setOutreachProgSlug] = useState(programmes[0]?.slug || '');
  const [outreachEmailOverride, setOutreachEmailOverride] = useState('');

  // Suppression Manual Input
  const [suppressInput, setSuppressInput] = useState('');
  const [suppressReason, setSuppressReason] = useState('Owner manual compliance hold');

  // Sponsor Contract Edit Modal/Inline State
  const [sponsorRefEdits, setSponsorRefEdits] = useState<Record<string, { ref: string; contracted: string; paid: string }>>({});

  const loadAcquisitionOverview = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await fetch('/api/expoverse/owner/acquisition/overview', {
        headers: getAdminAuthHeaders()
      });
      if (resp.ok) {
        const data = (await resp.json()) as GlobalAcquisitionOverview;
        setOverview(data);
        const map: Record<string, { ref: string; contracted: string; paid: string }> = {};
        for (const s of data.sponsorRecords) {
          map[s.id] = {
            ref: s.agreementReference || '',
            contracted: String(s.contractedAmountUsd || 0),
            paid: String(s.paidAmountUsd || 0)
          };
        }
        setSponsorRefEdits(map);
      } else {
        const err = await resp.json().catch(() => ({}));
        setErrorBanner(err.error || 'Unable to load acquisition telemetry.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAcquisitionOverview();
  }, [loadAcquisitionOverview]);

  const loadTransitions = async (prospect: AcquisitionProspect) => {
    setSelectedProspect(prospect);
    setOutreachEmailOverride(prospect.publicContactChannel || '');
    setOutreachProgSlug(prospect.matchedProgrammeSlugs[0] || programmes[0]?.slug || '');
    const resp = await fetch(`/api/expoverse/owner/acquisition/prospects/${prospect.id}/transitions`, {
      headers: getAdminAuthHeaders()
    });
    if (resp.ok) {
      const data = await resp.json();
      setTransitions(data.transitions || []);
    }
  };

  const handleRunDiscovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setDiscRunning(true);
    setNotice(null);
    setErrorBanner(null);
    try {
      const resp = await fetch('/api/expoverse/owner/acquisition/discover', {
        method: 'POST',
        headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          agentId: discAgent,
          mode: discMode,
          industryOrSector: discIndustry,
          countryOrRegion: discCountry,
          programmeSlug: discProgSlug || undefined,
          websiteUrl: discUrl,
          organizationName: discOrgName,
          productsOrServices: discProducts,
          publicContactChannel: discContact,
          sponsorshipType: discAgent === 'sponsor-magnet-acq' ? discSponsorTier : undefined
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setErrorBanner(data.error || 'Discovery request failed.');
      } else {
        setNotice(
          `Discovery completed (${data.prospects?.length || 0} record(s), ${data.duplicatesMerged || 0} duplicate(s) merged).`
        );
        setDiscUrl('');
        setDiscOrgName('');
        setDiscProducts('');
        setDiscContact('');
      }
      await loadAcquisitionOverview();
    } finally {
      setDiscRunning(false);
    }
  };

  const handleStageChange = async (prospectId: string, toStage: AcquisitionPipelineStage) => {
    setErrorBanner(null);
    const resp = await fetch(`/api/expoverse/owner/acquisition/prospects/${prospectId}/stage`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ toStage, reason: `Owner updated lifecycle to ${toStage}` })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setErrorBanner(data.error || 'Unable to transition stage.');
      return;
    }
    setNotice(`Moved organization to ${toStage}.`);
    await loadAcquisitionOverview();
    if (selectedProspect?.id === prospectId && data.prospect) {
      await loadTransitions(data.prospect);
    }
  };

  const handleVerifyProspect = async (
    prospectId: string,
    verificationStatus: AcquisitionProspect['verificationStatus']
  ) => {
    const resp = await fetch(`/api/expoverse/owner/acquisition/prospects/${prospectId}/verify`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ verificationStatus })
    });
    if (resp.ok) {
      setNotice(`Verification updated to ${verificationStatus}.`);
      await loadAcquisitionOverview();
    }
  };

  const handleRescoreProspect = async (prospectId: string) => {
    const resp = await fetch(`/api/expoverse/owner/acquisition/prospects/${prospectId}/rescore`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setErrorBanner(data.error || 'Rescore failed.');
      return;
    }
    setNotice(`OPPORTUNITY CURATOR AI updated score: ${data.prospect.curationScores.overallScore}/100.`);
    await loadAcquisitionOverview();
    if (selectedProspect?.id === prospectId) {
      setSelectedProspect(data.prospect);
    }
  };

  const handleDecideAppeal = async (prospectId: string, decision: 'upheld' | 'denied') => {
    const resp = await fetch(`/api/expoverse/owner/acquisition/prospects/${prospectId}/appeal-decide`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ decision })
    });
    if (resp.ok) {
      setNotice(`Verification appeal ${decision}.`);
      await loadAcquisitionOverview();
    }
  };

  const handleGdprExport = async (prospect: AcquisitionProspect) => {
    const resp = await fetch(`/api/expoverse/owner/acquisition/prospects/${prospect.id}/export`, {
      headers: getAdminAuthHeaders()
    });
    if (!resp.ok) return;
    const data = await resp.json();
    const blob = new Blob([JSON.stringify(data.dataPackage, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expoverse_gdpr_export_${prospect.normalizedOrgKey || prospect.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported GDPR compliance package for ${prospect.organizationName}.`);
  };

  const handleGdprDelete = async (prospect: AcquisitionProspect) => {
    const resp = await fetch(`/api/expoverse/owner/acquisition/prospects/${prospect.id}?suppress=true`, {
      method: 'DELETE',
      headers: getAdminAuthHeaders()
    });
    if (resp.ok) {
      setNotice(`Erased record "${prospect.organizationName}" and added identifier to suppression ledger.`);
      if (selectedProspect?.id === prospect.id) setSelectedProspect(null);
      await loadAcquisitionOverview();
    }
  };

  const handleGenerateDraft = async (prospect: AcquisitionProspect) => {
    setErrorBanner(null);
    const resp = await fetch('/api/expoverse/owner/acquisition/outreach/draft', {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        prospectId: prospect.id,
        programmeSlug: outreachProgSlug || prospect.matchedProgrammeSlugs[0] || programmes[0]?.slug,
        communicationType: outreachType,
        recipientEmail: outreachEmailOverride || prospect.publicContactChannel
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setErrorBanner(data.error || 'Could not generate outreach draft.');
      return;
    }
    setNotice(`Outreach draft created (${data.draft.id}) and queued for Owner approval.`);
    setSubPanel('agents_outreach');
    await loadAcquisitionOverview();
  };

  const handleDecideOutreach = async (draftId: string, decision: 'approved' | 'rejected') => {
    const resp = await fetch(`/api/expoverse/owner/acquisition/outreach/${draftId}/decide`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ decision })
    });
    if (resp.ok) {
      setNotice(`Outreach draft ${decision}.`);
      await loadAcquisitionOverview();
    }
  };

  const handleSendOutreach = async (draftId: string) => {
    setErrorBanner(null);
    const resp = await fetch(`/api/expoverse/owner/acquisition/outreach/${draftId}/send`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setErrorBanner(data.error || 'Outreach send blocked.');
    } else {
      setNotice(`Verified outreach sent via Resend (Message ID: ${data.draft.sendProviderMessageId}).`);
    }
    await loadAcquisitionOverview();
  };

  const handleRunSovereignPlanner = async (programmeSlug?: string) => {
    setErrorBanner(null);
    const resp = await fetch('/api/expoverse/owner/acquisition/sovereign/plan', {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ programmeSlug })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setErrorBanner(data.error || 'Sovereign planner failed.');
      return;
    }
    setNotice(`EXPO GROWTH SOVEREIGN AI proposed "${data.campaign.title}" for Owner approval.`);
    await loadAcquisitionOverview();
  };

  const handleUpdateCampaignStatus = async (
    campaignId: string,
    status: 'owner_approved' | 'active' | 'paused' | 'completed' | 'rejected'
  ) => {
    const resp = await fetch(`/api/expoverse/owner/acquisition/campaigns/${campaignId}`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status })
    });
    if (resp.ok) {
      setNotice(`Campaign status updated to ${status}.`);
      await loadAcquisitionOverview();
    }
  };

  const handleToggleAgent = async (agentId: AcquisitionAgentId, paused: boolean) => {
    const resp = await fetch(`/api/expoverse/owner/acquisition/agents/${agentId}/toggle`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ paused })
    });
    if (resp.ok) {
      setNotice(`Agent ${agentId} ${paused ? 'paused' : 'resumed'}.`);
      await loadAcquisitionOverview();
    }
  };

  const handleRetryJob = async (jobId: string) => {
    const resp = await fetch(`/api/expoverse/owner/acquisition/jobs/${jobId}/retry`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' })
    });
    if (resp.ok) {
      setNotice(`Job ${jobId} requeued.`);
      await loadAcquisitionOverview();
    }
  };

  const handleUpdateSponsor = async (
    recordId: string,
    patch: Record<string, unknown>
  ) => {
    setErrorBanner(null);
    const resp = await fetch(`/api/expoverse/owner/acquisition/sponsors/${recordId}`, {
      method: 'PATCH',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(patch)
    });
    const data = await resp.json();
    if (!resp.ok) {
      setErrorBanner(data.error || 'Sponsor update rejected.');
      return;
    }
    setNotice(`Sponsor record updated (${data.record.organizationName}).`);
    await loadAcquisitionOverview();
    onRefreshParent?.();
  };

  const handleAddSuppression = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suppressInput.trim()) return;
    const resp = await fetch('/api/expoverse/owner/acquisition/suppression', {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        emailOrDomain: suppressInput.trim(),
        reason: suppressReason.trim()
      })
    });
    if (resp.ok) {
      setSuppressInput('');
      setNotice('Added identifier to global suppression ledger.');
      await loadAcquisitionOverview();
    }
  };

  const handleRetentionSweep = async () => {
    const resp = await fetch('/api/expoverse/owner/acquisition/retention-sweep', {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' })
    });
    if (resp.ok) {
      const data = await resp.json();
      setNotice(`Retention sweep completed: ${data.deletedExpiredProspects} expired draft record(s) removed.`);
      await loadAcquisitionOverview();
    }
  };

  const filteredProspects = useMemo(() => {
    if (!overview) return [];
    const q = prospectSearch.trim().toLowerCase();
    return overview.prospects.filter((p) => {
      if (stageFilter !== 'ALL' && p.pipelineStage !== stageFilter) return false;
      if (!q) return true;
      return (
        p.organizationName.toLowerCase().includes(q) ||
        p.industryOrCategory.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.normalizedDomain.toLowerCase().includes(q)
      );
    });
  }, [overview, prospectSearch, stageFilter]);

  if (loading && !overview) {
    return (
      <div className="p-8 rounded-xl bg-[#0E131F] border border-[#1E273B] text-xs font-mono text-slate-400">
        Loading Phase 2 Global Opportunity &amp; Acquisition Intelligence...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Phase 2 Honest Environment Capabilities & Summary Bar */}
      {overview && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
            <div className="space-y-0.5">
              <div className="text-[11px] font-mono text-[#FFD700]">
                PHASE 2 · GLOBAL OPPORTUNITY &amp; ACQUISITION INTELLIGENCE (ZERO FABRICATION)
              </div>
              <div className="text-xs text-slate-300">
                External Integrations: Gemini Web Search ({overview.capabilities.geminiConfigured ? 'Configured' : 'Key Missing'}) · Resend Email ({overview.capabilities.resendConfigured ? 'Configured' : 'Key Missing'}) · Paystack ({overview.capabilities.paystackConfigured ? 'Configured' : 'Key Missing'}) · AEGIS NEXUS ({overview.capabilities.aegisConnected ? 'Connected' : 'Standby'})
              </div>
            </div>
            <button
              type="button"
              onClick={loadAcquisitionOverview}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] text-xs font-semibold text-white cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync Intelligence</span>
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <div className="p-3.5 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[10px] font-mono text-slate-400">COUNTRIES COVERED</div>
              <div className="text-lg font-mono font-bold text-white tabular-nums mt-1">
                {overview.coverageSummary.totalCountriesCovered}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[10px] font-mono text-slate-400">VERIFIED EXHIBITORS</div>
              <div className="text-lg font-mono font-bold text-[#38BDF8] tabular-nums mt-1">
                {overview.coverageSummary.totalVerifiedExhibitorProspects}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[10px] font-mono text-slate-400">SPONSORS (PROSPECT / SIGNED)</div>
              <div className="text-lg font-mono font-bold text-[#FFD700] tabular-nums mt-1">
                {overview.coverageSummary.totalQualifiedSponsors} / {overview.coverageSummary.totalSignedSponsors}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[10px] font-mono text-slate-400">PARTICIPANT ALERTS</div>
              <div className="text-lg font-mono font-bold text-white tabular-nums mt-1">
                {overview.coverageSummary.totalParticipantNoticeSubscribers}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[10px] font-mono text-slate-400">PENDING OWNER APPROVALS</div>
              <div className="text-lg font-mono font-bold text-emerald-400 tabular-nums mt-1">
                {overview.coverageSummary.pendingOwnerApprovals}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0E131F] border border-[#1E273B]">
              <div className="text-[10px] font-mono text-slate-400">TRACKED API SPEND (USD)</div>
              <div className="text-lg font-mono font-bold text-slate-200 tabular-nums mt-1">
                ${overview.coverageSummary.totalTrackedApiCostUsd.toFixed(4)}
              </div>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {errorBanner && (
        <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-center justify-between">
          <span>{errorBanner}</span>
          <button type="button" onClick={() => setErrorBanner(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Command Centre Sub-Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[#1E273B] pb-3">
        {[
          { id: 'exhibitors' as SubPanel, label: 'Exhibitor Intelligence & Discovery', icon: Building2 },
          { id: 'sponsors' as SubPanel, label: 'Sponsor Intelligence & Contracts', icon: Briefcase },
          { id: 'participants' as SubPanel, label: 'Participant Intelligence (14 Roles)', icon: Users },
          { id: 'coverage' as SubPanel, label: '24-Programme Gaps & Sovereign Planner', icon: Globe2 },
          { id: 'agents_outreach' as SubPanel, label: '6 Agents, Outreach & Compliance', icon: Bot },
          { id: 'commercial' as SubPanel, label: 'Commercial Intelligence', icon: Coins }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubPanel(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                subPanel === t.id
                  ? 'bg-[#38BDF8] text-[#07090F] border-[#38BDF8]'
                  : 'bg-[#0E131F] text-slate-300 border-[#1E273B] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* PANEL 1: EXHIBITOR INTELLIGENCE & AUTHORIZED DISCOVERY */}
      {subPanel === 'exhibitors' && overview && (
        <div className="space-y-6">
          {/* Discovery Action Console */}
          <form onSubmit={handleRunDiscovery} className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-heading font-bold text-white">
                  Authorized Global Discovery &amp; Organization Intake
                </h3>
                <p className="text-xs text-slate-400">
                  Use SSRF-protected Public Website Inspection, Owner-Verified Intake, or live Gemini Google Search Grounding (requires GEMINI_API_KEY). Zero fake records.
                </p>
              </div>
              <span className="text-[11px] font-mono text-[#38BDF8]">EXHIBITOR SCOUT · SPONSOR MAGNET</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Specialist Agent</label>
                <select
                  value={discAgent}
                  onChange={(e) => {
                    const v = e.target.value as 'exhibitor-scout' | 'sponsor-magnet-acq';
                    setDiscAgent(v);
                    setDiscIndustry(
                      v === 'sponsor-magnet-acq' ? ACQUISITION_SPONSOR_SECTORS[0] : ACQUISITION_EXHIBITOR_INDUSTRIES[0]
                    );
                  }}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                >
                  <option value="exhibitor-scout">EXHIBITOR SCOUT AI</option>
                  <option value="sponsor-magnet-acq">SPONSOR MAGNET AI</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Discovery Mode</label>
                <select
                  value={discMode}
                  onChange={(e) =>
                    setDiscMode(e.target.value as 'public_url_inspect' | 'operator_intake' | 'gemini_search')
                  }
                  className="w-full px-2.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                >
                  <option value="public_url_inspect">Public Website URL Inspection (SSRF-Safe)</option>
                  <option value="operator_intake">Verified Partner / Manual Intake</option>
                  <option value="gemini_search">
                    Gemini Live Web Search Grounding ({overview.capabilities.geminiConfigured ? 'Ready' : 'Key Required'})
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Industry / Sponsor Sector</label>
                <select
                  value={discIndustry}
                  onChange={(e) => setDiscIndustry(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                >
                  {(discAgent === 'sponsor-magnet-acq'
                    ? ACQUISITION_SPONSOR_SECTORS
                    : ACQUISITION_EXHIBITOR_INDUSTRIES
                  ).map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Target Programme</label>
                <select
                  value={discProgSlug}
                  onChange={(e) => setDiscProgSlug(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                >
                  <option value="">Auto-Match Best of 24 Programmes</option>
                  {programmes.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      #{p.programmeNumber} · {p.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Organization Name (optional for URL inspect, required for intake)"
                value={discOrgName}
                onChange={(e) => setDiscOrgName(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
              />
              <input
                type="url"
                placeholder={
                  discMode === 'public_url_inspect'
                    ? 'Public HTTPS Website URL * (e.g. https://openai.com)'
                    : 'Official Website URL (optional)'
                }
                required={discMode === 'public_url_inspect'}
                value={discUrl}
                onChange={(e) => setDiscUrl(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Country / Region"
                  value={discCountry}
                  onChange={(e) => setDiscCountry(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <input
                  type="email"
                  placeholder="Public Business Email"
                  value={discContact}
                  onChange={(e) => setDiscContact(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Products, research focus, or services summary"
                value={discProducts}
                onChange={(e) => setDiscProducts(e.target.value)}
                className="md:col-span-2 px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
              />
              {discAgent === 'sponsor-magnet-acq' && (
                <select
                  value={discSponsorTier}
                  onChange={(e) => setDiscSponsorTier(e.target.value as SponsorshipPackageType)}
                  className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                >
                  {SPONSORSHIP_PACKAGE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="submit"
              disabled={discRunning}
              className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              {discRunning ? 'Executing Authorized Scout...' : 'Execute Discovery & Score Organization'}
            </button>
          </form>

          {/* Search & Stage Filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={prospectSearch}
                onChange={(e) => setProspectSearch(e.target.value)}
                placeholder="Search organization, domain, industry, country..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0E131F] border border-[#1E273B] text-xs text-white"
              />
            </div>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#0E131F] border border-[#1E273B] text-xs text-white"
            >
              <option value="ALL">All 14+6 Pipeline Stages</option>
              {[...PIPELINE_MAIN_STAGES, ...PIPELINE_EXCEPTION_STAGES].map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Prospects Grid + Selected Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {filteredProspects.length === 0 ? (
                <div className="p-8 rounded-xl bg-[#0E131F] border border-[#1E273B] text-center space-y-2">
                  <div className="text-sm font-semibold text-white">No Organization Prospects Recorded Yet</div>
                  <p className="text-xs text-slate-400">
                    Run Public Website URL Inspection, Verified Partner Intake, or Gemini Live Web Search above to populate verified records. No sample or fabricated companies are pre-loaded.
                  </p>
                </div>
              ) : (
                filteredProspects.map((p) => (
                  <div
                    key={p.id}
                    className={`p-4 rounded-xl bg-[#0E131F] border space-y-2.5 ${
                      selectedProspect?.id === p.id ? 'border-[#38BDF8]' : 'border-[#1E273B]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-heading font-bold text-white flex items-center gap-2">
                          <span>{p.organizationName}</span>
                          {p.appealStatus === 'requested' && (
                            <span className="text-[10px] font-mono text-amber-300">APPEAL REQUESTED</span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {p.prospectKind.toUpperCase()} · {p.industryOrCategory} · {p.country || 'Global'} ·{' '}
                          {p.normalizedDomain || 'No domain'}
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs tabular-nums">
                        <div className="text-[#FFD700] font-bold">Score: {p.curationScores.overallScore}/100</div>
                        <div className="text-[10px] text-slate-400">
                          {p.pipelineStage} · {p.verificationStatus}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300">{p.productsOrServices || p.suitabilityAssessment}</p>

                    <div className="text-[11px] text-slate-400">
                      Matched Programmes: {p.matchedProgrammeSlugs.join(', ') || 'None'} · Confidence:{' '}
                      {p.curationScores.confidenceLevel.toUpperCase()} · Risk:{' '}
                      {p.curationScores.riskOrConflictIndicators}/100
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => loadTransitions(p)}
                        className="px-2.5 py-1 rounded bg-[#07090F] border border-[#243047] text-[11px] text-white cursor-pointer"
                      >
                        Inspect Rubric &amp; Pipeline
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerifyProspect(p.id, 'human_verified')}
                        className="px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 text-[11px] text-emerald-300 cursor-pointer"
                      >
                        Human Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRescoreProspect(p.id)}
                        className="px-2.5 py-1 rounded bg-[#07090F] border border-[#38BDF8]/40 text-[11px] text-[#38BDF8] cursor-pointer"
                      >
                        Curator Re-Score
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGdprExport(p)}
                        className="px-2.5 py-1 rounded bg-[#07090F] border border-[#243047] text-[11px] text-slate-300 cursor-pointer flex items-center gap-1"
                      >
                        <Download className="w-3 h-3" />
                        <span>GDPR Export</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGdprDelete(p)}
                        className="px-2.5 py-1 rounded bg-red-950/40 border border-red-500/40 text-[11px] text-red-300 cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Erase</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Right Column: Detailed Inspector (9-Factor Rubric + 14 Stages + Outreach Draft Generator) */}
            <div className="space-y-4">
              {selectedProspect ? (
                <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
                  <div className="space-y-1 border-b border-[#1E273B] pb-3">
                    <div className="text-xs font-mono text-[#38BDF8]">OPPORTUNITY CURATOR RUBRIC</div>
                    <h4 className="text-base font-heading font-bold text-white">
                      {selectedProspect.organizationName}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Source URLs: {selectedProspect.sourceUrls.join(', ') || 'Owner Intake'}
                    </p>
                  </div>

                  {/* Multi-factor breakdown */}
                  <div className="space-y-1.5 text-xs tabular-nums">
                    {[
                      ['Industry Relevance', selectedProspect.curationScores.industryRelevance],
                      ['Product / Service Fit', selectedProspect.curationScores.productRelevance],
                      ['Innovation Value', selectedProspect.curationScores.innovationValue],
                      ['Institutional Credibility', selectedProspect.curationScores.institutionalCredibility],
                      ['Public Evidence Quality', selectedProspect.curationScores.publicEvidenceQuality],
                      ['Geographic Relevance', selectedProspect.curationScores.geographicRelevance],
                      ['Exhibition Contribution', selectedProspect.curationScores.potentialContribution],
                      ['Sponsorship Suitability', selectedProspect.curationScores.sponsorshipSuitability],
                      ['Risk / Conflict Indicator', selectedProspect.curationScores.riskOrConflictIndicators]
                    ].map(([label, val]) => (
                      <div key={String(label)} className="flex justify-between">
                        <span className="text-slate-400">{label}</span>
                        <span className="font-mono text-white">{val}/100</span>
                      </div>
                    ))}
                  </div>

                  {selectedProspect.curationScores.flags.length > 0 && (
                    <div className="p-2.5 rounded bg-amber-950/40 border border-amber-500/40 text-[11px] text-amber-200 space-y-1">
                      <div className="font-bold">Integrity Flags:</div>
                      {selectedProspect.curationScores.flags.map((f, i) => (
                        <div key={i}>· {f}</div>
                      ))}
                    </div>
                  )}

                  {selectedProspect.appealStatus === 'requested' && (
                    <div className="p-3 rounded bg-[#07090F] border border-amber-500/40 space-y-2 text-xs">
                      <div className="font-bold text-amber-300">Pending Human Appeal</div>
                      <p className="text-slate-300">{selectedProspect.appealNote}</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleDecideAppeal(selectedProspect.id, 'upheld')}
                          className="px-2.5 py-1 rounded bg-emerald-500 text-[#07090F] font-bold text-[11px] cursor-pointer"
                        >
                          Uphold &amp; Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDecideAppeal(selectedProspect.id, 'denied')}
                          className="px-2.5 py-1 rounded bg-red-900 text-white text-[11px] cursor-pointer"
                        >
                          Deny Appeal
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Stage Selector (14 Main + 6 Terminal) */}
                  <div className="space-y-2 border-t border-[#1E273B] pt-3">
                    <label className="block text-[11px] font-mono text-slate-400">
                      LIFECYCLE PIPELINE STAGE ({selectedProspect.pipelineStage})
                    </label>
                    <select
                      value={selectedProspect.pipelineStage}
                      onChange={(e) =>
                        handleStageChange(selectedProspect.id, e.target.value as AcquisitionPipelineStage)
                      }
                      className="w-full px-2.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                    >
                      <optgroup label="14-Stage Main Lifecycle">
                        {PIPELINE_MAIN_STAGES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Terminal & Exception States">
                        {PIPELINE_EXCEPTION_STAGES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </optgroup>
                    </select>

                    <div className="max-h-36 overflow-y-auto space-y-1.5 pt-1">
                      {transitions.map((t) => (
                        <div key={t.id} className="text-[11px] text-slate-400 border-b border-[#1E273B] pb-1">
                          <span className="font-mono text-white">
                            {t.fromStage} → {t.toStage}
                          </span>{' '}
                          · {t.reason}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Queue Tailored Outreach Draft */}
                  <div className="space-y-2 border-t border-[#1E273B] pt-3">
                    <div className="text-[11px] font-mono text-[#FFD700]">RELATIONSHIP BUILDER AI DRAFT</div>
                    <select
                      value={outreachType}
                      onChange={(e) => setOutreachType(e.target.value as OutreachCommunicationType)}
                      className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
                    >
                      {Object.entries(OUTREACH_TYPE_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                    <select
                      value={outreachProgSlug}
                      onChange={(e) => setOutreachProgSlug(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
                    >
                      {programmes.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                    <input
                      type="email"
                      placeholder="Public/consented business contact email *"
                      value={outreachEmailOverride}
                      onChange={(e) => setOutreachEmailOverride(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleGenerateDraft(selectedProspect)}
                      className="w-full py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                    >
                      Generate Compliant Draft for Owner Approval
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] text-xs text-slate-400">
                  Select any organization on the left to inspect its 9-factor curation rubric, immutable 14-stage history, human appeal queue, or generate an Owner-gated invitation draft.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PANEL 2: SPONSOR INTELLIGENCE & COMMERCIAL GOVERNANCE */}
      {subPanel === 'sponsors' && overview && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-wrap justify-between gap-2 text-xs">
            <span className="text-slate-300">
              Strict Honesty Rule: Prospective sponsor assessments remain marked <strong className="text-white">PROSPECT / NEGOTIATION</strong> until Owner approves discussion AND enters a signed agreement reference.
            </span>
            <span className="font-mono text-[#FFD700]">
              Signed Commitments: {overview.commercialSummary.signedSponsorCommitmentsCount}
            </span>
          </div>

          {overview.sponsorRecords.length === 0 ? (
            <div className="p-8 rounded-xl bg-[#0E131F] border border-[#1E273B] text-center text-xs text-slate-400">
              No sponsor candidates discovered yet. Select SPONSOR MAGNET AI in the Discovery Console to scout corporate, banking, telecom, energy, or university sponsors.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {overview.sponsorRecords.map((sp) => {
                const edits = sponsorRefEdits[sp.id] || { ref: '', contracted: '0', paid: '0' };
                return (
                  <div key={sp.id} className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
                    <div className="flex justify-between gap-2">
                      <div>
                        <div className="text-sm font-heading font-bold text-white">{sp.organizationName}</div>
                        <div className="text-[11px] font-mono text-[#38BDF8]">
                          {sp.recommendedTier} · {sp.sponsorSectorCategory}
                        </div>
                      </div>
                      <div className="text-right text-[11px] font-mono">
                        <div className="text-[#FFD700]">{sp.approvalStatus.toUpperCase()}</div>
                        <div className="text-slate-400">{sp.agreementStatus.toUpperCase()}</div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300">{sp.fitAssessment}</p>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <input
                        type="text"
                        placeholder="Signed Agreement Ref"
                        value={edits.ref}
                        onChange={(e) =>
                          setSponsorRefEdits((prev) => ({
                            ...prev,
                            [sp.id]: { ...edits, ref: e.target.value }
                          }))
                        }
                        className="px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
                      />
                      <input
                        type="number"
                        placeholder="Contracted USD"
                        value={edits.contracted}
                        onChange={(e) =>
                          setSponsorRefEdits((prev) => ({
                            ...prev,
                            [sp.id]: { ...edits, contracted: e.target.value }
                          }))
                        }
                        className="px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white tabular-nums"
                      />
                      <input
                        type="number"
                        placeholder="Paid USD"
                        value={edits.paid}
                        onChange={(e) =>
                          setSponsorRefEdits((prev) => ({
                            ...prev,
                            [sp.id]: { ...edits, paid: e.target.value }
                          }))
                        }
                        className="px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white tabular-nums"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateSponsor(sp.id, {
                            approvalStatus: 'approved_for_discussion',
                            agreementStatus: 'negotiation_meeting'
                          })
                        }
                        className="px-3 py-1.5 rounded bg-[#07090F] border border-[#38BDF8] text-[#38BDF8] text-[11px] font-bold cursor-pointer"
                      >
                        Approve Discussion
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateSponsor(sp.id, {
                            approvalStatus: 'approved_for_discussion',
                            agreementStatus: 'signed_committed',
                            invoiceStatus: Number(edits.paid) >= Number(edits.contracted) && Number(edits.contracted) > 0 ? 'paid_verified' : 'invoiced_unpaid',
                            agreementReference: edits.ref,
                            contractedAmountUsd: Number(edits.contracted),
                            paidAmountUsd: Number(edits.paid)
                          })
                        }
                        className="px-3 py-1.5 rounded bg-emerald-500 text-[#07090F] text-[11px] font-bold cursor-pointer"
                      >
                        Record Signed Agreement
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateSponsor(sp.id, {
                            approvalStatus: 'rejected',
                            agreementStatus: 'cancelled'
                          })
                        }
                        className="px-3 py-1.5 rounded bg-red-950/60 border border-red-500/40 text-red-300 text-[11px] cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PANEL 3: PARTICIPANT INTELLIGENCE (14 ROLES) */}
      {subPanel === 'participants' && overview && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] text-xs text-slate-300">
            All registrations for Coming Soon programmes are explicitly tracked as <strong className="text-[#FFD700]">Pre-Launch Alert &amp; Review Intake</strong> — never falsely counted as confirmed physical/virtual attendees.
          </div>

          {overview.participantProfiles.length === 0 ? (
            <div className="p-8 rounded-xl bg-[#0E131F] border border-[#1E273B] text-center text-xs text-slate-400">
              No participant acquisition registrations yet. Submissions from the public EXPOVERSE Global Participant Portal will appear here with consented programme recommendations.
            </div>
          ) : (
            <div className="space-y-2.5">
              {overview.participantProfiles.map((pt) => (
                <div key={pt.id} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-wrap justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold text-white">
                      {pt.fullName} · {pt.audienceRole} {pt.groupSize > 1 ? `(Group of ${pt.groupSize})` : ''}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {pt.email} · {pt.organizationName || 'Independent'} · {pt.country} · Track: {pt.registrationTrack}
                    </div>
                    <div className="text-[11px] text-[#38BDF8]">
                      Recommended: {pt.recommendedProgrammeSlugs.join(', ')}
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px]">
                    <div className={pt.optedOut ? 'text-red-400' : pt.consentReminderEmails ? 'text-emerald-400' : 'text-slate-400'}>
                      {pt.optedOut ? 'OPTED OUT' : pt.consentReminderEmails ? 'CONSENTED TO ALERTS' : 'NO EMAIL CONSENT'}
                    </div>
                    <div className="text-slate-500 mt-0.5">{pt.createdAt.slice(0, 10)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PANEL 4: 24-PROGRAMME COVERAGE & SOVEREIGN CAMPAIGN PLANNER */}
      {subPanel === 'coverage' && overview && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono text-[#FFD700]">EXPO GROWTH SOVEREIGN AI</div>
              <h3 className="text-base font-heading font-bold text-white">
                Autonomous 24-Programme Coverage Gap Audit &amp; Campaign Proposal
              </h3>
              <p className="text-xs text-slate-400">
                Analyzes live SQLite prospect, sponsor, country, and participant data across all 24 Coming Soon programmes and drafts an Owner-approved expansion campaign.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleRunSovereignPlanner()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate Sovereign Campaign Plan</span>
            </button>
          </div>

          {/* Sovereign Campaign Plans */}
          {overview.campaigns.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-heading font-bold text-white">
                Campaign Plans ({overview.campaigns.length})
              </h4>
              {overview.campaigns.map((camp) => (
                <div key={camp.id} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white">{camp.title}</div>
                      <div className="text-[11px] font-mono text-[#38BDF8]">
                        {camp.programmeTitle} · Status: {camp.status.toUpperCase()} · Cap: {camp.recommendedDailyOutreachCap}/day
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {camp.status === 'recommended' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateCampaignStatus(camp.id, 'active')}
                          className="px-3 py-1 rounded bg-emerald-500 text-[#07090F] font-bold text-[11px] cursor-pointer"
                        >
                          Approve &amp; Activate
                        </button>
                      )}
                      {camp.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateCampaignStatus(camp.id, 'paused')}
                          className="px-3 py-1 rounded bg-amber-500 text-[#07090F] font-bold text-[11px] cursor-pointer"
                        >
                          Pause Campaign
                        </button>
                      )}
                      {camp.status === 'paused' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateCampaignStatus(camp.id, 'active')}
                          className="px-3 py-1 rounded bg-emerald-500 text-[#07090F] font-bold text-[11px] cursor-pointer"
                        >
                          Restart Campaign
                        </button>
                      )}
                      {camp.status === 'recommended' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateCampaignStatus(camp.id, 'rejected')}
                          className="px-3 py-1 rounded bg-red-950/60 border border-red-500/40 text-red-300 text-[11px] cursor-pointer"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300">{camp.rationale}</p>
                  <div className="text-[11px] text-slate-400">
                    Industries: {camp.targetIndustries.join(', ')} · Assigned Agents: {camp.assignedAgents.join(', ')}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">{camp.sovereignBoundaryNote}</div>
                </div>
              ))}
            </div>
          )}

          {/* All 24 Programmes Live Gap Table */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-heading font-bold text-white">
              All {overview.programmeGaps.length} Exhibition Programmes — Live Gap Matrix
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {overview.programmeGaps.map((g) => (
                <div key={g.programmeSlug} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2">
                  <div className="flex justify-between gap-2">
                    <div className="text-xs font-bold text-white">
                      #{g.programmeNumber} · {g.programmeTitle}
                    </div>
                    <span className="text-[10px] font-mono text-[#FFD700]">{g.status.toUpperCase()}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center bg-[#07090F] p-2 rounded-lg text-[11px] font-mono tabular-nums">
                    <div>
                      <div className="text-slate-400">Exhibitors</div>
                      <div className="text-white font-bold">{g.exhibitorProspects}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Sponsors</div>
                      <div className="text-[#FFD700] font-bold">
                        {g.sponsorProspects} ({g.signedSponsors} signed)
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Participants</div>
                      <div className="text-[#38BDF8] font-bold">{g.participantLeads}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Countries</div>
                      <div className="text-white font-bold">{g.countriesCoveredCount}</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Uncovered Sectors: {g.uncoveredIndustries.slice(0, 3).join(', ')}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRunSovereignPlanner(g.programmeSlug)}
                    className="px-2.5 py-1 rounded bg-[#07090F] border border-[#243047] text-[11px] text-[#38BDF8] cursor-pointer"
                  >
                    Target Programme Campaign
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PANEL 5: SIX ACQUISITION AGENTS, JOB QUEUE, OUTREACH & SUPPRESSION */}
      {subPanel === 'agents_outreach' && overview && (
        <div className="space-y-6">
          {/* 6 Agents Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {overview.agents.map((ag) => (
              <div key={ag.id} className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-[#FFD700]">{ag.codeName}</span>
                    <span
                      className={`text-[10px] font-mono ${
                        ag.healthStatus === 'healthy'
                          ? 'text-emerald-400'
                          : ag.healthStatus === 'degraded'
                          ? 'text-amber-300'
                          : 'text-red-300'
                      }`}
                    >
                      {ag.healthStatus.toUpperCase()}
                    </span>
                  </div>
                  <h4 className="text-sm font-heading font-bold text-white">{ag.title}</h4>
                  <ul className="text-[11px] text-slate-300 space-y-1">
                    {ag.responsibilities.map((r, i) => (
                      <li key={i}>· {r}</li>
                    ))}
                  </ul>
                  <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-[#1E273B]">
                    Permitted: {ag.permittedActions.join(', ')}
                  </div>
                  <div className="text-[11px] text-amber-200/90">Gate: {ag.approvalRequirements}</div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#1E273B] text-[11px] font-mono tabular-nums">
                  <div className="flex justify-between text-slate-400">
                    <span>Done / Failed / Pending:</span>
                    <span className="text-white">
                      {ag.tasksCompleted} / {ag.tasksFailed} / {ag.pendingApprovals}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>API Calls / Cost USD:</span>
                    <span className="text-[#38BDF8]">
                      {ag.totalApiCalls} · ${ag.trackedCostUsd.toFixed(5)}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Last Run: {ag.lastRunAt ? ag.lastRunAt.slice(0, 19).replace('T', ' ') : 'Never'}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAgent(ag.id, !ag.paused)}
                    className={`w-full py-1.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      ag.paused
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#07090F] border-[#243047] text-slate-300'
                    }`}
                  >
                    {ag.paused ? <PlayCircle className="w-3.5 h-3.5" /> : <PauseCircle className="w-3.5 h-3.5" />}
                    <span>{ag.paused ? 'Resume Agent' : 'Pause Agent'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Outreach Drafts & Compliance Send Gate */}
          <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
            <h4 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#FFD700]" />
              <span>Owner-Gated Outreach Queue ({overview.outreachDrafts.length})</span>
            </h4>
            {overview.outreachDrafts.length === 0 ? (
              <p className="text-xs text-slate-400">
                No outreach drafts yet. Inspect an organization in Exhibitor Intelligence and generate a tailored invitation or proposal draft.
              </p>
            ) : (
              <div className="space-y-3">
                {overview.outreachDrafts.map((d) => (
                  <div key={d.id} className="p-4 rounded-lg bg-[#07090F] border border-[#243047] space-y-2 text-xs">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <div className="font-bold text-white">
                          {d.subject}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          To: {d.recipientOrg} ({d.recipientEmail}) · {OUTREACH_TYPE_LABELS[d.communicationType]} · Programme: {d.programmeTitle}
                        </div>
                      </div>
                      <div className="text-right font-mono text-[11px]">
                        <div className="text-[#FFD700]">OWNER: {d.ownerApprovalStatus.toUpperCase()}</div>
                        <div className="text-[#38BDF8]">SEND: {d.sendStatus.toUpperCase()}</div>
                      </div>
                    </div>
                    <pre className="whitespace-pre-wrap text-[11px] text-slate-300 bg-[#0E131F] p-3 rounded border border-[#1E273B] font-sans">
                      {d.bodyText}
                    </pre>
                    <div className="text-[11px] font-mono text-slate-400">
                      Compliance Gates: Contact={String(d.complianceChecks.hasPublicOrConsentedContact)} · NotSuppressed={String(d.complianceChecks.notOnSuppressionList)} · NoRecentDup={String(d.complianceChecks.notDuplicateRecentSend)} · RateCap={String(d.complianceChecks.withinRateCap)} · OwnerApproved={String(d.complianceChecks.ownerApproved)}
                    </div>
                    {d.sendError && <div className="text-[11px] text-red-300">Notice: {d.sendError}</div>}
                    <div className="flex flex-wrap gap-2">
                      {d.ownerApprovalStatus === 'pending_owner' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDecideOutreach(d.id, 'approved')}
                            className="px-3 py-1.5 rounded bg-emerald-500 text-[#07090F] font-bold text-[11px] cursor-pointer"
                          >
                            Approve Outreach
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecideOutreach(d.id, 'rejected')}
                            className="px-3 py-1.5 rounded bg-red-950/60 border border-red-500/40 text-red-300 text-[11px] cursor-pointer"
                          >
                            Reject Draft
                          </button>
                        </>
                      )}
                      {d.ownerApprovalStatus === 'approved' && d.sendStatus !== 'sent_via_resend' && (
                        <button
                          type="button"
                          onClick={() => handleSendOutreach(d.id)}
                          className="px-3 py-1.5 rounded bg-[#FFD700] text-[#07090F] font-bold text-[11px] cursor-pointer"
                        >
                          Execute Compliant Dispatch (Resend)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Suppression & Retention Controls + Background Job History */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-heading font-bold text-white flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-[#38BDF8]" />
                  <span>Consent Suppression Ledger ({overview.suppressionEntries.length})</span>
                </h4>
                <button
                  type="button"
                  onClick={handleRetentionSweep}
                  className="px-2.5 py-1 rounded bg-[#07090F] border border-[#243047] text-[11px] text-slate-300 cursor-pointer"
                >
                  Run Retention Sweep
                </button>
              </div>
              <form onSubmit={handleAddSuppression} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Email or domain to block (e.g. corp.com)"
                  value={suppressInput}
                  onChange={(e) => setSuppressInput(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Reason"
                  value={suppressReason}
                  onChange={(e) => setSuppressReason(e.target.value)}
                  className="w-40 px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-[#38BDF8] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Suppress
                </button>
              </form>
              <div className="max-h-48 overflow-y-auto space-y-1.5">
                {overview.suppressionEntries.map((s) => (
                  <div key={s.id} className="p-2 rounded bg-[#07090F] border border-[#1E273B] text-[11px] flex justify-between">
                    <span className="font-mono text-red-300">{s.emailOrDomain}</span>
                    <span className="text-slate-400">{s.source} · {s.reason}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
              <h4 className="text-sm font-heading font-bold text-white">
                Agent Job History &amp; Failures ({overview.jobs.length})
              </h4>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {overview.jobs.map((j) => (
                  <div key={j.id} className="p-2.5 rounded bg-[#07090F] border border-[#1E273B] text-[11px] space-y-1">
                    <div className="flex justify-between">
                      <span className="font-mono text-white">
                        {j.agentId} · {j.actionType}
                      </span>
                      <span className={j.status === 'failed' ? 'text-red-400 font-mono' : 'text-emerald-400 font-mono'}>
                        {j.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-slate-400">{j.errorMessage || j.summary}</div>
                    {j.status === 'failed' && (
                      <button
                        type="button"
                        onClick={() => handleRetryJob(j.id)}
                        className="px-2 py-0.5 rounded bg-[#0E131F] border border-[#38BDF8]/50 text-[#38BDF8] text-[10px] cursor-pointer"
                      >
                        Requeue Retry ({j.retryCount}/{j.maxRetries})
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PANEL 6: COMMERCIAL INTELLIGENCE (TRUTHFUL LEDGER ONLY) */}
      {subPanel === 'commercial' && overview && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-1">
              <div className="text-[11px] font-mono text-slate-400">ACTUAL PAYSTACK EXHIBITOR REVENUE</div>
              <div className="text-2xl font-mono font-bold text-[#FFD700] tabular-nums">
                ₦{overview.commercialSummary.verifiedExhibitorRevenueNgn.toLocaleString()}
              </div>
              <div className="text-xs text-slate-400 tabular-nums">
                ${overview.commercialSummary.verifiedExhibitorRevenueUsd.toLocaleString()} USD ·{' '}
                {overview.commercialSummary.verifiedExhibitorPaymentsCount} verified transaction(s)
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-1">
              <div className="text-[11px] font-mono text-slate-400">SIGNED SPONSOR AGREEMENTS &amp; PAID</div>
              <div className="text-2xl font-mono font-bold text-emerald-400 tabular-nums">
                ${overview.commercialSummary.paidSponsorValueUsd.toLocaleString()} / $
                {overview.commercialSummary.contractedSponsorValueUsd.toLocaleString()}
              </div>
              <div className="text-xs text-slate-400 tabular-nums">
                {overview.commercialSummary.signedSponsorCommitmentsCount} signed agreement(s) · Outstanding: $
                {overview.commercialSummary.outstandingSponsorInvoicesUsd.toLocaleString()}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-1">
              <div className="text-[11px] font-mono text-slate-400">TRACKED ACQUISITION API SPEND</div>
              <div className="text-2xl font-mono font-bold text-[#38BDF8] tabular-nums">
                ${overview.commercialSummary.trackedAcquisitionCostUsd.toFixed(5)}
              </div>
              <div className="text-xs text-slate-400">
                Computed strictly from logged server-side model usage metadata.
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] text-xs text-slate-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Commercial Intelligence never displays projected, simulated, or fabricated conversion revenue. Only verified Paystack transactions, signed Owner sponsorship agreements, and logged API call costs appear above.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
