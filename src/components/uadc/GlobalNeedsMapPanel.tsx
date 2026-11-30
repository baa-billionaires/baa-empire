import React, { useState } from 'react';
import {
  FileSearch,
  Globe2,
  Layers,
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
  defaultMapMode?: '3d' | '2d';
  onRefreshState: () => Promise<void>;
  onOpenSolutionFactory?: () => void;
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
  defaultMapMode = '3d',
  onRefreshState,
  onOpenSolutionFactory,
  onConvertDiscoveryToProject
}) => {
  const [mapMode, setMapMode] = useState<'3d' | '2d'>(defaultMapMode);
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | GlobalRegionName>('ALL');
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
              onSelectRegion={setSelectedRegion}
            />
          ) : (
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-zinc-300 font-bold flex items-center gap-1.5">
                  <Globe2 className="w-4 h-4 text-[#00D4FF]" />
                  <span>2D Interactive Regional Atlas</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedRegion('ALL')}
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
                        onClick={() => setSelectedRegion(meta.region)}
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

          {/* Domain Filter Strip */}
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
            <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
              Region: <strong className="text-white">{selectedRegion}</strong> &bull; {filteredDiscoveries.length} evidence records &bull; {filteredProjects.length} active pipelines
            </span>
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

      {/* Continent-Specific Problem-to-Solution Pipelines View */}
      {projects.length > 0 && (
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#00FF88]" />
              <h4 className="text-sm font-heading font-black text-white">
                Active Problem-to-Solution Pipelines ({selectedRegion === 'ALL' ? 'Global' : selectedRegion})
              </h4>
            </div>
            <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
              {filteredProjects.length} solution pipeline{filteredProjects.length === 1 ? '' : 's'} matched to region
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
