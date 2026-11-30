import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  Bot,
  Building2,
  CheckCircle2,
  Coins,
  Compass,
  Cpu,
  Database,
  Globe2,
  Layers,
  Lock,
  Pause,
  Play,
  Plus,
  Recycle,
  RefreshCw,
  Server,
  Shield,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  TrendingUp,
  Zap
} from 'lucide-react';
import {
  ExchangeListing,
  INITIAL_ASSETMINT_INVENTORY,
  INITIAL_EXCHANGE_LISTINGS,
  NINETEEN_AGENT_COLONIES,
  TWENTY_THREE_COMMAND_VIEWS,
  UADC_BRAND_PHILOSOPHY
} from '../../data/uadcCommandData';
import {
  ProvisionedUadcCenter,
  UadcBuilderSection,
  UadcGlobalNeedsSection
} from './UadcBuilderAndNeeds';

export type UadcSuiteTab = 'overview' | 'builder' | 'needs' | 'exchange' | 'colonies' | 'governance';

interface UadcCommandSuiteProps {
  onNavigateExternalTab?: (tab: 'udwn' | 'uaaig' | 'ce-colony') => void;
  onNavigatePage?: (page: string) => void;
}

export const UadcCommandSuite: React.FC<UadcCommandSuiteProps> = ({
  onNavigateExternalTab,
  onNavigatePage
}) => {
  const [suiteTab, setSuiteTab] = useState<UadcSuiteTab>('overview');

  // Owned Data Centers State (Seeded with 1 starter sandbox portal)
  const [ownedCenters, setOwnedCenters] = useState<ProvisionedUadcCenter[]>([
    {
      id: 'uadc-starter-1',
      brandName: 'ABAU Sovereign Campus Pod',
      category: 'institutional',
      vcpu: 512,
      gpus: 32,
      ramGb: 2048,
      storageTb: 120,
      bandwidthGbps: 100,
      renewableMix: { solar: 40, hydro: 50, wind: 10 },
      subPackages: ['Campus Learning Twin Grid', 'Academic Credential EVM Registry'],
      monthlyEstimateUsd: 2490,
      createdAt: 'Genesis Baseline',
      status: 'Active Sandbox Portal'
    }
  ]);

  // AssetMINT State
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>(['am-1', 'am-2']);
  const [mintTitle, setMintTitle] = useState('African Speech + Hydro GPU Inference Bundle');
  const [mintConfirmedLicense, setMintConfirmedLicense] = useState(false);

  // Global Compute & Solution Exchange State
  const [exchangeListings, setExchangeListings] = useState<ExchangeListing[]>(
    INITIAL_EXCHANGE_LISTINGS
  );
  const [exchangeCategory, setExchangeCategory] = useState<string>('ALL');
  const [rfpMessage, setRfpMessage] = useState<string | null>(null);

  // 19 Agent Colonies State
  const [selectedColonyId, setSelectedColonyId] = useState<string>(NINETEEN_AGENT_COLONIES[0].id);
  const [colonyActiveMap, setColonyActiveMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    NINETEEN_AGENT_COLONIES.forEach((c) => {
      initial[c.id] = c.defaultActive;
    });
    return initial;
  });

  // Device Owner Explicit Consent & Enzymic Controls
  const [deviceConsentGranted, setDeviceConsentGranted] = useState(true);
  const [maxCpuCapPercent, setMaxCpuCapPercent] = useState(35);
  const [idleOnlyMode, setIdleOnlyMode] = useState(true);
  const [selfHealStatus, setSelfHealStatus] = useState<'Nominal' | 'Recovering' | 'Recovered'>('Nominal');
  const [lastHealNote, setLastHealNote] = useState('All sandbox nodes healthy • Auto-failover standby armed');

  // Renewable Routing Preference
  const [energyPolicy, setEnergyPolicy] = useState<'Hydro-First' | 'Solar-Peak' | 'Balanced-Green'>('Hydro-First');

  // Portal Tier Preview
  const [portalTier, setPortalTier] = useState<'Government' | 'Enterprise' | 'Institutional' | 'Sovereign'>('Government');

  const handleToggleAsset = (id: string) => {
    setSelectedAssetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedAssets = INITIAL_ASSETMINT_INVENTORY.filter((a) => selectedAssetIds.includes(a.id));
  const combinedMintPrice = selectedAssets.reduce((sum, item) => sum + item.monthlyUnitValueUsd, 0);

  const handleMintToExchange = () => {
    if (!mintConfirmedLicense || selectedAssets.length < 2 || !mintTitle.trim()) return;
    const newListing: ExchangeListing = {
      id: `ex-mint-${Date.now()}`,
      title: mintTitle.trim(),
      provider: 'AssetMINT User Foundry',
      category: 'AI Inference',
      specs: `${selectedAssets.length} Verified Components • Provenance Checked`,
      renewableShare: '95% Clean Energy Mix',
      hourlyOrMonthlyPrice: `$${Math.round(combinedMintPrice * 0.9)} / mo`,
      region: 'Global Sandbox',
      status: 'User Minted'
    };
    setExchangeListings((prev) => [newListing, ...prev]);
    setMintConfirmedLicense(false);
    setRfpMessage(`Minted "${newListing.title}" and published cleanly to the Compute & Solution Exchange table.`);
  };

  const handleSimulateFailover = () => {
    setSelfHealStatus('Recovering');
    setLastHealNote('Simulated rack thermal warning detected -> isolating workload -> migrating state...');
    setTimeout(() => {
      setSelfHealStatus('Recovered');
      setLastHealNote('Workload migrated cleanly to standby Hydro Pool in 0.8s (simulated resilience test).');
    }, 900);
  };

  const activeColony =
    NINETEEN_AGENT_COLONIES.find((c) => c.id === selectedColonyId) || NINETEEN_AGENT_COLONIES[0];

  const filteredExchange =
    exchangeCategory === 'ALL'
      ? exchangeListings
      : exchangeListings.filter((item) => item.category === exchangeCategory);

  const handleViewJump = (tabTarget: string) => {
    if (tabTarget.startsWith('external:')) {
      const ext = tabTarget.replace('external:', '') as 'udwn' | 'uaaig' | 'ce-colony';
      onNavigateExternalTab?.(ext);
      return;
    }
    setSuiteTab(tabTarget as UadcSuiteTab);
  };

  return (
    <div className="space-y-6">
      {/* LIVE DATA CENTER PREVIEW BANNER SHOWCASE */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="relative bg-black">
          <img
            src="/assets/aistudio/autononmous_data_center_main_preview_43fb07f4.png"
            alt="BAA Autonomous Data Center Live Preview — Real-Time 4D Operations & Command Centre"
            className="w-full h-auto max-h-[540px] object-cover object-center"
            referrerPolicy="no-referrer"
          />
          <div className="bg-gradient-to-t from-zinc-950 via-zinc-950/90 to-zinc-950/75 border-t border-zinc-800 px-5 sm:px-7 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-bold">
                  LIVE COMMAND PREVIEW • 4D AUTONOMOUS ARCHITECTURE
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  DISCLOSURE: PREVIEW CONCEPTS &amp; INTERACTIVE SANDBOX METRICS
                </span>
              </div>
              <p className="text-xs sm:text-sm font-mono font-bold text-[#FFD700]">
                {UADC_BRAND_PHILOSOPHY.primary} &bull; {UADC_BRAND_PHILOSOPHY.secondary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => setSuiteTab('builder')}
                className="px-3.5 py-2 rounded-xl bg-[#00FF88] text-black text-xs font-mono font-bold hover:brightness-110 transition cursor-pointer whitespace-nowrap"
              >
                Launch 5-Tier UADC Builder
              </button>
              {onNavigatePage && (
                <>
                  <button
                    onClick={() => onNavigatePage('solution-factory')}
                    className="px-3.5 py-2 rounded-xl bg-[#00D4FF] text-black text-xs font-mono font-bold hover:brightness-110 transition cursor-pointer whitespace-nowrap"
                  >
                    Global Solution Factory
                  </button>
                  <button
                    onClick={() => onNavigatePage('datacenter')}
                    className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-[#00D4FF] text-white text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap"
                  >
                    Open Kainji Hydro Supercluster
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 6 SUITE WORKSPACE TABS */}
        <div className="px-5 sm:px-7 py-3 bg-zinc-950 border-t border-zinc-800 flex flex-wrap gap-2">
          {[
            { id: 'overview', label: '23-View Command Matrix & Readiness' },
            { id: 'builder', label: `5-Tier UADC Builder (${ownedCenters.length} Owned)` },
            { id: 'needs', label: 'Global Needs & 10-Stage Pipeline' },
            { id: 'exchange', label: 'AssetMINT & Global Exchange' },
            { id: 'colonies', label: '19 AI Colonies, Consent & Enzymic AI' },
            { id: 'governance', label: 'Portals, Ledger & EVM Security' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSuiteTab(tab.id as UadcSuiteTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap ${
                suiteTab === tab.id
                  ? 'bg-[#FFD700] text-black'
                  : 'bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: OVERVIEW + 23 COMMAND VIEWS + DEPLOYMENT READINESS */}
      {suiteTab === 'overview' && (
        <div className="space-y-6">
          {/* Philosophy Banner Card */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-8 space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#00FF88] font-bold">
                Permanent Brand Statement &amp; Operational Integrity Standard
              </span>
              <h3 className="text-xl sm:text-2xl font-heading font-black text-white">
                {UADC_BRAND_PHILOSOPHY.statement}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                {UADC_BRAND_PHILOSOPHY.mission} Interactive calculators, blueprints, and local sandbox portals below clearly separate <strong className="text-zinc-200">demonstration estimates</strong> from <strong className="text-emerald-400">verified user-provisioned records</strong>, enforcing device-owner consent and human sign-off on every contract or expenditure gate.
              </p>
            </div>
            <div className="lg:col-span-4 grid grid-cols-2 gap-3 tabular-nums">
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 block">Agent Colonies</span>
                <span className="text-xl font-mono font-black text-[#00FF88]">19</span>
                <span className="text-[10px] font-mono text-zinc-500 block">Bounded Permissions</span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 block">Ownership Tiers</span>
                <span className="text-xl font-mono font-black text-[#FFD700]">5</span>
                <span className="text-[10px] font-mono text-zinc-500 block">Personal to Sovereign</span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 block">Global Regions</span>
                <span className="text-xl font-mono font-black text-[#00D4FF]">7</span>
                <span className="text-[10px] font-mono text-zinc-500 block">10-Stage Solution Grid</span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 block">Owned Portals</span>
                <span className="text-xl font-mono font-black text-white">{ownedCenters.length}</span>
                <span className="text-[10px] font-mono text-emerald-400 block">Interactive Sandbox</span>
              </div>
            </div>
          </div>

          {/* 23 Command Centre Views Directory */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
              <div>
                <h4 className="text-base font-heading font-black text-white">
                  23-Module Autonomous Command Centre Directory
                </h4>
                <p className="text-xs text-zinc-400">
                  Click any command module below to jump straight into its interactive workspace.
                </p>
              </div>
              <span className="text-[11px] font-mono text-emerald-400">
                23/23 Modules Linked
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {TWENTY_THREE_COMMAND_VIEWS.map((view) => (
                <button
                  key={view.num}
                  onClick={() => handleViewJump(view.tab)}
                  className="text-left px-3 py-2.5 rounded-xl bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800 hover:border-[#00FF88]/60 transition flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-mono font-bold text-[#FFD700] tabular-nums shrink-0">
                      #{view.num.toString().padStart(2, '0')}
                    </span>
                    <span className="text-xs font-semibold text-zinc-200 truncate">
                      {view.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 shrink-0">&rarr;</span>
                </button>
              ))}
            </div>
          </div>

          {/* Deployment Readiness & Error-Free Guarantee Panel */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <h4 className="text-base font-heading font-black text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Deployment Readiness, Telemetry Honesty &amp; Governance Verification</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
                <span className="font-mono font-bold text-emerald-400">✓ Explicit Telemetry Labeling</span>
                <p className="text-zinc-400 leading-relaxed">
                  All preview benchmarks are clearly labeled as demonstration models; only user-created UADC portals and minted Exchange items appear as active sandbox records.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
                <span className="font-mono font-bold text-cyan-400">✓ Consent &amp; Human Sign-Off Gates</span>
                <p className="text-zinc-400 leading-relaxed">
                  Device owners can adjust CPU limits or withdraw anytime; builders, AssetMINT bundles, and client proposals require explicit user checkbox approval.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
                <span className="font-mono font-bold text-[#FFD700]">✓ Unified BAA Ecosystem Routing</span>
                <p className="text-zinc-400 leading-relaxed">
                  Integrated alongside UDWN, UAAIG Passport, CE Colony V12, BaaCoin EVM Wallet, and Kainji Hydro Data Center without disrupting existing workflows.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 5-TIER BUILDER */}
      {suiteTab === 'builder' && (
        <UadcBuilderSection
          ownedCenters={ownedCenters}
          onProvisionCenter={(center) => setOwnedCenters((prev) => [center, ...prev])}
        />
      )}

      {/* TAB 3: GLOBAL NEEDS & 10-STAGE SOLUTION ENGINE */}
      {suiteTab === 'needs' && <UadcGlobalNeedsSection />}

      {/* TAB 4: ASSETMINT & GLOBAL COMPUTE EXCHANGE */}
      {suiteTab === 'exchange' && (
        <div className="space-y-6">
          {/* UADC AssetMINT Foundry */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FFD700]">
                  Module 7 • UADC AssetMINT (REBUILD. MIX. MINT. FLIP. MULTIPLY.)
                </span>
                <h3 className="text-xl font-heading font-black text-white mt-1">
                  Verify Provenance, Combine Authorized Assets &amp; Mint Commercial Services
                </h3>
              </div>
              <span className="text-xs font-mono text-emerald-400 tabular-nums">
                Selected Components: {selectedAssets.length} (&asymp; ${combinedMintPrice}/mo value)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {INITIAL_ASSETMINT_INVENTORY.map((asset) => {
                const checked = selectedAssetIds.includes(asset.id);
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => handleToggleAsset(asset.id)}
                    className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                      checked
                        ? 'bg-[#FFD700]/10 border-[#FFD700]'
                        : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-cyan-300 font-bold uppercase">{asset.type}</span>
                      <span className="text-emerald-400">{asset.license}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1.5">{asset.name}</h4>
                    <p className="text-[11px] text-zinc-400 mt-1">Origin: {asset.provenance}</p>
                    <div className="flex items-center justify-between text-xs font-mono mt-3 tabular-nums">
                      <span className="text-zinc-400">{asset.energyProfile}</span>
                      <span className="text-[#FFD700] font-bold">${asset.monthlyUnitValueUsd}/mo</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-5">
                <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                  New Commercial Bundle Name
                </label>
                <input
                  type="text"
                  value={mintTitle}
                  onChange={(e) => setMintTitle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#FFD700] rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div className="lg:col-span-4">
                <label className="flex items-start gap-2 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mintConfirmedLicense}
                    onChange={(e) => setMintConfirmedLicense(e.target.checked)}
                    className="mt-0.5 accent-[#FFD700]"
                  />
                  <span>
                    Confirm license compatibility &amp; ownership provenance for {selectedAssets.length} selected assets.
                  </span>
                </label>
              </div>
              <div className="lg:col-span-3">
                <button
                  type="button"
                  disabled={!mintConfirmedLicense || selectedAssets.length < 2 || !mintTitle.trim()}
                  onClick={handleMintToExchange}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-mono font-bold uppercase transition ${
                    mintConfirmedLicense && selectedAssets.length >= 2 && mintTitle.trim()
                      ? 'bg-[#FFD700] text-black hover:brightness-110 cursor-pointer'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  Mint &amp; List on Exchange
                </button>
              </div>
            </div>

            {rfpMessage && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs font-mono text-emerald-300">
                {rfpMessage}
              </div>
            )}
          </div>

          {/* Global Compute & Solution Exchange */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00FF88]">
                  Module 8 • UADC Global Compute &amp; Solution Exchange
                </span>
                <h3 className="text-lg font-heading font-black text-white mt-0.5">
                  Transparent Compute, Inference &amp; Packaged AI Marketplace
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['ALL', 'GPU Compute', 'AI Inference', 'Renewable Edge Pods', 'Micro-API Solutions'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setExchangeCategory(cat)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold transition cursor-pointer ${
                      exchangeCategory === cat
                        ? 'bg-[#00FF88] text-black'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-[11px] font-mono text-zinc-400 uppercase">
                    <th className="py-2.5 pr-4">Listing / Solution</th>
                    <th className="py-2.5 pr-4">Provider</th>
                    <th className="py-2.5 pr-4">Specifications</th>
                    <th className="py-2.5 pr-4">Energy</th>
                    <th className="py-2.5 pr-4">Pricing</th>
                    <th className="py-2.5">Status &amp; Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {filteredExchange.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-900/40">
                      <td className="py-3 pr-4">
                        <div className="font-bold text-white">{item.title}</div>
                        <div className="text-[10px] font-mono text-zinc-500">{item.category} · {item.region}</div>
                      </td>
                      <td className="py-3 pr-4 text-zinc-300">{item.provider}</td>
                      <td className="py-3 pr-4 font-mono text-[11px] text-zinc-300">{item.specs}</td>
                      <td className="py-3 pr-4 font-mono text-[11px] text-emerald-400">{item.renewableShare}</td>
                      <td className="py-3 pr-4 font-mono font-bold text-[#FFD700] tabular-nums whitespace-nowrap">
                        {item.hourlyOrMonthlyPrice}
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setRfpMessage(
                              `Draft SLA inquiry created for "${item.title}" (${item.provider}). Pending human buyer approval before escrow lock.`
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-[#00FF88] text-[11px] font-mono text-white cursor-pointer whitespace-nowrap"
                        >
                          Prepare RFP Draft
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: 19 AGENT COLONIES + CONSENT + ENZYMIC HEALING + RENEWABLE ROUTING */}
      {suiteTab === 'colonies' && (
        <div className="space-y-6">
          {/* Device Consent, Enzymic Healing & Energy Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Consent Control */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-[#00FF88] uppercase">
                  Device-Owner Consent Gate
                </span>
                <button
                  type="button"
                  onClick={() => setDeviceConsentGranted(!deviceConsentGranted)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer ${
                    deviceConsentGranted
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-red-500/20 text-red-400 border border-red-500/40'
                  }`}
                >
                  {deviceConsentGranted ? 'CONSENT ACTIVE' : 'WITHDRAWN'}
                </button>
              </div>
              <p className="text-xs text-zinc-400">
                Explicit device-owner authorization controls CPU limit and idle-only rules. You can pause or withdraw anytime.
              </p>
              <div className="space-y-2 pt-1">
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-zinc-400">Max CPU Allocation:</span>
                  <span className="text-white font-bold tabular-nums">{maxCpuCapPercent}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={70}
                  value={maxCpuCapPercent}
                  onChange={(e) => setMaxCpuCapPercent(Number(e.target.value))}
                  disabled={!deviceConsentGranted}
                  className="w-full accent-[#00FF88]"
                />
                <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={idleOnlyMode}
                    onChange={(e) => setIdleOnlyMode(e.target.checked)}
                    className="accent-[#00FF88]"
                  />
                  <span>Run workloads only while charging / idle</span>
                </label>
              </div>
            </div>

            {/* Enzymic Self-Healing Monitor */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-cyan-400 uppercase">
                  Enzymic Self-Healing AI
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-emerald-300">
                  {selfHealStatus.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-zinc-300 min-h-[38px]">{lastHealNote}</p>
              <button
                type="button"
                onClick={handleSimulateFailover}
                className="w-full py-2 px-3 rounded-xl bg-zinc-900 border border-cyan-500/40 hover:border-cyan-400 text-xs font-mono font-bold text-cyan-300 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${selfHealStatus === 'Recovering' ? 'animate-spin' : ''}`} />
                <span>Simulate Fault Detection &amp; Recovery</span>
              </button>
            </div>

            {/* Renewable Energy Scheduler */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-[#FFD700] uppercase">
                  Renewable Workload Router
                </span>
                <Sun className="w-4 h-4 text-[#FFD700]" />
              </div>
              <p className="text-xs text-zinc-400">
                Prioritize solar, hydro, and wind generation windows for non-urgent AI batch jobs.
              </p>
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(['Hydro-First', 'Solar-Peak', 'Balanced-Green'] as const).map((policy) => (
                  <button
                    key={policy}
                    type="button"
                    onClick={() => setEnergyPolicy(policy)}
                    className={`py-2 px-2 rounded-lg text-[10px] font-mono font-bold border transition cursor-pointer ${
                      energyPolicy === policy
                        ? 'bg-[#FFD700]/15 border-[#FFD700] text-[#FFD700]'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {policy}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 19 Colonies Interactive Grid + Inspector */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00FF88]">
                  Module 9 • 19 Specialized Autonomous AI Agent Colonies
                </span>
                <h3 className="text-xl font-heading font-black text-white mt-0.5">
                  Individual Colony Workspaces, Queues &amp; Permission Boundaries
                </h3>
              </div>
              <span className="text-xs font-mono text-zinc-400 tabular-nums">
                {Object.values(colonyActiveMap).filter(Boolean).length}/19 Active in Sandbox
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
                {NINETEEN_AGENT_COLONIES.map((colony) => {
                  const active = colonyActiveMap[colony.id];
                  const selected = colony.id === activeColony.id;
                  return (
                    <button
                      key={colony.id}
                      type="button"
                      onClick={() => setSelectedColonyId(colony.id)}
                      className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                        selected
                          ? 'bg-zinc-900 border-[#00FF88]'
                          : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-white truncate">
                          {colony.name}
                        </span>
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.5 rounded uppercase shrink-0 ${
                            active
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {active ? 'ACTIVE' : 'GATED'}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400 block mt-1">
                        {colony.domain}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Colony Workspace Detail */}
              <div className="lg:col-span-5 bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                    <div>
                      <span className="text-[10px] font-mono text-[#00D4FF] uppercase">
                        {activeColony.domain}
                      </span>
                      <h4 className="text-lg font-heading font-black text-white">
                        {activeColony.name}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setColonyActiveMap((prev) => ({
                          ...prev,
                          [activeColony.id]: !prev[activeColony.id]
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer ${
                        colonyActiveMap[activeColony.id]
                          ? 'bg-zinc-800 text-amber-300 hover:bg-zinc-700'
                          : 'bg-[#00FF88] text-black'
                      }`}
                    >
                      {colonyActiveMap[activeColony.id] ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>Pause Colony</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>Enable Colony</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono text-zinc-400 uppercase block">
                      Mandate
                    </span>
                    <p className="text-xs text-zinc-200 mt-0.5 leading-relaxed">
                      {activeColony.mission}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
                    <span className="text-[10px] font-mono text-[#FFD700] uppercase block">
                      Permission Boundary
                    </span>
                    <p className="text-xs text-zinc-300">{activeColony.permissionBoundary}</p>
                  </div>

                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase block">
                      Current Queue Item &amp; Sandbox Audit Log
                    </span>
                    <p className="text-xs font-semibold text-white">{activeColony.sampleTask}</p>
                    <p className="text-[11px] font-mono text-emerald-400 mt-1">
                      &gt; {activeColony.sampleLog}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: SOVEREIGN PORTALS, ACCOUNTING LEDGER & EVM SECURITY */}
      {suiteTab === 'governance' && (
        <div className="space-y-6">
          {/* Dedicated Portals Switcher */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FFD700]">
                  Module 13 • Multi-Stakeholder Institutional &amp; Sovereign Portals
                </span>
                <h3 className="text-xl font-heading font-black text-white mt-0.5">
                  Role-Isolated Operations Across Government, Enterprise, Universities &amp; Sovereign Blocs
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['Government', 'Enterprise', 'Institutional', 'Sovereign'] as const).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setPortalTier(tier)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                      portalTier === tier
                        ? 'bg-[#FFD700] text-black'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                <span className="font-mono font-bold text-[#00FF88] uppercase">
                  {portalTier} Portal Controls
                </span>
                <p className="text-zinc-300 leading-relaxed">
                  {portalTier === 'Government' &&
                    'Dedicated civic compute isolation, regional ministry RBAC, automated regulatory audit trails, and zero unapproved external egress.'}
                  {portalTier === 'Enterprise' &&
                    'Commercial SLA dashboards, automated invoice generation, API rate governance, and multi-region failover routing.'}
                  {portalTier === 'Institutional' &&
                    'Academic lab quota allocation, BAA/ABAU student compute fellowships, research dataset provenance, and ethics audit logs.'}
                  {portalTier === 'Sovereign' &&
                    'Cross-border sovereign data shields, multi-signature treasury governance, and continental Kainji + Sahara green supercluster orchestration.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2 tabular-nums">
                <span className="font-mono font-bold text-[#FFD700] uppercase">
                  Transparent Accounting Separation (Demo Model)
                </span>
                <div className="space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Sample Cluster Gross Rate:</span>
                    <span className="text-white font-bold">$2,490.00 / mo</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Est. Hydro/Solar OpEx:</span>
                    <span className="text-amber-300">-$622.50 (25%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Contributor Node Split (70% Net):</span>
                    <span className="text-[#00FF88]">-$1,307.25</span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-800 pt-1">
                    <span className="text-zinc-300 font-bold">Protocol Treasury Margin:</span>
                    <span className="text-[#FFD700] font-bold">$560.25</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                <span className="font-mono font-bold text-cyan-400 uppercase">
                  BaaCoin &amp; EVM Security Boundaries
                </span>
                <p className="text-zinc-300 leading-relaxed">
                  EVM ledger tracks compute credits, contributor micro-rewards, and certification hashes cleanly without exposing private keys in client code. All external payouts enforce admin/audit verification.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
