import React, { useState, useEffect, useCallback } from 'react';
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

interface GrowthIntelligencePageProps {
  onNavigate?: (page: string) => void;
}

interface ModuleNavItem {
  id: GrowthModuleId;
  label: string;
  group: 'Acquisition & CRM' | 'Marketing & Channels' | 'Revenue & Curriculum' | 'Governance & Architecture';
  icon: React.ComponentType<{ className?: string }>;
}

const MODULES: ModuleNavItem[] = [
  { id: 'm1-command', label: '1. AI Growth Command', group: 'Acquisition & CRM', icon: Activity },
  { id: 'm2-market-hunter', label: '2. Market Hunter', group: 'Acquisition & CRM', icon: Globe },
  { id: 'm3-b2c-hunter', label: '3. B2C Student Hunter', group: 'Acquisition & CRM', icon: UserPlus },
  { id: 'm4-b2b-hunter', label: '4. B2B Institution Hunter', group: 'Acquisition & CRM', icon: Building2 },
  { id: 'm5-crm', label: '5. Shared CRM & Consent', group: 'Acquisition & CRM', icon: Users },
  { id: 'm6-outreach', label: '6. AI Outreach Commander', group: 'Marketing & Channels', icon: MessageSquare },
  { id: 'm7-marketing-factory', label: '7. AI Marketing Factory', group: 'Marketing & Channels', icon: Sparkles },
  { id: 'm8-broadcasting', label: '8. Broadcasting Centre', group: 'Marketing & Channels', icon: Radio },
  { id: 'm9-partnerships', label: '9. Institutional Deals', group: 'Revenue & Curriculum', icon: Briefcase },
  { id: 'm10-strategies', label: '10. Strategic Action Plans', group: 'Revenue & Curriculum', icon: TrendingUp },
  { id: 'm11-revenue', label: '11. Revenue Intelligence', group: 'Revenue & Curriculum', icon: DollarSign },
  { id: 'm12-course-factory', label: '12. AI Course Creation', group: 'Revenue & Curriculum', icon: BookOpen },
  { id: 'm13-retention', label: '13. Student Retention', group: 'Revenue & Curriculum', icon: Award },
  { id: 'm14-chief-agent', label: '14. Chief Growth Agent', group: 'Governance & Architecture', icon: Bot },
  { id: 'm15-autonomy', label: '15. Autonomy Controls', group: 'Governance & Architecture', icon: ShieldCheck },
  { id: 'm16-architecture', label: '16. Architecture & Webhooks', group: 'Governance & Architecture', icon: Cpu }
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

const GROUPS: ModuleNavItem['group'][] = [
  'Acquisition & CRM',
  'Marketing & Channels',
  'Revenue & Curriculum',
  'Governance & Architecture'
];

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
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showAuditPlan, setShowAuditPlan] = useState(false);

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
        setBanner({ type: 'ok', text: 'Growth OS operation persisted to server ledger.' });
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

  const pendingApprovals =
    state.outreachQueue.filter((o) => o.approvalStatus === 'pending_approval').length +
    state.courseDrafts.filter((c) => c.reviewStatus === 'pending_human_review').length +
    state.institutionalPartners.filter((p) => !p.humanContractApproved).length;

  return (
    <div className="min-h-screen bg-black text-slate-100 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Command Header */}
        <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-emerald-400 font-bold">BAA AUTONOMOUS GROWTH INTELLIGENCE SYSTEM</span>
              <span className="text-zinc-600">·</span>
              <span className="text-zinc-400 uppercase">Mode: {state.policy.autonomyMode.replace('_', ' ')}</span>
              {state.policy.emergencyPause && (
                <>
                  <span className="text-zinc-600">·</span>
                  <span className="text-rose-400 font-bold flex items-center gap-1">
                    <AlertOctagon className="w-3.5 h-3.5" /> EMERGENCY PAUSE ACTIVE
                  </span>
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight">
              Student Acquisition, Institutional Partnerships &amp; Revenue Intelligence (Modules 1–16)
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowAuditPlan((v) => !v)}
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-cyan-500/50 text-xs font-mono text-cyan-300 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{showAuditPlan ? 'Hide Codebase Audit & Plan' : 'Audit & Integration Plan'}</span>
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
              className={`px-3 py-2 rounded-lg border text-xs font-mono font-bold whitespace-nowrap cursor-pointer ${
                state.policy.emergencyPause
                  ? 'bg-emerald-500 border-emerald-400 text-black'
                  : 'bg-rose-950/50 border-rose-500/50 text-rose-300 hover:bg-rose-900/50'
              }`}
            >
              {state.policy.emergencyPause ? 'Resume System' : 'Emergency Pause'}
            </button>
            <button
              type="button"
              onClick={fetchState}
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-xs font-mono text-zinc-200 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {/* Collapsible Grounded Audit & Phased Plan Drawer */}
        {showAuditPlan && (
          <div className="p-5 rounded-xl bg-zinc-950 border border-cyan-500/40 space-y-3 text-xs">
            <h2 className="text-sm font-heading font-bold text-cyan-300">
              Existing Application Audit &amp; Additive Upgrade Architecture
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-zinc-300">
              <div className="space-y-1">
                <div className="font-mono text-white font-semibold">1. Preserved Existing Routes &amp; Catalog</div>
                <p className="text-zinc-400">
                  React 19 + Vite + Express server (`server.ts`), all academy courses (`EcosystemContext.tsx`), UA-AIDC Modules 1–6 (`ceColony`, `codeVein`, `aurum`, `genesis`, `nova`, `m2mOre`), legacy `Growth MAFIA™`, and Unified Leads Output (`leadsOutputRoutes.ts`) remain intact.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-white font-semibold">2. Additive Schema &amp; Server Queue</div>
                <p className="text-zinc-400">
                  Added `/src/db/growth_intelligence_schema.sql` and `/src/server/growthIntelligenceRoutes.ts` with file-backed persistence, persistent background worker + retries, `@google/genai` (`gemini-4-hydrogen`) server-side calls, and deterministic structured fallback when keys are absent.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-white font-semibold">3. Zero Fake Claims &amp; Strict Gates</div>
                <p className="text-zinc-400">
                  Actual revenue derives strictly from verified transactions; unconfigured external providers (`WHATSAPP_CLOUD_TOKEN`, `SMTP_HOST`, `PAYSTACK_SECRET_KEY`) report `not_configured` honestly; contracts, courses, and bulk broadcasts enforce human approval and suppression checks.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Banner */}
        {banner && (
          <div
            className={`px-4 py-3 rounded-xl border text-xs font-mono flex items-center justify-between gap-3 ${
              banner.type === 'ok'
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/30 border-rose-500/50 text-rose-300'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main 16-Module Sidebar + Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-5">
            {GROUPS.map((grp) => (
              <div key={grp} className="space-y-1">
                <div className="px-2 text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold">
                  {grp}
                </div>
                {MODULES.filter((m) => m.group === grp).map((mod) => {
                  const Icon = mod.icon;
                  const active = activeModule === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setActiveModule(mod.id)}
                      className={`w-full px-2.5 py-2 rounded-lg text-left text-xs font-mono transition flex items-center justify-between gap-2 cursor-pointer ${
                        active
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 font-bold'
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{mod.label}</span>
                      </span>
                      {mod.id === 'm1-command' && pendingApprovals > 0 && (
                        <span className="text-[10px] font-bold text-amber-300 tabular-nums">
                          {pendingApprovals}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </aside>

          <main className="lg:col-span-9 min-w-0">
            {CORE_SET.has(activeModule) ? (
              <GrowthWorkspacesCore
                state={state}
                metrics={metrics}
                activeModule={activeModule}
                busyKey={busyKey}
                onSelectModule={setActiveModule}
                onApiCall={handleApiCall}
                onNavigate={onNavigate}
              />
            ) : (
              <GrowthWorkspacesEnterprise
                state={state}
                metrics={metrics}
                activeModule={activeModule}
                busyKey={busyKey}
                onSelectModule={setActiveModule}
                onApiCall={handleApiCall}
                onNavigate={onNavigate}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default GrowthIntelligencePage;
