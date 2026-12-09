import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Lock,
  Search,
  ShieldCheck,
  XCircle
} from 'lucide-react';
import type {
  AcademicRbacRole,
  CertificationTier,
  FutureTechAcademyPublicState,
  IssuedAcademicCredential
} from '../../types/futureTechAcademy';

interface CertificationRegistrySectionProps {
  state: FutureTechAcademyPublicState;
  authToken: string | null;
  actorRole: AcademicRbacRole | null;
  onStateMutated: () => Promise<void>;
}

const TIER_DESCRIPTIONS: { tier: CertificationTier; summary: string }[] = [
  {
    tier: 'Foundation Certificate',
    summary: 'Core conceptual fluency, verified practical lab deliverables, and rubric exam pass.'
  },
  {
    tier: 'Professional Certificate',
    summary: 'Applied engineering competency across production microservices, contracts, or edge systems.'
  },
  {
    tier: 'Advanced Professional Diploma',
    summary: 'Multi-module architectural mastery with complex systems capstone and panel defense.'
  },
  {
    tier: 'Specialist Architect Certification',
    summary: 'Senior security, optimization, ZK, DePIN, or resilient infrastructure engineering.'
  },
  {
    tier: 'Research and Innovation Fellowship',
    summary: 'Original technical research monograph validated by Academic Directorate review.'
  }
];

export const CertificationRegistrySection: React.FC<CertificationRegistrySectionProps> = ({
  state,
  authToken,
  actorRole,
  onStateMutated
}) => {
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string>('');
  const [issueMsg, setIssueMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
    missing?: string[];
  } | null>(null);

  const [verifyQuery, setVerifyQuery] = useState('');
  const [verifyResult, setVerifyResult] = useState<{
    searched: boolean;
    valid: boolean;
    credential?: IssuedAcademicCredential;
    error?: string;
  } | null>(null);

  const [previewCredential, setPreviewCredential] = useState<IssuedAcademicCredential | null>(null);

  const selectedEnrollment = useMemo(
    () => state.enrollments.find((e) => e.id === selectedEnrollmentId) || state.enrollments[0] || null,
    [state.enrollments, selectedEnrollmentId]
  );

  const selectedCourse = useMemo(
    () => (selectedEnrollment ? state.courses.find((c) => c.id === selectedEnrollment.courseId) || null : null),
    [state.courses, selectedEnrollment]
  );

  const canIssueCredentials =
    actorRole &&
    ['platform_owner', 'academic_director', 'school_dean', 'assessor'].includes(actorRole);

  const handleIssueCredential = async () => {
    if (!selectedEnrollment) return;
    setIssueMsg(null);
    if (!authToken) {
      setIssueMsg({
        type: 'err',
        text: 'Authorize as Assessor, School Dean, Academic Director, or Platform Owner first.'
      });
      return;
    }
    try {
      const res = await fetch('/api/future-academy/credentials/issue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ enrollmentId: selectedEnrollment.id })
      });
      const data = await res.json();
      if (!res.ok) {
        setIssueMsg({
          type: 'err',
          text: data.error || 'Credential issuance blocked by eligibility gate',
          missing: Array.isArray(data.missingRequirements) ? data.missingRequirements : undefined
        });
        return;
      }
      setPreviewCredential(data.credential);
      setIssueMsg({
        type: 'ok',
        text: `Issued credential ${data.credential.verificationId} to ${data.credential.learnerName}.`
      });
      await onStateMutated();
    } catch (err: any) {
      setIssueMsg({ type: 'err', text: err?.message || 'Issuance error' });
    }
  };

  const handleVerifyCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyQuery.trim()) return;
    try {
      const res = await fetch(
        `/api/future-academy/credentials/verify/${encodeURIComponent(verifyQuery.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setVerifyResult({
          searched: true,
          valid: false,
          error: data.error || 'Credential not found'
        });
        return;
      }
      setVerifyResult({
        searched: true,
        valid: Boolean(data.valid),
        credential: data.credential
      });
      setPreviewCredential(data.credential);
    } catch (err: any) {
      setVerifyResult({
        searched: true,
        valid: false,
        error: err?.message || 'Verification failed'
      });
    }
  };

  const handleDownloadCertificateSvg = (cred: IssuedAcademicCredential) => {
    const safeName = cred.learnerName.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const safeTitle = cred.certificationTitle.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const safeProg = cred.programmeTitle.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
      <rect width="1200" height="800" fill="#07090F"/>
      <rect x="36" y="36" width="1128" height="728" rx="18" fill="#0D111A" stroke="#FFD700" stroke-width="3"/>
      <rect x="54" y="54" width="1092" height="692" rx="12" fill="none" stroke="#243047" stroke-width="1.5"/>
      <text x="600" y="120" fill="#38BDF8" font-family="monospace" font-size="18" font-weight="bold" text-anchor="middle">BILLIONAIRES AI ACADEMY &amp; AFRICA BLOCKCHAIN UNIVERSITY</text>
      <text x="600" y="162" fill="#94A3B8" font-family="sans-serif" font-size="16" text-anchor="middle">BAA Institutional Credential · Non-External Degree</text>
      <text x="600" y="250" fill="#FFD700" font-family="sans-serif" font-size="34" font-weight="bold" text-anchor="middle">${cred.certificationTier.toUpperCase()}</text>
      <text x="600" y="315" fill="#CBD5E1" font-family="sans-serif" font-size="20" text-anchor="middle">This certifies that</text>
      <text x="600" y="385" fill="#FFFFFF" font-family="sans-serif" font-size="46" font-weight="bold" text-anchor="middle">${safeName}</text>
      <text x="600" y="450" fill="#CBD5E1" font-family="sans-serif" font-size="20" text-anchor="middle">has completed all required learning, laboratories, capstone, and verified assessment for</text>
      <text x="600" y="505" fill="#38BDF8" font-family="sans-serif" font-size="26" font-weight="bold" text-anchor="middle">${safeTitle}</text>
      <text x="600" y="545" fill="#94A3B8" font-family="sans-serif" font-size="18" text-anchor="middle">${safeProg} · Verified Score: ${cred.verifiedScore}/100</text>
      <text x="90" y="655" fill="#94A3B8" font-family="monospace" font-size="14">VERIFICATION ID: ${cred.verificationId}</text>
      <text x="90" y="685" fill="#64748B" font-family="monospace" font-size="12">SHA-256: ${cred.verificationHash}</text>
      <text x="1110" y="655" fill="#10B981" font-family="monospace" font-size="14" text-anchor="end">ISSUED: ${cred.issuedAt.slice(0, 10)}</text>
      <text x="1110" y="685" fill="#94A3B8" font-family="monospace" font-size="13" text-anchor="end">VERIFIED BY: ${cred.issuedBy}</text>
    </svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cred.verificationId}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Institutional Credential Notice + 5 Tiers */}
      <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#182235] pb-4">
          <div>
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#FFD700]" />
              <span>Certification Management &amp; Public Credential Verifier</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              All certificates issued here are official BAA Institutional Credentials gated behind verified completions and human assessor grading. They are clearly distinguished from external government/university degrees.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 tabular-nums shrink-0">
            {state.metrics.issuedCredentialsCount} verified credentials issued
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {TIER_DESCRIPTIONS.map((item, idx) => (
            <div key={item.tier} className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
              <div className="text-[11px] font-mono text-[#38BDF8] tabular-nums">Tier {idx + 1}</div>
              <div className="text-xs font-heading font-bold text-white mt-1">{item.tier}</div>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{item.summary}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Verifier & Issuance Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Public Verification Engine */}
        <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
          <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Public Credential Verification Lookup</span>
          </h3>
          <form onSubmit={handleVerifyCredential} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={verifyQuery}
                onChange={(e) => setVerifyQuery(e.target.value)}
                placeholder="Enter Verification ID (e.g. BAA-FT-SAAI-101-...)"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#080C15] border border-[#243047] text-xs font-mono text-white"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:brightness-110 text-black font-bold text-xs cursor-pointer shrink-0"
            >
              Verify ID
            </button>
          </form>

          {verifyResult?.searched && (
            <div
              className={`p-4 rounded-xl border text-xs space-y-2 ${
                verifyResult.valid && verifyResult.credential
                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                  : 'bg-red-950/30 border-red-500/40 text-red-200'
              }`}
            >
              {verifyResult.valid && verifyResult.credential ? (
                <>
                  <div className="font-bold flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>VERIFIED BAA INSTITUTIONAL CREDENTIAL</span>
                  </div>
                  <div>
                    <strong>Learner:</strong> {verifyResult.credential.learnerName}
                  </div>
                  <div>
                    <strong>Credential:</strong> {verifyResult.credential.certificationTitle} (
                    {verifyResult.credential.certificationTier})
                  </div>
                  <div>
                    <strong>Issuer:</strong> {verifyResult.credential.credentialIssuer}
                  </div>
                  <div className="font-mono text-[11px] text-slate-300">
                    ID: {verifyResult.credential.verificationId} · Score:{' '}
                    {verifyResult.credential.verifiedScore}/100 · Issued:{' '}
                    {verifyResult.credential.issuedAt.slice(0, 10)}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{verifyResult.error}</span>
                </div>
              )}
            </div>
          )}

          {/* Issued Registry Table */}
          <div className="pt-2 space-y-2">
            <div className="text-xs font-mono text-slate-400">
              Issued Credential Registry ({state.credentials.length})
            </div>
            {state.credentials.length === 0 ? (
              <p className="text-xs text-slate-500">
                No credentials issued yet. Complete course learning &amp; verified assessor grading to issue credentials.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {state.credentials.map((cred) => (
                  <div
                    key={cred.id}
                    className="p-3 rounded-xl bg-[#080C15] border border-[#182235] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {cred.learnerName} · {cred.certificationTier}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 truncate">
                        {cred.verificationId} · Score {cred.verifiedScore}/100
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewCredential(cred)}
                        className="px-2.5 py-1.5 rounded bg-[#162136] text-[11px] text-white cursor-pointer"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadCertificateSvg(cred)}
                        className="px-2.5 py-1.5 rounded bg-[#FFD700] text-[11px] font-bold text-black flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Strict Eligibility Gate & Assessor Credential Issuance */}
        <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#FFD700]" />
              <span>Credential Issuance Eligibility Gate</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              {canIssueCredentials ? `Authorized (${actorRole})` : 'Assessor / Dean Auth Required'}
            </span>
          </div>

          {state.enrollments.length === 0 ? (
            <p className="text-xs text-slate-500">
              No learner enrollments recorded yet. Enroll a learner in Course Studio first.
            </p>
          ) : (
            <div className="space-y-4">
              <select
                value={selectedEnrollment?.id || ''}
                onChange={(e) => setSelectedEnrollmentId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              >
                {state.enrollments.map((enr) => {
                  const c = state.courses.find((course) => course.id === enr.courseId);
                  return (
                    <option key={enr.id} value={enr.id}>
                      {enr.learnerName} — {c?.code || enr.courseId} ({enr.enrollmentStatus})
                    </option>
                  );
                })}
              </select>

              {selectedEnrollment && selectedCourse && (
                <div className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-2 text-xs tabular-nums">
                  <div className="font-mono text-slate-400">Live Eligibility Status:</div>
                  <div>
                    1. Lessons Completed: {selectedEnrollment.completedLessonIds.length}/
                    {selectedCourse.modules.reduce((a, m) => a + m.lessons.length, 0)}
                  </div>
                  <div>
                    2. Practical Lab Verified:{' '}
                    {selectedEnrollment.labCompleted ? 'Verified Passed' : 'Pending'}
                  </div>
                  <div>
                    3. Capstone Submitted:{' '}
                    {selectedEnrollment.capstoneSubmitted ? 'Submitted' : 'Pending'}
                  </div>
                  <div>
                    4. Human-Verified Final Exam:{' '}
                    {state.assessments.some(
                      (a) =>
                        a.enrollmentId === selectedEnrollment.id &&
                        a.submissionType === 'final_exam' &&
                        a.status === 'passed'
                    )
                      ? 'Passed'
                      : 'Pending Verified Pass'}
                  </div>
                </div>
              )}

              {issueMsg && (
                <div
                  className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                    issueMsg.type === 'ok'
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                      : 'bg-red-950/30 border-red-500/40 text-red-300'
                  }`}
                >
                  <div className="font-semibold">{issueMsg.text}</div>
                  {issueMsg.missing && (
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                      {issueMsg.missing.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={handleIssueCredential}
                className="w-full py-2.5 rounded-lg bg-[#FFD700] hover:brightness-110 text-black font-bold text-xs cursor-pointer"
              >
                Verify Eligibility &amp; Issue BAA Credential
              </button>
            </div>
          )}

          {/* Live Certificate Preview */}
          {previewCredential && (
            <div className="p-5 rounded-xl bg-[#07090F] border border-[#FFD700]/60 space-y-2 text-center">
              <div className="text-[10px] font-mono text-[#38BDF8] uppercase">
                {previewCredential.credentialIssuer}
              </div>
              <div className="text-sm font-heading font-bold text-[#FFD700]">
                {previewCredential.certificationTier}
              </div>
              <div className="text-xl font-heading font-bold text-white">
                {previewCredential.learnerName}
              </div>
              <div className="text-xs text-slate-300">{previewCredential.certificationTitle}</div>
              <div className="text-[11px] font-mono text-slate-400 pt-2">
                {previewCredential.verificationId} · Verified Score {previewCredential.verifiedScore}
                /100
              </div>
              <button
                type="button"
                onClick={() => handleDownloadCertificateSvg(previewCredential)}
                className="mt-2 px-4 py-1.5 rounded-lg bg-[#162136] border border-[#2B3D5E] text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#FFD700]" />
                <span>Download Credential SVG</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
