import React, { useState } from 'react';
import {
  AlertOctagon,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Cpu,
  DollarSign,
  Plus,
  RefreshCw,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { GrowthWorkspaceSharedProps } from './GrowthWorkspacesCore';
import { AutonomyMode } from '../../types/growthIntelligence';

export const GrowthWorkspacesEnterprise: React.FC<GrowthWorkspaceSharedProps> = ({
  state,
  metrics,
  activeModule,
  busyKey,
  onApiCall
}) => {
  // M11 Verified Transaction form
  const [txBuyer, setTxBuyer] = useState('');
  const [txAmount, setTxAmount] = useState('199');
  const [txStream, setTxStream] = useState<'b2c_course' | 'subscription' | 'b2b_licence' | 'institutional_contract'>('b2c_course');

  // M12 Course Factory form
  const [courseTitle, setCourseTitle] = useState('');
  const [courseSegment, setCourseSegment] = useState('Universities & Tech Teams');
  const [coursePrice, setCoursePrice] = useState('149');

  // M15 Controls form
  const [newSuppressEmail, setNewSuppressEmail] = useState('');

  // M16 Webhook simulator state
  const [whSource, setWhSource] = useState<'paystack' | 'whatsapp_cloud' | 'email_provider' | 'website_form'>('website_form');
  const [whEventType, setWhEventType] = useState('student.consultation_booked');
  const [whSummary, setWhSummary] = useState('Verified consultation booked via Academy landing page');

  // M9: INSTITUTIONAL PARTNERSHIP ENGINE
  if (activeModule === 'm9-partnerships') {
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-cyan-400" />
            <span>Module 9 · Institutional Partnership Engine (Mandatory Human Contract Sign-Off)</span>
          </h2>
          <p className="text-xs text-zinc-400">
            Manages university cohort licences, corporate training deals, meeting scheduling, and negotiation pipelines. Automated contracts require explicit human executive approval.
          </p>
        </div>

        <div className="space-y-4">
          {state.institutionalPartners.map((p) => (
            <div key={p.id} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-900 pb-3">
                <div>
                  <div className="font-mono text-cyan-400">{p.institutionType} · {p.seatLicences} Seats</div>
                  <h3 className="text-base font-heading font-bold text-white">{p.institutionName}</h3>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-emerald-400 font-bold text-sm">${p.estimatedContractUsd.toLocaleString()}</div>
                  <div className={p.humanContractApproved ? 'text-emerald-400' : 'text-amber-300'}>
                    {p.negotiationStage}
                  </div>
                </div>
              </div>
              <p className="text-zinc-300">{p.proposalSummary}</p>
              <div className="font-mono text-[11px] text-zinc-400">
                Official Contact: {p.officialContactChannel} · Package: {p.recommendedPackage}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-900">
                <span className="font-mono text-[11px] text-zinc-500">
                  {p.humanContractApproved ? `Approved by ${p.approvedBy}` : 'Human executive signature required before contract issuance'}
                </span>
                {!p.humanContractApproved && (
                  <button
                    type="button"
                    disabled={busyKey === `app-part-${p.id}`}
                    onClick={() =>
                      onApiCall(
                        'PATCH',
                        `/api/growth-os/partnerships/${p.id}`,
                        { approveContract: true, approvedBy: 'Academy Human Executive' },
                        `app-part-${p.id}`
                      )
                    }
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    Approve Contractual Commitment
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // M10: THREE AUTONOMOUS STRATEGIC ACTION AGENTS
  if (activeModule === 'm10-strategies') {
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Module 10 · Three Strategic Action Agents (Conservative · Base Case · Ambitious)</span>
          </h2>
          <p className="text-xs text-zinc-400">
            Select the academy’s active strategic posture based on budget tolerance, CAC discipline, and confidence scores.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {state.strategicPlans.map((plan) => (
            <div
              key={plan.id}
              className={`p-5 rounded-xl bg-zinc-950 border flex flex-col justify-between space-y-4 ${
                plan.aiRecommended ? 'border-emerald-500/70' : 'border-zinc-800'
              }`}
            >
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-heading font-bold text-white">{plan.tier} Action</h3>
                  {plan.aiRecommended && (
                    <span className="font-mono text-[11px] font-bold text-emerald-400 uppercase">
                      AI Recommended
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono tabular-nums py-2 border-y border-zinc-900">
                  <div>
                    <div className="text-[10px] text-zinc-500">Monthly Budget</div>
                    <div className="text-white font-bold">${plan.recommendedBudgetUsd}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500">Confidence</div>
                    <div className="text-cyan-400 font-bold">{plan.confidencePct}%</div>
                  </div>
                </div>
                <div className="text-emerald-400 font-mono font-bold">{plan.expectedRevenueRange}</div>
                <div className="space-y-1">
                  <div className="font-mono text-[11px] text-zinc-400 font-semibold">Daily Actions</div>
                  {plan.dailyActions.map((act) => (
                    <div key={act} className="text-zinc-300">• {act}</div>
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="font-mono text-[11px] text-zinc-400 font-semibold">Weekly Targets</div>
                  {plan.weeklyTargets.map((t) => (
                    <div key={t} className="text-zinc-300">• {t}</div>
                  ))}
                </div>
                <div className="text-[11px] text-zinc-500">{plan.riskNotes}</div>
              </div>

              <button
                type="button"
                onClick={() => onApiCall('POST', '/api/growth-os/strategies/select', { tier: plan.tier }, `sel-${plan.tier}`)}
                className={`w-full py-2 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                  plan.aiRecommended
                    ? 'bg-emerald-500 text-black'
                    : 'bg-zinc-900 border border-zinc-700 hover:border-emerald-500/50 text-white'
                }`}
              >
                {plan.aiRecommended ? 'Active Recommended Strategy' : `Activate ${plan.tier}`}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // M11: REVENUE GOAL INTELLIGENCE
  if (activeModule === 'm11-revenue') {
    const chartData = state.revenueTargets.slice(0, 3).map((t) => ({
      period: t.period.toUpperCase(),
      TargetUsd: t.b2cTargetUsd + t.b2bTargetUsd + t.institutionalTargetUsd,
      VerifiedActualUsd: t.period === 'monthly' || t.period === 'weekly' || t.period === 'daily' ? metrics.actualRevenueUsd : 0
    }));

    const handleRecordTx = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!txBuyer.trim()) return;
      const ok = await onApiCall(
        'POST',
        '/api/growth-os/revenue/verify-transaction',
        {
          buyerLabel: txBuyer.trim(),
          amountUsd: Number(txAmount) || 99,
          sourceStream: txStream,
          verificationSource: 'verified_internal_ledger'
        },
        'verify-tx'
      );
      if (ok) setTxBuyer('');
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono tabular-nums">
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
            <div className="text-[11px] text-zinc-400">Verified Actual Revenue</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">${metrics.actualRevenueUsd.toFixed(2)}</div>
          </div>
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
            <div className="text-[11px] text-zinc-400">Monthly Target</div>
            <div className="text-2xl font-bold text-white mt-1">${metrics.monthlyTargetTotalUsd.toLocaleString()}</div>
          </div>
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
            <div className="text-[11px] text-zinc-400">Gap to Target</div>
            <div className="text-2xl font-bold text-amber-300 mt-1">${metrics.revenueGapUsd.toLocaleString()}</div>
          </div>
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
            <div className="text-[11px] text-zinc-400">Verified CAC</div>
            <div className="text-2xl font-bold text-cyan-400 mt-1">${metrics.cacUsd.toFixed(2)}</div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
          <h3 className="text-sm font-heading font-bold text-white">
            Verified Revenue vs Target Horizon (Strictly Derived From Verified Transactions)
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="period" stroke="#a1a1aa" fontSize={11} />
                <YAxis stroke="#a1a1aa" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', fontSize: 12 }} />
                <Bar dataKey="TargetUsd" fill="#3f3f46" name="Target ($)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="VerifiedActualUsd" fill="#10b981" name="Verified Actual ($)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form onSubmit={handleRecordTx} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <h3 className="text-sm font-heading font-bold text-white flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Record Verified Student / Institutional Payment Entry</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <input
              value={txBuyer}
              onChange={(e) => setTxBuyer(e.target.value)}
              placeholder="Verified Buyer / Cohort Label *"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white md:col-span-2"
              required
            />
            <select
              value={txStream}
              onChange={(e) => setTxStream(e.target.value as typeof txStream)}
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            >
              <option value="b2c_course">B2C Course Sale</option>
              <option value="subscription">Subscription</option>
              <option value="b2b_licence">B2B Seat Licence</option>
              <option value="institutional_contract">Institutional Contract</option>
            </select>
            <input
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              type="number"
              min="1"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={busyKey === 'verify-tx'}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold cursor-pointer"
          >
            Record Verified Ledger Entry
          </button>
        </form>

        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 font-mono text-[11px] text-zinc-400 uppercase">
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Buyer</th>
                <th className="py-3 px-4">Stream</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Verified Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-mono tabular-nums">
              {state.verifiedTransactions.map((t) => (
                <tr key={t.id}>
                  <td className="py-2.5 px-4 text-white">{t.reference}</td>
                  <td className="py-2.5 px-4 font-sans text-zinc-200">{t.buyerLabel}</td>
                  <td className="py-2.5 px-4 text-cyan-400">{t.sourceStream}</td>
                  <td className="py-2.5 px-4 text-zinc-400">{t.verificationSource}</td>
                  <td className="py-2.5 px-4 text-emerald-400 font-bold">${t.amountUsd.toFixed(2)} {t.currency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // M12: AI COURSE DEMAND & CREATION
  if (activeModule === 'm12-course-factory') {
    const handleCreateCourse = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!courseTitle.trim()) return;
      const ok = await onApiCall(
        'POST',
        '/api/growth-os/courses/generate',
        {
          title: courseTitle.trim(),
          targetSegment: courseSegment,
          suggestedPriceUsd: Number(coursePrice) || 149
        },
        'gen-course'
      );
      if (ok) setCourseTitle('');
    };

    return (
      <div className="space-y-6">
        <form onSubmit={handleCreateCourse} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>Module 12 · AI Course Demand &amp; Creation (Human Dean Approval Required Before Publish)</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <input
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              placeholder="New Demand-Backed Course Title *"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
              required
            />
            <input
              value={courseSegment}
              onChange={(e) => setCourseSegment(e.target.value)}
              placeholder="Target Learner / Institutional Segment"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
            />
            <input
              value={coursePrice}
              onChange={(e) => setCoursePrice(e.target.value)}
              type="number"
              min="29"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={busyKey === 'gen-course'}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 inline mr-1" />
            {busyKey === 'gen-course' ? 'Synthesizing Curriculum...' : 'Generate Curriculum Draft for Review'}
          </button>
        </form>

        <div className="space-y-4">
          {state.courseDrafts.map((c) => (
            <div key={c.id} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-900 pb-2.5">
                <div>
                  <div className="font-mono text-cyan-400">{c.targetSegment} · ${c.suggestedPriceUsd} USD</div>
                  <h3 className="text-base font-heading font-bold text-white">{c.title}</h3>
                </div>
                <span className={`font-mono text-[11px] font-bold uppercase ${c.reviewStatus === 'approved_for_catalog' ? 'text-emerald-400' : c.reviewStatus === 'rejected' ? 'text-rose-400' : 'text-amber-300'}`}>
                  {c.reviewStatus.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-zinc-300">{c.marketingDescription}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-[11px] text-zinc-400">
                <div>Modules: {c.modules.map((m) => m.title).join(' | ')}</div>
                <div>Quizzes: {c.quizCount} · Mode: {c.generationMode}</div>
              </div>
              {c.reviewStatus === 'pending_human_review' && (
                <div className="flex gap-2 pt-2 border-t border-zinc-900">
                  <button
                    type="button"
                    onClick={() =>
                      onApiCall('POST', `/api/growth-os/courses/${c.id}/review`, { decision: 'approve', reviewer: 'Academy Dean' }, `rev-app-${c.id}`)
                    }
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold cursor-pointer"
                  >
                    Approve &amp; Ready for Catalog
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onApiCall('POST', `/api/growth-os/courses/${c.id}/review`, { decision: 'reject', reviewer: 'Academy Dean' }, `rev-rej-${c.id}`)
                    }
                    className="px-3.5 py-1.5 rounded-lg bg-zinc-900 border border-rose-500/40 text-rose-300 font-mono text-xs cursor-pointer"
                  >
                    Reject Draft
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // M13: STUDENT RETENTION ENGINE
  if (activeModule === 'm13-retention') {
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Module 13 · Student Retention, Inactivity Detection &amp; Alumni Referrals</span>
          </h2>
          <p className="text-xs text-zinc-400">
            Monitors learner progress, detects inactivity risk, triggers supportive reminders, recommends next pathways, and tracks certificates &amp; alumni referral codes.
          </p>
        </div>

        <div className="space-y-3">
          {state.retentionRecords.map((rec) => (
            <div key={rec.id} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">{rec.studentLabel}</span>
                  <span className={`font-mono text-[11px] font-bold uppercase ${rec.riskLevel === 'at_risk' ? 'text-rose-400' : rec.riskLevel === 'watch' ? 'text-amber-300' : 'text-emerald-400'}`}>
                    {rec.riskLevel}
                  </span>
                </div>
                <div className="text-zinc-300">{rec.courseTitle} · Progress: <span className="font-mono text-white tabular-nums">{rec.progressPct}%</span> · Inactive: <span className="font-mono tabular-nums">{rec.daysInactive}d</span></div>
                <div className="font-mono text-[11px] text-zinc-500">
                  Next Path: {rec.recommendedNextCourse} · Referral: {rec.alumniReferralCode} · Cert: {rec.certificateStatus}
                </div>
              </div>
              <button
                type="button"
                disabled={busyKey === `nudge-${rec.id}`}
                onClick={() => onApiCall('POST', '/api/growth-os/retention/nudge', { retentionId: rec.id }, `nudge-${rec.id}`)}
                className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
              >
                Send Supportive Reminder
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // M14: CHIEF GROWTH AGENT & PERSISTENT BACKGROUND JOB QUEUE
  if (activeModule === 'm14-chief-agent') {
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-400" />
              <span>Module 14 · Chief Growth Agent &amp; Persistent Orchestration Queue</span>
            </h2>
            <p className="text-xs text-zinc-400">
              Coordinates specialized agents using shared persistent CRM &amp; ledger state, prevents duplicate outreach, and tracks retries/errors in the background job worker.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onApiCall(
                  'POST',
                  '/api/growth-os/chief-agent/orchestrate',
                  { jobType: 'crm_duplicate_audit', assignedAgent: 'Chief Growth Agent', payloadSummary: 'Cross-agent CRM duplicate sweep' },
                  'job-dedupe'
                )
              }
              className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold cursor-pointer"
            >
              Run Duplicate Sweep + Brief
            </button>
            <button
              type="button"
              onClick={() =>
                onApiCall(
                  'POST',
                  '/api/growth-os/chief-agent/orchestrate',
                  { jobType: 'retention_inactivity_scan', assignedAgent: 'Retention Engine', payloadSummary: 'Scan learner inactivity across cohorts' },
                  'job-ret'
                )
              }
              className="px-3.5 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 font-mono text-xs cursor-pointer"
            >
              Run Retention Scan
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 font-mono text-[11px] text-zinc-400 uppercase">
                <th className="py-3 px-4">Job Type</th>
                <th className="py-3 px-4">Assigned Agent</th>
                <th className="py-3 px-4">Status / Retries</th>
                <th className="py-3 px-4">Result / Error Log</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-mono">
              {state.backgroundJobs.map((j) => (
                <tr key={j.id}>
                  <td className="py-2.5 px-4 text-white">{j.jobType}</td>
                  <td className="py-2.5 px-4 text-cyan-400">{j.assignedAgent}</td>
                  <td className="py-2.5 px-4">
                    <span className={j.status === 'completed' ? 'text-emerald-400 font-bold' : j.status === 'failed' ? 'text-rose-400 font-bold' : 'text-amber-300'}>
                      {j.status.toUpperCase()}
                    </span>
                    <span className="text-zinc-500 ml-1">({j.retries}/{j.maxRetries})</span>
                  </td>
                  <td className="py-2.5 px-4 font-sans text-zinc-300">
                    {j.errorLog ? <span className="text-rose-300">{j.errorLog}</span> : j.resultSummary || j.payloadSummary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // M15: ADMINISTRATOR AUTONOMY CONTROLS
  if (activeModule === 'm15-autonomy') {
    const handleAddSuppression = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newSuppressEmail.trim()) return;
      const ok = await onApiCall(
        'PATCH',
        '/api/growth-os/controls',
        { addSuppression: newSuppressEmail.trim() },
        'add-supp'
      );
      if (ok) setNewSuppressEmail('');
    };

    return (
      <div className="space-y-6">
        <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Module 15 · Administrator Autonomy Controls &amp; Emergency Pause</span>
            </h2>
            <p className="text-xs text-zinc-400">
              Enforced server-side across all hunters, outreach, broadcasts, marketing spend, and AI course publishing.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onApiCall('PATCH', '/api/growth-os/controls', { emergencyPause: !state.policy.emergencyPause }, 'toggle-pause')
            }
            className={`px-4 py-2 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              state.policy.emergencyPause
                ? 'bg-emerald-500 text-black'
                : 'bg-rose-600 hover:bg-rose-500 text-white'
            }`}
          >
            <AlertOctagon className="w-4 h-4" />
            <span>{state.policy.emergencyPause ? 'Resume Autonomous Operations' : 'ACTIVATE EMERGENCY PAUSE'}</span>
          </button>
        </div>

        {/* Operating Mode Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {([
            { id: 'manual', label: 'Manual Mode', desc: 'Agents only research & prepare drafts. Admin triggers all external actions.' },
            { id: 'approval_based', label: 'Approval-Based Mode', desc: 'Agents propose outreach, courses & contracts; Admin approves before execution.' },
            { id: 'limited_autonomous', label: 'Limited Autonomous Mode', desc: 'Auto-approves low-risk outreach within daily caps; contracts & courses still gated.' }
          ] as Array<{ id: AutonomyMode; label: string; desc: string }>).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onApiCall('PATCH', '/api/growth-os/controls', { autonomyMode: m.id }, `mode-${m.id}`)}
              className={`p-4 rounded-xl bg-zinc-950 border text-left space-y-1.5 cursor-pointer ${
                state.policy.autonomyMode === m.id ? 'border-emerald-500' : 'border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="font-heading font-bold text-white flex items-center justify-between">
                <span>{m.label}</span>
                {state.policy.autonomyMode === m.id && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-zinc-400">{m.desc}</p>
            </button>
          ))}
        </div>

        {/* Agent Permissions + Global Suppression List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3 text-xs">
            <h3 className="text-sm font-heading font-bold text-white">Per-Agent Execution Permissions</h3>
            <div className="divide-y divide-zinc-900">
              {Object.entries(state.policy.agentPermissions).map(([agent, enabled]) => (
                <div key={agent} className="py-2 flex items-center justify-between">
                  <span className="font-mono text-zinc-200">{agent}</span>
                  <button
                    type="button"
                    onClick={() => onApiCall('PATCH', '/api/growth-os/controls', { toggleAgentPermission: agent }, `perm-${agent}`)}
                    className={`px-2.5 py-1 rounded font-mono text-[11px] font-bold cursor-pointer ${
                      enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-900 text-zinc-500'
                    }`}
                  >
                    {enabled ? 'ENABLED' : 'PAUSED'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4 text-xs">
            <h3 className="text-sm font-heading font-bold text-white">Global Opt-Out &amp; Suppression List</h3>
            <form onSubmit={handleAddSuppression} className="flex gap-2">
              <input
                value={newSuppressEmail}
                onChange={(e) => setNewSuppressEmail(e.target.value)}
                placeholder="email@domain.com or domain"
                className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-mono"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 font-mono font-bold cursor-pointer"
              >
                Suppress
              </button>
            </form>
            <div className="space-y-1 font-mono text-[11px] text-zinc-400">
              {state.policy.suppressionList.map((s) => (
                <div key={s} className="py-1 border-b border-zinc-900">{s}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // M16: INTEGRATION & TECHNICAL ARCHITECTURE
  const handleTestWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    await onApiCall(
      'POST',
      '/api/growth-os/webhooks/events',
      {
        source: whSource,
        eventType: whEventType,
        summary: whSummary
      },
      'test-wh'
    );
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>Module 16 · Technical Architecture, Secret Boundaries &amp; Webhook Pipeline</span>
          </h2>
          <p className="text-xs text-zinc-400">
            All API keys (`GEMINI_API_KEY`, `PAYSTACK_SECRET_KEY`, `WHATSAPP_CLOUD_TOKEN`, `ADMIN_ACCESS_KEY`) remain strictly server-side.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onApiCall('POST', '/api/growth-os/reset', {}, 'reset-growth')}
          className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs font-mono text-amber-300 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Baseline State</span>
        </button>
      </div>

      <form onSubmit={handleTestWebhook} className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-heading font-bold text-white">Inbound Webhook &amp; Event Ingestion Simulator</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <select
            value={whSource}
            onChange={(e) => setWhSource(e.target.value as typeof whSource)}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-mono"
          >
            <option value="website_form">website_form</option>
            <option value="paystack">paystack</option>
            <option value="whatsapp_cloud">whatsapp_cloud</option>
            <option value="email_provider">email_provider</option>
          </select>
          <input
            value={whEventType}
            onChange={(e) => setWhEventType(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-mono"
          />
          <input
            value={whSummary}
            onChange={(e) => setWhSummary(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
          />
        </div>
        <button
          type="submit"
          disabled={busyKey === 'test-wh'}
          className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold cursor-pointer"
        >
          Ingest Webhook Event
        </button>
      </form>

      <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 text-xs">
        <h3 className="text-sm font-heading font-bold text-white">Recent Verified Webhook Log</h3>
        <div className="divide-y divide-zinc-900 font-mono">
          {state.webhookEvents.slice(0, 10).map((ev) => (
            <div key={ev.id} className="py-2 flex items-center justify-between gap-2">
              <div>
                <span className="text-cyan-400">[{ev.source}]</span>{' '}
                <span className="text-white">{ev.eventType}</span> —{' '}
                <span className="font-sans text-zinc-400">{ev.summary}</span>
              </div>
              <span className="text-zinc-500 text-[11px] tabular-nums shrink-0">
                {new Date(ev.receivedAt).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
