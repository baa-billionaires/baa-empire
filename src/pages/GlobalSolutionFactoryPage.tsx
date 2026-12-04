import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Coins,
  Cpu,
  DollarSign,
  FileCheck,
  Globe2,
  Inbox,
  Layers,
  Lock,
  Mail,
  Network,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  Wrench
} from 'lucide-react';
import {
  FACTORY_TEN_STAGES,
  MARKETPLACE_CATEGORIES
} from '../data/solutionFactoryInitialState';
import {
  FactoryIntegrationProbe,
  GlobalNeedDiscovery,
  MarketplaceCategory,
  ResearchAgentId,
  SolutionFactoryState
} from '../types/solutionFactory';
import { GlobalNeedsMapPanel } from '../components/uadc/GlobalNeedsMapPanel';
import { CuratedLeadsDashboard } from '../components/uadc/CuratedLeadsDashboard';
import { UaaidcModuleSwitcher } from '../components/navigation/UaaidcModuleSwitcher';
import { FeatureExplainerWidget } from '../components/explainer/FeatureExplainerWidget';

type FactoryTab =
  | 'needs-map'
  | 'research-agents'
  | 'factory-lab'
  | 'marketplace-mint'
  | 'sales-inbox'
  | 'revenue-governance';

interface GlobalSolutionFactoryPageProps {
  onNavigate?: (page: string) => void;
}

export const GlobalSolutionFactoryPage: React.FC<GlobalSolutionFactoryPageProps> = ({
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState<FactoryTab>('needs-map');
  const [state, setState] = useState<SolutionFactoryState | null>(null);
  const [integrations, setIntegrations] = useState<FactoryIntegrationProbe[]>([]);
  const [metrics, setMetrics] = useState<Record<string, number>>({});
  const [frontendError, setFrontendError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Agents Workspace State
  const [selectedAgentId, setSelectedAgentId] = useState<ResearchAgentId>('world_scout');
  const [delegateToId, setDelegateToId] = useState<ResearchAgentId>('problem_analyst');
  const [delegateSubject, setDelegateSubject] = useState('');
  const [delegatePayload, setDelegatePayload] = useState('');

  // Project Builder State
  const [newProjName, setNewProjName] = useState('');
  const [newProjCategory, setNewProjCategory] = useState<MarketplaceCategory>('AI Applications');
  const [newProjSpecs, setNewProjSpecs] = useState('');

  // Marketplace & AssetMINT State
  const [mktCategoryFilter, setMktCategoryFilter] = useState<string>('ALL');
  const [mintTitle, setMintTitle] = useState('African Fintech OCR + Hydro Compute SKU');
  const [mintAssetsSelected, setMintAssetsSelected] = useState<string[]>(['am-1', 'am-5']);
  const [mintLicenseOk, setMintLicenseOk] = useState(false);
  const [mintPrivacyOk, setMintPrivacyOk] = useState(false);

  // Sales & Inbox/Outbox State
  const [prospectOrg, setProspectOrg] = useState('');
  const [prospectSector, setProspectSector] = useState('Universities');
  const [prospectCountry, setProspectCountry] = useState('Nigeria');
  const [prospectEmail, setProspectEmail] = useState('');
  const [commRecipient, setCommRecipient] = useState('');
  const [commSubject, setCommSubject] = useState('');
  const [commDocType, setCommDocType] = useState<'proposal' | 'quotation' | 'contract_draft'>('proposal');
  const [commBody, setCommBody] = useState('');

  // Transaction Ledger Form State
  const [txListingId, setTxListingId] = useState('');
  const [txBuyerOrg, setTxBuyerOrg] = useState('');
  const [txGrossUsd, setTxGrossUsd] = useState(240);
  const [txRail, setTxRail] = useState<'Paystack / Invoice' | 'BaaCoin EVM Escrow'>('Paystack / Invoice');

  // Verified Buyer Review Form State
  const [reviewListingId, setReviewListingId] = useState<string | null>(null);
  const [reviewBuyerOrg, setReviewBuyerOrg] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Participation Role Inspector State
  const [selectedParticipantRole, setSelectedParticipantRole] = useState<string>('AI Solution Creator');

  const fetchState = async () => {
    try {
      setFrontendError(null);
      const res = await fetch('/api/solution-factory/state');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setState(data.state);
      setIntegrations(data.integrations || []);
      setMetrics(data.metrics || {});
      if (!txListingId && data.state?.marketplaceListings?.[0]?.id) {
        setTxListingId(data.state.marketplaceListings[0].id);
      }
    } catch (err: any) {
      setFrontendError(`Failed loading Solution Factory backend: ${err?.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const handleConvertDiscoveryToProject = async (discovery: GlobalNeedDiscovery) => {
    setStatusNotice(null);
    const res = await fetch('/api/solution-factory/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `Solution: ${discovery.problemTitle.slice(0, 52)}`,
        productCategory: 'AI Applications',
        linkedDiscoveryId: discovery.id,
        description: discovery.proposedSolutionDirection
      })
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNotice(`Created Stage 4 prototype project "${data.project.name}" linked to ${discovery.country} evidence.`);
      setActiveTab('factory-lab');
      await fetchState();
    } else {
      setFrontendError(data.error || 'Unable to create project.');
    }
  };

  const handleDelegateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!delegateSubject.trim()) return;
    const res = await fetch('/api/solution-factory/agents/delegate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fromAgentId: selectedAgentId,
        toAgentId: delegateToId,
        subject: delegateSubject,
        payload: delegatePayload
      })
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNotice(`Delegated task from ${selectedAgentId.toUpperCase()} to ${delegateToId.toUpperCase()}.`);
      setDelegateSubject('');
      setDelegatePayload('');
      await fetchState();
    } else {
      setFrontendError(data.error || 'Delegation failed.');
    }
  };

  const handleToggleAgentAutonomy = async (agentId: ResearchAgentId, currentMode: string) => {
    const nextMode = currentMode === 'autonomous' ? 'human_approval_required' : 'autonomous';
    await fetch(`/api/solution-factory/agents/${agentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ autonomyMode: nextMode })
    });
    await fetchState();
  };

  const handleEscalateAgent = async (agentId: ResearchAgentId) => {
    await fetch(`/api/solution-factory/agents/${agentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ humanEscalated: true })
    });
    setStatusNotice(`Agent ${agentId.toUpperCase()} escalated cleanly for human governance review.`);
    await fetchState();
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    const res = await fetch('/api/solution-factory/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newProjName,
        productCategory: newProjCategory,
        technicalSpecifications: newProjSpecs
      })
    });
    const data = await res.json();
    if (res.ok) {
      setNewProjName('');
      setNewProjSpecs('');
      setStatusNotice(`Created unverified prototype "${data.project.name}" at Stage 4 (must pass Stage 7 QA before Marketplace).`);
      await fetchState();
    } else {
      setFrontendError(data.error || 'Project creation failed.');
    }
  };

  const handleAdvanceStage = async (projectId: string) => {
    setFrontendError(null);
    const res = await fetch('/api/solution-factory/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'advance', projectId })
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNotice(`Advanced "${data.project.name}" to Stage ${data.project.stage}/10.`);
      await fetchState();
    } else {
      setFrontendError(data.error || 'Could not advance stage.');
    }
  };

  const handleAuthorizeCompute = async (projectId: string, addSpendUsd = 0) => {
    setFrontendError(null);
    const res = await fetch(`/api/solution-factory/projects/${projectId}/allocate-compute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authorize: true, addSpendUsd })
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNotice(`Compute resource updated for "${data.project.name}" ($${data.project.computeAllocation.actualSpendUsd}/$${data.project.computeAllocation.approvedBudgetUsd}).`);
      await fetchState();
    } else {
      setFrontendError(data.error || 'Compute allocation rejected.');
    }
  };

  const handleApproveMarketplace = async (projectId: string) => {
    setFrontendError(null);
    const res = await fetch('/api/solution-factory/marketplace/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId })
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNotice(`Published QA-verified product "${data.project.name}" to UADC Global Solutions Marketplace.`);
      await fetchState();
    } else {
      setFrontendError(data.error || 'Marketplace approval blocked.');
    }
  };

  const handleMintBundle = async () => {
    setFrontendError(null);
    const res = await fetch('/api/solution-factory/assetmint/compose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: mintTitle,
        sourceAssetIds: mintAssetsSelected,
        licenseVerified: mintLicenseOk,
        privacyChecked: mintPrivacyOk
      })
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNotice(`Minted AssetMINT provenance record ${data.bundle.provenanceHash.slice(0, 14)}...`);
      setMintLicenseOk(false);
      setMintPrivacyOk(false);
      await fetchState();
    } else {
      setFrontendError(data.error || 'AssetMINT check failed.');
    }
  };

  const handleAddProspect = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/solution-factory/crm/prospects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        organizationName: prospectOrg,
        sector: prospectSector,
        country: prospectCountry,
        contactEmail: prospectEmail
      })
    });
    const data = await res.json();
    if (res.ok) {
      setProspectOrg('');
      setProspectEmail('');
      setStatusNotice(`Prospect "${data.prospect.organizationName}" added to Global Buyer Pipeline.`);
      await fetchState();
    } else {
      setFrontendError(data.error || 'Could not add prospect.');
    }
  };

  const handleComposeOutbox = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/solution-factory/comms/compose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipientOrSender: commRecipient,
        subject: commSubject,
        docType: commDocType,
        body: commBody
      })
    });
    const data = await res.json();
    if (res.ok) {
      setCommRecipient('');
      setCommSubject('');
      setCommBody('');
      setStatusNotice('Queued Outbox draft cleanly. Requires explicit human approval before external send.');
      await fetchState();
    } else {
      setFrontendError(data.error || 'Could not compose draft.');
    }
  };

  const handleApproveSendComm = async (id: string) => {
    const res = await fetch(`/api/solution-factory/comms/${id}/approve-send`, {
      method: 'POST'
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNotice(data.communication.deliveryNote);
      await fetchState();
    }
  };

  const handleRecordTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/solution-factory/transactions/record', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        listingId: txListingId,
        buyerOrg: txBuyerOrg,
        grossAmountUsd: txGrossUsd,
        settlementRail: txRail
      })
    });
    const data = await res.json();
    if (res.ok) {
      setTxBuyerOrg('');
      setStatusNotice(`Recorded transaction ${data.transaction.txReference} ($${data.transaction.grossAmountUsd} USD).`);
      await fetchState();
    } else {
      setFrontendError(data.error || 'Transaction failed.');
    }
  };

  const handleToggleGovPolicy = async (key: string, currentVal: boolean) => {
    await fetch('/api/solution-factory/governance', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [key]: !currentVal })
    });
    await fetchState();
  };

  const handleSubmitVerifiedReview = async (e: React.FormEvent, listingId: string) => {
    e.preventDefault();
    setFrontendError(null);
    setStatusNotice(null);
    const res = await fetch('/api/solution-factory/marketplace/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        listingId,
        buyerOrg: reviewBuyerOrg,
        rating: reviewRating,
        comment: reviewComment
      })
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNotice(`Published verified buyer review from ${data.review.buyerOrg}.`);
      setReviewBuyerOrg('');
      setReviewComment('');
      setReviewListingId(null);
      await fetchState();
    } else {
      setFrontendError(data.error || 'Verified review blocked.');
    }
  };

  if (loading || !state) {
    return (
      <div className="min-h-screen bg-black text-zinc-200 flex items-center justify-center p-12 font-mono text-sm">
        Loading UADC Global Intelligence &amp; Solution Factory...
      </div>
    );
  }

  const activeAgent =
    state.agents.find((a) => a.id === selectedAgentId) || state.agents[0];

  const filteredMarketplace =
    mktCategoryFilter === 'ALL'
      ? state.marketplaceListings
      : state.marketplaceListings.filter((m) => m.category === mktCategoryFilter);

  return (
    <div className="min-h-screen bg-black text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* TOP HEADER */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                <span className="px-2.5 py-0.5 rounded bg-[#00FF88]/15 border border-[#00FF88]/40 text-[#00FF88] font-bold uppercase">
                  BAA UADC FLAGSHIP DEPARTMENT
                </span>
                <span className="text-[#FFD700] font-bold">
                  DISCOVER THE WORLD&apos;S NEEDS. INVENT THE FUTURE. BUILD SOLUTIONS. SELL GLOBALLY.
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-heading font-black text-white">
                UADC Global Intelligence &amp; Solution Factory
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl">
                Powered by Billionaires AI Academy &amp; Africa Blockchain University. Autonomous research across 15 domains, 13 collaborative agent colonies, 10-stage solution manufacturing, AssetMINT licensing, buyer CRM &amp; transparent revenue accounting.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onNavigate && (
                <UaaidcModuleSwitcher
                  currentPage="solution-factory"
                  onSelectModule={onNavigate}
                  variant="banner"
                />
              )}
              {onNavigate && (
                <button
                  onClick={() => onNavigate('datacenter')}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-[#00D4FF] text-xs font-mono font-bold text-white cursor-pointer"
                >
                  Data Center Hardware View
                </button>
              )}
            </div>
          </div>

          {/* Real Operational KPI Bar (Zero Fabricated Revenue) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 tabular-nums">
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-[10px] font-mono text-zinc-400 uppercase block">Discoveries</span>
              <span className="text-xl font-mono font-black text-white">{metrics.totalDiscoveries ?? 0}</span>
              <span className="text-[10px] font-mono text-emerald-400 block">{metrics.verifiedDiscoveries ?? 0} Verified Citations</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-[10px] font-mono text-zinc-400 uppercase block">13 Research Agents</span>
              <span className="text-xl font-mono font-black text-[#00D4FF]">
                {state.agents.filter((a) => a.status === 'active').length}/13 Active
              </span>
              <span className="text-[10px] font-mono text-zinc-400 block">AI-to-AI Bus Live</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-[10px] font-mono text-zinc-400 uppercase block">Factory Builds</span>
              <span className="text-xl font-mono font-black text-[#FFD700]">{metrics.productsDeveloped ?? 0}</span>
              <span className="text-[10px] font-mono text-emerald-400 block">{metrics.productsApproved ?? 0} QA Approved</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-[10px] font-mono text-zinc-400 uppercase block">Marketplace SKUs</span>
              <span className="text-xl font-mono font-black text-white">{metrics.marketplaceListed ?? 0}</span>
              <span className="text-[10px] font-mono text-zinc-400 block">No Unverified Prototypes</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('sales-inbox')}
              className="text-left p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 hover:border-[#00D4FF] transition cursor-pointer"
            >
              <span className="text-[10px] font-mono text-zinc-400 uppercase block">Curated Leads &amp; Buyers</span>
              <span className="text-xl font-mono font-black text-white">
                {metrics.totalCuratedLeads ?? state.curatedLeads?.length ?? 0} Leads
              </span>
              <span
                className={`text-[10px] font-mono block ${
                  (metrics.urgentLeadsCount ?? 0) > 0 ? 'text-red-400 font-bold' : 'text-amber-300'
                }`}
              >
                {metrics.urgentLeadsCount ?? 0} Urgent Attention &bull; {metrics.qualifiedProspects ?? 0} CRM Buyers
              </span>
            </button>
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <span className="text-[10px] font-mono text-zinc-400 uppercase block">Recorded Revenue</span>
              <span className="text-xl font-mono font-black text-[#00FF88]">
                ${(metrics.actualGrossRevenueUsd ?? 0).toLocaleString()}
              </span>
              <span className="text-[10px] font-mono text-zinc-400 block">
                {metrics.confirmedTransactions ?? 0} Confirmed Txs
              </span>
            </div>
          </div>

          {/* Sub-Navigation Tabs */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800">
            {[
              { id: 'needs-map', label: '1. Global Needs World Map (15 Domains)' },
              { id: 'research-agents', label: '2. 13 Research Agent Colonies & Delegation' },
              { id: 'factory-lab', label: '3. 10-Stage Solution Factory & Compute Lab' },
              { id: 'marketplace-mint', label: '4. AssetMINT & Global Solutions Marketplace' },
              {
                id: 'sales-inbox',
                label: `5. Curated Leads${(metrics.urgentLeadsCount ?? 0) > 0 ? ` (${metrics.urgentLeadsCount} Urgent)` : ''}, CRM & Inbox/Outbox`
              },
              { id: 'revenue-governance', label: '6. Revenue Ledger, Roles & Admin Governance' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as FactoryTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#00FF88] text-black'
                    : 'bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* AI Explainer Intelligence Widget */}
        <FeatureExplainerWidget featureId="solution-factory" compact />

        {/* Notices / Error Alerts */}
        {frontendError && (
          <div className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/50 text-xs font-mono text-red-300 flex items-center justify-between gap-2">
            <span>{frontendError}</span>
            <button onClick={() => setFrontendError(null)} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}
        {statusNotice && (
          <div className="p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-xs font-mono text-emerald-300 flex items-center justify-between gap-2">
            <span>{statusNotice}</span>
            <button onClick={() => setStatusNotice(null)} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: GLOBAL NEEDS WORLD MAP */}
        {activeTab === 'needs-map' && (
          <GlobalNeedsMapPanel
            discoveries={state.discoveries}
            projects={state.projects}
            curatedLeads={state.curatedLeads || []}
            onRefreshState={fetchState}
            onOpenSolutionFactory={() => setActiveTab('factory-lab')}
            onOpenLeadsTriage={() => setActiveTab('sales-inbox')}
            onConvertDiscoveryToProject={handleConvertDiscoveryToProject}
          />
        )}

        {/* TAB 2: 13 AUTONOMOUS RESEARCH AGENT COLONIES */}
        {activeTab === 'research-agents' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h2 className="text-base font-heading font-black text-white">
                  13 Independent Research Colonies
                </h2>
                <span className="text-[11px] font-mono text-[#00FF88]">Select Dashboard</span>
              </div>
              <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
                {state.agents.map((agent) => (
                  <button
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                      activeAgent.id === agent.id
                        ? 'bg-zinc-900 border-[#00D4FF]'
                        : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-bold text-white">{agent.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded uppercase ${
                          agent.status === 'escalated'
                            ? 'bg-red-500/20 text-red-300'
                            : agent.autonomyMode === 'human_approval_required'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {agent.status === 'escalated'
                          ? 'ESCALATED'
                          : agent.autonomyMode === 'human_approval_required'
                          ? 'HUMAN GATE'
                          : 'AUTONOMOUS'}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1">{agent.mandate}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              {/* Active Agent Dashboard */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                  <div>
                    <span className="text-[10px] font-mono text-[#00D4FF] uppercase">
                      Independent Research Colony Console
                    </span>
                    <h3 className="text-xl font-heading font-black text-white">
                      {activeAgent.name}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">{activeAgent.mandate}</p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      onClick={() => handleToggleAgentAutonomy(activeAgent.id, activeAgent.autonomyMode)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-[#FFD700] text-[11px] font-mono font-bold text-white cursor-pointer"
                    >
                      Toggle Autonomy ({activeAgent.autonomyMode === 'autonomous' ? 'Auto' : 'Human Gate'})
                    </button>
                    <button
                      onClick={() => handleEscalateAgent(activeAgent.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-950/60 border border-red-500/40 text-[11px] font-mono font-bold text-red-300 cursor-pointer"
                    >
                      Escalate to Human
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 tabular-nums text-center">
                  <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                    <span className="text-[10px] font-mono text-zinc-400 block">Tasks Done</span>
                    <span className="text-lg font-mono font-bold text-[#00FF88]">
                      {activeAgent.performanceMetrics.tasksCompleted}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                    <span className="text-[10px] font-mono text-zinc-400 block">Citations Verified</span>
                    <span className="text-lg font-mono font-bold text-white">
                      {activeAgent.performanceMetrics.citationsVerified}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                    <span className="text-[10px] font-mono text-zinc-400 block">Avg Cycle</span>
                    <span className="text-lg font-mono font-bold text-[#00D4FF]">
                      {activeAgent.performanceMetrics.avgCycleMinutes}m
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                    <span className="text-[10px] font-mono font-bold text-[#FFD700] uppercase block">
                      Task Queue ({activeAgent.taskQueue.length}) &amp; Permissions
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {activeAgent.permissions.map((perm) => (
                        <span key={perm} className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[10px] font-mono text-zinc-300">
                          {perm}
                        </span>
                      ))}
                    </div>
                    <ul className="space-y-1.5 pt-1">
                      {activeAgent.taskQueue.map((tq) => (
                        <li key={tq.id} className="p-2 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-200">
                          {tq.title}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                    <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase block">
                      Research History &amp; Audit Records
                    </span>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {activeAgent.researchHistory.map((hist, i) => (
                        <div key={i} className="p-2 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300">
                          <div>{hist.note}</div>
                          {hist.citation && (
                            <span className="text-[10px] font-mono text-cyan-300">Ref: {hist.citation}</span>
                          )}
                        </div>
                      ))}
                      {activeAgent.auditRecords.slice(0, 3).map((aud, i) => (
                        <div key={i} className="text-[10px] font-mono text-zinc-400">
                          [{aud.actor}] {aud.action}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* AI-to-AI Collaboration & Task Delegation Network */}
              <form
                onSubmit={handleDelegateTask}
                className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3"
              >
                <span className="text-xs font-mono font-bold text-[#00FF88] uppercase block">
                  AI-to-AI Task Delegation &amp; Collaboration Bus
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Delegate To Colony
                    </label>
                    <select
                      value={delegateToId}
                      onChange={(e) => setDelegateToId(e.target.value as ResearchAgentId)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                    >
                      {state.agents.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Task Subject
                    </label>
                    <input
                      type="text"
                      required
                      value={delegateSubject}
                      onChange={(e) => setDelegateSubject(e.target.value)}
                      placeholder="e.g. Validate pricing fit for East African clinics"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={delegatePayload}
                  onChange={(e) => setDelegatePayload(e.target.value)}
                  placeholder="Optional technical handoff details or citation link..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
                <div className="flex justify-between items-center pt-1">
                  <span className="text-[11px] font-mono text-zinc-400">
                    {state.delegations.length} inter-agent handoffs logged
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#00D4FF] text-black text-xs font-mono font-bold uppercase cursor-pointer"
                  >
                    Send Agent Delegation
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: 10-STAGE SOLUTION FACTORY & COMPUTE MANUFACTURING LAB */}
        {activeTab === 'factory-lab' && (
          <div className="space-y-6">
            {/* Visual 10-Stage Factory Header */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#FFD700] uppercase">
                    Global Problem-to-Solution Production Line
                  </span>
                  <h2 className="text-xl font-heading font-black text-white">
                    10-Stage Autonomous Manufacturing &amp; QA Pipeline
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-amber-300">
                  Guardrail: Unfinished prototypes blocked from production listing
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {FACTORY_TEN_STAGES.map((s) => {
                  const countInStage = state.projects.filter((p) => p.stage === s.stage).length;
                  return (
                    <div key={s.key} className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-[#00FF88] font-bold">STAGE {s.stage}</span>
                        <span className="text-zinc-400 tabular-nums">{countInStage} builds</span>
                      </div>
                      <div className="text-xs font-bold text-white mt-0.5">{s.title}</div>
                      <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">{s.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* New Solution Build Form */}
            <form
              onSubmit={handleCreateProject}
              className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <div className="md:col-span-4">
                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                  New Solution / AI Product Name
                </label>
                <input
                  type="text"
                  required
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder="e.g. Clinic Dialect Triage Assistant"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                  Product Category
                </label>
                <select
                  value={newProjCategory}
                  onChange={(e) => setNewProjCategory(e.target.value as MarketplaceCategory)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                >
                  {MARKETPLACE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                  Technical Specifications
                </label>
                <input
                  type="text"
                  value={newProjSpecs}
                  onChange={(e) => setNewProjSpecs(e.target.value)}
                  placeholder="REST API + Quantized Edge Weights"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-xl bg-[#00FF88] text-black text-xs font-mono font-bold uppercase cursor-pointer"
                >
                  + Start Prototype
                </button>
              </div>
            </form>

            {/* Individual Project Dashboards */}
            <div className="space-y-4">
              {state.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-[#00D4FF] font-bold">
                          STAGE {proj.stage}/10
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border font-bold uppercase ${
                            proj.commercialReadiness === 'approved_for_sale'
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                              : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          }`}
                        >
                          {proj.commercialReadiness === 'approved_for_sale'
                            ? 'PRODUCTION APPROVED FOR SALE'
                            : 'PROTOTYPE / QA IN PROGRESS — NOT FOR SALE'}
                        </span>
                        <span className="text-zinc-400">{proj.productCategory} &bull; {proj.country}</span>
                      </div>
                      <h3 className="text-lg font-heading font-black text-white mt-1">
                        {proj.name}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5">{proj.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAuthorizeCompute(proj.id, 50)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-[#00D4FF] text-xs font-mono text-white cursor-pointer"
                      >
                        Authorize / Log +$50 Compute
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdvanceStage(proj.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#00D4FF] text-black text-xs font-mono font-bold cursor-pointer"
                      >
                        Advance Stage &rarr;
                      </button>
                      {proj.commercialReadiness !== 'approved_for_sale' && (
                        <button
                          type="button"
                          onClick={() => handleApproveMarketplace(proj.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#FFD700] text-black text-xs font-mono font-bold cursor-pointer"
                        >
                          Admin Approve Listing
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1 tabular-nums">
                      <span className="text-[10px] font-mono text-[#00FF88] uppercase font-bold block">
                        Compute Allocation &amp; Budget Guardrail
                      </span>
                      <div className="text-zinc-300">
                        {proj.computeAllocation.gpuCount}x {proj.computeAllocation.gpuType} &bull; {proj.computeAllocation.vcpu} vCPU &bull; {proj.computeAllocation.ramGb}GB RAM
                      </div>
                      <div className="font-mono text-[11px] text-zinc-400">
                        Spend: <span className="text-white font-bold">${proj.computeAllocation.actualSpendUsd}</span> / Approved Cap: <span className="text-[#FFD700] font-bold">${proj.computeAllocation.approvedBudgetUsd}</span>
                      </div>
                      <div className="text-[10px] font-mono text-emerald-400">
                        {proj.computeAllocation.authorized ? '✓ Compute Authorized' : '⏳ Pending Compute Authorization'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
                      <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold block">
                        Testing &amp; Security Assessment
                      </span>
                      <div className="text-zinc-200">{proj.testingResults.functionalPassRate}</div>
                      <div className="text-[11px] font-mono text-zinc-400">
                        Security: <span className={proj.securityAssessment.status === 'passed' ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>{proj.securityAssessment.status.toUpperCase()}</span>
                      </div>
                      <div className="text-[11px] text-zinc-400">{proj.securityAssessment.notes}</div>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
                      <span className="text-[10px] font-mono text-[#FFD700] uppercase font-bold block">
                        Licensing &amp; Specifications
                      </span>
                      <div className="text-zinc-200">{proj.licensingInfo}</div>
                      <div className="text-[11px] text-zinc-400">{proj.technicalSpecifications}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ASSETMINT & GLOBAL SOLUTIONS MARKETPLACE */}
        {activeTab === 'marketplace-mint' && (
          <div className="space-y-6">
            {/* AssetMINT REBUILD MIX MINT FLIP MULTIPLY */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#FFD700] uppercase">
                    UADC AssetMINT Integration &bull; REBUILD. MIX. MINT. FLIP. MULTIPLY.
                  </span>
                  <h2 className="text-xl font-heading font-black text-white">
                    Compose Verified Assets with IP &amp; Privacy Provenance Checks
                  </h2>
                </div>
                <span className="text-xs font-mono text-emerald-400">
                  {state.assetMintBundles.length} Provenance Records Minted
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
                <div className="lg:col-span-4">
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                    New Commercial Service Title
                  </label>
                  <input
                    type="text"
                    value={mintTitle}
                    onChange={(e) => setMintTitle(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div className="lg:col-span-5 space-y-2 text-xs text-zinc-300">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mintLicenseOk}
                      onChange={(e) => setMintLicenseOk(e.target.checked)}
                      className="accent-[#FFD700]"
                    />
                    <span>Enforce intellectual property &amp; commercial licensing compatibility</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mintPrivacyOk}
                      onChange={(e) => setMintPrivacyOk(e.target.checked)}
                      className="accent-[#00FF88]"
                    />
                    <span>Confirm privacy &amp; data provenance compliance audit</span>
                  </label>
                </div>
                <div className="lg:col-span-3">
                  <button
                    type="button"
                    onClick={handleMintBundle}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#FFD700] text-black text-xs font-mono font-bold uppercase cursor-pointer"
                  >
                    Mint Provenance Bundle
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {state.assetMintBundles.map((b) => (
                  <div key={b.id} className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] font-mono">
                    <span className="text-white font-bold">{b.title}</span> &bull;{' '}
                    <span className="text-emerald-400">{b.provenanceHash.slice(0, 14)}...</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 15-Category Solutions Marketplace */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#00FF88] uppercase">
                    UADC Global Solutions Marketplace (15 Categories)
                  </span>
                  <h3 className="text-xl font-heading font-black text-white">
                    QA-Verified Products, APIs &amp; Enterprise Infrastructure Packages
                  </h3>
                </div>
                <select
                  value={mktCategoryFilter}
                  onChange={(e) => setMktCategoryFilter(e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="ALL">All 15 Categories</option>
                  {MARKETPLACE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMarketplace.map((item) => (
                  <div key={item.id} className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[#00D4FF] font-bold">
                        {item.category}
                      </span>
                      <span className="text-emerald-400 font-bold">{item.availability}</span>
                    </div>
                    <h4 className="text-base font-heading font-black text-white">{item.productName}</h4>
                    <p className="text-xs text-zinc-300">{item.description}</p>
                    <div className="text-[11px] text-zinc-400 space-y-1 font-mono">
                      <div>Problem Solved: <span className="text-zinc-200">{item.problemSolved}</span></div>
                      <div>Evidence: <span className="text-emerald-400">{item.performanceEvidence}</span></div>
                      <div>Owner: <span className="text-zinc-200">{item.ownerDeveloper}</span></div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                      <span className="text-lg font-mono font-black text-[#FFD700] tabular-nums">
                        ${item.pricingUsd}/mo
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setReviewListingId(reviewListingId === item.id ? null : item.id)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 hover:border-[#00D4FF] text-xs font-mono text-zinc-200 cursor-pointer"
                        >
                          Reviews ({item.verifiedReviews.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTxListingId(item.id);
                            setActiveTab('revenue-governance');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#00FF88] text-black text-xs font-mono font-bold cursor-pointer"
                        >
                          Record / Commission Order
                        </button>
                      </div>
                    </div>

                    {/* Verified Transaction Reviews Section */}
                    <div className="pt-2 border-t border-zinc-800/70 space-y-2">
                      {item.verifiedReviews.length > 0 ? (
                        <div className="space-y-1.5">
                          {item.verifiedReviews.map((rev) => (
                            <div
                              key={rev.id}
                              className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-[11px] space-y-0.5"
                            >
                              <div className="flex items-center justify-between font-mono">
                                <span className="text-emerald-400 font-bold">
                                  {rev.buyerOrg} &bull; {rev.rating}/5 ★
                                </span>
                                <span className="text-zinc-500">{rev.date} (Tx Verified)</span>
                              </div>
                              <p className="text-zinc-300">{rev.comment}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] font-mono text-zinc-500">
                          0 verified buyer reviews yet (confirmed purchase transaction required to review).
                        </p>
                      )}

                      {reviewListingId === item.id && (
                        <form
                          onSubmit={(e) => handleSubmitVerifiedReview(e, item.id)}
                          className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 text-xs"
                        >
                          <div className="text-[10px] font-mono font-bold text-[#00D4FF] uppercase">
                            Post Verified Buyer Review (Confirmed Order Required)
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="text"
                              required
                              value={reviewBuyerOrg}
                              onChange={(e) => setReviewBuyerOrg(e.target.value)}
                              placeholder="Buyer Organization (exact match)"
                              className="sm:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white outline-none"
                            />
                            <select
                              value={reviewRating}
                              onChange={(e) => setReviewRating(Number(e.target.value))}
                              className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white outline-none"
                            >
                              <option value={5}>5 ★</option>
                              <option value={4}>4 ★</option>
                              <option value={3}>3 ★</option>
                              <option value={2}>2 ★</option>
                              <option value={1}>1 ★</option>
                            </select>
                          </div>
                          <input
                            type="text"
                            required
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Deployment feedback or SLA experience..."
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white outline-none"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-lg bg-[#00D4FF] text-black font-mono font-bold text-[11px] uppercase cursor-pointer"
                          >
                            Verify Tx &amp; Post Review
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CURATED LEADS, BUYER CRM, PROPOSALS & INBOX/OUTBOX */}
        {activeTab === 'sales-inbox' && (
          <div className="space-y-6">
            <CuratedLeadsDashboard
              leads={state.curatedLeads || []}
              onRefreshState={fetchState}
              onOpenAllUnifiedLeads={onNavigate ? () => onNavigate('leads-dashboard') : undefined}
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Prospects CRM */}
            <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-heading font-black text-white border-b border-zinc-800 pb-3">
                Global Customer Discovery &amp; Qualified Buyers
              </h2>
              <form onSubmit={handleAddProspect} className="space-y-2.5 text-xs">
                <input
                  type="text"
                  required
                  value={prospectOrg}
                  onChange={(e) => setProspectOrg(e.target.value)}
                  placeholder="Organization (e.g. University, Hospital, Bank, Ministry)"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={prospectSector}
                    onChange={(e) => setProspectSector(e.target.value)}
                    placeholder="Sector"
                    className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                  />
                  <input
                    type="text"
                    value={prospectCountry}
                    onChange={(e) => setProspectCountry(e.target.value)}
                    placeholder="Country"
                    className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
                <input
                  type="email"
                  required
                  value={prospectEmail}
                  onChange={(e) => setProspectEmail(e.target.value)}
                  placeholder="Contact Email"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-[#00D4FF] text-black font-mono font-bold uppercase cursor-pointer"
                >
                  + Qualify Prospective Buyer
                </button>
              </form>

              <div className="space-y-2 max-h-80 overflow-y-auto">
                {state.prospects.map((p) => (
                  <div key={p.id} className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs space-y-1">
                    <div className="flex justify-between font-bold text-white">
                      <span>{p.organizationName}</span>
                      <span className="text-[#FFD700] font-mono tabular-nums">${p.estimatedDealUsd.toLocaleString()}</span>
                    </div>
                    <div className="text-[11px] font-mono text-zinc-400">
                      {p.sector} &bull; {p.country} &bull; {p.contactEmail}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Functional INBOX & OUTBOX with Human Approval Gate */}
            <div className="lg:col-span-7 bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-heading font-black text-white border-b border-zinc-800 pb-3">
                Enterprise Communications: Functional INBOX &amp; Approval-Gated OUTBOX
              </h2>

              <form onSubmit={handleComposeOutbox} className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-2.5 text-xs">
                <span className="text-[10px] font-mono font-bold text-[#FFD700] uppercase block">
                  Compose Proposal / Quotation / Contract Draft (Requires Human Approval Before Dispatch)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="email"
                    required
                    value={commRecipient}
                    onChange={(e) => setCommRecipient(e.target.value)}
                    placeholder="Recipient email"
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                  />
                  <select
                    value={commDocType}
                    onChange={(e) => setCommDocType(e.target.value as any)}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                  >
                    <option value="proposal">Commercial Proposal</option>
                    <option value="quotation">Formal Quotation</option>
                    <option value="contract_draft">Draft Contract Agreement</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={commSubject}
                    onChange={(e) => setCommSubject(e.target.value)}
                    placeholder="Subject line"
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={commBody}
                  onChange={(e) => setCommBody(e.target.value)}
                  placeholder="Write enterprise quotation, SLA terms, or onboarding details..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#FFD700] text-black font-mono font-bold uppercase cursor-pointer"
                >
                  Queue in Outbox for Approval
                </button>
              </form>

              <div className="space-y-2.5 max-h-96 overflow-y-auto">
                {state.communications.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#00D4FF] uppercase">
                        [{c.direction}] {c.docType.replace('_', ' ')} &bull; {c.recipientOrSender}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase ${
                          c.approvalStatus === 'dispatched'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : c.approvalStatus === 'pending_human_approval'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {c.approvalStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="font-bold text-white">{c.subject}</div>
                    <p className="text-zinc-300">{c.body}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono text-zinc-400">
                      <span>{c.deliveryNote}</span>
                      {c.direction === 'outbox' && c.approvalStatus === 'pending_human_approval' && (
                        <button
                          type="button"
                          onClick={() => handleApproveSendComm(c.id)}
                          className="px-3 py-1 rounded-lg bg-[#00FF88] text-black font-bold cursor-pointer"
                        >
                          Approve &amp; Send
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </div>
        )}

        {/* TAB 6: REVENUE LEDGER, ROLES & ADMINISTRATIVE GOVERNANCE */}
        {activeTab === 'revenue-governance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Record Real Transaction + Split Breakdown */}
              <div className="lg:col-span-6 bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
                <h2 className="text-base font-heading font-black text-white border-b border-zinc-800 pb-3">
                  Actual Revenue &amp; Transparent Contributor Payout Accounting
                </h2>
                <p className="text-xs text-zinc-400">
                  Only verified or operator-recorded transactions appear here. Earnings automatically calculate development deduction (15%), marketplace fee (10%), operating expenses (10%), creator share (35%), compute contributor share (20%), and net platform margin (10%).
                </p>

                <form onSubmit={handleRecordTransaction} className="space-y-2.5 text-xs">
                  <select
                    value={txListingId}
                    onChange={(e) => setTxListingId(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                  >
                    {state.marketplaceListings.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.productName} (${m.pricingUsd}/mo)
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={txBuyerOrg}
                      onChange={(e) => setTxBuyerOrg(e.target.value)}
                      placeholder="Verified Buyer Organization"
                      className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                    />
                    <input
                      type="number"
                      min={1}
                      required
                      value={txGrossUsd}
                      onChange={(e) => setTxGrossUsd(Number(e.target.value))}
                      className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none tabular-nums"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={txRail}
                      onChange={(e) => setTxRail(e.target.value as any)}
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                    >
                      <option value="Paystack / Invoice">Paystack / Commercial Invoice</option>
                      <option value="BaaCoin EVM Escrow">BaaCoin EVM Smart Contract Escrow</option>
                    </select>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#00FF88] text-black font-mono font-bold uppercase cursor-pointer"
                    >
                      Record Verified Tx
                    </button>
                  </div>
                </form>

                {state.transactions.length === 0 ? (
                  <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 text-xs font-mono text-zinc-400">
                    0 confirmed transactions recorded yet (no simulated sales fabricated). Submit a verified order above to inspect transparent split accounting.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto tabular-nums">
                    {state.transactions.map((t) => (
                      <div key={t.id} className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-[11px] font-mono space-y-1">
                        <div className="flex justify-between text-white font-bold">
                          <span>{t.buyerOrg} &bull; {t.productName}</span>
                          <span className="text-[#00FF88]">${t.grossAmountUsd}</span>
                        </div>
                        <div className="text-zinc-400">
                          Creator: ${t.creatorShareUsd} | Compute Nodes: ${t.computeContributorShareUsd} | Net Platform: ${t.netPlatformMarginUsd} | Rail: {t.settlementRail}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Administrative Governance & Real Backend Integration Diagnostics */}
              <div className="lg:col-span-6 bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
                <h2 className="text-base font-heading font-black text-white border-b border-zinc-800 pb-3">
                  Owner Administrative Governance &amp; Integration Health
                </h2>

                <div className="space-y-2 text-xs">
                  {[
                    { key: 'allowAutonomousResearch', label: 'Allow Autonomous Public Research Scouting (Stages 1-3)' },
                    { key: 'requireHumanApprovalForComputeSpend', label: 'Require Human Approval Before Paid Compute Allocation' },
                    { key: 'requireHumanApprovalForMarketplace', label: 'Require Admin Verification Before Marketplace Publishing' },
                    { key: 'requireHumanApprovalForComms', label: 'Require Human Approval Before External Outbox Dispatch' }
                  ].map((item) => {
                    const checked = Boolean((state.governance as any)[item.key]);
                    return (
                      <label
                        key={item.key}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 cursor-pointer"
                      >
                        <span className="text-zinc-200">{item.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleGovPolicy(item.key, checked)}
                          className="accent-[#00FF88]"
                        />
                      </label>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-2">
                  <span className="text-[10px] font-mono font-bold text-[#FFD700] uppercase block">
                    Live Backend Integration Probes &amp; Deployment Readiness
                  </span>
                  {integrations.map((probe) => (
                    <div key={probe.id} className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-[11px] flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-white">{probe.name}</div>
                        <div className="text-zinc-400">{probe.detail}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase shrink-0 ${
                          probe.status === 'connected'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {probe.status === 'connected' ? 'CONNECTED' : 'PENDING KEY'}
                      </span>
                    </div>
                  ))}
                  <div className="text-[11px] font-mono text-zinc-400 pt-1">
                    Last Successful Automation: {state.automationHealth.lastSuccessfulRunAt} &bull; Readiness: {state.automationHealth.deploymentReadiness}
                  </div>
                </div>
              </div>
            </div>

            {/* User & Enterprise Participation Roles Directory (11 Personas) */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#00D4FF] uppercase">
                    UADC Ecosystem Governance &amp; Ownership Attribution
                  </span>
                  <h2 className="text-lg font-heading font-black text-white">
                    User &amp; Enterprise Participation Roles (11 Verified Actor Profiles)
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-zinc-400">
                  Live Project &amp; Transaction Attribution
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 flex flex-wrap gap-1.5 content-start">
                  {[
                    'Global Researcher',
                    'AI Solution Creator',
                    'Developer',
                    'Data Asset Owner',
                    'Compute Resource Contributor',
                    'Infrastructure Owner',
                    'Product Manufacturer',
                    'Marketplace Seller',
                    'Enterprise Buyer',
                    'Government Partner',
                    'Research Institution'
                  ].map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setSelectedParticipantRole(role)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
                        selectedParticipantRole === role
                          ? 'bg-[#00FF88] text-black'
                          : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-7 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-3 text-xs">
                  {(() => {
                    const roleSpecs: Record<
                      string,
                      {
                        capabilities: string[];
                        revenueShare: string;
                        matchedItems: string[];
                      }
                    > = {
                      'Global Researcher': {
                        capabilities: [
                          'Submit regional problem findings with verifiable public citations',
                          'Trigger UADC World Scout investigations across 15 domains (A–O)'
                        ],
                        revenueShare: 'Discovery attribution logged on linked Solution Factory builds',
                        matchedItems: state.discoveries.slice(0, 3).map((d) => `${d.country}: ${d.problemTitle}`)
                      },
                      'AI Solution Creator': {
                        capabilities: [
                          'Convert validated discoveries into Stage 4 prototype builds',
                          'Compose multi-asset services in AssetMINT with provenance hashes'
                        ],
                        revenueShare: '35% creator share on confirmed Marketplace transactions',
                        matchedItems: state.projects.map((p) => `${p.name} (Stage ${p.stage}/10)`)
                      },
                      Developer: {
                        capabilities: [
                          'Define technical APIs, containerized runtimes & Stage 7 security QA gates',
                          'Maintain SLA benchmarks and staging deployments'
                        ],
                        revenueShare: '15% development allocation + creator attribution split',
                        matchedItems: state.projects.map((p) => `${p.name} — ${p.technicalSpecifications}`)
                      },
                      'Data Asset Owner': {
                        capabilities: [
                          'Publish licensed regional datasets with privacy compliance checks',
                          'Earn per-bundle attribution inside AssetMINT compositions'
                        ],
                        revenueShare: 'Provenance-tracked licensing royalty per AssetMINT SKU',
                        matchedItems: state.assetMintBundles.map((b) => `${b.title} (${b.provenanceHash.slice(0, 12)}...)`)
                      },
                      'Compute Resource Contributor': {
                        capabilities: [
                          'Connect authorized GPUs, workstations, or entangled devices to UADC compute mesh',
                          'Receive usage-metered settlement when Factory workloads execute'
                        ],
                        revenueShare: '20% compute contributor share of confirmed SKU sales',
                        matchedItems: state.projects.map(
                          (p) => `${p.computeAllocation.gpuCount}x ${p.computeAllocation.gpuType} ($${p.computeAllocation.actualSpendUsd}/$${p.computeAllocation.approvedBudgetUsd})`
                        )
                      },
                      'Infrastructure Owner': {
                        capabilities: [
                          'Enforce compute budget caps, PUE energy thresholds & human approval gates',
                          'Audit zero-trust boundaries across Kainji Hydro & partner clusters'
                        ],
                        revenueShare: '10% net platform infrastructure reserve after deductions',
                        matchedItems: integrations.map((i) => `${i.name}: ${i.status.toUpperCase()}`)
                      },
                      'Product Manufacturer': {
                        capabilities: [
                          'Advance prototypes through Stages 6–8 (Compute, QA Security & Packaging)',
                          'Ensure unfinished prototypes cannot reach commercial sale'
                        ],
                        revenueShare: 'Manufacturing lifecycle attribution on QA-approved releases',
                        matchedItems: state.projects
                          .filter((p) => p.stage >= 6)
                          .map((p) => `${p.name} (${p.commercialReadiness})`)
                      },
                      'Marketplace Seller': {
                        capabilities: [
                          'Manage approved SKUs, pricing tiers, licensing terms & buyer onboarding',
                          'Respond to buyer inquiries via Inbox/Outbox with human sign-off'
                        ],
                        revenueShare: 'Commercial distribution via 15-category Global Solutions Marketplace',
                        matchedItems: state.marketplaceListings.map(
                          (m) => `${m.productName} ($${m.pricingUsd}/mo — ${m.availability})`
                        )
                      },
                      'Enterprise Buyer': {
                        capabilities: [
                          'Commission QA-verified AI apps, APIs & dedicated compute packages',
                          'Post transaction-verified product reviews after confirmed settlement'
                        ],
                        revenueShare: 'Protected by transparent SLA & Paystack/BaaCoin escrow ledger',
                        matchedItems: state.prospects.map((pr) => `${pr.organizationName} (${pr.country})`)
                      },
                      'Government Partner': {
                        capabilities: [
                          'Submit sovereign public-sector challenges across energy, health & governance',
                          'Procure compliant Government Solutions with human-approved contracts'
                        ],
                        revenueShare: 'Dedicated public-sector licensing & sovereign data residency',
                        matchedItems: state.discoveries
                          .filter((d) => d.domainCode === 'K_GOVERNMENT' || d.domainCode === 'G_ENERGY')
                          .map((d) => `${d.country}: ${d.problemTitle}`)
                      },
                      'Research Institution': {
                        capabilities: [
                          'Partner with Africa Blockchain & AI University on R&D & benchmarking',
                          'Verify scientific citations across Stages 1–3 before productization'
                        ],
                        revenueShare: 'Academic co-authorship & verified dataset licensing',
                        matchedItems: state.agents
                          .slice(0, 4)
                          .map((a) => `${a.name} (${a.performanceMetrics.citationsVerified} citations)`)
                      }
                    };

                    const info = roleSpecs[selectedParticipantRole];
                    return (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-heading font-black text-white">
                            {selectedParticipantRole}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#00FF88]/15 border border-[#00FF88]/40 text-[#00FF88] font-mono text-[10px] font-bold">
                            {info.revenueShare}
                          </span>
                        </div>
                        <ul className="space-y-1 text-zinc-300 list-disc list-inside">
                          {info.capabilities.map((cap, idx) => (
                            <li key={idx}>{cap}</li>
                          ))}
                        </ul>
                        <div className="pt-2 border-t border-zinc-800">
                          <span className="text-[10px] font-mono font-bold text-[#FFD700] uppercase block mb-1.5">
                            Live Linked Records &amp; Contribution History
                          </span>
                          {info.matchedItems.length > 0 ? (
                            <div className="space-y-1">
                              {info.matchedItems.slice(0, 4).map((entry, idx) => (
                                <div
                                  key={idx}
                                  className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-300"
                                >
                                  {entry}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-[11px] font-mono text-zinc-500">
                              No records assigned to this role yet.
                            </div>
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalSolutionFactoryPage;
