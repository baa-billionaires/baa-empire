import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Bot,
  Briefcase,
  CheckCircle2,
  Coins,
  KeyRound,
  Lock,
  Search,
  ShieldCheck,
  UserPlus,
  Users
} from 'lucide-react';
import { useHomepageSpotlight } from '../../context/HomepageSpotlightContext';
import {
  AI_PROGRAMME_AGENTS,
  type ApplicationStatus,
  type BudgetLineRecord,
  type CoordinatorMember,
  type CoordinatorRole,
  type DeliveryMode,
  type FlagshipProgrammeId,
  type FundingStage,
  type InstitutionalPartnerRecord,
  type IssuedCredential,
  type NyaieAuditLog,
  type NyaieComputedMetrics,
  type ProgrammeApplication,
  type ProjectSubmissionRecord,
  type ProtectedChildEnrollment,
  type SafeguardingIncidentReport,
  type ScholarshipPool,
  type StudentProjectRecord,
  type TalentOpportunity,
  type TrainingCohort
} from '../../types/nyaie';

interface CoordinatorAndCommandSectionProps {
  metrics: NyaieComputedMetrics;
  opportunities: TalentOpportunity[];
  onNavigateEcosystem: (page: string) => void;
  onStateMutated: () => void;
}

export const CoordinatorAndCommandSection: React.FC<CoordinatorAndCommandSectionProps> = ({
  metrics,
  opportunities,
  onNavigateEcosystem,
  onStateMutated
}) => {
  const { adminToken } = useHomepageSpotlight();
  const [coordToken, setCoordToken] = useState<string | null>(() =>
    sessionStorage.getItem('baa_nyaie_coord_token')
  );
  const activeAuthToken = adminToken || coordToken;

  // Certificate Public Verifier
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyResult, setVerifyResult] = useState<{
    verified: boolean;
    credential?: IssuedCredential;
    error?: string;
  } | null>(null);

  // Talent Exchange (Consent-Based Adults Only)
  const [selectedOppId, setSelectedOppId] = useState<string>('');
  const [candName, setCandName] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [candAge, setCandAge] = useState<number>(22);
  const [candPortfolio, setCandPortfolio] = useState('');
  const [candConsent, setCandConsent] = useState(false);
  const [talentMsg, setTalentMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Coordinator Invite Acceptance
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [inviteEmailInput, setInviteEmailInput] = useState('');
  const [inviteNameInput, setInviteNameInput] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);

  // Governance Overview Payload
  const [actorInfo, setActorInfo] = useState<{ name: string; role: string; isAdmin: boolean } | null>(null);
  const [apps, setApps] = useState<ProgrammeApplication[]>([]);
  const [cohorts, setCohorts] = useState<TrainingCohort[]>([]);
  const [projects, setProjects] = useState<StudentProjectRecord[]>([]);
  const [projectSubmissions, setProjectSubmissions] = useState<ProjectSubmissionRecord[]>([]);
  const [partners, setPartners] = useState<InstitutionalPartnerRecord[]>([]);
  const [budgets, setBudgets] = useState<BudgetLineRecord[]>([]);
  const [scholarships, setScholarships] = useState<ScholarshipPool[]>([]);
  const [credentials, setCredentials] = useState<IssuedCredential[]>([]);
  const [coordinators, setCoordinators] = useState<CoordinatorMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<NyaieAuditLog[]>([]);
  const [protectedChildren, setProtectedChildren] = useState<ProtectedChildEnrollment[]>([]);
  const [safeguardingIncidents, setSafeguardingIncidents] = useState<SafeguardingIncidentReport[]>([]);

  // Governance Sub-forms
  const [newCohortProg, setNewCohortProg] = useState<FlagshipProgrammeId>('nyaie');
  const [newCohortTitle, setNewCohortTitle] = useState('');
  const [newCohortRegion, setNewCohortRegion] = useState('Lagos / South-West');
  const [newCohortMode, setNewCohortMode] = useState<DeliveryMode>('hybrid');
  const [newCohortCap, setNewCohortCap] = useState<number>(150);

  const [certName, setCertName] = useState('');
  const [certEmail, setCertEmail] = useState('');
  const [certProg, setCertProg] = useState<FlagshipProgrammeId>('nyaie');
  const [certTrack, setCertTrack] = useState('Track C: Autonomous AI Agent Engineering');
  const [certEvidence, setCertEvidence] = useState('');

  const [budProg, setBudProg] = useState<FlagshipProgrammeId>('nyaie');
  const [budTitle, setBudTitle] = useState('');
  const [budAmt, setBudAmt] = useState<number>(0);
  const [budStage, setBudStage] = useState<FundingStage>('proposed');

  const [oppOrg, setOppOrg] = useState('');
  const [oppTitle, setOppTitle] = useState('');
  const [oppRegion, setOppRegion] = useState('Nigeria / Remote');
  const [oppDesc, setOppDesc] = useState('');

  const [invEmail, setInvEmail] = useState('');
  const [invName, setInvName] = useState('');
  const [invRole, setInvRole] = useState<CoordinatorRole>('state_coordinator');
  const [invRegion, setInvRegion] = useState('Nigeria — Lagos');
  const [issuedInviteNotice, setIssuedInviteNotice] = useState<string | null>(null);

  // 12 Specialized AI Intelligence Agents
  const [selectedAgentId, setSelectedAgentId] = useState(AI_PROGRAMME_AGENTS[0].id);
  const [agentPrompt, setAgentPrompt] = useState('Summarize verified admissions readiness and priority coordinator actions.');
  const [agentOutput, setAgentOutput] = useState<string | null>(null);
  const [agentError, setAgentError] = useState<string | null>(null);
  const [runningAgent, setRunningAgent] = useState(false);

  const fetchGovernanceOverview = useCallback(async () => {
    if (!activeAuthToken) return;
    try {
      const [ovRes, chRes] = await Promise.all([
        fetch('/api/nyaie/coordinator/overview', {
          headers: { Authorization: `Bearer ${activeAuthToken}` }
        }),
        fetch('/api/nyaie/admin/children', {
          headers: { Authorization: `Bearer ${activeAuthToken}` }
        })
      ]);
      if (ovRes.ok) {
        const ov = await ovRes.json();
        setActorInfo(ov.actor || null);
        setApps(ov.applications || []);
        setCohorts(ov.cohorts || []);
        setProjects(ov.projects || []);
        setProjectSubmissions(ov.projectSubmissions || []);
        setPartners(ov.partners || []);
        setBudgets(ov.budgets || []);
        setScholarships(ov.scholarships || []);
        setCredentials(ov.credentials || []);
        setCoordinators(ov.coordinators || []);
        setAuditLogs(ov.auditLogs || []);
      }
      if (chRes.ok) {
        const ch = await chRes.json();
        setProtectedChildren(ch.children || []);
        setSafeguardingIncidents(ch.safeguardingIncidents || []);
      }
    } catch {
      // ignore transient poll failures
    }
  }, [activeAuthToken]);

  useEffect(() => {
    fetchGovernanceOverview();
  }, [fetchGovernanceOverview]);

  const handleVerifyCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyCode.trim()) return;
    setVerifyResult(null);
    const res = await fetch(`/api/nyaie/credentials/verify/${encodeURIComponent(verifyCode.trim())}`);
    const data = await res.json();
    if (!res.ok) {
      setVerifyResult({ verified: false, error: data.error || 'Certificate not verified.' });
    } else {
      setVerifyResult({ verified: true, credential: data.credential });
    }
  };

  const handleApplyTalent = async (e: React.FormEvent) => {
    e.preventDefault();
    setTalentMsg(null);
    const oppId = selectedOppId || opportunities[0]?.id;
    if (!oppId) return;
    const res = await fetch('/api/nyaie/talent/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityId: oppId,
        candidateName: candName,
        candidateEmail: candEmail,
        age: candAge,
        portfolioSummary: candPortfolio,
        consentGranted: candConsent
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setTalentMsg({ type: 'err', text: data.error || 'Could not submit.' });
    } else {
      setTalentMsg({ type: 'ok', text: data.message });
      setCandName('');
      setCandEmail('');
      setCandPortfolio('');
      onStateMutated();
    }
  };

  const handleAcceptInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    const res = await fetch('/api/nyaie/coordinators/accept-invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inviteCode: inviteCodeInput,
        email: inviteEmailInput,
        fullName: inviteNameInput
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setInviteError(data.error || 'Invitation acceptance failed.');
    } else {
      sessionStorage.setItem('baa_nyaie_coord_token', data.coordinatorToken);
      setCoordToken(data.coordinatorToken);
    }
  };

  const handleApplicationDecision = async (appId: string, status: ApplicationStatus) => {
    if (!activeAuthToken) return;
    await fetch(`/api/nyaie/applications/${encodeURIComponent(appId)}/decision`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({
        status,
        assignedCohortId: status === 'enrolled' ? cohorts[0]?.id : undefined
      })
    });
    await fetchGovernanceOverview();
    onStateMutated();
  };

  const handleReviewProject = async (projectId: string, verifiedStatus: 'approved' | 'revision_requested') => {
    if (!activeAuthToken) return;
    await fetch(`/api/nyaie/projects/${encodeURIComponent(projectId)}/review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({ verifiedStatus })
    });
    await fetchGovernanceOverview();
    onStateMutated();
  };

  const handleReviewMilestone = async (submissionId: string, verifiedStatus: 'approved' | 'revision_requested') => {
    if (!activeAuthToken) return;
    await fetch(`/api/nyaie/project-submissions/${encodeURIComponent(submissionId)}/review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({ verifiedStatus })
    });
    await fetchGovernanceOverview();
    onStateMutated();
  };

  const handleCreateCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAuthToken) return;
    await fetch('/api/nyaie/cohorts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({
        programmeId: newCohortProg,
        title: newCohortTitle,
        regionOrState: newCohortRegion,
        deliveryMode: newCohortMode,
        capacity: newCohortCap
      })
    });
    setNewCohortTitle('');
    await fetchGovernanceOverview();
    onStateMutated();
  };

  const handleIssueCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAuthToken) return;
    const res = await fetch('/api/nyaie/credentials/issue', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({
        recipientName: certName,
        recipientEmail: certEmail,
        programmeId: certProg,
        trackTitle: certTrack,
        completionEvidence: certEvidence
      })
    });
    const data = await res.json();
    if (res.ok && data.credential) {
      setVerifyCode(data.credential.verificationCode);
      setCertName('');
      setCertEmail('');
      setCertEvidence('');
      await fetchGovernanceOverview();
      onStateMutated();
    }
  };

  const handleCreateBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAuthToken) return;
    await fetch('/api/nyaie/budgets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({
        programmeId: budProg,
        title: budTitle,
        amountUsd: budAmt,
        fundingStage: budStage
      })
    });
    setBudTitle('');
    setBudAmt(0);
    await fetchGovernanceOverview();
    onStateMutated();
  };

  const handleApproveBudget = async (id: string, approvalStatus: 'approved' | 'declined', stage?: FundingStage) => {
    if (!activeAuthToken) return;
    await fetch(`/api/nyaie/budgets/${encodeURIComponent(id)}/approve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({ approvalStatus, fundingStage: stage })
    });
    await fetchGovernanceOverview();
    onStateMutated();
  };

  const handlePartnerDecision = async (id: string, status: 'confirmed' | 'declined') => {
    if (!activeAuthToken) return;
    await fetch(`/api/nyaie/partnerships/${encodeURIComponent(id)}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({ status })
    });
    await fetchGovernanceOverview();
    onStateMutated();
  };

  const handleCreateOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAuthToken) return;
    await fetch('/api/nyaie/talent/opportunities', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({
        organizationName: oppOrg,
        title: oppTitle,
        region: oppRegion,
        description: oppDesc
      })
    });
    setOppOrg('');
    setOppTitle('');
    setOppDesc('');
    await fetchGovernanceOverview();
    onStateMutated();
  };

  const handleInviteCoordinator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAuthToken) return;
    const res = await fetch('/api/nyaie/admin/coordinators/invite', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeAuthToken}`
      },
      body: JSON.stringify({
        email: invEmail,
        fullName: invName,
        roleTitle: invRole,
        scopeRegion: invRegion
      })
    });
    const data = await res.json();
    if (res.ok && data.coordinator) {
      setIssuedInviteNotice(`Invitation code issued: ${data.coordinator.inviteCode} (${data.coordinator.email})`);
      setInvEmail('');
      setInvName('');
      await fetchGovernanceOverview();
    }
  };

  const handleRunAgent = async () => {
    if (!agentPrompt.trim()) return;
    setRunningAgent(true);
    setAgentError(null);
    setAgentOutput(null);
    try {
      const res = await fetch('/api/nyaie/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'executive_agent',
          agentId: selectedAgentId,
          contextLabel: 'Global Youth AI Executive Command',
          prompt: agentPrompt
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAgentError(data.error || 'Agent execution failed.');
      } else {
        setAgentOutput(data.reply);
      }
    } catch {
      setAgentError('Network error running intelligence agent.');
    } finally {
      setRunningAgent(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Public Credential Verifier & Consent-Based Adult Talent Exchange */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleVerifyCertificate}
          className="lg:col-span-5 rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-mono text-[#FFD700] uppercase">
            <Award className="w-4 h-4" />
            <span>Public Credential &amp; Skills Verification</span>
          </div>
          <h3 className="text-xl font-heading font-bold text-white">
            Verify a BAA Youth AI Certificate
          </h3>
          <p className="text-xs text-slate-400">
            Certificates are issued strictly upon verified completion evidence and backed by SHA-256 registry hashes.
          </p>
          <div className="flex gap-2">
            <input
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="BAA-CERT-XXXXXX"
              className="flex-1 rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-xs font-mono text-white outline-none focus:border-[#FFD700]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs cursor-pointer flex items-center gap-1"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Verify</span>
            </button>
          </div>
          {verifyResult && (
            <div
              className={`p-4 rounded-xl border text-xs space-y-1 ${
                verifyResult.verified
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                  : 'bg-red-950/50 border-red-500/40 text-red-200'
              }`}
            >
              {verifyResult.verified && verifyResult.credential ? (
                <>
                  <div className="font-bold text-emerald-300">Verified Authentic Certificate</div>
                  <div>Recipient: {verifyResult.credential.recipientName}</div>
                  <div>Track: {verifyResult.credential.trackTitle}</div>
                  <div className="font-mono text-[10px] break-all text-slate-300">
                    SHA-256: {verifyResult.credential.verificationHash}
                  </div>
                </>
              ) : (
                <div>{verifyResult.error}</div>
              )}
            </div>
          )}
        </form>

        {/* Adult-Only Consent-Based Talent Exchange */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono text-[#38BDF8] uppercase flex items-center gap-1.5">
                <Briefcase className="w-4 h-4" />
                <span>Consent-Based Talent Exchange (Adults 18+ Only)</span>
              </div>
              <h3 className="text-xl font-heading font-bold text-white mt-0.5">
                Workforce Pathways, Solution Factory &amp; Deal Room Bridge
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigateEcosystem('solution-factory')}
                className="px-3 py-1.5 rounded-lg bg-[#131B2E] border border-[#243047] hover:border-[#38BDF8] text-[11px] font-semibold text-white cursor-pointer"
              >
                Solution Factory
              </button>
              <button
                type="button"
                onClick={() => onNavigateEcosystem('marketplace')}
                className="px-3 py-1.5 rounded-lg bg-[#131B2E] border border-[#243047] hover:border-[#FFD700] text-[11px] font-semibold text-white cursor-pointer"
              >
                Prompt Market
              </button>
              <button
                type="button"
                onClick={() => onNavigateEcosystem('deal-room')}
                className="px-3 py-1.5 rounded-lg bg-[#131B2E] border border-[#243047] hover:border-emerald-400 text-[11px] font-semibold text-white cursor-pointer"
              >
                Deal Room
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Opportunities are posted strictly by verified partners with zero guarantees of automatic placement or fixed income. Minors under 18 are strictly excluded.
          </p>

          {opportunities.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#080B12] border border-[#1A2233] text-xs text-slate-400">
              No live partner talent briefs are currently open. Verified partners and coordinators can publish adult opportunities in the Command Centre below.
            </div>
          ) : (
            <form onSubmit={handleApplyTalent} className="space-y-3">
              <select
                value={selectedOppId || opportunities[0]?.id}
                onChange={(e) => setSelectedOppId(e.target.value)}
                className="w-full rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white"
              >
                {opportunities.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title} — {o.organizationName} ({o.region})
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={candName}
                  onChange={(e) => setCandName(e.target.value)}
                  placeholder="Full Name (18+)"
                  className="rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  required
                  type="email"
                  value={candEmail}
                  onChange={(e) => setCandEmail(e.target.value)}
                  placeholder="Email"
                  className="rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  required
                  type="number"
                  min={18}
                  value={candAge}
                  onChange={(e) => setCandAge(Number(e.target.value))}
                  placeholder="Age (18+)"
                  className="rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white outline-none tabular-nums"
                />
              </div>
              <input
                required
                value={candPortfolio}
                onChange={(e) => setCandPortfolio(e.target.value)}
                placeholder="Verified BAA Project or GitHub summary"
                className="w-full rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
              />
              <label className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={candConsent}
                  onChange={(e) => setCandConsent(e.target.checked)}
                  className="mt-0.5 accent-[#38BDF8]"
                />
                <span>I confirm I am 18+ and give explicit consent to share this portfolio with the selected partner.</span>
              </label>
              {talentMsg && (
                <p className={`text-xs ${talentMsg.type === 'ok' ? 'text-emerald-300' : 'text-red-400'}`}>
                  {talentMsg.text}
                </p>
              )}
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F] font-heading font-bold text-xs cursor-pointer"
              >
                Submit Consented Application
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Governance & Global Command Centre (Invitation-Only / Admin RBAC) */}
      <section className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#182133] pb-4">
          <div>
            <div className="text-xs font-mono text-[#FFD700] uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>National Coordinator &amp; Global Command Centre</span>
            </div>
            <h2 className="text-2xl font-heading font-bold text-white mt-0.5">
              Invitation-Based Governance, Admissions &amp; Financial Ledger
            </h2>
          </div>
          {actorInfo && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-200 font-mono">
              Active Session: {actorInfo.name} ({actorInfo.role})
            </div>
          )}
        </div>

        {!activeAuthToken ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[#FFD700]">
                <Lock className="w-4 h-4" />
                <span>Restricted Governance Portal</span>
              </div>
              <h3 className="text-lg font-heading font-bold text-white">
                Super Admin or Invited Coordinator Authorization Required
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Open self-signup for National Directors, State Coordinators, or Safeguarding Officers is disabled for institutional security. Unlock via Admin Vault Login or redeem an official Coordinator Invitation Code below.
              </p>
              <button
                type="button"
                onClick={() => onNavigateEcosystem('banner-spotlight-admin')}
                className="px-4 py-2 rounded-xl bg-[#131B2E] border border-[#243047] hover:border-[#FFD700] text-xs font-semibold text-white cursor-pointer"
              >
                Sign in via Admin Passkey Studio
              </button>
            </div>

            <form
              onSubmit={handleAcceptInvite}
              className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8]">
                <KeyRound className="w-4 h-4" />
                <span>Accept Official Coordinator Invitation</span>
              </div>
              {inviteError && <p className="text-xs text-red-400">{inviteError}</p>}
              <input
                required
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value)}
                placeholder="Invitation Code (BAA-INV-...)"
                className="w-full rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs font-mono text-white outline-none"
              />
              <input
                required
                type="email"
                value={inviteEmailInput}
                onChange={(e) => setInviteEmailInput(e.target.value)}
                placeholder="Invited Coordinator Email"
                className="w-full rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
              />
              <input
                value={inviteNameInput}
                onChange={(e) => setInviteNameInput(e.target.value)}
                placeholder="Your Full Name"
                className="w-full rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F] font-heading font-bold text-xs cursor-pointer"
              >
                Verify Invite &amp; Enter Command Desk
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Live Verified Project & Funding Stage Integrity Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 tabular-nums">
              <div className="p-4 rounded-xl bg-[#080B12] border border-emerald-500/35">
                <div className="text-xs text-emerald-400">Active Projects</div>
                <div className="text-xl font-heading font-bold text-white mt-1">
                  {metrics.activeProjectsCount.toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {metrics.totalProjectsCount} in student_projects
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#080B12] border border-[#38BDF8]/35">
                <div className="text-xs text-[#38BDF8]">Innovation Milestones</div>
                <div className="text-xl font-heading font-bold text-white mt-1">
                  {metrics.innovationMilestonesCount.toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {metrics.totalProjectSubmissionsCount} in project_submissions
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#080B12] border border-[#1A2233]">
                <div className="text-xs text-slate-400">Proposed Funding</div>
                <div className="text-xl font-heading font-bold text-slate-200 mt-1">
                  ${metrics.proposedFundingUsd.toLocaleString()}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#080B12] border border-[#1A2233]">
                <div className="text-xs text-amber-300">Pledged Funding</div>
                <div className="text-xl font-heading font-bold text-amber-300 mt-1">
                  ${metrics.pledgedFundingUsd.toLocaleString()}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#080B12] border border-[#1A2233]">
                <div className="text-xs text-[#38BDF8]">Confirmed Funding</div>
                <div className="text-xl font-heading font-bold text-[#38BDF8] mt-1">
                  ${metrics.confirmedFundingUsd.toLocaleString()}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#080B12] border border-emerald-500/30">
                <div className="text-xs text-emerald-400">Received Funding</div>
                <div className="text-xl font-heading font-bold text-emerald-400 mt-1">
                  ${metrics.receivedFundingUsd.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Admissions & Project Review Queues */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-3">
                <h3 className="text-sm font-heading font-bold text-white">
                  Admissions Queue ({apps.length})
                </h3>
                {apps.length === 0 ? (
                  <p className="text-xs text-slate-400">No applications awaiting review.</p>
                ) : (
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {apps.map((a) => (
                      <div key={a.id} className="p-3 rounded-xl bg-[#0D111A] border border-[#1B2436] space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-[#FFD700]">{a.trackingCode}</span>
                          <span className="text-emerald-400 uppercase">{a.status}</span>
                        </div>
                        <div className="text-xs font-bold text-white">
                          {a.fullName} · {a.programmeId} ({a.stateOrRegion})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleApplicationDecision(a.id, 'approved')}
                            className="px-2.5 py-1 rounded bg-[#38BDF8] text-[#07090F] text-[11px] font-bold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApplicationDecision(a.id, 'enrolled')}
                            className="px-2.5 py-1 rounded bg-emerald-400 text-[#07090F] text-[11px] font-bold cursor-pointer"
                          >
                            Enroll
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApplicationDecision(a.id, 'waitlisted')}
                            className="px-2.5 py-1 rounded bg-slate-700 text-white text-[11px] cursor-pointer"
                          >
                            Waitlist
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApplicationDecision(a.id, 'declined')}
                            className="px-2.5 py-1 rounded bg-red-900/60 text-red-200 text-[11px] cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-heading font-bold text-white">
                    Project Portfolio &amp; Milestones ({projects.length} projects · {projectSubmissions.length} milestones)
                  </h3>
                </div>
                {projects.length === 0 ? (
                  <p className="text-xs text-slate-400">No adult projects submitted yet.</p>
                ) : (
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {projects.map((p) => (
                      <div key={p.id} className="p-3 rounded-xl bg-[#0D111A] border border-[#1B2436] space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-[#FFD700]">{p.programmeId}</span>
                          <span className="text-slate-300">{p.verifiedStatus}</span>
                        </div>
                        <div className="text-xs font-bold text-white">{p.title}</div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleReviewProject(p.id, 'approved')}
                            className="px-2.5 py-1 rounded bg-emerald-400 text-[#07090F] text-[11px] font-bold cursor-pointer"
                          >
                            Verify &amp; Showcase
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewProject(p.id, 'revision_requested')}
                            className="px-2.5 py-1 rounded bg-amber-400 text-[#07090F] text-[11px] font-bold cursor-pointer"
                          >
                            Request Revision
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {projectSubmissions.length > 0 && (
                  <div className="pt-3 border-t border-[#182133] space-y-2">
                    <div className="text-xs font-mono text-[#38BDF8]">
                      Innovation Milestone Review Queue (project_submissions)
                    </div>
                    <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                      {projectSubmissions.map((sub) => (
                        <div key={sub.id} className="p-2.5 rounded-xl bg-[#0D111A] border border-[#1B2436] space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="text-[#FFD700]">{sub.versionTag} · {sub.projectId}</span>
                            <span className="text-slate-300">{sub.verifiedStatus}</span>
                          </div>
                          <div className="text-xs text-slate-200">{sub.summary}</div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleReviewMilestone(sub.id, 'approved')}
                              className="px-2.5 py-1 rounded bg-emerald-400 text-[#07090F] text-[11px] font-bold cursor-pointer"
                            >
                              Verify Milestone
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReviewMilestone(sub.id, 'revision_requested')}
                              className="px-2.5 py-1 rounded bg-amber-400 text-[#07090F] text-[11px] font-bold cursor-pointer"
                            >
                              Request Revision
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Cohort Builder, Credential Issuer & Budget Line Manager */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <form onSubmit={handleCreateCohort} className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-3">
                <div className="text-xs font-mono text-[#38BDF8]">Create Training Cohort</div>
                <select
                  value={newCohortProg}
                  onChange={(e) => setNewCohortProg(e.target.value as FlagshipProgrammeId)}
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                >
                  <option value="nyaie">NYAIE Nigeria</option>
                  <option value="africa-youth-ai">Africa Youth AI</option>
                  <option value="intl-youth-ai">International Youth AI</option>
                </select>
                <input
                  required
                  value={newCohortTitle}
                  onChange={(e) => setNewCohortTitle(e.target.value)}
                  placeholder="Cohort Title (e.g. Lagos Batch A)"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={newCohortRegion}
                  onChange={(e) => setNewCohortRegion(e.target.value)}
                  placeholder="State / Country / Timezone"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newCohortMode}
                    onChange={(e) => setNewCohortMode(e.target.value as DeliveryMode)}
                    className="rounded-lg bg-[#0D111A] border border-[#243047] px-2.5 py-2 text-xs text-white"
                  >
                    <option value="online">Online</option>
                    <option value="live_virtual">Live Virtual</option>
                    <option value="physical_centre">Physical Hub</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                  <input
                    type="number"
                    min={10}
                    value={newCohortCap}
                    onChange={(e) => setNewCohortCap(Number(e.target.value))}
                    className="rounded-lg bg-[#0D111A] border border-[#243047] px-2.5 py-2 text-xs text-white tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#38BDF8] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Publish Cohort
                </button>
              </form>

              <form onSubmit={handleIssueCredential} className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-3">
                <div className="text-xs font-mono text-[#FFD700]">Issue Verifiable Certificate</div>
                <input
                  required
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  placeholder="Graduate Full Name"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  type="email"
                  value={certEmail}
                  onChange={(e) => setCertEmail(e.target.value)}
                  placeholder="Graduate Email"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <select
                  value={certProg}
                  onChange={(e) => setCertProg(e.target.value as FlagshipProgrammeId)}
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                >
                  <option value="nyaie">NYAIE Nigeria</option>
                  <option value="africa-youth-ai">Africa Youth AI</option>
                  <option value="intl-youth-ai">International Youth AI</option>
                </select>
                <input
                  required
                  value={certTrack}
                  onChange={(e) => setCertTrack(e.target.value)}
                  placeholder="Completed Track Title"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={certEvidence}
                  onChange={(e) => setCertEvidence(e.target.value)}
                  placeholder="Completion Evidence (e.g. Lab 1-6 + Approved Capstone)"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Issue SHA-256 Credential ({credentials.length})
                </button>
              </form>

              <form onSubmit={handleCreateBudget} className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-3">
                <div className="text-xs font-mono text-emerald-400">Record Programme Budget / Funding</div>
                <select
                  value={budProg}
                  onChange={(e) => setBudProg(e.target.value as FlagshipProgrammeId)}
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                >
                  <option value="nyaie">NYAIE Nigeria</option>
                  <option value="africa-youth-ai">Africa Youth AI</option>
                  <option value="intl-youth-ai">International Youth AI</option>
                  <option value="children-ai">Children AI Discovery</option>
                </select>
                <input
                  required
                  value={budTitle}
                  onChange={(e) => setBudTitle(e.target.value)}
                  placeholder="Line Item (e.g. State Hub Stipends)"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    type="number"
                    min={0}
                    value={budAmt}
                    onChange={(e) => setBudAmt(Number(e.target.value))}
                    placeholder="USD Amount"
                    className="rounded-lg bg-[#0D111A] border border-[#243047] px-2.5 py-2 text-xs text-white tabular-nums"
                  />
                  <select
                    value={budStage}
                    onChange={(e) => setBudStage(e.target.value as FundingStage)}
                    className="rounded-lg bg-[#0D111A] border border-[#243047] px-2.5 py-2 text-xs text-white"
                  >
                    <option value="proposed">Proposed</option>
                    <option value="pledged">Pledged</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="received">Received</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-emerald-400 text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Add Budget / Funding Line
                </button>
                {budgets.slice(0, 2).map((b) => (
                  <div key={b.id} className="p-2 rounded bg-[#0D111A] border border-[#1B2436] text-[11px] flex items-center justify-between gap-2">
                    <span className="truncate text-slate-200">{b.title} (${b.amountUsd})</span>
                    {actorInfo?.isAdmin && b.approvalStatus === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleApproveBudget(b.id, 'approved', b.fundingStage)}
                        className="px-2 py-0.5 rounded bg-emerald-400 text-black font-bold shrink-0 cursor-pointer"
                      >
                        Approve
                      </button>
                    )}
                  </div>
                ))}
              </form>
            </div>

            {/* Partners Confirmation, Adult Opportunity Posting & Admin Coordinator Invite */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-3">
                <div className="text-xs font-mono text-[#FFD700]">Partner Review ({partners.length})</div>
                {partners.length === 0 ? (
                  <p className="text-xs text-slate-400">No institutional inquiries logged.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {partners.map((p) => (
                      <div key={p.id} className="p-2.5 rounded-lg bg-[#0D111A] border border-[#1B2436] text-xs space-y-1">
                        <div className="flex justify-between font-bold text-white">
                          <span>{p.organizationName}</span>
                          <span className="text-[10px] font-mono text-[#38BDF8]">{p.status}</span>
                        </div>
                        {actorInfo?.isAdmin && p.status !== 'confirmed' && (
                          <div className="flex gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => handlePartnerDecision(p.id, 'confirmed')}
                              className="px-2 py-0.5 rounded bg-emerald-400 text-black text-[10px] font-bold cursor-pointer"
                            >
                              Confirm Partner
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePartnerDecision(p.id, 'declined')}
                              className="px-2 py-0.5 rounded bg-red-900/60 text-red-200 text-[10px] cursor-pointer"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handleCreateOpportunity} className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-2.5">
                <div className="text-xs font-mono text-[#38BDF8]">Publish Adult Talent Opportunity</div>
                <input
                  required
                  value={oppOrg}
                  onChange={(e) => setOppOrg(e.target.value)}
                  placeholder="Hiring Partner / Hub Name"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={oppTitle}
                  onChange={(e) => setOppTitle(e.target.value)}
                  placeholder="Apprenticeship / Role Title"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={oppRegion}
                  onChange={(e) => setOppRegion(e.target.value)}
                  placeholder="Region"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <textarea
                  required
                  rows={2}
                  value={oppDesc}
                  onChange={(e) => setOppDesc(e.target.value)}
                  placeholder="Scope & requirements..."
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#38BDF8] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Publish Verified Brief
                </button>
              </form>

              <form onSubmit={handleInviteCoordinator} className="p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-2.5">
                <div className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Invite Coordinator (Admin Only)</span>
                </div>
                <input
                  required
                  type="email"
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                  placeholder="Coordinator Email"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <input
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-lg bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={invRole}
                    onChange={(e) => setInvRole(e.target.value as CoordinatorRole)}
                    className="rounded-lg bg-[#0D111A] border border-[#243047] px-2 py-2 text-xs text-white"
                  >
                    <option value="national_director">National Director</option>
                    <option value="program_coordinator">Program Coordinator</option>
                    <option value="state_coordinator">State Coordinator</option>
                    <option value="regional_coordinator">Regional Coordinator</option>
                    <option value="safeguarding_officer">Safeguarding Officer</option>
                    <option value="instructor">Instructor</option>
                    <option value="mentor">Mentor</option>
                  </select>
                  <input
                    value={invRegion}
                    onChange={(e) => setInvRegion(e.target.value)}
                    placeholder="Scope Region"
                    className="rounded-lg bg-[#0D111A] border border-[#243047] px-2 py-2 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!actorInfo?.isAdmin}
                  className="w-full py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  Issue Official Invite ({coordinators.length})
                </button>
                {issuedInviteNotice && (
                  <div className="text-[11px] font-mono text-emerald-300 break-all">{issuedInviteNotice}</div>
                )}
              </form>
            </div>

            {/* 12 Specialized AI Programme Intelligence Agents + Safeguarding & Audit Log */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-4">
                <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8] uppercase">
                  <Bot className="w-4 h-4" />
                  <span>12 Specialized AI Programme Intelligence Agents (Human Approval Gated)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    className="rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                  >
                    {AI_PROGRAMME_AGENTS.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.name} ({ag.department})
                      </option>
                    ))}
                  </select>
                  <div className="px-3 py-2 rounded-xl bg-[#0D111A] border border-[#1B2436] text-[11px] text-amber-300 flex items-center">
                    Gate: {AI_PROGRAMME_AGENTS.find((a) => a.id === selectedAgentId)?.approvalGate}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    value={agentPrompt}
                    onChange={(e) => setAgentPrompt(e.target.value)}
                    className="flex-1 rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    disabled={runningAgent}
                    onClick={handleRunAgent}
                    className="px-4 py-2 rounded-xl bg-[#38BDF8] text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-50"
                  >
                    {runningAgent ? 'Analyzing...' : 'Consult Agent'}
                  </button>
                </div>
                {agentError && <p className="text-xs text-red-400">{agentError}</p>}
                {agentOutput && (
                  <div className="p-3.5 rounded-xl bg-[#0D111A] border border-[#243047] text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {agentOutput}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 p-5 rounded-2xl bg-[#080B12] border border-[#1A2233] space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-emerald-400">Protected Children Safeguarding Queue</span>
                  <span className="text-slate-400 tabular-nums">
                    {protectedChildren.length} enrolled · {safeguardingIncidents.length} escalations
                  </span>
                </div>
                <div className="text-xs font-mono text-[#FFD700] pt-2 border-t border-[#182133]">
                  Immutable Governance Audit Log ({auditLogs.length})
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {auditLogs.slice(0, 12).map((log) => (
                    <div key={log.id} className="p-2 rounded bg-[#0D111A] border border-[#1B2436] text-[11px]">
                      <div className="text-[#38BDF8] font-mono">{log.action} · {log.actor}</div>
                      <div className="text-slate-300 truncate">{log.details}</div>
                    </div>
                  ))}
                  {auditLogs.length === 0 && (
                    <p className="text-xs text-slate-500">No governance actions logged yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
