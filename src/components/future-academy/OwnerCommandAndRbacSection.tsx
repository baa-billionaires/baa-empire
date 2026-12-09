import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  KeyRound,
  Lock,
  Shield,
  UserPlus
} from 'lucide-react';
import type {
  AcademicRbacRole,
  AcademicSchoolId,
  FutureTechAcademyPublicState
} from '../../types/futureTechAcademy';

interface OwnerCommandAndRbacSectionProps {
  state: FutureTechAcademyPublicState;
  authToken: string | null;
  actorRole: AcademicRbacRole | null;
  actorName: string | null;
  onSetRoleSession: (session: {
    token: string;
    role: AcademicRbacRole;
    name: string;
  } | null) => void;
  onOpenAdminLogin: () => void;
  onStateMutated: () => Promise<void>;
}

const ALL_RBAC_ROLES: { role: AcademicRbacRole; label: string }[] = [
  { role: 'platform_owner', label: 'Platform Owner' },
  { role: 'academic_director', label: 'Academic Director' },
  { role: 'school_dean', label: 'School Dean' },
  { role: 'course_admin', label: 'Course Administrator' },
  { role: 'instructor', label: 'Instructor' },
  { role: 'assessor', label: 'Assessor' },
  { role: 'student', label: 'Student' },
  { role: 'research_fellow', label: 'Research Fellow' },
  { role: 'employer_partner', label: 'Employer Partner' }
];

export const OwnerCommandAndRbacSection: React.FC<OwnerCommandAndRbacSectionProps> = ({
  state,
  authToken,
  actorRole,
  actorName,
  onSetRoleSession,
  onOpenAdminLogin,
  onStateMutated
}) => {
  // Invite redemption (in-memory Bearer token only)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginInviteCode, setLoginInviteCode] = useState('');
  const [loginMsg, setLoginMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Assign Role Invite (Owner / Academic Director)
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<AcademicRbacRole>('assessor');
  const [newSchoolId, setNewSchoolId] = useState<AcademicSchoolId | ''>('');
  const [assignMsg, setAssignMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Grading State
  const [scoreMap, setScoreMap] = useState<Record<string, number>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [govActionMsg, setGovActionMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const pendingAssessments = state.assessments.filter((a) => a.status === 'pending_review');
  const coursesInReview = state.courses.filter((c) => c.lifecycleState === 'review');
  const pendingPubs = state.publications.filter(
    (p) => p.status === 'submitted' || p.status === 'under_review'
  );
  const unverifiedEmployers = state.employers.filter((e) => !e.verifiedPartner);
  const pendingMarketplace = state.marketplaceListings.filter(
    (m) => m.approvalStatus === 'pending_approval'
  );

  const handleRedeemInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginMsg(null);
    try {
      const res = await fetch('/api/future-academy/rbac/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, inviteCode: loginInviteCode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Role sign-in failed');
      onSetRoleSession({
        token: data.token,
        role: data.member.role,
        name: data.member.fullName
      });
      setLoginInviteCode('');
      setLoginMsg({
        type: 'ok',
        text: `Signed in as ${data.member.fullName} (${data.member.role}). Token stored strictly in React memory.`
      });
    } catch (err: any) {
      setLoginMsg({ type: 'err', text: err?.message || 'Sign-in failed' });
    }
  };

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssignMsg(null);
    if (!authToken) {
      setAssignMsg({
        type: 'err',
        text: 'Sign in as Platform Owner or Academic Director to issue role assignments.'
      });
      return;
    }
    try {
      const res = await fetch('/api/future-academy/rbac/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
          fullName: newFullName,
          email: newEmail,
          role: newRole,
          schoolId: newSchoolId || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Role assignment failed');
      setNewFullName('');
      setNewEmail('');
      setAssignMsg({
        type: 'ok',
        text: `Assigned ${data.member.role} to ${data.member.fullName}. Invite code: ${data.inviteCode}`
      });
      await onStateMutated();
    } catch (err: any) {
      setAssignMsg({ type: 'err', text: err?.message || 'Assignment error' });
    }
  };

  const handleGradeAssessment = async (submissionId: string, defaultPassScore: number) => {
    setGovActionMsg(null);
    if (!authToken) {
      setGovActionMsg({ type: 'err', text: 'Assessor / Faculty authorization required.' });
      return;
    }
    const score = scoreMap[submissionId] ?? defaultPassScore;
    const feedback = feedbackMap[submissionId] || 'Verified against official BAA rubric.';
    try {
      const res = await fetch(`/api/future-academy/assessments/${submissionId}/grade`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ verifiedScore: score, assessorFeedback: feedback })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Grading failed');
      setGovActionMsg({
        type: 'ok',
        text: `Verified submission ${submissionId}: ${data.submission.verifiedScore}/${data.submission.maxScore} (${data.submission.status})`
      });
      await onStateMutated();
    } catch (err: any) {
      setGovActionMsg({ type: 'err', text: err?.message || 'Grading failed' });
    }
  };

  const runGovernanceAction = async (url: string, body: Record<string, unknown>, label: string) => {
    setGovActionMsg(null);
    if (!authToken) {
      setGovActionMsg({ type: 'err', text: 'Governance authorization required.' });
      return;
    }
    try {
      const res = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action denied');
      setGovActionMsg({ type: 'ok', text: label });
      await onStateMutated();
    } catch (err: any) {
      setGovActionMsg({ type: 'err', text: err?.message || 'Governance error' });
    }
  };

  return (
    <div className="space-y-8">
      {/* Platform Owner Command Centre Metrics */}
      <section className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#182235] pb-4">
          <div>
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#FFD700]" />
              <span>Platform Owner Command Centre &amp; Governance</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Live database-computed institutional telemetry, role permissions, approval queues, and system health.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-300">
            Session:{' '}
            {actorRole ? (
              <span className="text-emerald-400">
                {actorName} ({actorRole})
              </span>
            ) : (
              <span className="text-slate-400">Read-Only Observer</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 tabular-nums">
          <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
            <div className="text-[11px] text-slate-400">Published Courses</div>
            <div className="text-xl font-bold text-white mt-0.5">
              {state.metrics.publishedCourses}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
            <div className="text-[11px] text-slate-400">Active Programmes</div>
            <div className="text-xl font-bold text-[#38BDF8] mt-0.5">
              {state.metrics.activeProgrammes}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
            <div className="text-[11px] text-slate-400">Pass Rate (Verified)</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5">
              {state.metrics.assessmentPassRatePercent}%
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
            <div className="text-[11px] text-slate-400">Assessment Queue</div>
            <div className="text-xl font-bold text-[#FFD700] mt-0.5">
              {state.metrics.pendingAssessmentQueueCount}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
            <div className="text-[11px] text-slate-400">Pending Approvals</div>
            <div className="text-xl font-bold text-amber-400 mt-0.5">
              {state.metrics.outstandingApprovalsCount}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
            <div className="text-[11px] text-slate-400">Actual Collections</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5">
              ${state.metrics.actualRevenueCollectedUsd.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Integration & Storage Health */}
        <div className="p-4 rounded-xl bg-[#080C15] border border-[#182235] flex flex-wrap items-center justify-between gap-4 text-xs tabular-nums">
          <div className="flex items-center gap-2 text-slate-300">
            <Activity className="w-4 h-4 text-[#38BDF8]" />
            <span>
              Storage Persistence:{' '}
              <strong className={state.metrics.storageHealthy ? 'text-emerald-400' : 'text-red-400'}>
                {state.metrics.storageHealthy ? 'Healthy (Read/Write)' : 'Unavailable'}
              </strong>
            </span>
          </div>
          <div className="text-slate-300">
            Server-Side Gemini Integration:{' '}
            <strong className={state.metrics.geminiConfigured ? 'text-emerald-400' : 'text-amber-300'}>
              {state.metrics.geminiConfigured ? 'Configured' : 'API Key Not Set'}
            </strong>
          </div>
          <div className="text-slate-300">
            Recorded Error Events: <strong className="text-white">{state.metrics.errorEventsCount}</strong>
          </div>
          <div className="text-slate-300">
            RBAC Role Members: <strong className="text-white">{state.metrics.activeRoleMembersCount}</strong>
          </div>
        </div>
      </section>

      {/* RBAC Authentication & 9-Role Assignment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#38BDF8]" />
              <span>Role-Based Sign-In (9 Institutional Roles)</span>
            </h3>
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="px-3 py-1.5 rounded-lg bg-[#162136] border border-[#2B3D5E] text-[11px] font-semibold text-white cursor-pointer"
            >
              Platform Owner Vault Login
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Privileged governance roles require assignment by the Platform Owner or Academic Director. Role session tokens remain strictly in memory.
          </p>

          <form onSubmit={handleRedeemInvite} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Assigned Member Email"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
              <input
                required
                type="password"
                value={loginInviteCode}
                onChange={(e) => setLoginInviteCode(e.target.value)}
                placeholder="Role Invite Code"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
            </div>

            {loginMsg && (
              <div
                className={`p-2.5 rounded-lg border text-xs ${
                  loginMsg.type === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/30 border-red-500/40 text-red-300'
                }`}
              >
                {loginMsg.text}
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#38BDF8] text-black font-bold text-xs cursor-pointer"
              >
                Redeem Role Credentials
              </button>
              {authToken && (
                <button
                  type="button"
                  onClick={() => onSetRoleSession(null)}
                  className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-slate-300 cursor-pointer"
                >
                  Clear Memory Token
                </button>
              )}
            </div>
          </form>
        </div>

        <form
          onSubmit={handleAssignRole}
          className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4"
        >
          <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#FFD700]" />
            <span>Assign Governance / Faculty Role (Owner Only)</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              placeholder="Appointee Full Name"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
            <input
              required
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Appointee Email"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as AcademicRbacRole)}
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              {ALL_RBAC_ROLES.map((r) => (
                <option key={r.role} value={r.role}>
                  {r.label} ({r.role})
                </option>
              ))}
            </select>
            <select
              value={newSchoolId}
              onChange={(e) => setNewSchoolId(e.target.value as AcademicSchoolId | '')}
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              <option value="">All Schools (Cross-Institution)</option>
              {state.schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortName}
                </option>
              ))}
            </select>
          </div>
          {assignMsg && (
            <div
              className={`p-2.5 rounded-lg border text-xs font-mono ${
                assignMsg.type === 'ok'
                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/30 border-red-500/40 text-red-300'
              }`}
            >
              {assignMsg.text}
            </div>
          )}
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#FFD700] text-black font-bold text-xs cursor-pointer"
          >
            Issue Role Assignment &amp; Invite Code
          </button>
        </form>
      </div>

      {govActionMsg && (
        <div
          className={`p-3.5 rounded-xl border text-xs ${
            govActionMsg.type === 'ok'
              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
              : 'bg-red-950/30 border-red-500/40 text-red-300'
          }`}
        >
          {govActionMsg.text}
        </div>
      )}

      {/* Assessment Queue + Approval Queues + Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Assessor Grading Queue */}
        <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
          <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-emerald-400" />
            <span>Human Assessment &amp; Exam Verification Queue ({pendingAssessments.length})</span>
          </h3>

          {pendingAssessments.length === 0 ? (
            <p className="text-xs text-slate-500">
              No pending learner submissions awaiting verification.
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {pendingAssessments.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">
                      {sub.learnerName} · {sub.submissionType}
                    </span>
                    <span className="font-mono text-[#38BDF8]">
                      Pass &ge; {sub.passingScore}/{sub.maxScore}
                    </span>
                  </div>
                  <p className="text-slate-300">{sub.answersOrArtifact}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <input
                      type="number"
                      min={0}
                      max={sub.maxScore}
                      value={scoreMap[sub.id] ?? sub.passingScore}
                      onChange={(e) =>
                        setScoreMap((prev) => ({ ...prev, [sub.id]: Number(e.target.value) }))
                      }
                      className="px-2.5 py-1.5 rounded bg-[#0D111A] border border-[#243047] text-xs text-white"
                    />
                    <input
                      value={feedbackMap[sub.id] ?? ''}
                      onChange={(e) =>
                        setFeedbackMap((prev) => ({ ...prev, [sub.id]: e.target.value }))
                      }
                      placeholder="Assessor feedback..."
                      className="sm:col-span-2 px-2.5 py-1.5 rounded bg-[#0D111A] border border-[#243047] text-xs text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleGradeAssessment(sub.id, sub.passingScore)}
                    className="px-3.5 py-1.5 rounded bg-emerald-500 text-black font-bold text-[11px] cursor-pointer"
                  >
                    Record Verified Grade
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Governance Approval Queue & Audit Trail */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
            <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FFD700]" />
              <span>Outstanding Governance Approvals ({state.metrics.outstandingApprovalsCount})</span>
            </h3>

            <div className="space-y-2.5 text-xs">
              {coursesInReview.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-lg bg-[#080C15] border border-[#182235] flex items-center justify-between gap-2"
                >
                  <span>
                    Course Review: <strong>{c.code}</strong> — {c.title}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      runGovernanceAction(
                        `/api/future-academy/courses/${c.id}/state`,
                        { lifecycleState: 'published' },
                        `Published course ${c.code}`
                      )
                    }
                    className="px-2.5 py-1 rounded bg-[#FFD700] text-black font-bold text-[11px] cursor-pointer"
                  >
                    Approve &amp; Publish
                  </button>
                </div>
              ))}

              {pendingPubs.map((pub) => (
                <div
                  key={pub.id}
                  className="p-3 rounded-lg bg-[#080C15] border border-[#182235] flex items-center justify-between gap-2"
                >
                  <span>
                    Research Paper: <strong>{pub.title}</strong> ({pub.authors})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      runGovernanceAction(
                        `/api/future-academy/publications/${pub.id}/review`,
                        { status: 'published' },
                        `Approved publication ${pub.title}`
                      )
                    }
                    className="px-2.5 py-1 rounded bg-emerald-500 text-black font-bold text-[11px] cursor-pointer"
                  >
                    Approve Paper
                  </button>
                </div>
              ))}

              {unverifiedEmployers.map((emp) => (
                <div
                  key={emp.id}
                  className="p-3 rounded-lg bg-[#080C15] border border-[#182235] flex items-center justify-between gap-2"
                >
                  <span>
                    Employer Partner: <strong>{emp.organizationName}</strong> ({emp.industry})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      runGovernanceAction(
                        `/api/future-academy/employers/${emp.id}/approve`,
                        { verified: true },
                        `Verified employer ${emp.organizationName}`
                      )
                    }
                    className="px-2.5 py-1 rounded bg-[#38BDF8] text-black font-bold text-[11px] cursor-pointer"
                  >
                    Verify Employer
                  </button>
                </div>
              ))}

              {pendingMarketplace.map((mkt) => (
                <div
                  key={mkt.id}
                  className="p-3 rounded-lg bg-[#080C15] border border-[#182235] flex items-center justify-between gap-2"
                >
                  <span>
                    Marketplace IP: <strong>{mkt.title}</strong> (${mkt.priceUsd})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      runGovernanceAction(
                        `/api/future-academy/marketplace/${mkt.id}/approve`,
                        { approvalStatus: 'approved' },
                        `Approved marketplace listing ${mkt.title}`
                      )
                    }
                    className="px-2.5 py-1 rounded bg-[#FFD700] text-black font-bold text-[11px] cursor-pointer"
                  >
                    Approve Sale
                  </button>
                </div>
              ))}

              {state.metrics.outstandingApprovalsCount === 0 && (
                <p className="text-xs text-slate-500">All governance queues are currently clear.</p>
              )}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-3">
            <h3 className="text-sm font-heading font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#38BDF8]" />
              <span>Immutable Academy Audit Log ({state.auditLogs.length})</span>
            </h3>
            {state.auditLogs.length === 0 ? (
              <p className="text-xs text-slate-500">No governance or learner actions logged yet.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto text-[11px] font-mono">
                {state.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="pb-2 border-b border-[#182235] text-slate-300"
                  >
                    <span className="text-[#38BDF8]">{log.action}</span> · {log.actorName} (
                    {log.actorRole}) · {log.summary}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
