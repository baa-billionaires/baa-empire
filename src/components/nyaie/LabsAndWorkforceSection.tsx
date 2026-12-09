import React, { useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Cpu,
  FlaskConical,
  FolderKanban,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal
} from 'lucide-react';
import {
  ENGINEERING_LABS,
  PROGRAMME_TRACKS,
  SPECIALIZATION_TRACKS,
  WORKFORCE_PIPELINE_STAGES,
  type FlagshipProgrammeId,
  type LabSubmission,
  type NyaieComputedMetrics,
  type StudentProjectRecord
} from '../../types/nyaie';

interface LabsAndWorkforceSectionProps {
  initialLabId?: string;
  metrics: NyaieComputedMetrics;
  showcaseProjects: StudentProjectRecord[];
  publicProjectOptions: Array<{
    id: string;
    title: string;
    programmeId: FlagshipProgrammeId;
    verifiedStatus: string;
  }>;
  recentProjectMilestones: Array<{
    id: string;
    projectId: string;
    projectTitle: string;
    programmeId: FlagshipProgrammeId;
    versionTag: string;
    summary: string;
    verifiedStatus: string;
    submittedAt: string;
  }>;
  recentLabArtifacts: Array<{
    id: string;
    labId: string;
    programmeId: FlagshipProgrammeId;
    authorName: string;
    title: string;
    status: string;
    createdAt: string;
  }>;
  onStateMutated: () => void;
}

export const LabsAndWorkforceSection: React.FC<LabsAndWorkforceSectionProps> = ({
  initialLabId,
  metrics,
  showcaseProjects,
  publicProjectOptions,
  recentProjectMilestones,
  recentLabArtifacts,
  onStateMutated
}) => {
  const [selectedLabId, setSelectedLabId] = useState<string>(initialLabId || ENGINEERING_LABS[0].id);
  const activeLab = useMemo(
    () => ENGINEERING_LABS.find((l) => l.id === selectedLabId) || ENGINEERING_LABS[0],
    [selectedLabId]
  );

  const [labCode, setLabCode] = useState<string>(activeLab.starterTemplate);
  const [authorName, setAuthorName] = useState('');
  const [submissionTitle, setSubmissionTitle] = useState(activeLab.assignmentTitle);
  const [programmeId, setProgrammeId] = useState<FlagshipProgrammeId>('nyaie');
  const [guardianCode, setGuardianCode] = useState('');
  const [applicantTrackingCode, setApplicantTrackingCode] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [sandboxOutput, setSandboxOutput] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<string | null>(null);
  const [submitFeedback, setSubmitFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submittingLab, setSubmittingLab] = useState(false);

  // AI Lab Tutor State
  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorReply, setTutorReply] = useState<string | null>(null);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [askingTutor, setAskingTutor] = useState(false);

  // Project Portfolio Submission State
  const [projProg, setProjProg] = useState<FlagshipProgrammeId>('nyaie');
  const [projTrack, setProjTrack] = useState('nyaie-c');
  const [projTitle, setProjTitle] = useState('');
  const [projProblem, setProjProblem] = useState('');
  const [projUsers, setProjUsers] = useState('');
  const [projArch, setProjArch] = useState('');
  const [projTeam, setProjTeam] = useState('');
  const [projStage, setProjStage] = useState<StudentProjectRecord['readinessStage']>('early_prototype');
  const [projMsg, setProjMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submittingProj, setSubmittingProj] = useState(false);

  // Innovation Milestone Submission State (project_submissions table)
  const [milestoneProjectId, setMilestoneProjectId] = useState<string>('');
  const [milestoneVersion, setMilestoneVersion] = useState<string>('v1.1');
  const [milestoneSummary, setMilestoneSummary] = useState<string>('');
  const [milestoneMsg, setMilestoneMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submittingMilestone, setSubmittingMilestone] = useState(false);

  const handleSelectLab = (labId: string) => {
    setSelectedLabId(labId);
    const next = ENGINEERING_LABS.find((l) => l.id === labId);
    if (next) {
      setLabCode(next.starterTemplate);
      setSubmissionTitle(next.assignmentTitle);
      if (next.id === 'lab-14-children-safe') {
        setProgrammeId('children-ai');
      } else if (programmeId === 'children-ai') {
        setProgrammeId('nyaie');
      }
    }
    setPreviewDoc(null);
    setSandboxOutput(null);
    setSubmitFeedback(null);
    setTutorReply(null);
    setTutorError(null);
  };

  const handleRunClientSandbox = () => {
    if (activeLab.sandboxMode === 'html_js_sandbox') {
      const safeHtml = `<!doctype html><html><body style="margin:0;padding:12px;background:#07090f;color:#fff;">${labCode}</body></html>`;
      setPreviewDoc(safeHtml);
      setSandboxOutput('Rendered inside isolated client-side iframe sandbox (allow-scripts only; same-origin & server blocked).');
    } else {
      const lines = labCode.split('\n').filter((l) => l.trim().length > 0);
      const hasSecurityCheck =
        /control|rule|safety|verify|json|step|approval/i.test(labCode);
      setPreviewDoc(null);
      setSandboxOutput(
        `Client Structure Check: ${lines.length} non-empty specification lines · ${
          hasSecurityCheck
            ? 'Clear guardrail/constraint structure detected.'
            : 'Tip: Add explicit validation, step boundaries, or safety rules before submitting.'
        }`
      );
    }
  };

  const handleSubmitLab = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingLab(true);
    setSubmitFeedback(null);
    try {
      const res = await fetch('/api/nyaie/labs/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          labId: activeLab.id,
          programmeId: activeLab.id === 'lab-14-children-safe' ? 'children-ai' : programmeId,
          authorName,
          title: submissionTitle,
          artifactText: labCode,
          guardianAccessCode: guardianCode,
          trackingCode: applicantTrackingCode.trim() || undefined,
          applicantEmail: applicantEmail.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitFeedback({ type: 'err', text: data.error || 'Submission failed.' });
      } else {
        setSubmitFeedback({
          type: 'ok',
          text:
            activeLab.id === 'lab-14-children-safe'
              ? 'Saved inside guardian-supervised Children Safe Discovery archive.'
              : 'Lab artifact submitted to verified portfolio log.'
        });
        onStateMutated();
      }
    } catch {
      setSubmitFeedback({ type: 'err', text: 'Network error while submitting lab artifact.' });
    } finally {
      setSubmittingLab(false);
    }
  };

  const handleAskTutor = async () => {
    if (!tutorQuestion.trim()) return;
    setAskingTutor(true);
    setTutorError(null);
    setTutorReply(null);
    try {
      const res = await fetch('/api/nyaie/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'lab_tutor',
          agentId: activeLab.id === 'lab-14-children-safe' ? 'agent-05' : 'agent-03',
          contextLabel: `${activeLab.title} (${activeLab.focus})`,
          isChildSafe: activeLab.id === 'lab-14-children-safe',
          prompt: `Current workspace draft:\n${labCode.slice(0, 1200)}\n\nQuestion:\n${tutorQuestion}`
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setTutorError(data.error || 'AI Tutor unavailable.');
      } else {
        setTutorReply(data.reply);
      }
    } catch {
      setTutorError('Network error calling AI Tutor service.');
    } finally {
      setAskingTutor(false);
    }
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingProj(true);
    setProjMsg(null);
    try {
      const res = await fetch('/api/nyaie/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programmeId: projProg,
          trackId: projTrack,
          title: projTitle,
          problemStatement: projProblem,
          targetUsers: projUsers,
          technicalArchitecture: projArch,
          teamMembers: projTeam,
          readinessStage: projStage,
          trackingCode: applicantTrackingCode.trim() || undefined,
          applicantEmail: applicantEmail.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setProjMsg({ type: 'err', text: data.error || 'Could not submit project.' });
      } else {
        setProjMsg({
          type: 'ok',
          text: 'Project recorded cleanly in pending mentor review. It appears in the public showcase once verified.'
        });
        setProjTitle('');
        setProjProblem('');
        setProjUsers('');
        setProjArch('');
        setProjTeam('');
        onStateMutated();
      }
    } catch {
      setProjMsg({ type: 'err', text: 'Network error while submitting project.' });
    } finally {
      setSubmittingProj(false);
    }
  };

  const handleSubmitMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetProjectId = milestoneProjectId || publicProjectOptions[0]?.id;
    if (!targetProjectId) return;
    setSubmittingMilestone(true);
    setMilestoneMsg(null);
    try {
      const res = await fetch(`/api/nyaie/projects/${encodeURIComponent(targetProjectId)}/submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          versionTag: milestoneVersion,
          summary: milestoneSummary,
          trackingCode: applicantTrackingCode.trim() || undefined,
          applicantEmail: applicantEmail.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setMilestoneMsg({ type: 'err', text: data.error || 'Could not log milestone.' });
      } else {
        setMilestoneMsg({
          type: 'ok',
          text: `Milestone ${data.submission?.versionTag || milestoneVersion} logged in project_submissions and queued for mentor verification.`
        });
        setMilestoneSummary('');
        onStateMutated();
      }
    } catch {
      setMilestoneMsg({ type: 'err', text: 'Network error while logging project milestone.' });
    } finally {
      setSubmittingMilestone(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* 13-Stage National AI Workforce Pipeline */}
      <section className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-5">
        <div>
          <div className="text-xs font-mono text-[#FFD700] uppercase">
            End-to-End National AI Workforce Pipeline
          </div>
          <h2 className="text-2xl font-heading font-bold text-white mt-1">
            13 Structured Stages From Discovery to Longitudinal Impact
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {WORKFORCE_PIPELINE_STAGES.map((st) => (
            <div key={st.step} className="p-3.5 rounded-xl bg-[#080B12] border border-[#1A2233] space-y-1">
              <div className="text-[11px] font-mono text-[#38BDF8] font-bold tabular-nums">
                Stage {String(st.step).padStart(2, '0')}
              </div>
              <div className="text-sm font-heading font-bold text-white">{st.name}</div>
              <div className="text-[11px] text-slate-400 leading-snug">{st.detail}</div>
            </div>
          ))}
        </div>

        {/* 15 Specialization Tracks */}
        <div className="pt-4 border-t border-[#182133] space-y-3">
          <div className="text-xs font-semibold text-slate-200">
            15 Specialized Workforce Tracks
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {SPECIALIZATION_TRACKS.map((sp) => (
              <div key={sp.id} className="p-3 rounded-xl bg-[#080B12] border border-[#1A2233]">
                <div className="text-[10px] font-mono text-[#FFD700]">{sp.domain}</div>
                <div className="text-xs font-semibold text-white mt-0.5">{sp.title}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14 BAA AI Engineering Laboratories */}
      <section className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-[#38BDF8] uppercase flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-[#FFD700]" />
              <span>14 BAA AI Engineering Laboratories · Client-Isolated Sandbox</span>
            </div>
            <h2 className="text-2xl font-heading font-bold text-white mt-1">
              Practical Engineering Lab &amp; AI Tutor Workspace
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            Student code never executes on production servers
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Lab Selector Rail */}
          <div className="lg:col-span-4 space-y-2 max-h-[640px] overflow-y-auto pr-1">
            {ENGINEERING_LABS.map((lab) => {
              const selected = lab.id === activeLab.id;
              const isChildLab = lab.id === 'lab-14-children-safe';
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => handleSelectLab(lab.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                    selected
                      ? isChildLab
                        ? 'bg-emerald-950/40 border-emerald-400'
                        : 'bg-[#131B2E] border-[#FFD700]'
                      : 'bg-[#080B12] border-[#1A2233] hover:border-[#38BDF8]/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className={isChildLab ? 'text-emerald-400 font-bold' : 'text-[#FFD700] font-bold'}>
                      Lab {String(lab.number).padStart(2, '0')}
                    </span>
                    <span className="text-slate-400 truncate max-w-[170px]">{lab.focus}</span>
                  </div>
                  <div className="text-sm font-heading font-bold text-white mt-1">
                    {lab.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Lab Workspace */}
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl bg-[#080B12] border border-[#1E273B] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#182133] pb-3">
                <div>
                  <div className="text-xs font-mono text-[#38BDF8]">
                    Lab {String(activeLab.number).padStart(2, '0')} · {activeLab.focus}
                  </div>
                  <h3 className="text-xl font-heading font-bold text-white mt-0.5">
                    {activeLab.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleRunClientSandbox}
                  className="px-4 py-2 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run Client Sandbox Check</span>
                </button>
              </div>

              {activeLab.safeguardingNote && (
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{activeLab.safeguardingNote}</span>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-[#0D111A] border border-[#1B2436] space-y-1">
                <div className="text-xs font-semibold text-[#FFD700]">{activeLab.assignmentTitle}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{activeLab.assignmentPrompt}</p>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5">
                  Interactive Lab Editor (Isolated Client Workspace)
                </label>
                <textarea
                  rows={8}
                  value={labCode}
                  onChange={(e) => setLabCode(e.target.value)}
                  className="w-full rounded-xl bg-[#05070C] border border-[#243047] p-3.5 text-xs font-mono text-slate-100 outline-none focus:border-[#38BDF8]"
                />
              </div>

              {sandboxOutput && (
                <div className="p-3 rounded-xl bg-[#0D1322] border border-[#38BDF8]/40 text-xs text-[#38BDF8]">
                  {sandboxOutput}
                </div>
              )}

              {previewDoc && (
                <div className="rounded-xl overflow-hidden border border-[#243047]">
                  <div className="px-3 py-1.5 bg-[#0D111A] border-b border-[#1E273B] text-[11px] font-mono text-slate-400">
                    Sandboxed Iframe Preview (sandbox=&quot;allow-scripts&quot;)
                  </div>
                  <iframe
                    title="BAA Isolated Lab Preview"
                    sandbox="allow-scripts"
                    srcDoc={previewDoc}
                    className="w-full h-48 bg-[#07090F]"
                  />
                </div>
              )}

              {/* Submit Lab Artifact */}
              <form onSubmit={handleSubmitLab} className="pt-3 border-t border-[#182133] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder={
                      activeLab.id === 'lab-14-children-safe'
                        ? 'Enrolled Child First Name / ID'
                        : 'Learner Full Name'
                    }
                    className="rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white outline-none focus:border-[#FFD700]"
                  />
                  <input
                    required
                    value={submissionTitle}
                    onChange={(e) => setSubmissionTitle(e.target.value)}
                    placeholder="Submission Title"
                    className="rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white outline-none focus:border-[#FFD700]"
                  />
                  {activeLab.id === 'lab-14-children-safe' ? (
                    <input
                      required
                      value={guardianCode}
                      onChange={(e) => setGuardianCode(e.target.value)}
                      placeholder="Guardian Access Code (BAA-GRD-...)"
                      className="rounded-xl bg-[#0D111A] border border-emerald-500/40 px-3 py-2 text-xs font-mono text-white outline-none focus:border-emerald-400"
                    />
                  ) : (
                    <select
                      value={programmeId}
                      onChange={(e) => setProgrammeId(e.target.value as FlagshipProgrammeId)}
                      className="rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
                    >
                      <option value="nyaie">NYAIE Nigeria</option>
                      <option value="africa-youth-ai">Africa Youth AI</option>
                      <option value="intl-youth-ai">International Youth AI</option>
                    </select>
                  )}
                </div>

                {activeLab.id !== 'lab-14-children-safe' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      value={applicantTrackingCode}
                      onChange={(e) => setApplicantTrackingCode(e.target.value)}
                      placeholder="NYAIE Tracking Code (NYAIE-...) or sign in as coordinator"
                      className="rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs font-mono text-white outline-none focus:border-[#38BDF8]"
                    />
                    <input
                      type="email"
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      placeholder="Registered Applicant Email"
                      className="rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white outline-none focus:border-[#38BDF8]"
                    />
                  </div>
                )}

                {submitFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs border ${
                      submitFeedback.type === 'ok'
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                        : 'bg-red-950/50 border-red-500/40 text-red-200'
                    }`}
                  >
                    {submitFeedback.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingLab}
                  className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#07090F] font-heading font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingLab ? 'Recording Artifact...' : 'Submit Lab Artifact'}</span>
                </button>
              </form>
            </div>

            {/* AI Lab Tutor / Mentor Panel */}
            <div className="rounded-2xl bg-[#080B12] border border-[#1E273B] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8] uppercase">
                <Bot className="w-4 h-4" />
                <span>BAA Engineering Lab AI Tutor (Guided Coaching)</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={tutorQuestion}
                  onChange={(e) => setTutorQuestion(e.target.value)}
                  placeholder="Ask how to improve error handling, prompt constraints, or safety guards..."
                  className="flex-1 rounded-xl bg-[#0D111A] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#38BDF8]"
                />
                <button
                  type="button"
                  disabled={askingTutor}
                  onClick={handleAskTutor}
                  className="px-4 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F] font-heading font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  {askingTutor ? 'Thinking...' : 'Ask AI Tutor'}
                </button>
              </div>
              {tutorError && <p className="text-xs text-red-400">{tutorError}</p>}
              {tutorReply && (
                <div className="p-4 rounded-xl bg-[#0D111A] border border-[#243047] text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {tutorReply}
                </div>
              )}
            </div>
          </div>
        </div>

        {recentLabArtifacts.length > 0 && (
          <div className="pt-4 border-t border-[#182133] space-y-3">
            <div className="text-xs font-semibold text-slate-300">
              Verified Adult Lab Artifacts Log ({recentLabArtifacts.length})
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recentLabArtifacts.slice(0, 6).map((item) => (
                <div key={item.id} className="p-3.5 rounded-xl bg-[#080B12] border border-[#1A2233] space-y-1">
                  <div className="text-[11px] font-mono text-[#FFD700]">{item.labId}</div>
                  <div className="text-xs font-bold text-white truncate">{item.title}</div>
                  <div className="text-[11px] text-slate-400">By {item.authorName}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Real-World Innovation Portfolio (Adult Programmes Only) */}
      <section className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={handleSubmitProject} className="lg:col-span-6 space-y-4">
          <div className="text-xs font-mono text-[#FFD700] uppercase flex items-center gap-1.5">
            <FolderKanban className="w-4 h-4" />
            <span>Innovation Portfolio Submission (Adult Tracks Only)</span>
          </div>
          <h3 className="text-xl font-heading font-bold text-white">
            Submit a Real-World Project Prototype
          </h3>
          <p className="text-xs text-slate-400">
            Projects must state honest engineering readiness (concept vs prototype vs tested pilot). Minors&apos; work stays strictly inside the private guardian portal.
          </p>

          {projMsg && (
            <div
              className={`p-3 rounded-xl text-xs border ${
                projMsg.type === 'ok'
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                  : 'bg-red-950/50 border-red-500/40 text-red-200'
              }`}
            >
              {projMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={projProg}
              onChange={(e) => setProjProg(e.target.value as FlagshipProgrammeId)}
              className="rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white"
            >
              <option value="nyaie">NYAIE Nigeria</option>
              <option value="africa-youth-ai">Africa Youth AI</option>
              <option value="intl-youth-ai">International Youth AI</option>
            </select>
            <select
              value={projTrack}
              onChange={(e) => setProjTrack(e.target.value)}
              className="rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white"
            >
              {PROGRAMME_TRACKS.filter((t) => t.programmeId === projProg).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code}: {t.title}
                </option>
              ))}
            </select>
          </div>

          <input
            required
            value={projTitle}
            onChange={(e) => setProjTitle(e.target.value)}
            placeholder="Project Title (e.g. Clinic Appointment Triage Router)"
            className="w-full rounded-xl bg-[#080B12] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FFD700]"
          />
          <textarea
            required
            rows={2}
            value={projProblem}
            onChange={(e) => setProjProblem(e.target.value)}
            placeholder="Real-world problem statement & target users..."
            className="w-full rounded-xl bg-[#080B12] border border-[#243047] px-3.5 py-2 text-xs text-white outline-none focus:border-[#FFD700]"
          />
          <input
            required
            value={projUsers}
            onChange={(e) => setProjUsers(e.target.value)}
            placeholder="Target users (e.g. Rural clinics, SME agro-cooperatives)"
            className="w-full rounded-xl bg-[#080B12] border border-[#243047] px-3.5 py-2 text-xs text-white outline-none"
          />
          <textarea
            required
            rows={2}
            value={projArch}
            onChange={(e) => setProjArch(e.target.value)}
            placeholder="Technical architecture, AI models & safety limitations..."
            className="w-full rounded-xl bg-[#080B12] border border-[#243047] px-3.5 py-2 text-xs text-white outline-none"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={projTeam}
              onChange={(e) => setProjTeam(e.target.value)}
              placeholder="Team members"
              className="rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
            />
            <select
              value={projStage}
              onChange={(e) => setProjStage(e.target.value as StudentProjectRecord['readinessStage'])}
              className="rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white"
            >
              <option value="concept">Stage: Concept Specification</option>
              <option value="early_prototype">Stage: Early Prototype</option>
              <option value="tested_prototype">Stage: Tested Prototype</option>
              <option value="pilot_ready">Stage: Supervised Pilot Candidate</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={applicantTrackingCode}
              onChange={(e) => setApplicantTrackingCode(e.target.value)}
              placeholder="NYAIE Tracking Code (NYAIE-...)"
              className="rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs font-mono text-white outline-none focus:border-[#FFD700]"
            />
            <input
              type="email"
              value={applicantEmail}
              onChange={(e) => setApplicantEmail(e.target.value)}
              placeholder="Registered Applicant Email"
              className="rounded-xl bg-[#080B12] border border-[#243047] px-3 py-2 text-xs text-white outline-none focus:border-[#FFD700]"
            />
          </div>
          <button
            type="submit"
            disabled={submittingProj}
            className="px-5 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs cursor-pointer disabled:opacity-50"
          >
            {submittingProj ? 'Submitting...' : 'Submit Prototype for Mentor Review'}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-5">
          {/* Live Verified Project & Milestone Counters */}
          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="p-4 rounded-xl bg-[#080B12] border border-emerald-500/35">
              <div className="flex items-center justify-between text-[11px] font-mono text-emerald-400">
                <span>ACTIVE PROJECTS</span>
                <span>student_projects</span>
              </div>
              <div className="text-2xl font-heading font-bold text-white mt-1">
                {metrics.activeProjectsCount.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {metrics.totalProjectsCount} total · {metrics.pendingProjectsCount} pending review
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#080B12] border border-[#38BDF8]/35">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#38BDF8]">
                <span>INNOVATION MILESTONES</span>
                <span>project_submissions</span>
              </div>
              <div className="text-2xl font-heading font-bold text-white mt-1">
                {metrics.innovationMilestonesCount.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {metrics.totalProjectSubmissionsCount} logged submissions
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-mono text-emerald-400 uppercase">
              Mentor-Verified Adult Engineering Showcase
            </div>
            <h3 className="text-xl font-heading font-bold text-white mt-0.5">
              Verified Student Solutions ({showcaseProjects.length})
            </h3>
          </div>

          {showcaseProjects.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#080B12] border border-[#1A2233] text-xs text-slate-400 leading-relaxed">
              No projects have completed mentor verification yet. Submit a prototype using the form on the left, then approve it via Coordinator Review to display it here cleanly with zero fabricated demos.
            </div>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {showcaseProjects.map((prj) => (
                <div key={prj.id} className="p-4 rounded-xl bg-[#080B12] border border-[#1E273B] space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#FFD700]">{prj.programmeId.toUpperCase()}</span>
                    <span className="text-emerald-400">{prj.readinessStage.replace('_', ' ')}</span>
                  </div>
                  <div className="text-sm font-heading font-bold text-white">{prj.title}</div>
                  <p className="text-xs text-slate-300">{prj.problemStatement}</p>
                  <div className="text-[11px] text-slate-400 pt-1 border-t border-[#182133]">
                    Team: {prj.teamMembers} · License: {prj.ipLicense}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Log Innovation Milestone (project_submissions) */}
          <form onSubmit={handleSubmitMilestone} className="p-4 rounded-2xl bg-[#080B12] border border-[#1E273B] space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#38BDF8]">
              <span>Log Innovation Milestone (project_submissions)</span>
              <span className="text-slate-400">{recentProjectMilestones.length} verified</span>
            </div>
            {publicProjectOptions.length === 0 ? (
              <p className="text-xs text-slate-400">
                Submit a student project prototype first to attach versioned innovation milestones.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={milestoneProjectId || publicProjectOptions[0]?.id}
                    onChange={(e) => setMilestoneProjectId(e.target.value)}
                    className="sm:col-span-2 rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white"
                  >
                    {publicProjectOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.title} ({opt.verifiedStatus})
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={milestoneVersion}
                    onChange={(e) => setMilestoneVersion(e.target.value)}
                    placeholder="v1.1"
                    className="rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs font-mono text-white"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    required
                    value={milestoneSummary}
                    onChange={(e) => setMilestoneSummary(e.target.value)}
                    placeholder="Describe release test, accuracy benchmark, or pilot update..."
                    className="flex-1 rounded-xl bg-[#0D111A] border border-[#243047] px-3 py-2 text-xs text-white outline-none focus:border-[#38BDF8]"
                  />
                  <button
                    type="submit"
                    disabled={submittingMilestone}
                    className="px-4 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F] font-heading font-bold text-xs cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {submittingMilestone ? 'Saving...' : 'Submit Milestone'}
                  </button>
                </div>
                {milestoneMsg && (
                  <p className={`text-xs ${milestoneMsg.type === 'ok' ? 'text-emerald-300' : 'text-red-400'}`}>
                    {milestoneMsg.text}
                  </p>
                )}
              </>
            )}

            {recentProjectMilestones.length > 0 && (
              <div className="pt-2 border-t border-[#182133] space-y-2 max-h-40 overflow-y-auto pr-1">
                {recentProjectMilestones.slice(0, 6).map((m) => (
                  <div key={m.id} className="p-2.5 rounded-lg bg-[#0D111A] border border-[#1B2436] text-xs space-y-0.5">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-[#FFD700] font-bold">{m.projectTitle} · {m.versionTag}</span>
                      <span className="text-emerald-400">VERIFIED</span>
                    </div>
                    <p className="text-slate-300 text-[11px]">{m.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
};
