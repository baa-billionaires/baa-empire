import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Database,
  FileCheck2,
  HardDrive,
  KeyRound,
  Layers,
  Lock,
  PauseCircle,
  PlayCircle,
  PlusCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle
} from 'lucide-react';
import { getAdminAuthHeaders } from '../../lib/adminSession';
import { GDIX_ASSET_CATEGORIES } from '../../data/gdixCatalog';
import type {
  GdixAssetCategory,
  GdixBuyerLegionId,
  GdixCommercialProduct,
  GdixDataAsset,
  GdixDataClassification,
  GdixEconomicOverview,
  GdixLicenseModel
} from '../../types/gdix';

interface GdixCommandPageProps {
  onBack: () => void;
  onOpenExchange: () => void;
}

type CommandTab =
  | 'overview'
  | 'registry_firewall'
  | 'refinery_multiply'
  | 'buyer_legions'
  | 'api_keys'
  | 'accounting_commissions';

export const GdixCommandPage: React.FC<GdixCommandPageProps> = ({ onBack, onOpenExchange }) => {
  const [activeTab, setActiveTab] = useState<CommandTab>('overview');
  const [overview, setOverview] = useState<GdixEconomicOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Register Asset form
  const [assetTitle, setAssetTitle] = useState('');
  const [assetCategory, setAssetCategory] = useState<GdixAssetCategory>('African Market Research');
  const [assetSource, setAssetSource] = useState('');
  const [assetOwnership, setAssetOwnership] = useState('Billionaires AI Academy & Africa Blockchain University');
  const [assetLicence, setAssetLicence] = useState('BAA Commercial Research Licence v1');
  const [assetClassification, setAssetClassification] = useState<GdixDataClassification>('licensed_commercial');
  const [assetSchema, setAssetSchema] = useState('country,sector,metric,year,source_url');
  const [assetSampleJson, setAssetSampleJson] = useState(
    '[{"country":"Nigeria","sector":"Solar Microgrids","metric":"142 deployed hubs","year":2026}]'
  );

  // Multiply Product form
  const [multAssetId, setMultAssetId] = useState('');
  const [multTitle, setMultTitle] = useState('');
  const [multSummary, setMultSummary] = useState('');
  const [multType, setMultType] = useState<GdixCommercialProduct['productType']>('sector_report');
  const [multSection, setMultSection] = useState<GdixCommercialProduct['marketplaceSection']>('enterprise_research');
  const [multModel, setMultModel] = useState<GdixLicenseModel>('non_exclusive_commercial');

  // Buyer Hunt form
  const [huntLegionId, setHuntLegionId] = useState<GdixBuyerLegionId>('data-demand-hunters');
  const [huntMode, setHuntMode] = useState<'public_url_inspect' | 'gemini_search' | 'owner_verified_intake'>(
    'public_url_inspect'
  );
  const [huntSector, setHuntSector] = useState('African Market Research');
  const [huntRegion, setHuntRegion] = useState('West Africa');
  const [huntUrl, setHuntUrl] = useState('');
  const [huntOrgName, setHuntOrgName] = useState('');
  const [huntEvidence, setHuntEvidence] = useState('');
  const [huntContact, setHuntContact] = useState('');
  const [huntBusy, setHuntBusy] = useState(false);

  // API Key issuance form
  const [keyTenantName, setKeyTenantName] = useState('');
  const [keyTenantEmail, setKeyTenantEmail] = useState('');
  const [keyQuota, setKeyQuota] = useState('5000');
  const [keyRateLimit, setKeyRateLimit] = useState('60');
  const [keyProductIds, setKeyProductIds] = useState<string[]>([]);
  const [newlyIssuedRawKey, setNewlyIssuedRawKey] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/gdix/owner/overview', {
        headers: getAdminAuthHeaders()
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Unauthorized or failed to load G-DIX Command');
      const payload = json as GdixEconomicOverview;
      setOverview(payload);
      if (!multAssetId && payload.assets.length > 0) {
        const firstVerified = payload.assets.find((a) => a.rightsVerificationStatus === 'verified_eligible');
        if (firstVerified) setMultAssetId(firstVerified.id);
      }
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Unable to load G-DIX Command' });
    } finally {
      setLoading(false);
    }
  }, [multAssetId]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleRegisterAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const res = await fetch('/api/gdix/owner/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({
          title: assetTitle,
          category: assetCategory,
          originalSource: assetSource,
          ownership: assetOwnership,
          licenceName: assetLicence,
          classification: assetClassification,
          fieldsSchema: assetSchema,
          samplePayloadJson: assetSampleJson
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Failed to register asset');
      const asset = json.asset as GdixDataAsset;
      setNotice({
        type: asset.rightsVerificationStatus === 'verified_eligible' ? 'ok' : 'err',
        text:
          asset.rightsVerificationStatus === 'verified_eligible'
            ? `Asset "${asset.title}" verified and provenance-hashed.`
            : `Privacy Firewall blocked "${asset.title}" (${asset.rightsVerificationStatus}): ${asset.rightsBlockReason}`
      });
      setAssetTitle('');
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Asset registration failed' });
    }
  };

  const handleRunRefinery = async (assetId: string) => {
    setNotice(null);
    try {
      const res = await fetch(`/api/gdix/owner/assets/${encodeURIComponent(assetId)}/refine`, {
        method: 'POST',
        headers: getAdminAuthHeaders()
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Refinery run failed');
      setNotice({
        type: 'ok',
        text: `Refinery updated ${json.asset.title} to v${json.asset.version} (Quality ${json.run.qualityScore}/100).`
      });
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Refinery failed' });
    }
  };

  const handleMultiplyProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const res = await fetch('/api/gdix/owner/products/multiply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({
          sourceAssetId: multAssetId,
          title: multTitle,
          summary: multSummary,
          productType: multType,
          marketplaceSection: multSection,
          licenseModel: multModel
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Product multiplication failed');
      setNotice({
        type: 'ok',
        text: `Derived commercial product "${json.product.title}" created at $${json.product.priceUsd}.`
      });
      setMultTitle('');
      setMultSummary('');
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Multiplication failed' });
    }
  };

  const handleToggleLegion = async (legionId: GdixBuyerLegionId, paused: boolean) => {
    try {
      const res = await fetch(`/api/gdix/owner/legions/${encodeURIComponent(legionId)}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({ paused })
      });
      if (!res.ok) {
        const j = await res.json();
        throw new Error(j?.error || 'Toggle failed');
      }
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Unable to toggle legion' });
    }
  };

  const handleRunBuyerHunt = async (e: React.FormEvent) => {
    e.preventDefault();
    setHuntBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/gdix/owner/buyers/hunt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({
          legionId: huntLegionId,
          mode: huntMode,
          sectorFocus: huntSector,
          countryOrRegion: huntRegion,
          websiteUrl: huntUrl || undefined,
          organizationName: huntOrgName || undefined,
          demandEvidenceSummary: huntEvidence || undefined,
          contactChannel: huntContact || undefined
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Buyer hunting blocked or failed');
      setNotice({
        type: 'ok',
        text: `Legion recorded ${json.opportunities?.length ?? 0} verified buyer opportunity signal(s) awaiting Owner approval.`
      });
      setHuntUrl('');
      setHuntOrgName('');
      setHuntEvidence('');
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Buyer hunt failed' });
    } finally {
      setHuntBusy(false);
    }
  };

  const handleBuyerDecision = async (buyerId: string, decision: 'approved' | 'rejected') => {
    try {
      const res = await fetch(`/api/gdix/owner/buyers/${encodeURIComponent(buyerId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({ decision })
      });
      if (!res.ok) {
        const j = await res.json();
        throw new Error(j?.error || 'Decision failed');
      }
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Buyer approval failed' });
    }
  };

  const handleIssueApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewlyIssuedRawKey(null);
    setNotice(null);
    try {
      const res = await fetch('/api/gdix/owner/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({
          tenantName: keyTenantName,
          tenantEmail: keyTenantEmail,
          monthlyQuota: Number(keyQuota),
          rateLimitPerMin: Number(keyRateLimit),
          allowedProductIds: keyProductIds
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Key issuance failed');
      setNewlyIssuedRawKey(json.rawApiKey);
      setKeyTenantName('');
      setKeyTenantEmail('');
      setNotice({ type: 'ok', text: `Issued tenant API key for ${json.apiKeyRecord.tenantName}.` });
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'API key issuance failed' });
    }
  };

  const handleApiKeyStatus = async (keyId: string, status: 'active' | 'suspended' | 'revoked') => {
    try {
      const res = await fetch(`/api/gdix/owner/api-keys/${encodeURIComponent(keyId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Unable to update API key status');
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Key update failed' });
    }
  };

  const handleSettleInvoice = async (invoiceId: string) => {
    try {
      const res = await fetch(`/api/gdix/owner/invoices/${encodeURIComponent(invoiceId)}/settle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({ paymentProvider: 'bank_settlement' })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Settlement failed');
      setNotice({
        type: 'ok',
        text: `Invoice ${json.invoice.invoiceNumber} settled ($${json.invoice.totalUsd} collected).`
      });
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Settlement error' });
    }
  };

  const handleRefundInvoice = async (invoiceId: string) => {
    try {
      const res = await fetch(`/api/gdix/owner/invoices/${encodeURIComponent(invoiceId)}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({ reason: 'Owner issued refund' })
      });
      if (!res.ok) throw new Error('Refund failed');
      await loadOverview();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Refund error' });
    }
  };

  const handleBackup = async () => {
    try {
      const res = await fetch('/api/gdix/owner/backup', {
        method: 'POST',
        headers: getAdminAuthHeaders()
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Backup failed');
      setNotice({ type: 'ok', text: `SQLite WAL hot backup created at ${json.backupPath}` });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Backup failed' });
    }
  };

  const m = overview?.metrics;

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Admin Hub</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={onOpenExchange}
                className="px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#1E273B] hover:border-[#38BDF8] text-xs text-[#38BDF8] cursor-pointer"
              >
                View Public G-DIX Exchange
              </button>
              <button
                onClick={() => void handleBackup()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#1E273B] hover:border-emerald-500 text-xs text-emerald-300 cursor-pointer"
              >
                <HardDrive className="w-3.5 h-3.5" />
                <span>Backup gdix.db</span>
              </button>
              <button
                onClick={() => void loadOverview()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFD700] text-black font-semibold text-xs cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Telemetry</span>
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FFD700]">
              RESTRICTED OWNER ECONOMIC COMMAND CENTRE
            </div>
            <h1 className="text-2xl font-heading font-black text-white">
              BAA G-DIX — Global Data Economic Command &amp; Governance
            </h1>
            <div className="flex flex-wrap gap-4 text-[11px] font-mono text-slate-400 pt-1">
              <span>
                AEGIS NEXUS: {overview?.capabilities.aegisConnected ? 'CONNECTED' : 'STANDBY'}
              </span>
              <span>·</span>
              <span>
                GEMINI GROUNDING: {overview?.capabilities.geminiConfigured ? 'CONFIGURED' : 'NOT CONFIGURED'}
              </span>
              <span>·</span>
              <span>
                PAYSTACK: {overview?.capabilities.paystackConfigured ? 'LIVE' : 'SETTLEMENT MODE'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#1E273B] pb-3">
          {[
            { id: 'overview', label: 'Economic Telemetry (21 Metrics)', icon: Activity },
            { id: 'registry_firewall', label: 'Rights Registry & Privacy Firewall', icon: ShieldCheck },
            { id: 'refinery_multiply', label: 'Refinery & Product Multiplication', icon: Sparkles },
            { id: 'buyer_legions', label: 'Buyer-Hunting Legions (4)', icon: Bot },
            { id: 'api_keys', label: 'Enterprise Data API Keys', icon: KeyRound },
            { id: 'accounting_commissions', label: 'Invoices, Commissions & Subscriptions', icon: Layers }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as CommandTab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                  active
                    ? 'bg-[#FFD700] text-black font-semibold'
                    : 'bg-[#0E131F] border border-[#1E273B] text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {notice && (
          <div
            className={`rounded-xl px-4 py-3 text-xs flex items-center gap-2 border ${
              notice.type === 'ok'
                ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200'
                : 'bg-red-950/40 border-red-700/60 text-red-200'
            }`}
          >
            {notice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* TAB 1: ECONOMIC TELEMETRY (21 METRICS + REVENUE SEPARATION) */}
        {activeTab === 'overview' && m && (
          <div className="space-y-6">
            {/* Strict Revenue Stage Separation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-4">
                <div className="text-[11px] font-mono text-slate-400">1. PROJECTED REVENUE (QUOTES)</div>
                <div className="text-2xl font-bold text-slate-200 tabular-nums mt-1">
                  ${m.projectedRevenueUsd.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Pipeline &amp; unaccepted quotes</div>
              </div>
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-4">
                <div className="text-[11px] font-mono text-[#38BDF8]">2. CONTRACTED COMMITMENTS</div>
                <div className="text-2xl font-bold text-[#38BDF8] tabular-nums mt-1">
                  ${m.contractedRevenueUsd.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Signed agreements before invoice</div>
              </div>
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-4">
                <div className="text-[11px] font-mono text-amber-300">3. INVOICED OUTSTANDING</div>
                <div className="text-2xl font-bold text-amber-300 tabular-nums mt-1">
                  ${m.invoicedOutstandingUsd.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Awaiting settlement</div>
              </div>
              <div className="bg-[#0E131F] border border-emerald-700/60 rounded-xl p-4">
                <div className="text-[11px] font-mono text-emerald-400">4. ACTUAL COLLECTED REVENUE</div>
                <div className="text-2xl font-bold text-emerald-400 tabular-nums mt-1">
                  ${m.actualCollectedRevenueUsd.toLocaleString()}
                </div>
                <div className="text-[11px] font-mono text-slate-400 tabular-nums mt-1">
                  ₦{m.actualCollectedRevenueNgn.toLocaleString()} verified cash
                </div>
              </div>
            </div>

            {/* All Operational & Asset Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { label: 'Total Data Assets', val: m.totalDataAssets },
                { label: 'Verified Commercial Assets', val: m.verifiedCommercialAssets },
                { label: 'Awaiting Rights Verification', val: m.awaitingRightsVerification },
                { label: 'Blocked (PII / Rights)', val: m.blockedAssets },
                { label: 'Data Products Available', val: m.productsAvailable },
                { label: 'Products Licensed Total', val: m.productsLicensedTotal },
                { label: 'Active Enterprise Customers', val: m.activeEnterpriseCustomers },
                { label: 'Buyer Opportunities Discovered', val: m.buyerOpportunitiesCount },
                { label: 'Proposals Issued', val: m.proposalsIssued },
                { label: 'Contracts Secured', val: m.contractsSecured },
                { label: 'Data API Subscribers', val: m.dataApiSubscribers },
                { label: 'MRR (Verified Subscriptions)', val: `$${m.monthlyRecurringRevenueUsd.toLocaleString()}` },
                { label: 'Total API Calls Logged', val: m.totalApiCallsLogged },
                { label: 'Active Subscription Renewals', val: m.subscriptionRenewalsActive },
                {
                  label: 'Customer Retention',
                  val: m.customerRetentionPercent !== null ? `${m.customerRetentionPercent}%` : 'No data yet'
                },
                { label: 'Average Asset Quality Score', val: `${m.averageAssetQualityScore}/100` },
                { label: 'Active Data Agents', val: `${m.activeDataAgentsCount}/4` }
              ].map((stat) => (
                <div key={stat.label} className="bg-[#0E131F] border border-[#1E273B] rounded-lg px-3.5 py-3">
                  <div className="text-[11px] font-mono text-slate-400">{stat.label}</div>
                  <div className="text-lg font-bold text-white tabular-nums mt-0.5">{stat.val}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Regional Buyer Distribution</h3>
                {m.regionalBuyerDistribution.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No buyer opportunities recorded yet. Run a verified Buyer-Hunting Legion scan to populate real regional distribution.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {m.regionalBuyerDistribution.map((r) => (
                      <div key={r.region} className="flex justify-between text-xs border-b border-[#1E273B] pb-1.5">
                        <span className="text-slate-300">{r.region}</span>
                        <span className="font-mono text-white tabular-nums">{r.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Top Licensed Data Products</h3>
                {m.topSellingProducts.every((p) => p.licencesIssued === 0) ? (
                  <p className="text-xs text-slate-400">
                    0 commercial licences settled so far. Settled invoices increment verified licence counts automatically.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {m.topSellingProducts.map((p) => (
                      <div key={p.productId} className="flex justify-between text-xs border-b border-[#1E273B] pb-1.5">
                        <span className="text-slate-300">{p.title}</span>
                        <span className="font-mono text-[#FFD700] tabular-nums">{p.licencesIssued} licences</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RIGHTS REGISTRY & PRIVACY FIREWALL */}
        {activeTab === 'registry_firewall' && overview && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[#FFD700]">
                <Lock className="w-4 h-4" />
                <span>REGISTER ASSET + AUTOMATED PII FIREWALL</span>
              </div>
              <form onSubmit={handleRegisterAsset} className="space-y-3 text-xs">
                <input
                  type="text"
                  required
                  value={assetTitle}
                  onChange={(e) => setAssetTitle(e.target.value)}
                  placeholder="Asset Title"
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                />
                <select
                  value={assetCategory}
                  onChange={(e) => setAssetCategory(e.target.value as GdixAssetCategory)}
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                >
                  {GDIX_ASSET_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={assetSource}
                  onChange={(e) => setAssetSource(e.target.value)}
                  placeholder="Original Source (e.g. AMIN Desk Survey)"
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                />
                <input
                  type="text"
                  value={assetOwnership}
                  onChange={(e) => setAssetOwnership(e.target.value)}
                  placeholder="Ownership"
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                />
                <input
                  type="text"
                  value={assetLicence}
                  onChange={(e) => setAssetLicence(e.target.value)}
                  placeholder="Licence Name"
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                />
                <select
                  value={assetClassification}
                  onChange={(e) => setAssetClassification(e.target.value as GdixDataClassification)}
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                >
                  <option value="licensed_commercial">licensed_commercial</option>
                  <option value="public_catalog">public_catalog</option>
                  <option value="restricted_internal">restricted_internal</option>
                  <option value="pii_blocked">pii_blocked (Triggers Firewall Block)</option>
                </select>
                <input
                  type="text"
                  value={assetSchema}
                  onChange={(e) => setAssetSchema(e.target.value)}
                  placeholder="Fields Schema (comma separated)"
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white font-mono"
                />
                <textarea
                  rows={3}
                  value={assetSampleJson}
                  onChange={(e) => setAssetSampleJson(e.target.value)}
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white font-mono"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#FFD700] text-black font-semibold cursor-pointer"
                >
                  Run Rights Verification &amp; Register
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Provenance &amp; Rights Registry ({overview.assets.length})</h3>
              <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
                {overview.assets.map((a) => (
                  <div key={a.id} className="bg-[#07090F] border border-[#1E273B] rounded-lg p-3.5 text-xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-white">{a.title}</span>
                      <span
                        className={`font-mono text-[11px] ${
                          a.rightsVerificationStatus === 'verified_eligible'
                            ? 'text-emerald-400'
                            : 'text-red-400'
                        }`}
                      >
                        {a.rightsVerificationStatus.toUpperCase()} · v{a.version}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {a.category} · {a.originalSource} · {a.recordCount} records · Quality {a.qualityScore}/100
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">
                      Licence: {a.licenceName} · SHA-256: {a.provenanceHashSha256.slice(0, 20)}...
                    </div>
                    {a.rightsBlockReason && (
                      <div className="text-[11px] text-red-300 flex items-center gap-1.5 pt-1">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>{a.rightsBlockReason}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: REFINERY & PRODUCT MULTIPLICATION */}
        {activeTab === 'refinery_multiply' && overview && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Autonomous Data Refinery</h3>
              <p className="text-xs text-slate-400">
                Clean, deduplicate, score completeness/accuracy, and version verified source datasets. Blocked PII assets
                cannot enter the refinery.
              </p>
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto">
                {overview.assets.map((a) => (
                  <div
                    key={a.id}
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">{a.title}</div>
                      <div className="text-[11px] font-mono text-slate-400">
                        v{a.version} · Quality {a.qualityScore} · Completeness {a.completenessScore}
                      </div>
                    </div>
                    <button
                      onClick={() => void handleRunRefinery(a.id)}
                      className="px-3 py-1.5 rounded bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] font-mono text-[11px] cursor-pointer shrink-0"
                    >
                      Run Refinery
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Data Product Multiplication Engine</h3>
              <p className="text-xs text-slate-400">
                Create derived commercial reports, AMIN country briefs, or API feeds inheriting source licence
                restrictions and transparent valuation pricing.
              </p>
              <form onSubmit={handleMultiplyProduct} className="space-y-3 text-xs">
                <select
                  value={multAssetId}
                  onChange={(e) => setMultAssetId(e.target.value)}
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                >
                  {overview.assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} ({a.rightsVerificationStatus})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={multTitle}
                  onChange={(e) => setMultTitle(e.target.value)}
                  placeholder="Derived Product Title"
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                />
                <textarea
                  required
                  rows={3}
                  value={multSummary}
                  onChange={(e) => setMultSummary(e.target.value)}
                  placeholder="Commercial scope & buyer value summary"
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={multType}
                    onChange={(e) => setMultType(e.target.value as GdixCommercialProduct['productType'])}
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-2.5 py-2 text-white"
                  >
                    <option value="sector_report">sector_report</option>
                    <option value="amin_country_brief">amin_country_brief</option>
                    <option value="investor_intelligence_report">investor_intelligence_report</option>
                    <option value="api_feed_product">api_feed_product</option>
                    <option value="ai_training_corpus">ai_training_corpus</option>
                  </select>
                  <select
                    value={multSection}
                    onChange={(e) => setMultSection(e.target.value as GdixCommercialProduct['marketplaceSection'])}
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-2.5 py-2 text-white"
                  >
                    <option value="enterprise_research">enterprise_research</option>
                    <option value="amin_africa">amin_africa</option>
                    <option value="ai_training">ai_training</option>
                  </select>
                  <select
                    value={multModel}
                    onChange={(e) => setMultModel(e.target.value as GdixLicenseModel)}
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-2.5 py-2 text-white"
                  >
                    <option value="non_exclusive_commercial">non_exclusive_commercial</option>
                    <option value="enterprise">enterprise</option>
                    <option value="api_usage_plan">api_usage_plan</option>
                    <option value="single_use">single_use</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#FFD700] text-black font-semibold cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5 inline mr-1.5" />
                  Generate Derived Commercial Product
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: BUYER-HUNTING LEGIONS */}
        {activeTab === 'buyer_legions' && overview && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {overview.buyerLegions.map((legion) => (
                <div key={legion.id} className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#FFD700]">{legion.codeName}</span>
                    <button
                      onClick={() => void handleToggleLegion(legion.id, !legion.paused)}
                      className={`flex items-center gap-1 cursor-pointer ${
                        legion.paused ? 'text-amber-300' : 'text-emerald-400'
                      }`}
                    >
                      {legion.paused ? <PlayCircle className="w-3.5 h-3.5" /> : <PauseCircle className="w-3.5 h-3.5" />}
                      <span>{legion.paused ? 'Paused' : 'Active'}</span>
                    </button>
                  </div>
                  <div className="text-xs font-bold text-white">{legion.title}</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{legion.mandate}</p>
                  <div className="text-[11px] font-mono text-slate-400 pt-1 border-t border-[#1E273B] tabular-nums">
                    Tasks: {legion.tasksCompleted} ok · {legion.tasksFailed} failed
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Execute Verified Buyer-Hunting Run</h3>
                <form onSubmit={handleRunBuyerHunt} className="space-y-3 text-xs">
                  <select
                    value={huntLegionId}
                    onChange={(e) => setHuntLegionId(e.target.value as GdixBuyerLegionId)}
                    className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                  >
                    {overview.buyerLegions.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.codeName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={huntMode}
                    onChange={(e) =>
                      setHuntMode(e.target.value as 'public_url_inspect' | 'gemini_search' | 'owner_verified_intake')
                    }
                    className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="public_url_inspect">SSRF-Safe Public Org Inspection</option>
                    <option value="gemini_search">Gemini Web Search Grounding</option>
                    <option value="owner_verified_intake">Owner Verified Buyer Intake</option>
                  </select>
                  <input
                    type="text"
                    value={huntSector}
                    onChange={(e) => setHuntSector(e.target.value)}
                    placeholder="Target Sector"
                    className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                  />
                  <input
                    type="text"
                    value={huntRegion}
                    onChange={(e) => setHuntRegion(e.target.value)}
                    placeholder="Country / Region"
                    className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                  />
                  {huntMode === 'public_url_inspect' && (
                    <input
                      type="url"
                      required
                      value={huntUrl}
                      onChange={(e) => setHuntUrl(e.target.value)}
                      placeholder="https://public-organization.org"
                      className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                    />
                  )}
                  {huntMode === 'owner_verified_intake' && (
                    <>
                      <input
                        type="text"
                        required
                        value={huntOrgName}
                        onChange={(e) => setHuntOrgName(e.target.value)}
                        placeholder="Organization Name"
                        className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                      />
                      <input
                        type="text"
                        value={huntContact}
                        onChange={(e) => setHuntContact(e.target.value)}
                        placeholder="Official Business Contact Email / URL"
                        className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                      />
                      <textarea
                        required
                        rows={2}
                        value={huntEvidence}
                        onChange={(e) => setHuntEvidence(e.target.value)}
                        placeholder="Verifiable RFP / public procurement evidence"
                        className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                      />
                    </>
                  )}
                  <button
                    type="submit"
                    disabled={huntBusy}
                    className="w-full py-2 rounded-lg bg-[#FFD700] text-black font-semibold cursor-pointer"
                  >
                    {huntBusy ? 'Hunting Verified Demand...' : 'Execute Buyer Discovery'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">
                  Buyer Opportunity Pipeline ({overview.buyerOpportunities.length})
                </h3>
                {overview.buyerOpportunities.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">
                    No buyer opportunities recorded yet. Zero buyers are ever fabricated—run a verified inspection or
                    Gemini discovery scan.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {overview.buyerOpportunities.map((b) => (
                      <div key={b.id} className="bg-[#07090F] border border-[#1E273B] rounded-lg p-3.5 text-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-white">{b.organizationName}</span>
                          <span className="font-mono text-[#FFD700] tabular-nums">
                            {b.pipelineStage} · Est Quote ${b.proposedQuoteUsd.toLocaleString()}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {b.country} · {b.industry} · {b.contactChannel}
                        </div>
                        <p className="text-slate-300">{b.demandEvidenceSummary}</p>
                        {b.ownerApprovalStatus === 'pending_owner' && (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={() => void handleBuyerDecision(b.id, 'approved')}
                              className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Approve Quotation
                            </button>
                            <button
                              onClick={() => void handleBuyerDecision(b.id, 'rejected')}
                              className="px-3 py-1 rounded bg-red-900/70 hover:bg-red-800 text-red-100 text-[11px] cursor-pointer"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ENTERPRISE DATA API KEYS */}
        {activeTab === 'api_keys' && overview && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Issue Tenant API Key</h3>
              <form onSubmit={handleIssueApiKey} className="space-y-3 text-xs">
                <input
                  type="text"
                  required
                  value={keyTenantName}
                  onChange={(e) => setKeyTenantName(e.target.value)}
                  placeholder="Enterprise Tenant Name"
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                />
                <input
                  type="email"
                  required
                  value={keyTenantEmail}
                  onChange={(e) => setKeyTenantEmail(e.target.value)}
                  placeholder="Tenant Technical Email"
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={keyQuota}
                    onChange={(e) => setKeyQuota(e.target.value)}
                    placeholder="Monthly Quota"
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                  />
                  <input
                    type="number"
                    value={keyRateLimit}
                    onChange={(e) => setKeyRateLimit(e.target.value)}
                    placeholder="Calls/Min"
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-1 max-h-40 overflow-y-auto border border-[#1E273B] rounded-lg p-2 bg-[#07090F]">
                  <div className="text-[11px] font-mono text-slate-400">Authorized Product Scope (empty = all):</div>
                  {overview.products.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 text-[11px] text-slate-300">
                      <input
                        type="checkbox"
                        checked={keyProductIds.includes(p.id)}
                        onChange={(e) =>
                          setKeyProductIds((prev) =>
                            e.target.checked ? [...prev, p.id] : prev.filter((x) => x !== p.id)
                          )
                        }
                      />
                      <span>{p.title}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#FFD700] text-black font-semibold cursor-pointer"
                >
                  Issue SHA-256 Hashed API Key
                </button>
              </form>

              {newlyIssuedRawKey && (
                <div className="bg-emerald-950/50 border border-emerald-600/60 rounded-lg p-3 text-xs space-y-1">
                  <div className="font-bold text-emerald-300">Copy Tenant Key Now (Shown Once):</div>
                  <div className="font-mono text-[11px] text-white break-all select-all">{newlyIssuedRawKey}</div>
                </div>
              )}
            </div>

            <div className="lg:col-span-2 bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white">Tenant API Keys ({overview.apiKeys.length})</h3>
              {overview.apiKeys.length === 0 ? (
                <p className="text-xs text-slate-400">No enterprise API keys issued yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {overview.apiKeys.map((k) => (
                    <div key={k.id} className="bg-[#07090F] border border-[#1E273B] rounded-lg p-3 text-xs flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-white">
                          {k.tenantName} · <span className="font-mono text-slate-400">{k.keyPrefix}...</span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {k.status.toUpperCase()} · Used {k.callsUsedThisMonth}/{k.monthlyQuota} · {k.rateLimitPerMin} req/min
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {k.status !== 'active' && (
                          <button
                            onClick={() => void handleApiKeyStatus(k.id, 'active')}
                            className="px-2.5 py-1 rounded bg-emerald-700 text-white text-[11px] cursor-pointer"
                          >
                            Activate
                          </button>
                        )}
                        {k.status === 'active' && (
                          <button
                            onClick={() => void handleApiKeyStatus(k.id, 'suspended')}
                            className="px-2.5 py-1 rounded bg-amber-700 text-white text-[11px] cursor-pointer"
                          >
                            Suspend
                          </button>
                        )}
                        {k.status !== 'revoked' && (
                          <button
                            onClick={() => void handleApiKeyStatus(k.id, 'revoked')}
                            className="px-2.5 py-1 rounded bg-red-800 text-white text-[11px] cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <h3 className="text-sm font-bold text-white pt-2">Recent API Usage Logs ({overview.apiUsageLogs.length})</h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto text-[11px] font-mono">
                {overview.apiUsageLogs.map((u) => (
                  <div key={u.id} className="flex justify-between border-b border-[#1E273B] pb-1 text-slate-300">
                    <span>
                      {u.tenantName} · {u.endpoint} ({u.formatReturned})
                    </span>
                    <span className="tabular-nums">{u.statusCode}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: INVOICING, COMMISSIONS & SUBSCRIPTIONS */}
        {activeTab === 'accounting_commissions' && overview && (
          <div className="space-y-6">
            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Commercial Accounting &amp; Invoices ({overview.invoices.length})</h3>
              {overview.invoices.length === 0 ? (
                <p className="text-xs text-slate-400">No invoices generated yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {overview.invoices.map((inv) => (
                    <div key={inv.id} className="bg-[#07090F] border border-[#1E273B] rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-white">
                          {inv.invoiceNumber} · {inv.itemTitle}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {inv.customerOrg} ({inv.customerEmail}) · Stage: {inv.revenueStage.toUpperCase()}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                          Total ${inv.totalUsd} (₦{inv.totalNgn.toLocaleString()}) · Tax ${inv.taxUsd} · Royalty $
                          {inv.royaltyShareUsd} · Commission ${inv.commissionUsd}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {inv.revenueStage !== 'collected' && inv.revenueStage !== 'refunded' && (
                          <button
                            onClick={() => void handleSettleInvoice(inv.id)}
                            className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Confirm Settlement
                          </button>
                        )}
                        {inv.revenueStage === 'collected' && (
                          <button
                            onClick={() => void handleRefundInvoice(inv.id)}
                            className="px-3 py-1.5 rounded bg-red-900/80 hover:bg-red-800 text-white text-[11px] cursor-pointer"
                          >
                            Mark Refunded
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Custom Research Commissions ({overview.commissions.length})</h3>
                {overview.commissions.length === 0 ? (
                  <p className="text-xs text-slate-400">No custom research commissions submitted yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {overview.commissions.map((c) => (
                      <div key={c.id} className="bg-[#07090F] border border-[#1E273B] rounded-lg p-3 text-xs space-y-1">
                        <div className="flex justify-between font-bold text-white">
                          <span>{c.requesterOrg}</span>
                          <span className="font-mono text-[#FFD700] tabular-nums">${c.quotedUsd}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {c.targetCountries.join(', ')} · {c.status} · Format {c.deliveryFormat}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Customer Subscriptions ({overview.customerSubscriptions.length})</h3>
                {overview.customerSubscriptions.length === 0 ? (
                  <p className="text-xs text-slate-400">No customer subscriptions yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {overview.customerSubscriptions.map((s) => (
                      <div key={s.id} className="bg-[#07090F] border border-[#1E273B] rounded-lg p-3 text-xs flex justify-between">
                        <div>
                          <div className="font-bold text-white">{s.customerOrg}</div>
                          <div className="text-[11px] text-slate-400">
                            {s.planName} · {s.cadence}
                          </div>
                        </div>
                        <span className="font-mono text-emerald-400">{s.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
