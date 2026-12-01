import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  FileSearch,
  Globe2,
  Layers,
  MapPin,
  Plus,
  Sparkles,
  Wrench
} from 'lucide-react';
import {
  DISCOVERY_DOMAINS,
  FACTORY_TEN_STAGES,
  WORLD_REGIONS_META
} from '../../data/solutionFactoryInitialState';
import {
  CuratedLead,
  DiscoveryDomainCode,
  FindingClassification,
  GlobalNeedDiscovery,
  GlobalRegionName,
  SolutionFactoryProject
} from '../../types/solutionFactory';
import { GlobalNeeds3DGlobe } from './GlobalNeeds3DGlobe';

interface GlobalNeedsMapPanelProps {
  discoveries: GlobalNeedDiscovery[];
  projects?: SolutionFactoryProject[];
  curatedLeads?: CuratedLead[];
  defaultMapMode?: '3d' | '2d';
  onRefreshState: () => Promise<void>;
  onOpenSolutionFactory?: () => void;
  onOpenLeadsTriage?: () => void;
  onConvertDiscoveryToProject?: (discovery: GlobalNeedDiscovery) => Promise<void>;
}

const FINDING_BADGE: Record<FindingClassification, { label: string; classes: string }> = {
  verified_finding: {
    label: 'Verified Finding',
    classes: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
  },
  ai_hypothesis: {
    label: 'AI Hypothesis',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/40'
  },
  estimate: {
    label: 'Estimate',
    classes: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
  },
  customer_submitted: {
    label: 'Customer Submitted',
    classes: 'bg-purple-500/15 text-purple-300 border-purple-500/40'
  }
};

export const GlobalNeedsMapPanel: React.FC<GlobalNeedsMapPanelProps> = ({
  discoveries,
  projects = [],
  curatedLeads = [],
  defaultMapMode = '3d',
  onRefreshState,
  onOpenSolutionFactory,
  onOpenLeadsTriage,
  onConvertDiscoveryToProject
}) => {
  const [mapMode, setMapMode] = useState<'3d' | '2d'>(defaultMapMode);
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | GlobalRegionName>('ALL');
  const [drillDownRegion, setDrillDownRegion] = useState<GlobalRegionName | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<'ALL' | DiscoveryDomainCode>('ALL');
  const [selectedDiscoveryId, setSelectedDiscoveryId] = useState<string>(
    discoveries[0]?.id || ''
  );

  // Scout / Submit drawer state
  const [intakeMode, setIntakeMode] = useState<'none' | 'ai_scout' | 'customer_challenge'>('none');
  const [formRegion, setFormRegion] = useState<GlobalRegionName>('Africa');
  const [formCountry, setFormCountry] = useState('Nigeria');
  const [formDomain, setFormDomain] = useState<DiscoveryDomainCode>('A_COMPUTE');
  const [formTopic, setFormTopic] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formSummary, setFormSummary] = useState('');
  const [formSource, setFormSource] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const filteredDiscoveries = discoveries.filter((d) => {
    const matchesRegion = selectedRegion === 'ALL' || d.region === selectedRegion;
    const matchesDomain = selectedDomain === 'ALL' || d.domainCode === selectedDomain;
    return matchesRegion && matchesDomain;
  });

  const filteredProjects = projects.filter(
    (p) => selectedRegion === 'ALL' || p.region === selectedRegion
  );

  const activeDiscovery =
    filteredDiscoveries.find((d) => d.id === selectedDiscoveryId) ||
    filteredDiscoveries[0] ||
    discoveries[0];

  const getRegionStats = (region: GlobalRegionName) => {
    const items = discoveries.filter((d) => d.region === region);
    const activeProposals = items.reduce((s, d) => s + d.activeProposalsCount, 0);
    const buyers = items.reduce((s, d) => s + d.qualifiedBuyersCount, 0);
    const regionProjects = projects.filter((p) => p.region === region).length;
    return { count: items.length, activeProposals, buyers, regionProjects };
  };

  const handleCreateDiscovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch('/api/solution-factory/discoveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: intakeMode === 'ai_scout' ? 'ai_scout' : 'customer_challenge',
          region: formRegion,
          country: formCountry,
          domainCode: formDomain,
          researchTopic: formTopic,
          problemTitle: formTitle,
          summary: formSummary,
          sourceName: formSource
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackMsg(data.error || 'Failed creating discovery record.');
      } else {
        setFeedbackMsg(
          intakeMode === 'ai_scout'
            ? `UADC World Scout logged "${data.discovery.problemTitle}" (${data.usedGemini ? 'Gemini Synthesis' : 'Exploratory Hypothesis'}).`
            : `Challenge "${data.discovery.problemTitle}" recorded with provenance.`
        );
        setSelectedRegion(formRegion);
        setSelectedDiscoveryId(data.discovery.id);
        setIntakeMode('none');
        setFormTopic('');
        setFormTitle('');
        setFormSummary('');
        setFormSource('');
        await onRefreshState();
      }
    } catch {
      setFeedbackMsg('Network error reaching Global Needs Discovery backend.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 sm:p-7 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2.5 py-0.5 rounded bg-[#00FF88]/15 border border-[#00FF88]/40 text-[#00FF88] font-bold uppercase">
              Global Needs Discovery Engine &bull; Interactive 3D WebGL &amp; Regional Atlas
            </span>
            <span className="text-zinc-400">
              15 Industry Domains (A&ndash;O) &bull; Evidence &amp; Citation Tracked
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-heading font-black text-white">
            Global Intelligence &amp; Continent Problem-to-Solution Pipelines
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl">
            Zoom, orbit, and click any continental beacon on the 3D WebGL Globe to inspect regional discoveries, verified citations, infrastructure gaps, and live 10-stage solution pipelines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-xl bg-zinc-900 border border-zinc-800 p-0.5">
            <button
              type="button"
              onClick={() => setMapMode('3d')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition cursor-pointer ${
                mapMode === '3d' ? 'bg-[#00FF88] text-black' : 'text-zinc-300 hover:text-white'
              }`}
            >
              3D WebGL Globe
            </button>
            <button
              type="button"
              onClick={() => setMapMode('2d')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition cursor-pointer ${
                mapMode === '2d' ? 'bg-[#00D4FF] text-black' : 'text-zinc-300 hover:text-white'
              }`}
            >
              2D Atlas
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIntakeMode(intakeMode === 'ai_scout' ? 'none' : 'ai_scout')}
            className="px-3.5 py-2 rounded-xl bg-[#00D4FF] text-black text-xs font-mono font-bold hover:brightness-110 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Run AI World Scout</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setIntakeMode(intakeMode === 'customer_challenge' ? 'none' : 'customer_challenge')
            }
            className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-[#FFD700] text-white text-xs font-mono font-bold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#FFD700]" />
            <span>Submit Partner Challenge</span>
          </button>
          {onOpenSolutionFactory && (
            <button
              type="button"
              onClick={onOpenSolutionFactory}
              className="px-3.5 py-2 rounded-xl bg-[#FFD700] text-black text-xs font-mono font-bold hover:brightness-110 transition cursor-pointer whitespace-nowrap"
            >
              Open Full Solution Factory &rarr;
            </button>
          )}
        </div>
      </div>

      {/* Interactive Scout / Challenge Intake Drawer */}
      {intakeMode !== 'none' && (
        <form
          onSubmit={handleCreateDiscovery}
          className="p-4 sm:p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-[#00FF88] uppercase">
              {intakeMode === 'ai_scout'
                ? 'UADC World Scout — Investigate Opportunity (Tagged as AI Hypothesis)'
                : 'Partner / Customer Challenge Intake (Tagged as Customer Submitted)'}
            </span>
            <button
              type="button"
              onClick={() => setIntakeMode('none')}
              className="text-xs font-mono text-zinc-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                Target Region
              </label>
              <select
                value={formRegion}
                onChange={(e) => setFormRegion(e.target.value as GlobalRegionName)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              >
                {WORLD_REGIONS_META.map((r) => (
                  <option key={r.region} value={r.region}>
                    {r.region}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                Country
              </label>
              <input
                type="text"
                required
                value={formCountry}
                onChange={(e) => setFormCountry(e.target.value)}
                placeholder="e.g. Nigeria, Ghana, Germany"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                Domain (A&ndash;O)
              </label>
              <select
                value={formDomain}
                onChange={(e) => setFormDomain(e.target.value as DiscoveryDomainCode)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              >
                {DISCOVERY_DOMAINS.map((dom) => (
                  <option key={dom.code} value={dom.code}>
                    {dom.letter}. {dom.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {intakeMode === 'ai_scout' ? (
            <div>
              <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                Research Focus Prompt
              </label>
              <input
                type="text"
                required
                value={formTopic}
                onChange={(e) => setFormTopic(e.target.value)}
                placeholder="e.g. Affordable cold-chain monitoring telemetry for tomato farmers"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                  Problem Headline
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Concise operational or infrastructure problem"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                  Source / Organization Evidence
                </label>
                <input
                  type="text"
                  value={formSource}
                  onChange={(e) => setFormSource(e.target.value)}
                  placeholder="Organization name or public citation"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                  Problem Details &amp; Operational Impact
                </label>
                <textarea
                  rows={2}
                  required
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  placeholder="Describe root cause, affected segment, and compute/software needs..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-[#00FF88] text-black text-xs font-mono font-bold uppercase hover:brightness-110 transition cursor-pointer"
            >
              {isSubmitting ? 'Processing Research...' : 'Log Verified / Exploratory Discovery'}
            </button>
          </div>
        </form>
      )}

      {feedbackMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs font-mono text-emerald-300">
          {feedbackMsg}
        </div>
      )}

      {/* 3D WebGL Globe OR 2D Regional Map + Regional Discovery Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-3">
          {mapMode === '3d' ? (
            <GlobalNeeds3DGlobe
              discoveries={discoveries}
              projects={projects}
              selectedRegion={selectedRegion}
              onSelectRegion={(reg) => {
                setSelectedRegion(reg);
                if (reg === 'ALL') setDrillDownRegion(null);
              }}
              onDrillDownRegion={(reg) => {
                setSelectedRegion(reg);
                setDrillDownRegion(reg);
              }}
            />
          ) : (
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-zinc-300 font-bold flex items-center gap-1.5">
                  <Globe2 className="w-4 h-4 text-[#00D4FF]" />
                  <span>2D Interactive Regional Atlas (Click Region to Drill Down)</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRegion('ALL');
                    setDrillDownRegion(null);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer ${
                    selectedRegion === 'ALL'
                      ? 'bg-[#00FF88] text-black'
                      : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-white'
                  }`}
                >
                  Show All 8 Regions ({discoveries.length})
                </button>
              </div>
              <div className="relative w-full overflow-hidden rounded-xl bg-black/90 border border-zinc-800">
                <svg viewBox="0 0 960 400" className="w-full h-auto block">
                  <path
                    d="M0,100 L960,100 M0,200 L960,200 M0,300 L960,300 M240,0 L240,400 M480,0 L480,400 M720,0 L720,400"
                    stroke="#27272a"
                    strokeWidth="0.8"
                    strokeDasharray="3 4"
                  />
                  {WORLD_REGIONS_META.map((meta) => {
                    const stats = getRegionStats(meta.region);
                    const active = selectedRegion === meta.region;
                    return (
                      <g
                        key={meta.region}
                        className="cursor-pointer"
                        onClick={() => {
                          setSelectedRegion(meta.region);
                          setDrillDownRegion(meta.region);
                        }}
                      >
                        <circle
                          cx={meta.mapX}
                          cy={meta.mapY}
                          r={active ? 18 : 13}
                          fill={meta.region === 'Africa' ? '#00FF88' : active ? '#FFD700' : '#00D4FF'}
                          fillOpacity={0.22}
                        />
                        <circle
                          cx={meta.mapX}
                          cy={meta.mapY}
                          r={6}
                          fill={meta.region === 'Africa' ? '#00FF88' : active ? '#FFD700' : '#00D4FF'}
                        />
                        <text
                          x={meta.mapX}
                          y={meta.mapY - 16}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="11"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          {meta.region} ({stats.count})
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}

          {/* Domain Filter Strip + Drill-Down Trigger */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-2.5">
            <div className="flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-[#FFD700] shrink-0" />
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value as 'ALL' | DiscoveryDomainCode)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 outline-none"
              >
                <option value="ALL">All 15 Research Domains (A&ndash;O)</option>
                {DISCOVERY_DOMAINS.map((dom) => (
                  <option key={dom.code} value={dom.code}>
                    {dom.letter}. {dom.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                Region: <strong className="text-white">{selectedRegion}</strong> &bull; {filteredDiscoveries.length} records &bull; {filteredProjects.length} pipelines
              </span>
              {selectedRegion !== 'ALL' && !drillDownRegion && (
                <button
                  type="button"
                  onClick={() => setDrillDownRegion(selectedRegion)}
                  className="px-2.5 py-1 rounded-lg bg-[#00FF88] text-black text-[10px] font-mono font-bold uppercase cursor-pointer"
                >
                  Open Drill-Down
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Regional Intelligence Profile & Discovery Inspector */}
        <div className="lg:col-span-5 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
          {activeDiscovery ? (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-[#FFD700]">
                    {activeDiscovery.region} &bull; {activeDiscovery.country}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border font-bold ${
                      FINDING_BADGE[activeDiscovery.findingClass].classes
                    }`}
                  >
                    {FINDING_BADGE[activeDiscovery.findingClass].label}
                  </span>
                </div>

                <h3 className="text-base font-heading font-black text-white leading-snug">
                  {activeDiscovery.problemTitle}
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">{activeDiscovery.summary}</p>

                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5 text-xs">
                  <span className="text-[10px] font-mono text-[#00FF88] uppercase font-bold block">
                    Proposed UADC Solution Direction
                  </span>
                  <p className="text-zinc-200">{activeDiscovery.proposedSolutionDirection}</p>
                </div>

                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1 text-[11px] font-mono">
                  <div className="text-zinc-400">
                    Source: <span className="text-white">{activeDiscovery.sourceName}</span>
                  </div>
                  <div className="text-zinc-400">
                    Research Date: <span className="text-cyan-300">{activeDiscovery.researchDate}</span> &bull; Confidence:{' '}
                    <span className="text-[#FFD700] uppercase">{activeDiscovery.confidenceLevel}</span>
                  </div>
                  <div className="text-zinc-300 pt-1">{activeDiscovery.evidenceRecord}</div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                  <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                    <span className="text-[10px] font-mono text-zinc-400 block">Buyers</span>
                    <span className="text-sm font-mono font-bold text-white">
                      {activeDiscovery.qualifiedBuyersCount}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                    <span className="text-[10px] font-mono text-zinc-400 block">Proposals</span>
                    <span className="text-sm font-mono font-bold text-[#FFD700]">
                      {activeDiscovery.activeProposalsCount}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                    <span className="text-[10px] font-mono text-zinc-400 block">Confirmed</span>
                    <span className="text-sm font-mono font-bold text-emerald-400">
                      {activeDiscovery.confirmedCustomersCount}
                    </span>
                  </div>
                </div>
              </div>

              {onConvertDiscoveryToProject && (
                <button
                  type="button"
                  onClick={() => onConvertDiscoveryToProject(activeDiscovery)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FFD700] text-black font-mono font-bold text-xs uppercase hover:brightness-110 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Send to Stage 4 Invention &amp; Manufacturing</span>
                </button>
              )}
            </>
          ) : (
            <div className="text-xs text-zinc-400">Select a discovery record below to inspect evidence.</div>
          )}
        </div>
      </div>

      {/* EXPLICIT CONTINENT DRILL-DOWN VIEW (Triggered on Clicking Any Region on 3D Globe / 2D Atlas) */}
      {drillDownRegion && (() => {
        const regionDiscoveries = discoveries.filter((d) => d.region === drillDownRegion);
        const regionProjects = projects.filter((p) => p.region === drillDownRegion);
        const regionLeads = curatedLeads.filter((l) => l.region === drillDownRegion);
        const urgentRegionalLeads = regionLeads.filter(
          (l) => l.needsUrgentAttention && l.status !== 'responded' && l.status !== 'archived'
        );
        const regionMeta = WORLD_REGIONS_META.find((m) => m.region === drillDownRegion);

        return (
          <div className="bg-gradient-to-br from-zinc-900/95 via-zinc-950 to-zinc-900/90 border-2 border-[#00FF88]/50 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-[#00FF88] text-black font-bold uppercase">
                    Continent Drill-Down Active
                  </span>
                  {regionMeta && (
                    <span className="text-zinc-300 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#FFD700]" />
                      Focus Markets: {regionMeta.countriesSample.join(', ')}
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-black text-white">
                  {drillDownRegion} &mdash; Real-Time Problem-to-Solution Pipelines
                </h3>
                <p className="text-xs text-zinc-400">
                  Zoomed telemetry &amp; pipeline breakdown linking regional evidence records directly to 10-stage Solution Factory builds and curated buyer leads.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenLeadsTriage && regionLeads.length > 0 && (
                  <button
                    type="button"
                    onClick={onOpenLeadsTriage}
                    className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-[#FFD700]/40 hover:border-[#FFD700] text-[#FFD700] text-xs font-mono font-bold cursor-pointer"
                  >
                    View {regionLeads.length} Regional Lead{regionLeads.length === 1 ? '' : 's'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDrillDownRegion(null);
                    setSelectedRegion('ALL');
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-white text-xs font-mono font-bold text-white cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Global View</span>
                </button>
              </div>
            </div>

            {/* Continent KPI Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 uppercase block">
                  Discoveries in {drillDownRegion}
                </span>
                <span className="text-xl font-mono font-black text-white">
                  {regionDiscoveries.length}
                </span>
                <span className="text-[10px] font-mono text-emerald-400 block">
                  {regionDiscoveries.filter((d) => d.findingClass === 'verified_finding').length}{' '}
                  Verified Findings
                </span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 uppercase block">
                  Solution Builds
                </span>
                <span className="text-xl font-mono font-black text-[#00FF88]">
                  {regionProjects.length}
                </span>
                <span className="text-[10px] font-mono text-zinc-400 block">
                  {regionProjects.filter((p) => p.commercialReadiness === 'approved_for_sale').length}{' '}
                  Production Approved
                </span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 uppercase block">
                  Regional Leads
                </span>
                <span className="text-xl font-mono font-black text-[#00D4FF]">
                  {regionLeads.length}
                </span>
                <span
                  className={`text-[10px] font-mono block ${
                    urgentRegionalLeads.length > 0 ? 'text-red-400 font-bold' : 'text-zinc-400'
                  }`}
                >
                  {urgentRegionalLeads.length} Urgent Attention
                </span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <span className="text-[10px] font-mono text-zinc-400 uppercase block">
                  Pipeline Readiness
                </span>
                <span className="text-xl font-mono font-black text-[#FFD700]">
                  {regionProjects.length > 0
                    ? `${Math.round(
                        (regionProjects.reduce((s, p) => s + p.stage, 0) /
                          (regionProjects.length * 10)) *
                          100
                      )}%`
                    : 'Stage 1-3'}
                </span>
                <span className="text-[10px] font-mono text-zinc-400 block">
                  Avg 10-Stage Progress
                </span>
              </div>
            </div>

            {/* Real-Time Problem -> Solution Pipeline Pairs for Selected Continent */}
            <div className="space-y-3">
              <div className="text-xs font-mono font-bold text-[#00D4FF] uppercase flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                <span>Problem &rarr; Discovery &rarr; 10-Stage Solution Manufacturing Flow</span>
              </div>

              {regionDiscoveries.length === 0 ? (
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-400">
                  No discoveries logged in {drillDownRegion} yet. Run AI World Scout or Submit Partner Challenge above to initiate research in this region.
                </div>
              ) : (
                <div className="space-y-3">
                  {regionDiscoveries.map((disc) => {
                    const matchedProj =
                      regionProjects.find((p) => p.id === disc.linkedProjectId) ||
                      regionProjects.find((p) => p.linkedDiscoveryId === disc.id);
                    const stageMeta = matchedProj
                      ? FACTORY_TEN_STAGES.find((s) => s.stage === matchedProj.stage)
                      : null;

                    return (
                      <div
                        key={disc.id}
                        className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                      >
                        {/* Problem & Evidence (Left 5 Cols) */}
                        <div className="lg:col-span-5 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                            <span className="text-[#FFD700] font-bold">{disc.country}</span>
                            <span className="text-zinc-500">&bull;</span>
                            <span className="text-cyan-300">{disc.domainLabel}</span>
                          </div>
                          <div className="text-sm font-bold text-white">{disc.problemTitle}</div>
                          <p className="text-[11px] text-zinc-400 line-clamp-2">{disc.summary}</p>
                          <div className="text-[10px] font-mono text-zinc-500">
                            Source: {disc.sourceName} ({disc.researchDate})
                          </div>
                        </div>

                        {/* Flow Connector */}
                        <div className="hidden lg:flex lg:col-span-1 justify-center">
                          <ArrowRight className="w-5 h-5 text-[#00FF88]" />
                        </div>

                        {/* Matched 10-Stage Solution Build or Launch CTA (Right 6 Cols) */}
                        <div className="lg:col-span-6 p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                          {matchedProj ? (
                            <>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                                <span className="text-[#00FF88] font-bold uppercase">
                                  Active Solution Build: {matchedProj.name}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded uppercase ${
                                    matchedProj.commercialReadiness === 'approved_for_sale'
                                      ? 'bg-emerald-500/15 text-emerald-400'
                                      : 'bg-amber-500/15 text-amber-300'
                                  }`}
                                >
                                  {matchedProj.commercialReadiness === 'approved_for_sale'
                                    ? 'Production Approved'
                                    : 'Prototype / QA'}
                                </span>
                              </div>
                              <div className="text-[11px] text-zinc-300">
                                {matchedProj.technicalSpecifications}
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-[10px] font-mono">
                                  <span className="text-cyan-300 font-bold">
                                    Stage {matchedProj.stage}/10 &mdash; {stageMeta?.title}
                                  </span>
                                  <span className="text-zinc-300 tabular-nums">
                                    {matchedProj.stage * 10}% Complete
                                  </span>
                                </div>
                                <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                                  <div
                                    className="h-full bg-[#00FF88]"
                                    style={{ width: `${matchedProj.stage * 10}%` }}
                                  />
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] font-mono text-zinc-400">
                                <span>
                                  Compute: {matchedProj.computeAllocation.gpuCount}x{' '}
                                  {matchedProj.computeAllocation.gpuType} ($
                                  {matchedProj.computeAllocation.actualSpendUsd}/$
                                  {matchedProj.computeAllocation.approvedBudgetUsd})
                                </span>
                                {onOpenSolutionFactory && (
                                  <button
                                    type="button"
                                    onClick={onOpenSolutionFactory}
                                    className="text-[#FFD700] hover:underline font-bold cursor-pointer"
                                  >
                                    Manage in Factory Lab &rarr;
                                  </button>
                                )}
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <span className="text-[10px] font-mono text-amber-300 font-bold uppercase block">
                                  Stage 1-3 Discovery Validated &bull; Pending Build Start
                                </span>
                                <p className="text-[11px] text-zinc-300">
                                  {disc.proposedSolutionDirection}
                                </p>
                              </div>
                              {onConvertDiscoveryToProject ? (
                                <button
                                  type="button"
                                  onClick={() => onConvertDiscoveryToProject(disc)}
                                  className="px-3 py-2 rounded-lg bg-[#FFD700] text-black text-[11px] font-mono font-bold uppercase cursor-pointer shrink-0 whitespace-nowrap"
                                >
                                  Start Stage 4 Build
                                </button>
                              ) : (
                                onOpenSolutionFactory && (
                                  <button
                                    type="button"
                                    onClick={onOpenSolutionFactory}
                                    className="px-3 py-2 rounded-lg bg-[#00D4FF] text-black text-[11px] font-mono font-bold uppercase cursor-pointer shrink-0 whitespace-nowrap"
                                  >
                                    Open Factory Lab &rarr;
                                  </button>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Regional Urgent Leads Snapshot inside Continent Drill-Down */}
            {urgentRegionalLeads.length > 0 && (
              <div className="p-3.5 rounded-xl bg-red-950/30 border border-red-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-mono font-bold text-red-300 uppercase">
                      {urgentRegionalLeads.length} Urgent Lead
                      {urgentRegionalLeads.length === 1 ? '' : 's'} Waiting in {drillDownRegion}:
                    </span>{' '}
                    <span className="text-zinc-200">
                      {urgentRegionalLeads
                        .map((l) => `${l.organizationName} (${l.sourceChannel})`)
                        .join(' | ')}
                    </span>
                  </div>
                </div>
                {onOpenLeadsTriage && (
                  <button
                    type="button"
                    onClick={onOpenLeadsTriage}
                    className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-[11px] font-mono font-bold cursor-pointer shrink-0"
                  >
                    Triage Now &rarr;
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* Continent-Specific Problem-to-Solution Pipelines Overview (Shown when not drilled-down or as full catalog) */}
      {projects.length > 0 && !drillDownRegion && (
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#00FF88]" />
              <h4 className="text-sm font-heading font-black text-white">
                Active Problem-to-Solution Pipelines ({selectedRegion === 'ALL' ? 'Global' : selectedRegion})
              </h4>
            </div>
            <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
              {filteredProjects.length} solution pipeline{filteredProjects.length === 1 ? '' : 's'} matched to region &bull; Click any continent on the 3D globe to drill down
            </span>
          </div>

          {filteredProjects.length === 0 ? (
            <p className="text-xs text-zinc-400 font-mono">
              No active manufacturing pipeline assigned to {selectedRegion} yet — select any discovery below and send it to Stage 4 Manufacturing.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredProjects.map((proj) => {
                const stageMeta = FACTORY_TEN_STAGES.find((s) => s.stage === proj.stage);
                return (
                  <div key={proj.id} className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-[#FFD700] font-bold">
                        {proj.country} &bull; {proj.region}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded uppercase ${
                          proj.commercialReadiness === 'approved_for_sale'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {proj.commercialReadiness === 'approved_for_sale' ? 'QA Approved' : 'Prototype'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white">{proj.name}</div>
                    <div className="text-[11px] text-zinc-400 line-clamp-2">{proj.problemSolved}</div>
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[10px] font-mono">
                        <span className="text-[#00FF88] font-bold">
                          Stage {proj.stage}/10: {stageMeta?.title}
                        </span>
                        <span className="text-zinc-400 tabular-nums">{proj.stage * 10}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-[#00FF88]"
                          style={{ width: `${proj.stage * 10}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Discovery Records List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {filteredDiscoveries.map((item) => {
          const isSelected = activeDiscovery?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedDiscoveryId(item.id)}
              className={`text-left p-3.5 rounded-xl border transition cursor-pointer flex flex-col justify-between gap-2 ${
                isSelected
                  ? 'bg-zinc-900 border-[#00FF88]'
                  : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                  <span className="text-[#FFD700] font-bold truncate">
                    {item.country} ({item.region})
                  </span>
                  <span className="text-zinc-400 shrink-0">{item.researchDate}</span>
                </div>
                <div className="text-xs font-bold text-white mt-1 line-clamp-2">
                  {item.problemTitle}
                </div>
              </div>
              <div className="flex items-center justify-between gap-1 pt-1">
                <span className="text-[10px] font-mono text-zinc-400 truncate">
                  {item.domainLabel}
                </span>
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${
                    FINDING_BADGE[item.findingClass].classes
                  }`}
                >
                  {FINDING_BADGE[item.findingClass].label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
