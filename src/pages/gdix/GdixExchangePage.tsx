import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Code2,
  Cpu,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Globe2,
  KeyRound,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import type {
  GdixCommercialProduct,
  GdixExportFormat,
  GdixInvoiceRecord,
  GdixLicenseModel,
  GdixResearchCommission,
  GdixSubscriptionPlan,
  GdixCustomerSubscription
} from '../../types/gdix';
import { GDIX_TAGLINE, GDIX_TITLE } from '../../data/gdixCatalog';

interface PublicOverviewPayload {
  success: boolean;
  products: GdixCommercialProduct[];
  subscriptionPlans: GdixSubscriptionPlan[];
  verifiedAssetsCount: number;
  totalAssetsCount: number;
  buyerLegionsCount: number;
  capabilities: {
    geminiConfigured: boolean;
    paystackConfigured: boolean;
    aegisConnected: boolean;
  };
}

interface GdixExchangePageProps {
  isAdmin: boolean;
  onNavigate: (page: string) => void;
}

type ExchangeTab =
  | 'enterprise_research'
  | 'amin_africa'
  | 'ai_training'
  | 'subscriptions'
  | 'custom_commission'
  | 'enterprise_api';

const LICENSE_MODEL_LABELS: Record<GdixLicenseModel, string> = {
  single_use: 'Single-Use Research Report',
  non_exclusive_commercial: 'Non-Exclusive Commercial Licence',
  subscription: 'Recurring Intelligence Subscription',
  api_usage_plan: 'Enterprise API Usage Plan',
  enterprise: 'Enterprise Organization-Wide Licence',
  custom_research: 'Custom Commissioned Research',
  approved_exclusive: 'Owner-Approved Exclusive Licence'
};

export const GdixExchangePage: React.FC<GdixExchangePageProps> = ({ isAdmin, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<ExchangeTab>('enterprise_research');
  const [data, setData] = useState<PublicOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Order Licence modal/inline state
  const [selectedProduct, setSelectedProduct] = useState<GdixCommercialProduct | null>(null);
  const [licenceModel, setLicenceModel] = useState<GdixLicenseModel>('non_exclusive_commercial');
  const [orderOrg, setOrderOrg] = useState('');
  const [orderEmail, setOrderEmail] = useState('');
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderResult, setOrderResult] = useState<{ invoice: GdixInvoiceRecord; message: string } | null>(null);

  // Subscription state
  const [selectedPlan, setSelectedPlan] = useState<GdixSubscriptionPlan | null>(null);
  const [subOrg, setSubOrg] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subBusy, setSubBusy] = useState(false);
  const [subResult, setSubResult] = useState<{
    subscription: GdixCustomerSubscription;
    invoice: GdixInvoiceRecord;
  } | null>(null);

  // Custom Research Commission state
  const [commName, setCommName] = useState('');
  const [commOrg, setCommOrg] = useState('');
  const [commEmail, setCommEmail] = useState('');
  const [commCountries, setCommCountries] = useState('Nigeria, Kenya, South Africa');
  const [commSectors, setCommSectors] = useState('Energy, Fintech, AI Infrastructure');
  const [commFormat, setCommFormat] = useState<GdixExportFormat>('PDF');
  const [commPrompt, setCommPrompt] = useState('');
  const [commBusy, setCommBusy] = useState(false);
  const [commResult, setCommResult] = useState<{ commission: GdixResearchCommission; aiUsed: boolean } | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/gdix/overview');
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Failed to load G-DIX catalog');
      setData(json as PublicOverviewPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach G-DIX exchange server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const products = data?.products || [];
  const filteredProducts = products.filter((p) => {
    if (activeTab === 'amin_africa') return p.marketplaceSection === 'amin_africa';
    if (activeTab === 'ai_training') return p.marketplaceSection === 'ai_training';
    if (activeTab === 'enterprise_research') return true;
    return false;
  });

  const getPriceForModel = (p: GdixCommercialProduct, model: GdixLicenseModel): number => {
    if (model === 'single_use') return p.valuation.proposedSingleUseUsd;
    if (model === 'subscription' || model === 'api_usage_plan') return p.valuation.proposedSubscriptionMonthlyUsd;
    if (model === 'enterprise') return p.valuation.proposedEnterpriseAnnualUsd;
    if (model === 'approved_exclusive') return p.valuation.proposedExclusiveUsd;
    return p.priceUsd;
  };

  const handleOrderLicence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setOrderBusy(true);
    setOrderResult(null);
    setError(null);
    try {
      const res = await fetch('/api/gdix/orders/licence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          customerOrg: orderOrg,
          customerEmail: orderEmail,
          licenceModel
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Order creation failed');
      setOrderResult({ invoice: json.invoice, message: json.message });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order failed');
    } finally {
      setOrderBusy(false);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setSubBusy(true);
    setSubResult(null);
    setError(null);
    try {
      const res = await fetch('/api/gdix/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selectedPlan.id,
          customerOrg: subOrg,
          customerEmail: subEmail
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Subscription request failed');
      setSubResult({ subscription: json.subscription, invoice: json.invoice });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Subscription failed');
    } finally {
      setSubBusy(false);
    }
  };

  const handleCommissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommBusy(true);
    setCommResult(null);
    setError(null);
    try {
      const res = await fetch('/api/gdix/commissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requesterName: commName,
          requesterOrg: commOrg,
          requesterEmail: commEmail,
          targetCountries: commCountries,
          targetSectors: commSectors,
          deliveryFormat: commFormat,
          researchPrompt: commPrompt
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Commission request failed');
      setCommResult({ commission: json.commission, aiUsed: Boolean(json.aiUsed) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Commission failed');
    } finally {
      setCommBusy(false);
    }
  };

  const downloadSampleArtifact = (product: GdixCommercialProduct, format: GdixExportFormat) => {
    const url = `/api/gdix/products/${encodeURIComponent(product.id)}/sample?format=${encodeURIComponent(format)}`;
    const link = document.createElement('a');
    link.href = url;
    link.download = `${product.slug}.${format.toLowerCase()}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to BAA Platform</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => void loadOverview()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#1E273B] hover:border-slate-500 text-xs text-slate-300 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Exchange</span>
              </button>
              <button
                onClick={() => onNavigate('gdix-command')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FFD700]/15 border border-[#FFD700]/40 hover:bg-[#FFD700]/25 text-xs font-semibold text-[#FFD700] cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isAdmin ? 'Open G-DIX Owner Command' : 'Owner Economic Command'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#38BDF8]">
              {GDIX_TAGLINE}
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-white">
              {GDIX_TITLE}
            </h1>
            <p className="text-sm text-slate-300 max-w-4xl">
              Autonomous authorized data, African market intelligence (AMIN), enterprise research commissions, and
              rights-verified AI training corpora powered by BAA. Strictly non-PII, provenance-hashed, and compliant
              with the Data Rights Registry.
            </p>
          </div>

          {/* Exchange Live Inventory Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#1E273B]">
            <div className="bg-[#07090F] border border-[#1E273B] rounded-lg px-4 py-3">
              <div className="text-[11px] font-mono text-slate-400">Verified Data Assets</div>
              <div className="text-xl font-bold text-white tabular-nums mt-0.5">
                {data?.verifiedAssetsCount ?? 0}
                <span className="text-xs font-normal text-slate-500"> / {data?.totalAssetsCount ?? 0}</span>
              </div>
            </div>
            <div className="bg-[#07090F] border border-[#1E273B] rounded-lg px-4 py-3">
              <div className="text-[11px] font-mono text-slate-400">Commercial Products</div>
              <div className="text-xl font-bold text-[#FFD700] tabular-nums mt-0.5">
                {products.length}
              </div>
            </div>
            <div className="bg-[#07090F] border border-[#1E273B] rounded-lg px-4 py-3">
              <div className="text-[11px] font-mono text-slate-400">Subscription Feeds</div>
              <div className="text-xl font-bold text-[#38BDF8] tabular-nums mt-0.5">
                {data?.subscriptionPlans.length ?? 0}
              </div>
            </div>
            <div className="bg-[#07090F] border border-[#1E273B] rounded-lg px-4 py-3">
              <div className="text-[11px] font-mono text-slate-400">Buyer-Hunting Legions</div>
              <div className="text-xl font-bold text-emerald-400 tabular-nums mt-0.5">
                {data?.buyerLegionsCount ?? 4}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#1E273B] pb-3">
          {[
            { id: 'enterprise_research', label: 'Enterprise Research Marketplace', icon: Layers },
            { id: 'amin_africa', label: 'AMIN · Africa Market Intelligence', icon: Globe2 },
            { id: 'ai_training', label: 'AI Training Data Marketplace', icon: Cpu },
            { id: 'subscriptions', label: 'Intelligence Subscriptions', icon: Database },
            { id: 'custom_commission', label: 'Custom Research Desk', icon: Sparkles },
            { id: 'enterprise_api', label: 'Enterprise Data API', icon: Code2 }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ExchangeTab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-[#FFD700] text-black font-semibold'
                    : 'bg-[#0E131F] border border-[#1E273B] text-slate-300 hover:text-white hover:border-slate-500'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-700/60 rounded-xl px-4 py-3 text-xs text-red-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* TAB 1-3: PRODUCT CATALOGS (ENTERPRISE RESEARCH, AMIN, AI TRAINING) */}
        {(activeTab === 'enterprise_research' || activeTab === 'amin_africa' || activeTab === 'ai_training') && (
          <div className="space-y-6">
            {activeTab === 'amin_africa' && (
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                  AMIN — AFRICA MARKET INTELLIGENCE NETWORK
                </div>
                <h2 className="text-lg font-bold text-white">
                  Pan-African Country, Industry &amp; Trade Corridor Intelligence
                </h2>
                <p className="text-xs text-slate-300">
                  Verified BAA datasets covering African AI ecosystems, regional digital infrastructure, energy corridors,
                  and workforce capability matrices. Every deliverable explicitly separates verified institutional facts from
                  projections or market estimates.
                </p>
              </div>
            )}

            {activeTab === 'ai_training' && (
              <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                  AUTHORIZED AI TRAINING DATA LICENSING MARKETPLACE
                </div>
                <h2 className="text-lg font-bold text-white">
                  Documented Synthetic, Evaluation &amp; Multilingual Corpora
                </h2>
                <p className="text-xs text-slate-300">
                  Only corpora carrying explicit <span className="font-mono text-white">modelTrainingPermitted</span>{' '}
                  rights from the G-DIX Provenance Registry appear here. Private user data, personal student accounts,
                  and unconsented records are strictly blocked by the Privacy Firewall.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {product.category} · {product.productType.replace(/_/g, ' ')}
                        </div>
                        <h3 className="text-base font-bold text-white mt-0.5">{product.title}</h3>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-lg font-bold text-[#FFD700] tabular-nums">
                          ${product.priceUsd.toLocaleString()}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                          ₦{product.priceNgn.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{product.summary}</p>

                    <div className="text-[11px] text-slate-400 space-y-1 bg-[#07090F] border border-[#1E273B] rounded-lg p-3">
                      <div>
                        <span className="text-slate-500">Licence:</span>{' '}
                        <span className="text-slate-200">{product.inheritedLicence}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Valuation Scores:</span>{' '}
                        <span className="font-mono text-slate-200 tabular-nums">
                          Quality {product.valuation.qualityScore}/100 · Completeness {product.valuation.completenessScore}/100 ·
                          Demand {product.valuation.commercialDemandScore}/100
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">AI Model Training:</span>{' '}
                        <span className={product.modelTrainingPermitted ? 'text-emerald-400' : 'text-amber-300'}>
                          {product.modelTrainingPermitted ? 'Permitted under licence' : 'Research use only (no model training)'}
                        </span>
                        {' · '}
                        <span className="text-slate-500">Licences Issued:</span>{' '}
                        <span className="font-mono text-slate-200 tabular-nums">{product.licencesIssuedCount}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#1E273B]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-mono text-slate-400 mr-1">Sample Exports:</span>
                      {(['CSV', 'JSON', 'XLSX', 'PARQUET', 'PDF'] as GdixExportFormat[]).map((fmt) => (
                        <button
                          key={fmt}
                          onClick={() => downloadSampleArtifact(product, fmt)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#07090F] border border-[#1E273B] hover:border-[#38BDF8] text-[11px] font-mono text-slate-200 cursor-pointer"
                          title={`Download ${fmt} sample deliverable`}
                        >
                          <Download className="w-3 h-3 text-[#38BDF8]" />
                          <span>{fmt}</span>
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        setSelectedProduct(product);
                        setLicenceModel(product.licenseModel || 'non_exclusive_commercial');
                        setOrderResult(null);
                      }}
                      className="w-full py-2 px-4 rounded-lg bg-[#FFD700] hover:bg-[#e5c100] text-black font-semibold text-xs transition cursor-pointer"
                    >
                      Request Commercial Licence Invoice
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Inline Order Checkout Drawer */}
            {selectedProduct && (
              <div className="bg-[#0E131F] border border-[#FFD700]/40 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-mono text-[#FFD700]">COMMERCIAL LICENCE INVOICE</div>
                    <h3 className="text-base font-bold text-white">{selectedProduct.title}</h3>
                  </div>
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleOrderLicence} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Licence Model</label>
                    <select
                      value={licenceModel}
                      onChange={(e) => setLicenceModel(e.target.value as GdixLicenseModel)}
                      className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                    >
                      {(Object.keys(LICENSE_MODEL_LABELS) as GdixLicenseModel[])
                        .filter((m) => m !== 'custom_research')
                        .map((m) => (
                          <option key={m} value={m}>
                            {LICENSE_MODEL_LABELS[m]} (${getPriceForModel(selectedProduct, m).toLocaleString()})
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Organization Name</label>
                    <input
                      type="text"
                      required
                      value={orderOrg}
                      onChange={(e) => setOrderOrg(e.target.value)}
                      placeholder="e.g. Pan-African Capital Ltd"
                      className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Work Email</label>
                    <input
                      type="email"
                      required
                      value={orderEmail}
                      onChange={(e) => setOrderEmail(e.target.value)}
                      placeholder="procurement@company.com"
                      className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={orderBusy}
                      className="w-full py-2 px-4 rounded-lg bg-[#FFD700] hover:bg-[#e5c100] disabled:opacity-50 text-black font-semibold text-xs cursor-pointer"
                    >
                      {orderBusy
                        ? 'Issuing Invoice...'
                        : `Issue Invoice ($${getPriceForModel(selectedProduct, licenceModel).toLocaleString()})`}
                    </button>
                  </div>
                </form>

                {orderResult && (
                  <div className="bg-emerald-950/40 border border-emerald-700/50 rounded-lg p-3 text-xs text-emerald-200 space-y-1">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>
                        Invoice {orderResult.invoice.invoiceNumber} created · Stage:{' '}
                        {orderResult.invoice.revenueStage.toUpperCase()}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-300 tabular-nums">
                      Subtotal ${orderResult.invoice.subtotalUsd} · VAT ${orderResult.invoice.taxUsd} · Total $
                      {orderResult.invoice.totalUsd} (₦{orderResult.invoice.totalNgn.toLocaleString()}) · SHA-256:{' '}
                      {orderResult.invoice.licenceReceiptSha256.slice(0, 18)}...
                    </div>
                    <div className="text-[11px] text-slate-300">{orderResult.message}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SUBSCRIPTION EXCHANGE */}
        {activeTab === 'subscriptions' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(data?.subscriptionPlans || []).map((plan) => (
                <div
                  key={plan.id}
                  className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#38BDF8] uppercase">{plan.cadence} feed</span>
                      <span className="text-slate-400 tabular-nums">
                        {plan.monthlyApiCallQuota.toLocaleString()} API calls/mo
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white">{plan.name}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{plan.description}</p>
                  </div>
                  <div className="space-y-3 pt-3 border-t border-[#1E273B]">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-bold text-[#FFD700] tabular-nums">
                        ${plan.priceUsd.toLocaleString()}
                      </span>
                      <span className="text-xs font-mono text-slate-400 tabular-nums">
                        ₦{plan.priceNgn.toLocaleString()} / {plan.cadence}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedPlan(plan);
                        setSubResult(null);
                      }}
                      className="w-full py-2 rounded-lg bg-[#07090F] border border-[#FFD700]/40 hover:bg-[#FFD700] hover:text-black text-[#FFD700] font-semibold text-xs transition cursor-pointer"
                    >
                      Subscribe Organization
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {selectedPlan && (
              <div className="bg-[#0E131F] border border-[#38BDF8]/40 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-mono text-[#38BDF8]">SUBSCRIPTION PROVISIONING</div>
                    <h3 className="text-base font-bold text-white">{selectedPlan.name}</h3>
                  </div>
                  <button
                    onClick={() => setSelectedPlan(null)}
                    className="text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <form onSubmit={handleSubscribe} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={subOrg}
                    onChange={(e) => setSubOrg(e.target.value)}
                    placeholder="Organization Name"
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="email"
                    required
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    placeholder="Billing / Research Email"
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    disabled={subBusy}
                    className="py-2 px-4 rounded-lg bg-[#38BDF8] hover:bg-[#0ea5e9] text-black font-semibold text-xs cursor-pointer"
                  >
                    {subBusy ? 'Creating Subscription...' : `Start Subscription ($${selectedPlan.priceUsd})`}
                  </button>
                </form>

                {subResult && (
                  <div className="bg-emerald-950/40 border border-emerald-700/50 rounded-lg p-3 text-xs text-emerald-200 space-y-1">
                    <div className="font-semibold">
                      Subscription {subResult.subscription.id} registered · Status: {subResult.subscription.status}
                    </div>
                    <div className="font-mono text-[11px] text-slate-300 tabular-nums">
                      Invoice {subResult.invoice.invoiceNumber} · Total ${subResult.invoice.totalUsd} · API Quota{' '}
                      {subResult.subscription.apiCallsLimit.toLocaleString()} calls/month
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CUSTOM RESEARCH COMMISSION DESK */}
        {activeTab === 'custom_commission' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-4">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#FFD700]">
                  CUSTOM ENTERPRISE RESEARCH &amp; INTELLIGENCE DESK
                </div>
                <h2 className="text-lg font-bold text-white mt-0.5">Commission Bespoke Intelligence</h2>
                <p className="text-xs text-slate-300 mt-1">
                  Submit a custom research brief (for example: West African solar microgrid and data-centre readiness
                  report). BAA G-DIX assembles research legions, cites verified sources, separates verified data from
                  projections, and generates a commercial invoice.
                </p>
              </div>

              <form onSubmit={handleCommissionSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={commName}
                    onChange={(e) => setCommName(e.target.value)}
                    placeholder="Your Full Name"
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    value={commOrg}
                    onChange={(e) => setCommOrg(e.target.value)}
                    placeholder="Organization"
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    value={commEmail}
                    onChange={(e) => setCommEmail(e.target.value)}
                    placeholder="Enterprise Email"
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                  />
                  <select
                    value={commFormat}
                    onChange={(e) => setCommFormat(e.target.value as GdixExportFormat)}
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                  >
                    {(['PDF', 'CSV', 'JSON', 'XLSX', 'PARQUET'] as GdixExportFormat[]).map((f) => (
                      <option key={f} value={f}>
                        Deliverable Format: {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={commCountries}
                    onChange={(e) => setCommCountries(e.target.value)}
                    placeholder="Target Countries (comma separated)"
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={commSectors}
                    onChange={(e) => setCommSectors(e.target.value)}
                    placeholder="Target Sectors (comma separated)"
                    className="bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
                <textarea
                  required
                  rows={4}
                  value={commPrompt}
                  onChange={(e) => setCommPrompt(e.target.value)}
                  placeholder="Describe your research question, target regions, regulatory factors, and required deliverables..."
                  className="w-full bg-[#07090F] border border-[#1E273B] rounded-lg px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  disabled={commBusy}
                  className="w-full py-2.5 rounded-lg bg-[#FFD700] hover:bg-[#e5c100] disabled:opacity-50 text-black font-semibold text-xs cursor-pointer"
                >
                  {commBusy ? 'Scoping Research & Assembling Legions...' : 'Submit Custom Research Commission'}
                </button>
              </form>
            </div>

            <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-5 space-y-4">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
                SCOPING OUTPUT &amp; METHODOLOGY
              </div>
              {commResult ? (
                <div className="space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#1E273B]">
                    <span className="font-bold text-white">Commission {commResult.commission.id}</span>
                    <span className="font-mono text-[#FFD700] tabular-nums">
                      Quote: ${commResult.commission.quotedUsd.toLocaleString()} (₦
                      {commResult.commission.quotedNgn.toLocaleString()})
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    Legions Assembled: {commResult.commission.assembledLegions.join(' · ')}
                  </div>
                  <div className="bg-[#07090F] border border-[#1E273B] rounded-lg p-3 text-slate-200 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
                    {commResult.commission.findingsMarkdown}
                  </div>
                  <div className="text-[11px] text-amber-300">{commResult.commission.verifiedVsProjectionNote}</div>
                  <div className="text-[11px] text-slate-400">
                    Methodology: {commResult.commission.methodologyNote}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Limitations: {commResult.commission.limitationsNote}
                  </div>
                  {commResult.commission.sourceCitations.length > 0 && (
                    <div className="text-[11px] text-slate-400">
                      Citations: {commResult.commission.sourceCitations.join(' · ')}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-10 text-center space-y-2">
                  <BookOpen className="w-7 h-7 text-slate-500 mx-auto" />
                  <p>Submit a research commission brief to generate an itemized quote, methodology, and scoping dossier.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: ENTERPRISE DATA API */}
        {activeTab === 'enterprise_api' && (
          <div className="bg-[#0E131F] border border-[#1E273B] rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
                  ENTERPRISE DATA API v1
                </div>
                <h2 className="text-lg font-bold text-white mt-0.5">
                  Authenticated Tenant Delivery &amp; Metering Endpoints
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono">
                <ShieldCheck className="w-4 h-4" />
                <span>SHA-256 Key Auth · AEGIS NEXUS Guarded</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-[#07090F] border border-[#1E273B] rounded-lg p-4 space-y-2">
                <div className="font-mono text-[#FFD700]">GET /api/gdix/enterprise/v1/products</div>
                <p className="text-slate-300">
                  Returns commercial data products authorized for the tenant&apos;s API key scope and remaining monthly
                  quota.
                </p>
              </div>
              <div className="bg-[#07090F] border border-[#1E273B] rounded-lg p-4 space-y-2">
                <div className="font-mono text-[#FFD700]">
                  GET /api/gdix/enterprise/v1/products/:id/data?format=JSON
                </div>
                <p className="text-slate-300">
                  Delivers full commercial dataset exports in JSON, CSV, XLSX, PARQUET, or PDF subject to tenant
                  isolation and rights checks.
                </p>
              </div>
              <div className="bg-[#07090F] border border-[#1E273B] rounded-lg p-4 space-y-2">
                <div className="font-mono text-[#FFD700]">GET /api/gdix/enterprise/v1/usage</div>
                <p className="text-slate-300">
                  Inspects active quota consumption, per-minute rate limit, key expiry timestamp, and licensed product
                  scope.
                </p>
              </div>
            </div>

            <div className="bg-[#07090F] border border-[#1E273B] rounded-lg p-4 font-mono text-xs text-slate-300 space-y-1.5">
              <div className="text-slate-500"># Example Enterprise API Request</div>
              <div>
                curl -H &quot;x-gdix-api-key: gdix_live_YOUR_TENANT_KEY&quot; \
                https://your-baa-host/api/gdix/enterprise/v1/products
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <KeyRound className="w-4 h-4 text-[#FFD700]" />
              <span>Enterprise API keys are issued exclusively from the Owner Global Data Economic Command Centre.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
