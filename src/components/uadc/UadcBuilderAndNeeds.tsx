import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  FileText,
  Globe2,
  Layers,
  Lock,
  Plus,
  Server,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Zap
} from 'lucide-react';
import {
  GLOBAL_REGIONAL_NEEDS,
  TEN_STAGE_SOLUTION_PIPELINE,
  UADC_OWNERSHIP_CATEGORIES,
  UadcOwnershipCategoryId
} from '../../data/uadcCommandData';

export interface ProvisionedUadcCenter {
  id: string;
  brandName: string;
  category: UadcOwnershipCategoryId;
  vcpu: number;
  gpus: number;
  ramGb: number;
  storageTb: number;
  bandwidthGbps: number;
  renewableMix: { solar: number; hydro: number; wind: number };
  subPackages: string[];
  monthlyEstimateUsd: number;
  createdAt: string;
  status: 'Active Sandbox Portal';
}

interface UadcBuilderSectionProps {
  ownedCenters: ProvisionedUadcCenter[];
  onProvisionCenter: (center: ProvisionedUadcCenter) => void;
}

export const UadcBuilderSection: React.FC<UadcBuilderSectionProps> = ({
  ownedCenters,
  onProvisionCenter
}) => {
  const [selectedCatId, setSelectedCatId] = useState<UadcOwnershipCategoryId>('business');
  const activeCategory =
    UADC_OWNERSHIP_CATEGORIES.find((c) => c.id === selectedCatId) || UADC_OWNERSHIP_CATEGORIES[1];

  const [brandName, setBrandName] = useState('Lagos Sovereign AI Hub');
  const [gpuScaleMultiplier, setGpuScaleMultiplier] = useState(1);
  const [solarShare, setSolarShare] = useState(activeCategory.recommendedEnergyMix.solar);
  const [hydroShare, setHydroShare] = useState(activeCategory.recommendedEnergyMix.hydro);
  const [selectedSubPackages, setSelectedSubPackages] = useState<string[]>(activeCategory.subPackages);
  const [humanApproved, setHumanApproved] = useState(false);
  const [activePortalId, setActivePortalId] = useState<string | null>(
    ownedCenters[0]?.id ?? null
  );

  const handleSelectCategory = (id: UadcOwnershipCategoryId) => {
    const cat = UADC_OWNERSHIP_CATEGORIES.find((c) => c.id === id);
    if (!cat) return;
    setSelectedCatId(id);
    setGpuScaleMultiplier(1);
    setSolarShare(cat.recommendedEnergyMix.solar);
    setHydroShare(cat.recommendedEnergyMix.hydro);
    setSelectedSubPackages(cat.subPackages);
    setHumanApproved(false);
  };

  const windShare = Math.max(0, 100 - solarShare - hydroShare);
  const calcVcpu = activeCategory.defaultVcpu * gpuScaleMultiplier;
  const calcGpus = activeCategory.defaultGpuCount * gpuScaleMultiplier;
  const calcRam = activeCategory.defaultRamGb * gpuScaleMultiplier;
  const calcStorage = activeCategory.defaultStorageTb * gpuScaleMultiplier;
  const calcBandwidth = Number((activeCategory.defaultBandwidthGbps * gpuScaleMultiplier).toFixed(1));
  const calcMonthlyUsd = Math.round(
    activeCategory.baseMonthlyUsd * gpuScaleMultiplier + selectedSubPackages.length * 45
  );

  const toggleSubPackage = (pkg: string) => {
    setSelectedSubPackages((prev) =>
      prev.includes(pkg) ? prev.filter((item) => item !== pkg) : [...prev, pkg]
    );
  };

  const handleBuildCenter = () => {
    if (!humanApproved || !brandName.trim()) return;
    const newCenter: ProvisionedUadcCenter = {
      id: `uadc-${Date.now()}`,
      brandName: brandName.trim(),
      category: selectedCatId,
      vcpu: calcVcpu,
      gpus: calcGpus,
      ramGb: calcRam,
      storageTb: calcStorage,
      bandwidthGbps: calcBandwidth,
      renewableMix: { solar: solarShare, hydro: hydroShare, wind: windShare },
      subPackages: selectedSubPackages,
      monthlyEstimateUsd: calcMonthlyUsd,
      createdAt: new Date().toLocaleTimeString(),
      status: 'Active Sandbox Portal'
    };
    onProvisionCenter(newCenter);
    setActivePortalId(newCenter.id);
    setHumanApproved(false);
  };

  const activePortal = ownedCenters.find((c) => c.id === activePortalId) || ownedCenters[0];

  return (
    <div className="space-y-6">
      {/* 5 Ownership Category Selector */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00FF88]">
              Module 2 • Universal Autonomous Data Center Builder
            </span>
            <h3 className="text-xl font-heading font-black text-white mt-1">
              Design, Size &amp; Provision a Branded Autonomous Data Center
            </h3>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400">
            5 Ownership Tiers • Human-Gated Deployment
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {UADC_OWNERSHIP_CATEGORIES.map((cat) => {
            const isSelected = cat.id === selectedCatId;
            return (
              <button
                key={cat.id}
                onClick={() => handleSelectCategory(cat.id)}
                className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#00FF88]/10 border-[#00FF88] text-white'
                    : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-[#FFD700]">
                    {cat.name}
                  </span>
                  {cat.id === 'personal' ? (
                    <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  ) : (
                    <Building2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  )}
                </div>
                <p className="text-xs font-bold text-white mt-1.5 leading-snug">{cat.tagline}</p>
                <p className="text-[11px] font-mono text-zinc-400 mt-2 tabular-nums">
                  From ${cat.baseMonthlyUsd.toLocaleString()}/mo est.
                </p>
              </button>
            );
          })}
        </div>

        {/* Architect Configurator + Live Blueprint Output */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
          <div className="lg:col-span-6 space-y-4 bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-heading font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#00D4FF]" />
                <span>AI Infrastructure Architect Sizing</span>
              </h4>
              <span className="text-[10px] font-mono text-zinc-400">
                {activeCategory.governanceTier}
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                Custom Data Center Brand Name
              </label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Enter custom UADC brand name"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#00FF88] rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                <span className="text-zinc-400">Capacity Multiplier</span>
                <span className="text-[#00FF88] font-bold tabular-nums">{gpuScaleMultiplier}x Node Blueprint</span>
              </div>
              <input
                type="range"
                min={1}
                max={4}
                step={1}
                value={gpuScaleMultiplier}
                onChange={(e) => setGpuScaleMultiplier(Number(e.target.value))}
                className="w-full accent-[#00FF88]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-1">
                  <span>Solar Share</span>
                  <span className="text-amber-300 tabular-nums">{solarShare}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={80}
                  value={solarShare}
                  onChange={(e) => {
                    const nextSolar = Number(e.target.value);
                    setSolarShare(nextSolar);
                    if (nextSolar + hydroShare > 100) {
                      setHydroShare(Math.max(0, 100 - nextSolar));
                    }
                  }}
                  className="w-full accent-amber-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-1">
                  <span>Hydro Share</span>
                  <span className="text-cyan-300 tabular-nums">{hydroShare}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={Math.max(10, 100 - solarShare)}
                  value={hydroShare}
                  onChange={(e) => setHydroShare(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-mono text-zinc-400 uppercase mb-2">
                Compatible Sub-Data-Centre Packages
              </span>
              <div className="flex flex-wrap gap-2">
                {activeCategory.subPackages.map((pkg) => {
                  const enabled = selectedSubPackages.includes(pkg);
                  return (
                    <button
                      key={pkg}
                      type="button"
                      onClick={() => toggleSubPackage(pkg)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono border transition cursor-pointer ${
                        enabled
                          ? 'bg-[#00D4FF]/15 border-[#00D4FF] text-[#00D4FF]'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {enabled ? '✓ ' : '+ '}
                      {pkg}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Generated Blueprint Output & Approval Gate */}
          <div className="lg:col-span-6 space-y-4 bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#FFD700]">
                    Generated Architecture Blueprint
                  </span>
                  <h4 className="text-base font-heading font-black text-white">
                    {brandName || 'Custom UADC Node'} ({activeCategory.name})
                  </h4>
                </div>
                <span className="text-right">
                  <span className="text-[10px] font-mono text-zinc-400 block">Estimated OpEx</span>
                  <span className="text-lg font-mono font-black text-[#00FF88] tabular-nums">
                    ${calcMonthlyUsd.toLocaleString()}/mo
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <span className="text-[10px] font-mono text-zinc-400 block">vCPU Cores</span>
                  <span className="text-sm font-mono font-bold text-white tabular-nums">
                    {calcVcpu.toLocaleString()} vCPU
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <span className="text-[10px] font-mono text-zinc-400 block">GPU Accelerators</span>
                  <span className="text-sm font-mono font-bold text-[#00D4FF] tabular-nums">
                    {calcGpus}x Compute GPUs
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <span className="text-[10px] font-mono text-zinc-400 block">System RAM</span>
                  <span className="text-sm font-mono font-bold text-white tabular-nums">
                    {calcRam.toLocaleString()} GB
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <span className="text-[10px] font-mono text-zinc-400 block">NVMe Storage</span>
                  <span className="text-sm font-mono font-bold text-white tabular-nums">
                    {calcStorage.toLocaleString()} TB
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <span className="text-[10px] font-mono text-zinc-400 block">Mesh Fabric</span>
                  <span className="text-sm font-mono font-bold text-white tabular-nums">
                    {calcBandwidth} Gbps
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <span className="text-[10px] font-mono text-zinc-400 block">Energy Mix</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                    {solarShare}S / {hydroShare}H / {windShare}W
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-zinc-800">
              <label className="flex items-start gap-2.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={humanApproved}
                  onChange={(e) => setHumanApproved(e.target.checked)}
                  className="mt-0.5 accent-[#00FF88]"
                />
                <span>
                  <strong>Human Approval Gate:</strong> I confirm these estimated sizing specifications, setup fee (${activeCategory.baseSetupUsd.toLocaleString()} demo quote), and security isolation boundary before provisioning this UADC portal.
                </span>
              </label>

              <button
                type="button"
                disabled={!humanApproved || !brandName.trim()}
                onClick={handleBuildCenter}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition ${
                  humanApproved && brandName.trim()
                    ? 'bg-[#00FF88] text-black hover:brightness-110 cursor-pointer'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>Provision Branded UADC Sandbox Portal</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Owned Branded UADC Portals Switcher */}
      {ownedCenters.length > 0 && (
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-sm font-heading font-bold text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-[#FFD700]" />
              <span>Your Provisioned Autonomous Data Centers ({ownedCenters.length})</span>
            </h4>
            <span className="text-[11px] font-mono text-zinc-400">
              Independent Local Tenant Workspaces
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {ownedCenters.map((center) => (
              <button
                key={center.id}
                onClick={() => setActivePortalId(center.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition cursor-pointer ${
                  activePortal?.id === center.id
                    ? 'bg-[#FFD700]/15 border-[#FFD700] text-[#FFD700]'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white'
                }`}
              >
                {center.brandName} ({center.category.toUpperCase()})
              </button>
            ))}
          </div>

          {activePortal && (
            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
              <div>
                <span className="text-[10px] font-mono text-emerald-400 uppercase block">
                  {activePortal.status} • Created {activePortal.createdAt}
                </span>
                <h5 className="text-base font-heading font-black text-white mt-0.5">
                  {activePortal.brandName}
                </h5>
                <span className="text-[11px] font-mono text-zinc-400">
                  Packages: {activePortal.subPackages.join(' · ') || 'Base Compute Only'}
                </span>
              </div>
              <div className="text-xs font-mono space-y-1 tabular-nums">
                <div className="text-zinc-400">
                  Compute: <span className="text-white font-bold">{activePortal.gpus} GPUs · {activePortal.vcpu} vCPU</span>
                </div>
                <div className="text-zinc-400">
                  Memory/Disk: <span className="text-white font-bold">{activePortal.ramGb}GB · {activePortal.storageTb}TB</span>
                </div>
              </div>
              <div className="text-xs font-mono space-y-1 tabular-nums">
                <div className="text-zinc-400">
                  Energy Split: <span className="text-emerald-400 font-bold">{activePortal.renewableMix.solar}% Solar / {activePortal.renewableMix.hydro}% Hydro</span>
                </div>
                <div className="text-zinc-400">
                  Est. Monthly OpEx: <span className="text-[#FFD700] font-bold">${activePortal.monthlyEstimateUsd.toLocaleString()}/mo</span>
                </div>
              </div>
              <div className="flex justify-start md:justify-end">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-[11px] font-mono text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>RBAC &amp; Audit Isolated</span>
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const UadcGlobalNeedsSection: React.FC = () => {
  const regions = ['All Regions', 'Africa', 'North America', 'South America', 'Europe', 'Asia', 'Middle East', 'Oceania'] as const;
  const [selectedRegion, setSelectedRegion] = useState<string>('All Regions');
  const [selectedNeedId, setSelectedNeedId] = useState<string>(GLOBAL_REGIONAL_NEEDS[0].id);
  const [draftedProposalId, setDraftedProposalId] = useState<string | null>(null);

  const visibleNeeds =
    selectedRegion === 'All Regions'
      ? GLOBAL_REGIONAL_NEEDS
      : GLOBAL_REGIONAL_NEEDS.filter((n) => n.region === selectedRegion);

  const activeNeed =
    visibleNeeds.find((n) => n.id === selectedNeedId) || visibleNeeds[0] || GLOBAL_REGIONAL_NEEDS[0];

  return (
    <div className="space-y-6">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00D4FF]">
              Module 3 • Global Needs Discovery &amp; 10-Stage Autonomous Solution Engine
            </span>
            <h3 className="text-xl font-heading font-black text-white mt-1">
              From Regional Demand Discovery to Verified Commercial Delivery
            </h3>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-amber-300">
            Pipeline Blueprint • Human Approval Before Outreach
          </span>
        </div>

        {/* 7-Region Filter Bar */}
        <div className="flex flex-wrap gap-2">
          {regions.map((reg) => (
            <button
              key={reg}
              onClick={() => setSelectedRegion(reg)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap ${
                selectedRegion === reg
                  ? 'bg-[#00D4FF] text-black'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {reg}
            </button>
          ))}
        </div>

        {/* Regional Opportunities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleNeeds.map((need) => {
            const isSelected = activeNeed.id === need.id;
            return (
              <button
                key={need.id}
                onClick={() => setSelectedNeedId(need.id)}
                className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-900 border-[#00D4FF]'
                    : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-[#FFD700] font-bold">{need.region} • {need.prioritySector}</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[#00FF88] tabular-nums">
                    Stage {need.currentPipelineStage}/10
                  </span>
                </div>
                <p className="text-xs text-zinc-200 font-semibold mt-2">{need.discoveredProblem}</p>
                <p className="text-[11px] text-zinc-400 mt-1">Solution: {need.proposedUadcSolution}</p>
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 mt-3">
                  <span>Target: {need.targetAudience}</span>
                  <span className="text-cyan-300">{need.estimatedOpportunityBand}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 10-Stage Solution Pipeline Visualization */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono uppercase text-zinc-400">
                Active Blueprint Pipeline Tracking
              </span>
              <h4 className="text-sm font-heading font-bold text-white">
                {activeNeed.region}: {activeNeed.prioritySector}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setDraftedProposalId(activeNeed.id)}
              className="px-3.5 py-2 rounded-lg bg-[#FFD700] text-black text-xs font-mono font-bold hover:brightness-110 transition cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Prepare Human-Approved Commercial Brief</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {TEN_STAGE_SOLUTION_PIPELINE.map((item) => {
              const completed = item.stage < activeNeed.currentPipelineStage;
              const current = item.stage === activeNeed.currentPipelineStage;
              return (
                <div
                  key={item.key}
                  className={`p-2.5 rounded-lg border text-left ${
                    current
                      ? 'bg-[#00FF88]/10 border-[#00FF88]'
                      : completed
                      ? 'bg-zinc-950 border-emerald-500/40'
                      : 'bg-zinc-950/60 border-zinc-800/80 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className={current ? 'text-[#00FF88] font-bold' : completed ? 'text-emerald-400' : 'text-zinc-500'}>
                      STAGE {item.stage}
                    </span>
                    {completed && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">{item.title}</div>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">{item.desc}</p>
                </div>
              );
            })}
          </div>

          {draftedProposalId === activeNeed.id && (
            <div className="p-4 rounded-xl bg-zinc-950 border border-[#FFD700]/40 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#FFD700] uppercase">
                  Draft Commercial Proposal Ready for Executive Review (Not Sent)
                </span>
                <span className="font-mono text-[10px] text-zinc-400 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Pending Human Sign-off
                </span>
              </div>
              <p className="text-zinc-300">
                <strong>Scope:</strong> Deploy {activeNeed.recommendedPackage.toUpperCase()} UADC cluster for {activeNeed.targetAudience} addressing &ldquo;{activeNeed.discoveredProblem}&rdquo;.
              </p>
              <p className="text-zinc-400 font-mono text-[11px]">
                Recommended Next Action: Review unit economics, confirm regional legal compliance, and assign partner representative before client dispatch.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
