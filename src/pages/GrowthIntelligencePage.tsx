import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Activity,
  AlertOctagon,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  Cpu,
  DollarSign,
  FileText,
  Globe,
  LayoutGrid,
  MessageSquare,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users
} from 'lucide-react';
import { GrowthIntelligenceState, GrowthModuleId } from '../types/growthIntelligence';
import { INITIAL_GROWTH_INTELLIGENCE_STATE } from '../data/growthIntelligenceInitialState';
import { GrowthWorkspacesCore } from '../components/growth/GrowthWorkspacesCore';
import { GrowthWorkspacesEnterprise } from '../components/growth/GrowthWorkspacesEnterprise';
import growthCleanBanner from '../assets/images/growth_intelligence_clean_banner_1796322910259.jpg';

interface GrowthIntelligencePageProps {
  onNavigate?: (page: string) => void;
}

type ModuleGroup =
  | 'Acquisition & CRM'
  | 'Marketing & Channels'
  | 'Revenue & Curriculum'
  | 'Governance & Architecture';

interface ModuleNavItem {
  id: GrowthModuleId;
  shortNumber: string;
  label: string;
  group: ModuleGroup;
  icon: React.ComponentType<{ className?: string }>;
}

const MODULES: ModuleNavItem[] = [
  { id: 'm1-command', shortNumber: '01', label: 'Growth Command', group: 'Acquisition & CRM', icon: Activity },
  { id: 'm2-market-hunter', shortNumber: '02', label: 'Market Hunter', group: 'Acquisition & CRM', icon: Globe },
  { id: 'm3-b2c-hunter', shortNumber: '03', label: 'B2C Student Hunter', group: 'Acquisition & CRM', icon: UserPlus },
  { id: 'm4-b2b-hunter', shortNumber: '04', label: 'B2B Institution Hunter', group: 'Acquisition & CRM', icon: Building2 },
  { id: 'm5-crm', shortNumber: '05', label: 'Shared CRM & Consent', group: 'Acquisition & CRM', icon: Users },
  { id: 'm6-outreach', shortNumber: '06', label: 'Outreach Commander', group: 'Marketing & Channels', icon: MessageSquare },
  { id: 'm7-marketing-factory', shortNumber: '07', label: 'Marketing Factory', group: 'Marketing & Channels', icon: Sparkles },
  { id: 'm8-broadcasting', shortNumber: '08', label: 'Broadcasting Centre', group: 'Marketing & Channels', icon: Radio },
  { id: 'm9-partnerships', shortNumber: '09', label: 'Institutional Deals', group: 'Revenue & Curriculum', icon: Briefcase },
  { id: 'm10-strategies', shortNumber: '10', label: 'Strategic Action Plans', group: 'Revenue & Curriculum', icon: TrendingUp },
  { id: 'm11-revenue', shortNumber: '11', label: 'Revenue Intelligence', group: 'Revenue & Curriculum', icon: DollarSign },
  { id: 'm12-course-factory', shortNumber: '12', label: 'AI Course Creation', group: 'Revenue & Curriculum', icon: BookOpen },
  { id: 'm13-retention', shortNumber: '13', label: 'Student Retention', group: 'Revenue & Curriculum', icon: Award },
  { id: 'm14-chief-agent', shortNumber: '14', label: 'Chief Growth Agent', group: 'Governance & Architecture', icon: Bot },
  { id: 'm15-autonomy', shortNumber: '15', label: 'Autonomy Controls', group: 'Governance & Architecture', icon: ShieldCheck },
  { id: 'm16-architecture', shortNumber: '16', label: 'Architecture & Webhooks', group: 'Governance & Architecture', icon: Cpu }
];

const CORE_SET = new Set<GrowthModuleId>([
  'm1-command',
  'm2-market-hunter',
  'm3-b2c-hunter',
  'm4-b2b-hunter',
  'm5-crm',
  'm6-outreach',
  'm7-marketing-factory',
  'm8-broadcasting'
]);

const GROUPS: Array<{ id: ModuleGroup; indexLabel: string }> = [
  { id: 'Acquisition & CRM', indexLabel: '01' },
  { id: 'Marketing & Channels', indexLabel: '02' },
  { id: 'Revenue & Curriculum', indexLabel: '03' },
  { id: 'Governance & Architecture', indexLabel: '04' }
];

function formatAutonomyMode(mode: string): string {
  return mode
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export const GrowthIntelligencePage: React.FC<GrowthIntelligencePageProps> = ({ onNavigate }) => {
  const [state, setState] = useState<GrowthIntelligenceState>(INITIAL_GROWTH_INTELLIGENCE_STATE);
  const [metrics, setMetrics] = useState({
    actualRevenueUsd: 398,
    monthlyTargetTotalUsd: 18000,
    revenueGapUsd: 17602,
    payingStudents: 2,
    courseSalesCount: 2,
    institutionalContractsActive: 0,
    cacUsd: 325
  });
  const [activeModule, setActiveModule] = useState<GrowthModuleId>('m1-command');
  const [activeGroup, setActiveGroup] = useState<ModuleGroup>('Acquisition & CRM');
  const [showAllModulesDrawer, setShowAllModulesDrawer] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showAuditPlan, setShowAuditPlan] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch('/api/growth-os/state');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.state) {
          setState(json.state);
          if (json.metrics) setMetrics(json.metrics);
        }
      }
    } catch {
      // Retain current state cleanly
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  const handleSelectModule = useCallback((id: GrowthModuleId) => {
    setActiveModule(id);
    const matched = MODULES.find((m) => m.id === id);
    if (matched) {
      setActiveGroup(matched.group);
    }
    setShowAllModulesDrawer(false);
  }, []);

  const handleSelectGroup = (grp: ModuleGroup) => {
    setActiveGroup(grp);
    const firstInGroup = MODULES.find((m) => m.group === grp);
    if (firstInGroup) {
      setActiveModule(firstInGroup.id);
    }
  };

  const handleApiCall = async (
    method: 'POST' | 'PATCH',
    url: string,
    body?: Record<string, unknown>,
    busyLabel?: string
  ): Promise<boolean> => {
    if (busyLabel) setBusyKey(busyLabel);
    setBanner(null);
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : '{}'
      });
      const json = await res.json();
      if (res.ok && json.success) {
        if (json.state) setState(json.state);
        if (json.metrics) setMetrics(json.metrics);
        setBanner({ type: 'ok', text: 'Growth OS operation saved to server ledger.' });
        return true;
      } else {
        setBanner({ type: 'err', text: json.error || `Request blocked (${res.status})` });
        return false;
      }
    } catch (err) {
      setBanner({ type: 'err', text: `Network error: ${String(err)}` });
      return false;
    } finally {
      setBusyKey(null);
    }
  };

  const pendingOutreach = state.outreachQueue.filter((o) => o.approvalStatus === 'pending_approval').length;
  const pendingCourses = state.courseDrafts.filter((c) => c.reviewStatus === 'pending_human_review').length;
  const pendingContracts = state.institutionalPartners.filter((p) => !p.humanContractApproved).length;
  const pendingApprovals = pendingOutreach + pendingCourses + pendingContracts;

  const activeLeadCount = state.crmLeads.filter((l) => !l.suppressed).length;
  const visibleGroupModules = useMemo(
    () => MODULES.filter((m) => m.group === activeGroup),
    [activeGroup]
  );

  return (
    <div className="min-h-screen bg-[#080C14] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Clean Minimalist Hero Banner */}
        <section className="relative rounded-2xl overflow-hidden border border-[#1E293B] bg-[#0B111E]">
          {!bannerImgFailed ? (
            <img
              src={growthCleanBanner}
              alt="BAA Autonomous Growth Intelligence System"
              referrerPolicy="no-referrer"
              onError={() => setBannerImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none"
            />
          ) : null}

          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(11, 17, 30, 0.96) 0%, rgba(11, 17, 30, 0.88) 54%, rgba(11, 17, 30, 0.25) 100%)'
            }}
          />

          <div className="relative z-10 px-6 sm:px-10 py-8 sm:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 font-medium">
                <span className="text-[#FFD700]">BAA Autonomous Growth Intelligence System</span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="text-emerald-400">
                  Mode: {formatAutonomyMode(state.policy.autonomyMode)}
                </span>
                {state.policy.emergencyPause && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-rose-400 font-semibold flex items-center gap-1">
                      <AlertOctagon className="w-3.5 h-3.5" /> Emergency Pause Active
                    </span>
                  </>
                )}
              </div>

              <h1
                className="text-2xl sm:text-4xl font-heading font-bold text-white tracking-tight leading-snug"
                style={{ textWrap: 'balance' }}
              >
                Student Acquisition, Institutional Partnerships &amp; Revenue Intelligence
              </h1>

              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                Modules 1–16 organized into four clear operational areas with human approval gates across outreach, contracts, and revenue reporting.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={fetchState}
                className="px-4 py-2.5 rounded-xl bg-[#11192B]/90 border border-[#24324A] hover:border-slate-500 text-xs font-medium text-slate-200 flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sync</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAuditPlan((v) => !v)}
                className="px-4 py-2.5 rounded-xl bg-[#11192B]/90 border border-[#24324A] hover:border-[#38BDF8] text-xs font-medium text-slate-200 flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>{showAuditPlan ? 'Hide Architecture Notes' : 'Architecture Notes'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleApiCall(
                    'PATCH',
                    '/api/growth-os/controls',
                    { emergencyPause: !state.policy.emergencyPause },
                    'header-pause'
                  )
                }
                className={`px-4 py-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  state.policy.emergencyPause
                    ? 'bg-emerald-500 border-emerald-400 text-[#07090F]'
                    : 'bg-[#1F1218]/90 border-rose-500/40 text-rose-300 hover:border-rose-400'
                }`}
              >
                {state.policy.emergencyPause ? 'Resume System' : 'Emergency Pause'}
              </button>
            </div>
          </div>
        </section>

        {/* Calm 4-Tile Executive Summary Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="p-5 rounded-xl bg-[#0D1320] border border-[#1C2536] space-y-1">
            <div className="text-xs text-slate-400">Verified Revenue</div>
            <div className="text-2xl font-heading font-bold text-white">
              ${metrics.actualRevenueUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-slate-500">
              ${metrics.monthlyTargetTotalUsd.toLocaleString()} monthly goal
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#0D1320] border border-[#1C2536] space-y-1">
            <div className="text-xs text-slate-400">Active Leads</div>
            <div className="text-2xl font-heading font-bold text-white">
              {activeLeadCount}
            </div>
            <div className="text-xs text-slate-500">
              {state.marketOpportunities.length} opportunities tracked
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#0D1320] border border-[#1C2536] space-y-1">
            <div className="text-xs text-slate-400">Paying Students</div>
            <div className="text-2xl font-heading font-bold text-[#38BDF8]">
              {metrics.payingStudents}
            </div>
            <div className="text-xs text-slate-500">
              {metrics.institutionalContractsActive} institutional contract(s)
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSelectModule('m6-outreach')}
            className="text-left p-5 rounded-xl bg-[#0D1320] border border-[#1C2536] hover:border-[#FFD700]/60 transition space-y-1 cursor-pointer"
          >
            <div className="text-xs text-slate-400">Pending Human Approvals</div>
            <div className="text-2xl font-heading font-bold text-[#FFD700]">
              {pendingApprovals}
            </div>
            <div className="text-xs text-slate-500">
              {pendingOutreach} outreach · {pendingContracts} contracts · {pendingCourses} courses
            </div>
          </button>
        </section>

        {/* Optional Collapsible Architecture Notes */}
        {showAuditPlan && (
          <div className="p-6 rounded-xl bg-[#0D1320] border border-[#24334C] space-y-4 text-xs">
            <h2 className="text-sm font-heading font-semibold text-white">
              System Safeguards &amp; Server Persistence Overview
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-slate-300 leading-relaxed">
              <div className="space-y-1">
                <div className="font-semibold text-[#FFD700]">01. Preserved Platform Routes</div>
                <p className="text-slate-400">
                  Academy courses, UA-AIDC Modules 1–6, Growth MAFIA, and Unified Leads Output remain intact alongside this 16-module workspace.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[#38BDF8]">02. Server Queue &amp; Storage</div>
                <p className="text-slate-400">
                  Server-backed state persistence, retry queues, and AI drafting endpoints operate cleanly without blocking UI workflows.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-emerald-400">03. Approval-Gated Execution</div>
                <p className="text-slate-400">
                  Revenue figures reflect verified records only; outbound messaging, institutional contracts, and new courses require explicit human approval.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Operation Feedback Notice */}
        {banner && (
          <div
            className={`px-4 py-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${
              banner.type === 'ok'
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/30 border-rose-500/50 text-rose-300'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Clean 2-Level Module Navigation (Uncluttered & Full-Width Workspace) */}
        <section className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#1C2536] pb-3">
            {/* Row 1: 4 Category Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {GROUPS.map((grp) => {
                const isActive = activeGroup === grp.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => handleSelectGroup(grp.id)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#FFD700] text-[#07090F]'
                        : 'bg-[#0D1320] text-slate-300 border border-[#1C2536] hover:text-white hover:border-[#2C3A54]'
                    }`}
                  >
                    <span className="opacity-70 mr-1.5 tabular-nums">{grp.indexLabel}.</span>
                    <span>{grp.id}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAllModulesDrawer((prev) => !prev)}
              className="px-3.5 py-2 rounded-lg bg-[#0D1320] border border-[#1C2536] hover:border-[#38BDF8] text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>{showAllModulesDrawer ? 'Close All 16 Index' : 'All 16 Modules'}</span>
            </button>
          </div>

          {/* Optional Quick Jump Index for All 16 Modules */}
          {showAllModulesDrawer ? (
            <div className="p-5 rounded-xl bg-[#0D1320] border border-[#1C2536] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {GROUPS.map((grp) => (
                <div key={grp.id} className="space-y-2">
                  <div className="text-xs font-semibold text-slate-400 border-b border-[#1A2334] pb-1.5">
                    {grp.indexLabel}. {grp.id}
                  </div>
                  <div className="space-y-1">
                    {MODULES.filter((m) => m.group === grp.id).map((mod) => {
                      const active = activeModule === mod.id;
                      const Icon = mod.icon;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => handleSelectModule(mod.id)}
                          className={`w-full px-3 py-2 rounded-lg text-left text-xs flex items-center gap-2 transition cursor-pointer ${
                            active
                              ? 'bg-[#172236] text-[#FFD700] font-semibold'
                              : 'text-slate-300 hover:bg-[#131B2C] hover:text-white'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{mod.shortNumber}. {mod.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Row 2: Only the 3–5 Modules Inside Selected Category */
            <div className="flex flex-wrap items-center gap-2">
              {visibleGroupModules.map((mod) => {
                const Icon = mod.icon;
                const active = activeModule === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleSelectModule(mod.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#152033] text-white border border-[#38BDF8]/60 font-semibold'
                        : 'bg-[#0B101B] text-slate-400 border border-[#192232] hover:text-slate-200 hover:border-[#28364F]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#38BDF8]' : 'text-slate-500'}`} />
                    <span>{mod.shortNumber}. {mod.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Full-Width Spacious Workspace Canvas */}
          <main className="pt-2 min-w-0">
            {CORE_SET.has(activeModule) ? (
              <GrowthWorkspacesCore
                state={state}
                metrics={metrics}
                activeModule={activeModule}
                busyKey={busyKey}
                onSelectModule={handleSelectModule}
                onApiCall={handleApiCall}
                onNavigate={onNavigate}
              />
            ) : (
              <GrowthWorkspacesEnterprise
                state={state}
                metrics={metrics}
                activeModule={activeModule}
                busyKey={busyKey}
                onSelectModule={handleSelectModule}
                onApiCall={handleApiCall}
                onNavigate={onNavigate}
              />
            )}
          </main>
        </section>
      </div>
    </div>
  );
};

export default GrowthIntelligencePage;
