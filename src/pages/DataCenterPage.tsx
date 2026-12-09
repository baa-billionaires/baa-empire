import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Zap,
  Activity,
  ShieldCheck,
  Download,
  Server,
  TrendingUp,
  Globe2,
  HardDrive,
  CheckCircle,
  Clock,
  Sparkles
} from 'lucide-react';

import { UaaidcModuleSwitcher } from '../components/navigation/UaaidcModuleSwitcher';
import { GlobalNeedsMapPanel } from '../components/uadc/GlobalNeedsMapPanel';
import { CuratedLeadsDashboard } from '../components/uadc/CuratedLeadsDashboard';
import { INITIAL_SOLUTION_FACTORY_STATE } from '../data/solutionFactoryInitialState';
import {
  CuratedLead,
  GlobalNeedDiscovery,
  SolutionFactoryProject
} from '../types/solutionFactory';
import { FeatureExplainerWidget } from '../components/explainer/FeatureExplainerWidget';

interface DataCenterPageProps {
  onNavigate?: (page: string) => void;
}

export const DataCenterPage: React.FC<DataCenterPageProps> = ({ onNavigate }) => {
  const [discoveries, setDiscoveries] = useState<GlobalNeedDiscovery[]>(
    INITIAL_SOLUTION_FACTORY_STATE.discoveries
  );
  const [projects, setProjects] = useState<SolutionFactoryProject[]>(
    INITIAL_SOLUTION_FACTORY_STATE.projects
  );
  const [curatedLeads, setCuratedLeads] = useState<CuratedLead[]>(
    INITIAL_SOLUTION_FACTORY_STATE.curatedLeads
  );

  const loadFactoryDiscoveries = async () => {
    try {
      const res = await fetch('/api/solution-factory/state');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.state?.discoveries)) {
          setDiscoveries(data.state.discoveries);
        }
        if (Array.isArray(data?.state?.projects)) {
          setProjects(data.state.projects);
        }
        if (Array.isArray(data?.state?.curatedLeads)) {
          setCuratedLeads(data.state.curatedLeads);
        }
      }
    } catch {
      // keep initial baseline discoveries cleanly if backend restarts
    }
  };

  useEffect(() => {
    loadFactoryDiscoveries();
  }, []);
  const [activeRack, setActiveRack] = useState(1);
  const [computeReserved, setComputeReserved] = useState(false);
  const [reservationConfirmed, setReservationConfirmed] = useState(false);
  const [gpuOrg, setGpuOrg] = useState('');
  const [gpuScale, setGpuScale] = useState('Starter: 8x H100 SXM5 ($1,990/mo)');
  const [gpuEmail, setGpuEmail] = useState('');
  const [gpuMessage, setGpuMessage] = useState('');
  const [gpuUrgent, setGpuUrgent] = useState(false);
  const [gpuSubmitting, setGpuSubmitting] = useState(false);
  const [gpuError, setGpuError] = useState<string | null>(null);
  const [gpuLeadId, setGpuLeadId] = useState<string | null>(null);
  const [gpuLoad, setGpuLoad] = useState(87.4);
  const [livePUE, setLivePUE] = useState(1.08);

  // Live telemetry pulse
  useEffect(() => {
    const interval = setInterval(() => {
      setGpuLoad(prev => Number((85 + Math.random() * 6).toFixed(1)));
      setLivePUE(prev => Number((1.07 + Math.random() * 0.02).toFixed(2)));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleDownloadPitch = () => {
    const element = document.createElement('a');
    const file = new Blob([
      `UNIVERSAL AUTONOMOUS AI DATA CENTER - EXECUTIVE TERM SHEET 2026\n\n` +
      `Sovereign African Green Compute Infrastructure\n` +
      `Location: Kainji Hydroelectric Corridor & Sahara Solar Ring, Nigeria\n` +
      `Power: 100% Renewable Hydropower & Utility-Scale Solar\n` +
      `PUE Ratio: ${livePUE} (World-Class Green Efficiency)\n` +
      `Capacity: 2,048 x NVIDIA H100 SXM5 & B200 Liquid-Cooled Clusters\n` +
      `Projected IRR: 24.8% per annum\n` +
      `Tokenized Settlement: BaaCoin & On-Chain GPU compute leasing\n` +
      `Chancellor: Dr. Chukwuma Sterling\n` +
      `Contact: admissions@billionairesai.academy`
    ], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = "Universal_Autonomous_Data_Center_Pitch_Deck.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-10 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-zinc-800 pb-8">
        <div>
          <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase font-bold flex items-center gap-1.5 justify-center sm:justify-start">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            Universal Autonomous AI Data Center (Kainji Hydro Hub)
          </span>
          <h1 className="text-3xl sm:text-5xl font-heading font-black text-white mt-2">
            Africa's Sovereign AI Compute
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 max-w-2xl leading-relaxed">
            Ultra-low latency, self-healing H100/B200 GPU superclusters operating at <span className="text-emerald-400 font-bold">{livePUE} PUE</span> on 100% clean hydropower and desert solar arrays.
          </p>
        </div>

        {/* Executive Pitch Action & Module Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          {onNavigate && (
            <UaaidcModuleSwitcher
              currentPage="datacenter"
              onSelectModule={onNavigate}
              variant="banner"
            />
          )}
          <button
            onClick={handleDownloadPitch}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#FFD700] to-[#E5A800] text-black font-heading font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition shadow-lg shadow-[#FFD700]/20 flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Investor Pitch</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-10">
        {/* AI Explainer Intelligence Widget */}
        <FeatureExplainerWidget featureId="datacenter" compact />

        {/* LIVE DATA CENTER PREVIEW & FLAGSHIP INFRASTRUCTURE SHOWCASE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden flex flex-col justify-between">
            <img
              src="/assets/aistudio/autononmous_data_center_main_preview_43fb07f4.png"
              alt="BAA Autonomous Data Center Live Preview"
              className="w-full h-auto object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="p-4 sm:p-5 border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-emerald-400 block">
                  LIVE DATA CENTER PREVIEW &bull; 4D AUTONOMOUS OPERATIONS
                </span>
                <p className="text-xs text-zinc-300 mt-0.5">
                  DISCOVER NEEDS. BUILD SOLUTIONS. POWER THE WORLD. &bull; Preview metrics illustrate target Kainji Hydro &amp; distributed mesh architecture.
                </p>
              </div>
              {onNavigate && (
                <button
                  onClick={() => onNavigate('uadc-lab')}
                  className="px-4 py-2 rounded-xl bg-[#00FF88] text-black font-mono font-bold text-xs uppercase hover:brightness-110 transition cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Open 5-Tier UADC Builder &amp; 19 Colonies
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden flex flex-col justify-between">
            <img
              src="/assets/aistudio/autonomous_data_center_banner_main_8cbfd540.png"
              alt="Universal Autonomous Data Center (UADC) Flagship Ecosystem"
              className="w-full h-auto object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="p-4 sm:p-5 border-t border-zinc-800 space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase text-[#FFD700] block">
                BUILD ONCE. CONNECT GLOBALLY. COMPUTE INTELLIGENTLY.
              </span>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Launch Personal, Business, Institutional, Government, or Sovereign UADC portals powered by AssetMINT, 19 specialized AI agent colonies, and BaaCoin EVM settlement.
              </p>
              {onNavigate && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onNavigate('solution-factory')}
                    className="w-full sm:w-auto flex-1 py-2 px-3 rounded-xl bg-[#00D4FF] text-black font-mono font-bold text-xs uppercase transition cursor-pointer"
                  >
                    Global Solution Factory &rarr;
                  </button>
                  <button
                    onClick={() => onNavigate('uadc-lab')}
                    className="w-full sm:w-auto flex-1 py-2 px-3 rounded-xl bg-zinc-900 border border-[#FFD700]/40 hover:border-[#FFD700] text-[#FFD700] font-mono font-bold text-xs uppercase transition cursor-pointer"
                  >
                    23-Module Command &rarr;
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* INTERACTIVE GLOBAL NEEDS DISCOVERY WORLD MAP DASHBOARD */}
        <GlobalNeedsMapPanel
          discoveries={discoveries}
          projects={projects}
          curatedLeads={curatedLeads}
          onRefreshState={loadFactoryDiscoveries}
          onOpenSolutionFactory={onNavigate ? () => onNavigate('solution-factory') : undefined}
          onOpenLeadsTriage={() => {
            document.getElementById('curated-leads-dashboard')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* CURATED LEADS TRIAGE, SOURCE ATTRIBUTION & URGENT MESSAGES DASHBOARD */}
        <CuratedLeadsDashboard
          leads={curatedLeads}
          onRefreshState={loadFactoryDiscoveries}
          compactTitle="Data Center & Global Ecosystem Curated Leads Dashboard"
          onOpenAllUnifiedLeads={onNavigate ? () => onNavigate('leads-dashboard') : undefined}
        />

        {/* Real-time Telemetry Metrics Grid (Demonstration / Target Architecture Values) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-2">
              <span>ACTIVE CLUSTER LOAD</span>
              <Activity className="w-4 h-4 text-[#00D4FF]" />
            </div>
            <div className="text-3xl font-heading font-black text-white">{gpuLoad}%</div>
            <span className="text-[10px] text-emerald-400 font-mono">2,048 Nodes Online</span>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-2">
              <span>PUE EFFICIENCY</span>
              <Zap className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-heading font-black text-emerald-400">{livePUE}</div>
            <span className="text-[10px] text-zinc-500 font-mono">Industry avg: 1.58</span>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-2">
              <span>RENEWABLE ENERGY</span>
              <Globe2 className="w-4 h-4 text-[#FFD700]" />
            </div>
            <div className="text-3xl font-heading font-black text-[#FFD700]">100%</div>
            <span className="text-[10px] text-zinc-400 font-mono">Hydro + Solar Microgrid</span>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono mb-2">
              <span>SELF-HEALING SYSTEM</span>
              <ShieldCheck className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-3xl font-heading font-black text-purple-400">99.999%</div>
            <span className="text-[10px] text-zinc-400 font-mono">Autonomous Failover</span>
          </div>
        </div>

        {/* Interactive Server Racks Visualizer */}
        <div className="bg-zinc-950 rounded-3xl border border-zinc-800 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <div>
              <h3 className="text-lg font-heading font-black text-white">
                Live Sovereign Supercluster Telemetry (Pod Alpha-7)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Click server nodes to inspect GPU temperature, memory bus bandwidth, and self-healing status.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {[1, 2, 3, 4].map(rack => (
                <button
                  key={rack}
                  onClick={() => setActiveRack(rack)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
                    activeRack === rack
                      ? 'bg-[#00D4FF] text-black shadow-md'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white'
                  }`}
                >
                  Rack 0{rack}
                </button>
              ))}
            </div>
          </div>

          {/* Racks Graphic */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }, (_, i) => {
              const nodeNum = (activeRack - 1) * 8 + i + 1;
              const isSelected = i === 2;
              return (
                <div
                  key={i}
                  className={`p-4 rounded-xl border transition ${
                    isSelected
                      ? 'bg-zinc-900/90 border-[#00D4FF] shadow-lg shadow-[#00D4FF]/10'
                      : 'bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="text-white font-bold">Node #H100-{nodeNum.toString().padStart(2, '0')}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  </div>
                  <div className="space-y-1 text-[11px] font-mono text-zinc-400">
                    <div>Temp: <span className="text-emerald-400">46°C (Liquid)</span></div>
                    <div>VRAM: <span className="text-white">80GB HBM3 (92%)</span></div>
                    <div>Bandwidth: <span className="text-[#00D4FF]">3.2 TB/s InfiniBand</span></div>
                  </div>
                  <div className="w-full bg-zinc-800 rounded-full h-1.5 mt-3">
                    <div className="bg-[#00D4FF] h-full rounded-full" style={{ width: `${80 + (i * 2)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Investor Pitch & Compute Reservation Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Investor Pitch Highlights (7 Cols) */}
          <div className="lg:col-span-7 bg-zinc-950 rounded-3xl border border-[#FFD700]/30 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center gap-2 text-xs font-mono text-[#FFD700] font-bold uppercase">
              <Sparkles className="w-4 h-4" />
              <span>Institutional Opportunity</span>
            </div>
            <h3 className="text-2xl font-heading font-black text-white">
              Why Global Investors Are Allocating to African Compute
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Global artificial intelligence inference requires gigawatts of low-cost, sovereign power. By leveraging abundant Nigerian hydroelectric capacity and Sahara solar irradiance, our data center reduces operational power expense by <span className="text-[#FFD700] font-bold">64% compared to European and North American facilities</span>.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 uppercase">Target Internal Rate (IRR)</span>
                <span className="text-2xl font-bold text-[#FFD700] block mt-1">24.8% Net</span>
                <span className="text-[10px] text-zinc-500">Contracted with pan-African fintechs</span>
              </div>
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 uppercase">Minimum Tranche</span>
                <span className="text-2xl font-bold text-white block mt-1">$50,000</span>
                <span className="text-[10px] text-zinc-500">Seed infrastructure notes</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={handleDownloadPitch}
                className="px-6 py-3 bg-[#FFD700] text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:brightness-110 active:scale-95 transition flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Get Full Investor Prospectus</span>
              </button>
            </div>
          </div>

          {/* Direct Compute Reservation (5 Cols) */}
          <div className="lg:col-span-5 bg-zinc-950 rounded-3xl border border-zinc-800 p-6 sm:p-8 space-y-4 shadow-2xl">
            <h3 className="text-lg font-heading font-black text-white">
              Reserve Sovereign GPU Compute
            </h3>
            <p className="text-xs text-zinc-400">
              For institutions, African universities, and enterprise builders needing dedicated H100 clusters.
            </p>

            {computeReserved ? (
              <div className="p-6 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 text-center space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="text-sm font-bold text-white">Compute Lead Logged to Curated Triage</h4>
                <p className="text-xs text-emerald-300">
                  Inquiry recorded cleanly {gpuLeadId ? `(${gpuLeadId})` : ''} and routed to the Curated Leads Dashboard above for infrastructure team review.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setComputeReserved(false);
                    setGpuOrg('');
                    setGpuEmail('');
                    setGpuMessage('');
                    setGpuUrgent(false);
                  }}
                  className="mt-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-mono text-white cursor-pointer"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setGpuSubmitting(true);
                  setGpuError(null);
                  try {
                    const res = await fetch('/api/solution-factory/leads', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        senderName: gpuOrg,
                        organizationName: gpuOrg,
                        contactEmail: gpuEmail,
                        region: 'Africa',
                        country: 'Nigeria',
                        sourceChannel: 'Data Center GPU Portal',
                        sourceDetail: `DataCenter Compute Reservation (${gpuScale})`,
                        subject: `GPU Cluster Inquiry: ${gpuScale}`,
                        message:
                          gpuMessage.trim() ||
                          `Requesting ${gpuScale} capacity allocation for ${gpuOrg}.`,
                        urgency: gpuUrgent ? 'urgent' : 'high',
                        urgencyReason: gpuUrgent
                          ? 'Operator/Requester marked GPU reservation as URGENT cutover.'
                          : `Dedicated GPU compute reservation inquiry (${gpuScale}).`
                      })
                    });
                    const data = await res.json();
                    if (!res.ok) {
                      setGpuError(data.error || 'Could not record compute inquiry.');
                    } else {
                      setGpuLeadId(data.lead?.id || null);
                      setComputeReserved(true);
                      await loadFactoryDiscoveries();
                    }
                  } catch {
                    setGpuError('Network error submitting GPU reservation lead.');
                  } finally {
                    setGpuSubmitting(false);
                  }
                }}
                className="space-y-3"
              >
                {gpuError && (
                  <div className="p-2.5 rounded-lg bg-red-950/60 border border-red-500/40 text-[11px] font-mono text-red-300">
                    {gpuError}
                  </div>
                )}
                <div>
                  <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">Company / Institution</label>
                  <input
                    type="text"
                    required
                    value={gpuOrg}
                    onChange={(e) => setGpuOrg(e.target.value)}
                    placeholder="e.g. Lagos Tech Hub / University Portal"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-[#00D4FF] rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">Workload Scale</label>
                  <select
                    value={gpuScale}
                    onChange={(e) => setGpuScale(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 outline-none"
                  >
                    <option>Starter: 8x H100 SXM5 ($1,990/mo)</option>
                    <option>Scale: 32x H100 Supercluster ($7,450/mo)</option>
                    <option>Sovereign: 128x Node Dedicated Pod ($24,000/mo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">Work Email</label>
                  <input
                    type="email"
                    required
                    value={gpuEmail}
                    onChange={(e) => setGpuEmail(e.target.value)}
                    placeholder="architect@domain.com"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-[#00D4FF] rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">Workload / Timeline Message</label>
                  <textarea
                    rows={2}
                    value={gpuMessage}
                    onChange={(e) => setGpuMessage(e.target.value)}
                    placeholder="Describe your cluster workload, timeline, and SLA urgency..."
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-[#00D4FF] rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <label className="flex items-center gap-2 text-[11px] text-red-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gpuUrgent}
                    onChange={(e) => setGpuUrgent(e.target.checked)}
                    className="accent-red-500"
                  />
                  <span>Mark as URGENT priority (deadline within 48 hours)</span>
                </label>

                <label className="flex items-start gap-2 text-[11px] text-zinc-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={reservationConfirmed}
                    onChange={(e) => setReservationConfirmed(e.target.checked)}
                    required
                    className="mt-0.5 accent-[#00D4FF]"
                  />
                  <span>
                    I confirm this reservation request represents an inquiry requiring infrastructure team &amp; human commercial approval.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={!reservationConfirmed || gpuSubmitting}
                  className={`w-full py-3 font-bold text-xs uppercase tracking-wider rounded-xl transition ${
                    reservationConfirmed && !gpuSubmitting
                      ? 'bg-gradient-to-r from-[#00D4FF] to-[#0080FF] text-black hover:brightness-110 active:scale-95 cursor-pointer'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  {gpuSubmitting ? 'Submitting to Curated Leads...' : 'Request Dedicated GPU Allocation'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default DataCenterPage;
