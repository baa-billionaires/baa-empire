import React, { useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Globe,
  Megaphone,
  MessageSquare,
  Plus,
  Radio,
  Search,
  Send,
  Sparkles,
  UserPlus,
  Users
} from 'lucide-react';
import {
  BroadcastCampaignType,
  GrowthIntelligenceState,
  GrowthModuleId,
  MarketSegment,
  MarketingAgentRole,
  OutreachChannel
} from '../../types/growthIntelligence';

export interface GrowthWorkspaceSharedProps {
  state: GrowthIntelligenceState;
  metrics: {
    actualRevenueUsd: number;
    monthlyTargetTotalUsd: number;
    revenueGapUsd: number;
    payingStudents: number;
    courseSalesCount: number;
    institutionalContractsActive: number;
    cacUsd: number;
  };
  activeModule: GrowthModuleId;
  busyKey: string | null;
  onSelectModule: (id: GrowthModuleId) => void;
  onApiCall: (
    method: 'POST' | 'PATCH',
    url: string,
    body?: Record<string, unknown>,
    busyLabel?: string
  ) => Promise<boolean>;
  onNavigate?: (page: string) => void;
}

const MARKET_SEGMENTS: MarketSegment[] = [
  'Individual Students',
  'Universities',
  'Secondary Schools',
  'Primary Schools',
  'Vocational Institutions',
  'Training Centres',
  'Businesses',
  'Corporate Organisations',
  'NGOs & Education Programmes',
  'International Education Markets'
];

const MARKETING_AGENTS: MarketingAgentRole[] = [
  'Marketing Strategist',
  'Trend Researcher',
  'Content Creator',
  'Video Script Generator',
  'Creative Director',
  'SEO Agent',
  'Social Media Agent',
  'Email Marketing Agent',
  'Campaign Manager',
  'Marketing Analyst'
];

const BROADCAST_TYPES: BroadcastCampaignType[] = [
  'student_announcement',
  'prospect_followup',
  'institutional_notice',
  'course_launch',
  'newsletter',
  'scholarship_campaign',
  'promotional_offer',
  'abandoned_checkout_recovery',
  'student_reengagement'
];

export const GrowthWorkspacesCore: React.FC<GrowthWorkspaceSharedProps> = ({
  state,
  metrics,
  activeModule,
  busyKey,
  onSelectModule,
  onApiCall,
  onNavigate
}) => {
  // M2 Market Hunter form state
  const [mktSegment, setMktSegment] = useState<MarketSegment>('Universities');
  const [mktGeo, setMktGeo] = useState('West Africa (Nigeria, Ghana)');
  const [mktIndustry, setMktIndustry] = useState('Higher Education & STEM Faculties');
  const [mktProfile, setMktProfile] = useState('Academic Deans & Innovation Directors');

  // M3 B2C Hunter state
  const [b2cName, setB2cName] = useState('');
  const [b2cEmail, setB2cEmail] = useState('');
  const [b2cWhatsapp, setB2cWhatsapp] = useState('');
  const [b2cGeo, setB2cGeo] = useState('Lagos, Nigeria');
  const [b2cInterest, setB2cInterest] = useState('AI Agent Engineering & Prompt Monetization');
  const [b2cProvenance, setB2cProvenance] = useState('Voluntary Academy Orientation Opt-In');

  // M4 B2B Hunter state
  const [b2bName, setB2bName] = useState('');
  const [b2bType, setB2bType] = useState<'University' | 'School' | 'Training Centre' | 'Corporate' | 'NGO' | 'Tech Hub' | 'Professional Dev Org'>('University');
  const [b2bWebsite, setB2bWebsite] = useState('');
  const [b2bContact, setB2bContact] = useState('');
  const [b2bDept, setB2bDept] = useState('Computer Science & Continuing Education');
  const [b2bSeats, setB2bSeats] = useState('75');

  // M5 CRM filter state
  const [crmFilter, setCrmFilter] = useState<'ALL' | 'B2C' | 'B2B' | 'Institutional'>('ALL');
  const [crmSearch, setCrmSearch] = useState('');

  // M6 Outreach state
  const [outreachLeadId, setOutreachLeadId] = useState(state.crmLeads[0]?.id || '');
  const [outreachChannel, setOutreachChannel] = useState<OutreachChannel>('email');

  // M7 Marketing Factory state
  const [mktAgent, setMktAgent] = useState<MarketingAgentRole>('Content Creator');
  const [mktTopic, setMktTopic] = useState('Build Production AI Agents at Billionaires AI Academy');
  const [mktChannel, setMktChannel] = useState('YouTube + LinkedIn + Email');
  const [mktDay, setMktDay] = useState('7');

  // M8 Broadcast state
  const [bcTitle, setBcTitle] = useState('');
  const [bcType, setBcType] = useState<BroadcastCampaignType>('course_launch');
  const [bcChannel, setBcChannel] = useState<'email' | 'whatsapp_business' | 'sms' | 'multi_channel'>('email');
  const [bcAudience, setBcAudience] = useState('Consented Orientation Subscribers');

  // M1: AI GROWTH COMMAND CENTRE
  if (activeModule === 'm1-command') {
    const b2cCount = state.crmLeads.filter((l) => l.leadType === 'B2C' && !l.suppressed).length;
    const b2bCount = state.crmLeads.filter((l) => l.leadType !== 'B2C' && !l.suppressed).length;
    const pendingOutreach = state.outreachQueue.filter((o) => o.approvalStatus === 'pending_approval').length;
    const pendingCourses = state.courseDrafts.filter((c) => c.reviewStatus === 'pending_human_review').length;
    const pendingContracts = state.institutionalPartners.filter((p) => !p.humanContractApproved).length;
    const totalPendingApprovals = pendingOutreach + pendingCourses + pendingContracts;

    return (
      <div className="space-y-6">
        {/* Live Growth KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
            <div className="text-[11px] font-mono text-zinc-400">Verified Actual Revenue</div>
            <div className="text-2xl font-mono font-bold text-emerald-400 tabular-nums">
              ${metrics.actualRevenueUsd.toFixed(2)}
            </div>
            <div className="text-[11px] font-mono text-zinc-500 tabular-nums">
              Target: ${metrics.monthlyTargetTotalUsd.toLocaleString()} / mo
            </div>
          </div>

          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
            <div className="text-[11px] font-mono text-zinc-400">Qualified B2C / B2B Leads</div>
            <div className="text-2xl font-mono font-bold text-white tabular-nums">
              {b2cCount} / {b2bCount}
            </div>
            <div className="text-[11px] font-mono text-zinc-500 tabular-nums">
              {state.marketOpportunities.length} market opportunities tracked
            </div>
          </div>

          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
            <div className="text-[11px] font-mono text-zinc-400">Paying Students &amp; Sales</div>
            <div className="text-2xl font-mono font-bold text-cyan-400 tabular-nums">
              {metrics.payingStudents} · {metrics.courseSalesCount}
            </div>
            <div className="text-[11px] font-mono text-zinc-500 tabular-nums">
              {metrics.institutionalContractsActive} approved contract(s)
            </div>
          </div>

          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
            <div className="text-[11px] font-mono text-zinc-400">Pending Human Approvals</div>
            <div className="text-2xl font-mono font-bold text-amber-300 tabular-nums">
              {totalPendingApprovals}
            </div>
            <div className="text-[11px] font-mono text-zinc-500 tabular-nums">
              Outreach ({pendingOutreach}) · Contracts ({pendingContracts}) · Courses ({pendingCourses})
            </div>
          </div>
        </div>

        {/* Daily Growth Tasks + Weekly/Monthly Reports + Quick Cross-Links */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-heading font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Chief Growth Agent Daily Tasks &amp; Executive Brief</span>
              </h3>
              <button
                type="button"
                disabled={busyKey === 'chief-run'}
                onClick={() =>
                  onApiCall(
                    'POST',
                    '/api/growth-os/chief-agent/orchestrate',
                    {
                      jobType: 'crm_duplicate_audit',
                      assignedAgent: 'Chief Growth Agent',
                      payloadSummary: 'Daily cross-agent CRM hygiene & pipeline health audit'
                    },
                    'chief-run'
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-[11px] font-bold whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {busyKey === 'chief-run' ? 'Running...' : 'Run Chief Sync'}
              </button>
            </div>
            {state.chiefReports[0] && (
              <div className="space-y-3 text-xs">
                <p className="text-zinc-300 leading-relaxed">{state.chiefReports[0].executiveSummary}</p>
                <div className="space-y-1.5 border-t border-zinc-900 pt-3">
                  <div className="font-mono text-[11px] text-amber-300 font-semibold">Escalations Requiring Admin Review</div>
                  {state.chiefReports[0].escalations.map((esc) => (
                    <div key={esc} className="text-zinc-400 font-mono text-[11px]">• {esc}</div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
            <h3 className="text-sm font-heading font-bold text-white">Live Integration Health &amp; Legacy Ecosystem Links</h3>
            <div className="space-y-2 text-xs">
              {state.integrations.map((intg) => (
                <div key={intg.id} className="flex items-center justify-between gap-2 py-1.5 border-b border-zinc-900 last:border-b-0">
                  <div>
                    <div className="text-zinc-200 font-semibold">{intg.name}</div>
                    <div className="text-[11px] font-mono text-zinc-500">{intg.detail}</div>
                  </div>
                  <span
                    className={`font-mono text-[11px] font-bold uppercase shrink-0 ${
                      intg.status === 'connected' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {intg.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
            {onNavigate && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-900">
                <button
                  type="button"
                  onClick={() => onNavigate('leads-dashboard')}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-xs font-mono text-zinc-200 cursor-pointer"
                >
                  Open Unified Leads Output
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('growth-mafia')}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-xs font-mono text-zinc-200 cursor-pointer"
                >
                  Open Legacy Growth MAFIA™
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-xs font-mono text-zinc-200 cursor-pointer"
                >
                  Open Admin Command Vault
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recent Agent Activity */}
        <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-heading font-bold text-white">Recent Multi-Agent Activity &amp; Audit Stream</h3>
            <button
              type="button"
              onClick={() => onSelectModule('m15-autonomy')}
              className="text-xs font-mono text-cyan-400 hover:underline cursor-pointer"
            >
              Configure Controls →
            </button>
          </div>
          <div className="divide-y divide-zinc-900 text-xs">
            {state.auditLogs.slice(0, 6).map((a) => (
              <div key={a.id} className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-emerald-400 font-semibold">{a.actor}</span>
                  <span className="text-zinc-600 mx-1.5">·</span>
                  <span className="text-zinc-200">{a.detail}</span>
                </div>
                <span className="font-mono text-[11px] text-zinc-500 tabular-nums shrink-0">
                  {new Date(a.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // M2: AUTONOMOUS MARKET HUNTER
  if (activeModule === 'm2-market-hunter') {
    const handleMarketScan = async (e: React.FormEvent) => {
      e.preventDefault();
      await onApiCall(
        'POST',
        '/api/growth-os/hunters/market',
        {
          segment: mktSegment,
          geography: mktGeo,
          industry: mktIndustry,
          targetProfile: mktProfile
        },
        'market-scan'
      );
    };

    return (
      <div className="space-y-6">
        <form onSubmit={handleMarketScan} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>Module 2 · Autonomous Market Hunter (10 Segments)</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-mono text-zinc-400">Educational Segment</label>
              <select
                value={mktSegment}
                onChange={(e) => setMktSegment(e.target.value as MarketSegment)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
              >
                {MARKET_SEGMENTS.map((seg) => (
                  <option key={seg} value={seg}>{seg}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-mono text-zinc-400">Geographic Market</label>
              <input
                value={mktGeo}
                onChange={(e) => setMktGeo(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="font-mono text-zinc-400">Industry Focus</label>
              <input
                value={mktIndustry}
                onChange={(e) => setMktIndustry(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="font-mono text-zinc-400">Target Customer Profile</label>
              <input
                value={mktProfile}
                onChange={(e) => setMktProfile(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={busyKey === 'market-scan'}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            {busyKey === 'market-scan' ? 'Researching Market...' : 'Run Market Opportunity Scan'}
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.marketOpportunities.map((opp) => (
            <div key={opp.id} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2 border-b border-zinc-900 pb-2.5">
                <div>
                  <div className="font-mono text-cyan-400 font-semibold">{opp.segment} · {opp.geography}</div>
                  <h3 className="text-sm font-heading font-bold text-white">{opp.targetProfile}</h3>
                </div>
                <span className="font-mono text-emerald-400 font-bold tabular-nums">
                  {opp.demandScore}/100
                </span>
              </div>
              <p className="text-zinc-300 leading-relaxed">{opp.rationale}</p>
              <div className="font-mono text-[11px] text-zinc-400">
                Skills: {opp.emergingSkills.join(', ')}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-zinc-900 font-mono text-[11px] text-zinc-500">
                <span>Est. Pipeline: ${opp.estimatedOpportunityUsd.toLocaleString()}</span>
                <span className="uppercase">{opp.generationMode}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // M3: B2C STUDENT HUNTER
  if (activeModule === 'm3-b2c-hunter') {
    const b2cLeads = state.crmLeads.filter((l) => l.leadType === 'B2C');
    const handleAddB2C = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!b2cName.trim()) return;
      const ok = await onApiCall(
        'POST',
        '/api/growth-os/hunters/b2c',
        {
          fullName: b2cName.trim(),
          email: b2cEmail.trim() || null,
          phoneWhatsapp: b2cWhatsapp.trim() || null,
          geography: b2cGeo.trim(),
          interest: b2cInterest.trim(),
          sourceProvenance: b2cProvenance.trim(),
          consentStatus: 'verified_opt_in'
        },
        'b2c-capture'
      );
      if (ok) {
        setB2cName('');
        setB2cEmail('');
        setB2cWhatsapp('');
      }
    };

    return (
      <div className="space-y-6">
        <form onSubmit={handleAddB2C} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-emerald-400" />
              <span>Module 3 · Consent-Based B2C Student Hunter</span>
            </h2>
            <p className="text-xs text-zinc-400">
              Captures only voluntary registrations, approved integrations, and consented learners with explicit provenance &amp; duplicate detection. Never harvests private student databases.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <input
              value={b2cName}
              onChange={(e) => setB2cName(e.target.value)}
              placeholder="Prospective Student Name *"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
              required
            />
            <input
              value={b2cEmail}
              onChange={(e) => setB2cEmail(e.target.value)}
              placeholder="Consented Email (Optional)"
              type="email"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            />
            <input
              value={b2cWhatsapp}
              onChange={(e) => setB2cWhatsapp(e.target.value)}
              placeholder="Consented WhatsApp (Optional)"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            />
            <input
              value={b2cGeo}
              onChange={(e) => setB2cGeo(e.target.value)}
              placeholder="Location"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            />
            <input
              value={b2cInterest}
              onChange={(e) => setB2cInterest(e.target.value)}
              placeholder="Course / Learning Interest"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            />
            <input
              value={b2cProvenance}
              onChange={(e) => setB2cProvenance(e.target.value)}
              placeholder="Source Provenance"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            />
          </div>
          <button
            type="submit"
            disabled={busyKey === 'b2c-capture'}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            {busyKey === 'b2c-capture' ? 'Qualifying...' : 'Qualify Consented B2C Prospect'}
          </button>
        </form>

        <div className="space-y-3">
          {b2cLeads.map((lead) => (
            <div key={lead.id} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="font-mono text-emerald-400 font-bold">
                  {lead.leadCode} · {lead.fullNameOrOrg} · Score {lead.leadScore}/100
                </div>
                <div className="text-zinc-300">
                  Interest: {lead.interest} · Location: {lead.geography}
                </div>
                <div className="font-mono text-[11px] text-zinc-500">
                  Provenance: {lead.sourceProvenance} · Consent: {lead.consentStatus}
                </div>
              </div>
              <div className="text-right font-mono text-[11px] text-cyan-300 shrink-0">
                {lead.nextRecommendedAction}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // M4: B2B INSTITUTION HUNTER
  if (activeModule === 'm4-b2b-hunter') {
    const handleAddB2B = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!b2bName.trim() || !b2bWebsite.trim()) return;
      const ok = await onApiCall(
        'POST',
        '/api/growth-os/hunters/b2b',
        {
          institutionName: b2bName.trim(),
          institutionType: b2bType,
          officialWebsite: b2bWebsite.trim(),
          officialContactChannel: b2bContact.trim(),
          departmentFocus: b2bDept.trim(),
          seatLicences: Number(b2bSeats) || 50
        },
        'b2b-capture'
      );
      if (ok) {
        setB2bName('');
        setB2bWebsite('');
        setB2bContact('');
      }
    };

    return (
      <div className="space-y-6">
        <form onSubmit={handleAddB2B} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-cyan-400" />
            <span>Module 4 · B2B Institution Hunter (Public Websites &amp; Official Contacts Only)</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <input
              value={b2bName}
              onChange={(e) => setB2bName(e.target.value)}
              placeholder="Institution / Corporate Name *"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
              required
            />
            <select
              value={b2bType}
              onChange={(e) => setB2bType(e.target.value as typeof b2bType)}
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            >
              <option value="University">University</option>
              <option value="School">School</option>
              <option value="Training Centre">Training Centre</option>
              <option value="Corporate">Corporate</option>
              <option value="NGO">NGO</option>
              <option value="Tech Hub">Tech Hub</option>
              <option value="Professional Dev Org">Professional Dev Org</option>
            </select>
            <input
              value={b2bWebsite}
              onChange={(e) => setB2bWebsite(e.target.value)}
              placeholder="Official Website (https://...) *"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
              required
            />
            <input
              value={b2bContact}
              onChange={(e) => setB2bContact(e.target.value)}
              placeholder="Official Public Contact Email"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            />
            <input
              value={b2bDept}
              onChange={(e) => setB2bDept(e.target.value)}
              placeholder="Department / Training Need"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            />
            <input
              value={b2bSeats}
              onChange={(e) => setB2bSeats(e.target.value)}
              type="number"
              min="10"
              placeholder="Estimated Seats"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={busyKey === 'b2b-capture'}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            {busyKey === 'b2b-capture' ? 'Profiling...' : 'Profile Institution & Generate Package'}
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.institutionalPartners.map((inst) => (
            <div key={inst.id} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-cyan-400">{inst.institutionType} · {inst.departmentFocus}</div>
                  <h3 className="text-sm font-heading font-bold text-white">{inst.institutionName}</h3>
                </div>
                <span className="font-mono text-emerald-400 font-bold tabular-nums">
                  ${inst.estimatedContractUsd.toLocaleString()}
                </span>
              </div>
              <div className="font-mono text-[11px] text-zinc-400">
                Website: {inst.officialWebsite} · Channel: {inst.officialContactChannel}
              </div>
              <div className="text-zinc-300">Package: {inst.recommendedPackage}</div>
              <div className="font-mono text-[11px] text-zinc-500 tabular-nums">
                Relevance {inst.relevanceScore}/100 · Demand {inst.demandScore}/100 · Access {inst.accessibilityScore}/100
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // M5: LEAD INTELLIGENCE AND SHARED CRM
  if (activeModule === 'm5-crm') {
    const visibleLeads = state.crmLeads.filter((l) => {
      if (crmFilter !== 'ALL' && l.leadType !== crmFilter) return false;
      if (!crmSearch.trim()) return true;
      const q = crmSearch.trim().toLowerCase();
      return (
        l.fullNameOrOrg.toLowerCase().includes(q) ||
        l.leadCode.toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        l.interest.toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              <span>Module 5 · Central Shared Lead Intelligence &amp; CRM</span>
            </h2>
            <p className="text-xs text-zinc-400">
              Single source of truth shared across all 16 growth modules with duplicate prevention, consent records, pipeline value, and instant suppression enforcement.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={crmSearch}
                onChange={(e) => setCrmSearch(e.target.value)}
                placeholder="Search CRM..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-white"
              />
            </div>
            <select
              value={crmFilter}
              onChange={(e) => setCrmFilter(e.target.value as typeof crmFilter)}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-white"
            >
              <option value="ALL">All Leads ({state.crmLeads.length})</option>
              <option value="B2C">B2C</option>
              <option value="B2B">B2B</option>
              <option value="Institutional">Institutional</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 font-mono text-[11px] text-zinc-400 uppercase">
                <th className="py-3 px-4">Lead / Provenance</th>
                <th className="py-3 px-4">Type &amp; Score</th>
                <th className="py-3 px-4">Consent</th>
                <th className="py-3 px-4">Pipeline Stage</th>
                <th className="py-3 px-4">Est. Value</th>
                <th className="py-3 px-4 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {visibleLeads.map((l) => (
                <tr key={l.id} className="hover:bg-zinc-900/40">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{l.fullNameOrOrg}</div>
                    <div className="font-mono text-[11px] text-zinc-400">{l.leadCode} · {l.email || l.officialWebsite || 'No email'}</div>
                    <div className="text-[11px] text-zinc-500">{l.sourceProvenance}</div>
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <div className="text-cyan-400">{l.leadType}</div>
                    <div className="text-zinc-400 tabular-nums">Score {l.leadScore}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px]">
                    <span className={l.suppressed ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                      {l.consentStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-zinc-200">{l.pipelineStage}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-emerald-400">${l.estimatedValueUsd}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {!l.suppressed && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              onApiCall(
                                'PATCH',
                                `/api/growth-os/crm/leads/${l.id}`,
                                { pipelineStage: 'Proposal Sent', qualificationStatus: 'proposal_sent' },
                                `stage-${l.id}`
                              )
                            }
                            className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-700 text-[11px] font-mono text-zinc-200 whitespace-nowrap cursor-pointer"
                          >
                            Advance
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onApiCall(
                                'PATCH',
                                `/api/growth-os/crm/leads/${l.id}`,
                                { optOut: true },
                                `optout-${l.id}`
                              )
                            }
                            className="px-2.5 py-1 rounded bg-zinc-900 border border-rose-500/40 text-[11px] font-mono text-rose-300 whitespace-nowrap cursor-pointer"
                          >
                            Opt-Out / Suppress
                          </button>
                        </>
                      )}
                      {l.suppressed && (
                        <span className="font-mono text-[11px] text-rose-400 font-bold">SUPPRESSED</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // M6: AI OUTREACH COMMANDER
  if (activeModule === 'm6-outreach') {
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>Module 6 · AI Outreach Commander (Frequency, Opt-Out &amp; Approval Enforced)</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <select
              value={outreachLeadId}
              onChange={(e) => setOutreachLeadId(e.target.value)}
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            >
              {state.crmLeads.map((l) => (
                <option key={l.id} value={l.id}>{l.leadCode} — {l.fullNameOrOrg} ({l.consentStatus})</option>
              ))}
            </select>
            <select
              value={outreachChannel}
              onChange={(e) => setOutreachChannel(e.target.value as OutreachChannel)}
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            >
              <option value="email">Email</option>
              <option value="whatsapp_business">WhatsApp Business</option>
              <option value="sms">SMS</option>
              <option value="professional_network">Permitted Professional Network</option>
              <option value="website_enquiry">Website Enquiry Channel</option>
            </select>
            <button
              type="button"
              disabled={busyKey === 'gen-outreach' || !outreachLeadId}
              onClick={() =>
                onApiCall(
                  'POST',
                  '/api/growth-os/outreach/generate',
                  { leadId: outreachLeadId, channel: outreachChannel },
                  'gen-outreach'
                )
              }
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {busyKey === 'gen-outreach' ? 'Drafting...' : 'Draft Compliant Outreach'}
            </button>
          </div>
          <div className="text-[11px] font-mono text-zinc-500 tabular-nums">
            Daily Send Cap Used: {state.policy.dailyCommsUsedToday} / {state.policy.dailyCommLimit}
          </div>
        </div>

        <div className="space-y-4">
          {state.outreachQueue.map((item) => (
            <div key={item.id} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-900 pb-2.5">
                <div>
                  <div className="font-mono text-cyan-400 uppercase">{item.channel} · To: {item.leadName}</div>
                  <div className="font-semibold text-white">{item.subject}</div>
                </div>
                <div className="font-mono text-[11px]">
                  <span className={item.approvalStatus === 'dispatched' ? 'text-emerald-400 font-bold' : item.approvalStatus === 'blocked' ? 'text-rose-400 font-bold' : 'text-amber-300 font-bold'}>
                    {item.approvalStatus.toUpperCase()}
                  </span>
                  <span className="text-zinc-500 ml-2">({item.deliveryMode})</span>
                </div>
              </div>
              <p className="text-zinc-300">{item.messageBody}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-900">
                <span className="font-mono text-[11px] text-zinc-500">{item.stopCondition}</span>
                {item.approvalStatus !== 'dispatched' && item.approvalStatus !== 'blocked' && (
                  <button
                    type="button"
                    disabled={busyKey === `disp-${item.id}`}
                    onClick={() =>
                      onApiCall('POST', `/api/growth-os/outreach/${item.id}/dispatch`, {}, `disp-${item.id}`)
                    }
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Approve &amp; Dispatch</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // M7: AI MARKETING FACTORY (10 AGENTS + 30-DAY CALENDAR)
  if (activeModule === 'm7-marketing-factory') {
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Module 7 · AI Marketing Factory (10 Specialist Agents &amp; 30-Day Calendar)</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <select
              value={mktAgent}
              onChange={(e) => setMktAgent(e.target.value as MarketingAgentRole)}
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            >
              {MARKETING_AGENTS.map((ag) => (
                <option key={ag} value={ag}>{ag}</option>
              ))}
            </select>
            <input
              value={mktTopic}
              onChange={(e) => setMktTopic(e.target.value)}
              placeholder="Campaign / Content Topic"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white md:col-span-2"
            />
            <div className="flex gap-2">
              <input
                value={mktDay}
                onChange={(e) => setMktDay(e.target.value)}
                type="number"
                min="1"
                max="30"
                className="w-20 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-mono"
                title="Calendar Day (1-30)"
              />
              <button
                type="button"
                disabled={busyKey === 'gen-mkt'}
                onClick={() =>
                  onApiCall(
                    'POST',
                    '/api/growth-os/marketing/generate',
                    {
                      agentRole: mktAgent,
                      topic: mktTopic,
                      channel: mktChannel,
                      scheduledDay: Number(mktDay) || 1
                    },
                    'gen-mkt'
                  )
                }
                className="flex-1 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                {busyKey === 'gen-mkt' ? 'Generating...' : 'Generate Asset'}
              </button>
            </div>
          </div>
          <div className="font-mono text-[11px] text-zinc-500 tabular-nums">
            Committed Marketing Budget: ${state.policy.marketingBudgetCommittedUsd} / ${state.policy.marketingBudgetCapUsd} cap
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.marketingAssets.map((asset) => (
            <div key={asset.id} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2 border-b border-zinc-900 pb-2">
                <div>
                  <div className="font-mono text-cyan-400">
                    {asset.agentRole} · Day {asset.scheduledDay}/30 · {asset.channel}
                  </div>
                  <h3 className="text-sm font-heading font-bold text-white">{asset.title}</h3>
                </div>
                <span className={`font-mono text-[11px] font-bold uppercase ${asset.approvalStatus === 'approved' ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {asset.approvalStatus}
                </span>
              </div>
              <p className="text-zinc-300 leading-relaxed">{asset.contentBody}</p>
              <div className="flex items-center justify-between pt-2 border-t border-zinc-900 font-mono text-[11px]">
                <span className="text-zinc-500">
                  Budget: ${asset.estimatedBudgetUsd} · {asset.generationMode}
                </span>
                {asset.approvalStatus === 'pending_approval' && (
                  <button
                    type="button"
                    onClick={() => onApiCall('POST', `/api/growth-os/marketing/${asset.id}/approve`, {}, `app-mkt-${asset.id}`)}
                    className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold cursor-pointer"
                  >
                    Approve Asset
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // M8: BROADCASTING COMMAND CENTRE
  const handleCreateBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcTitle.trim()) return;
    const ok = await onApiCall(
      'POST',
      '/api/growth-os/broadcasts/create',
      {
        title: bcTitle.trim(),
        campaignType: bcType,
        channel: bcChannel,
        audienceSegment: bcAudience
      },
      'create-bc'
    );
    if (ok) setBcTitle('');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreateBroadcast} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
        <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
          <Radio className="w-4 h-4 text-amber-400" />
          <span>Module 8 · Broadcasting Command Centre (Announcements, Recovery &amp; Opt-Out Control)</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <input
            value={bcTitle}
            onChange={(e) => setBcTitle(e.target.value)}
            placeholder="Campaign / Announcement Title *"
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            required
          />
          <select
            value={bcType}
            onChange={(e) => setBcType(e.target.value as BroadcastCampaignType)}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
          >
            {BROADCAST_TYPES.map((t) => (
              <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
            ))}
          </select>
          <select
            value={bcChannel}
            onChange={(e) => setBcChannel(e.target.value as typeof bcChannel)}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
          >
            <option value="email">Email Gateway</option>
            <option value="whatsapp_business">WhatsApp Business API</option>
            <option value="sms">SMS Gateway</option>
            <option value="multi_channel">Multi-Channel</option>
          </select>
          <input
            value={bcAudience}
            onChange={(e) => setBcAudience(e.target.value)}
            placeholder="Audience Segment"
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
          />
        </div>
        <button
          type="submit"
          disabled={busyKey === 'create-bc'}
          className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 inline mr-1" />
          Create Compliant Broadcast Campaign
        </button>
      </form>

      <div className="space-y-4">
        {state.broadcastCampaigns.map((bc) => (
          <div key={bc.id} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-900 pb-2.5">
              <div>
                <div className="font-mono text-cyan-400 uppercase">{bc.campaignType.replace(/_/g, ' ')} · {bc.channel}</div>
                <h3 className="text-sm font-heading font-bold text-white">{bc.title}</h3>
              </div>
              <span className={`font-mono text-[11px] font-bold uppercase ${bc.status === 'sent_live' ? 'text-emerald-400' : bc.status === 'simulated_run' ? 'text-cyan-400' : 'text-amber-300'}`}>
                {bc.status.replace(/_/g, ' ')}
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-[11px] tabular-nums">
              <div>Eligible Opted-In: <span className="text-white">{bc.recipientCount}</span></div>
              <div>Suppressed Excluded: <span className="text-rose-400">{bc.suppressedCount}</span></div>
              <div>Bounced / Opted-Out: <span className="text-zinc-300">{bc.bouncedCount} / {bc.optedOutCount}</span></div>
              <div>Provider: <span className={bc.providerStatus === 'connected' ? 'text-emerald-400' : 'text-amber-400'}>{bc.providerStatus.replace('_', ' ')}</span></div>
            </div>
            {bc.status === 'draft' && (
              <div className="pt-2 border-t border-zinc-900">
                <button
                  type="button"
                  disabled={busyKey === `exec-bc-${bc.id}`}
                  onClick={() => onApiCall('POST', `/api/growth-os/broadcasts/${bc.id}/execute`, {}, `exec-bc-${bc.id}`)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Approve &amp; Execute Broadcast</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
