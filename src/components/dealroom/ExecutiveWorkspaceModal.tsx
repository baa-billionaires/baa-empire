import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileText,
  Film,
  Lock,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X
} from 'lucide-react';
import {
  EXECUTIVE_STAGE_META,
  type DealApprovalRequest,
  type DealCommunicationRecord,
  type DealDocumentRecord,
  type DealRoomAuditRecord,
  type DealRoomOrganization,
  type DealTaskItem,
  type DealVideoAttachment,
  type ExecutiveDeal,
  type ExecutiveDealStage
} from '../../types/dealRoom';
import { useMediaRegistry } from '../../context/MediaRegistryContext';
import { UniversalVideoPlayer } from '../media/UniversalVideoPlayer';
import { MediaUploadModal } from '../media/MediaUploadModal';

interface ExecutiveWorkspaceModalProps {
  deal: ExecutiveDeal;
  organizations: DealRoomOrganization[];
  documents: DealDocumentRecord[];
  videoAttachments: DealVideoAttachment[];
  communications: DealCommunicationRecord[];
  approvals: DealApprovalRequest[];
  auditLogs: DealRoomAuditRecord[];
  isAdminAuthenticated: boolean;
  onClose: () => void;
  onUpdateDeal: (dealId: string, patch: Partial<ExecutiveDeal>) => Promise<{ success: boolean; error?: string }>;
  onMoveStage: (dealId: string, targetStage: ExecutiveDealStage, rationale?: string) => Promise<{ success: boolean; error?: string }>;
  onUploadDocument: (dealId: string, payload: { title: string; category: DealDocumentRecord['category']; fileName?: string; dataBase64?: string; mimeType?: string; versionNotes?: string; isSharedExternally?: boolean }) => Promise<{ success: boolean; error?: string }>;
  onToggleDocShare: (docId: string, isShared: boolean) => Promise<{ success: boolean; error?: string }>;
  onAttachVideo: (dealId: string, mediaId: string, role: DealVideoAttachment['presentationRole'], notes?: string) => Promise<{ success: boolean; error?: string }>;
  onDetachVideo: (dealId: string, attachmentId: string) => Promise<void>;
  onAddCommunication: (dealId: string, payload: { commType: DealCommunicationRecord['commType']; subject: string; body: string; recipientEmail?: string; followUpDate?: string }) => Promise<{ success: boolean; error?: string }>;
  onDispatchOutreach: (commId: string) => Promise<{ success: boolean; error?: string }>;
  onRequestApproval: (dealId: string, payload: { requestType: DealApprovalRequest['requestType']; requestedTargetStage?: ExecutiveDealStage; title: string; summary: string }) => Promise<{ success: boolean; error?: string }>;
  onAskAiForDeal: (dealId: string) => void;
  onOpenAdminSignIn: () => void;
}

export const ExecutiveWorkspaceModal: React.FC<ExecutiveWorkspaceModalProps> = ({
  deal,
  organizations,
  documents,
  videoAttachments,
  communications,
  approvals,
  auditLogs,
  isAdminAuthenticated,
  onClose,
  onUpdateDeal,
  onMoveStage,
  onUploadDocument,
  onToggleDocShare,
  onAttachVideo,
  onDetachVideo,
  onAddCommunication,
  onDispatchOutreach,
  onRequestApproval,
  onAskAiForDeal,
  onOpenAdminSignIn
}) => {
  const { items: mediaItems, resolveMediaByIdOrSlug } = useMediaRegistry();

  const [tab, setTab] = useState<'summary' | 'documents' | 'videos' | 'comms' | 'approvals'>('summary');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Summary editable state
  const [summaryText, setSummaryText] = useState(deal.summary);
  const [estValue, setEstValue] = useState(String(deal.estimatedPipelineValueUsd));
  const [verifiedValue, setVerifiedValue] = useState(String(deal.verifiedDealValueUsd));
  const [probability, setProbability] = useState(String(deal.probabilityPercent));
  const [nextAction, setNextAction] = useState(deal.nextActionSummary);
  const [nextDeadline, setNextDeadline] = useState(deal.nextActionDeadline || '');
  const [paymentTerms, setPaymentTerms] = useState(deal.paymentTerms);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTeamMember, setNewTeamMember] = useState('');
  const [targetStage, setTargetStage] = useState<ExecutiveDealStage>(deal.stage);

  // Document upload state
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<DealDocumentRecord['category']>('proposal');
  const [docVersionNotes, setDocVersionNotes] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);

  // Video attach & upload state
  const [selectedMediaId, setSelectedMediaId] = useState(mediaItems[0]?.id || '');
  const [videoRole, setVideoRole] = useState<DealVideoAttachment['presentationRole']>('pitch');
  const [videoNotes, setVideoNotes] = useState('');
  const [uploadVideoOpen, setUploadVideoOpen] = useState(false);

  // Communications state
  const [commType, setCommType] = useState<DealCommunicationRecord['commType']>('note');
  const [commSubject, setCommSubject] = useState('');
  const [commRecipient, setCommRecipient] = useState('');
  const [commBody, setCommBody] = useState('');
  const [commFollowUp, setCommFollowUp] = useState('');

  // Approval request state
  const [approvalTitle, setApprovalTitle] = useState(`Executive Sign-Off: ${deal.dealCode}`);
  const [approvalStage, setApprovalStage] = useState<ExecutiveDealStage>('approved');
  const [approvalSummary, setApprovalSummary] = useState('');

  const dealDocs = useMemo(() => documents.filter((d) => d.dealId === deal.id), [documents, deal.id]);
  const dealVideos = useMemo(() => videoAttachments.filter((v) => v.dealId === deal.id), [videoAttachments, deal.id]);
  const dealComms = useMemo(() => communications.filter((c) => c.dealId === deal.id), [communications, deal.id]);
  const dealApprovals = useMemo(() => approvals.filter((a) => a.dealId === deal.id), [approvals, deal.id]);
  const dealAudit = useMemo(() => auditLogs.filter((l) => l.dealId === deal.id), [auditLogs, deal.id]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSaveSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    const patch: Partial<ExecutiveDeal> = {
      summary: summaryText,
      estimatedPipelineValueUsd: Math.max(0, Number(estValue) || 0),
      probabilityPercent: Math.min(100, Math.max(0, Number(probability) || 0)),
      nextActionSummary: nextAction,
      nextActionDeadline: nextDeadline || undefined,
      paymentTerms
    };
    const numericVerified = Math.max(0, Number(verifiedValue) || 0);
    if (numericVerified !== deal.verifiedDealValueUsd) {
      patch.verifiedDealValueUsd = numericVerified;
    }
    const res = await onUpdateDeal(deal.id, patch);
    showMsg(res.success ? 'ok' : 'err', res.success ? 'Deal record saved.' : res.error || 'Update failed.');
  };

  const handleStageChange = async () => {
    if (targetStage === deal.stage) return;
    const res = await onMoveStage(deal.id, targetStage);
    if (!res.success) {
      setTargetStage(deal.stage);
      showMsg('err', res.error || 'Stage transition blocked.');
    } else {
      showMsg('ok', `Stage updated to ${targetStage.replace(/_/g, ' ')}.`);
    }
  };

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) return;
    const nextTasks: DealTaskItem[] = [
      ...deal.tasks,
      {
        id: `task_${Date.now()}`,
        title: newTaskTitle.trim(),
        assigneeName: deal.ownerName,
        completed: false,
        createdAt: new Date().toISOString()
      }
    ];
    const res = await onUpdateDeal(deal.id, { tasks: nextTasks });
    if (res.success) setNewTaskTitle('');
  };

  const handleToggleTask = async (taskId: string) => {
    const nextTasks = deal.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t));
    await onUpdateDeal(deal.id, { tasks: nextTasks });
  };

  const handleAddTeamMember = async () => {
    if (!newTeamMember.trim()) return;
    const nextTeam = Array.from(new Set([...deal.assignedTeam, newTeamMember.trim()]));
    const res = await onUpdateDeal(deal.id, { assignedTeam: nextTeam });
    if (res.success) setNewTeamMember('');
  };

  const handleDocUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) {
      showMsg('err', 'Enter a document title.');
      return;
    }
    let dataBase64: string | undefined;
    if (docFile) {
      dataBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(docFile);
      });
    }
    const res = await onUploadDocument(deal.id, {
      title: docTitle.trim(),
      category: docCategory,
      fileName: docFile?.name,
      dataBase64,
      mimeType: docFile?.type || 'text/plain',
      versionNotes: docVersionNotes.trim() || undefined
    });
    if (res.success) {
      setDocTitle('');
      setDocVersionNotes('');
      setDocFile(null);
      showMsg('ok', 'Document uploaded and versioned.');
    } else {
      showMsg('err', res.error || 'Document upload failed.');
    }
  };

  const handleAttachExistingVideo = async () => {
    if (!selectedMediaId) return;
    const res = await onAttachVideo(deal.id, selectedMediaId, videoRole, videoNotes);
    if (res.success) {
      setVideoNotes('');
      showMsg('ok', 'Video presentation linked to deal.');
    } else {
      showMsg('err', res.error || 'Failed to attach video.');
    }
  };

  const handleAddComm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commBody.trim()) return;
    const res = await onAddCommunication(deal.id, {
      commType,
      subject: commSubject.trim() || `${deal.dealCode} Note`,
      body: commBody.trim(),
      recipientEmail: commRecipient.trim() || undefined,
      followUpDate: commFollowUp || undefined
    });
    if (res.success) {
      setCommSubject('');
      setCommBody('');
      setCommRecipient('');
      setCommFollowUp('');
      showMsg('ok', 'Communication entry recorded.');
    } else {
      showMsg('err', res.error || 'Failed to log communication.');
    }
  };

  const handleSubmitApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await onRequestApproval(deal.id, {
      requestType: 'stage_advancement',
      requestedTargetStage: approvalStage,
      title: approvalTitle.trim() || `Approval for ${deal.dealCode}`,
      summary: approvalSummary.trim() || deal.summary || 'Submitted for executive sign-off.'
    });
    if (res.success) {
      setApprovalSummary('');
      showMsg('ok', 'Deal moved to Awaiting Approval and queued for executive sign-off.');
    } else {
      showMsg('err', res.error || 'Failed to submit approval request.');
    }
  };

  const org = organizations.find((o) => o.id === deal.organizationId);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-6xl h-[92vh] bg-[#081020] border border-slate-700 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Workspace Header */}
        <div className="px-5 py-4 bg-[#0B152A] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] font-bold">
                {deal.dealCode}
              </span>
              <span className="text-slate-400">{deal.organizationName}</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-300 uppercase">{deal.stage.replace(/_/g, ' ')}</span>
            </div>
            <h2 className="text-lg font-bold text-white truncate mt-1">{deal.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAskAiForDeal(deal.id)}
              className="px-3 py-1.5 rounded-lg bg-[#11203B] hover:bg-[#172B4D] border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>AI Brief</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Workspace Tab Strip */}
        <div className="px-5 py-2.5 bg-[#0A1224] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'summary', label: 'Summary & Team', icon: ClipboardList },
              { id: 'documents', label: `Documents (${dealDocs.length})`, icon: FileText },
              { id: 'videos', label: `Videos & Decks (${dealVideos.length})`, icon: Film },
              { id: 'comms', label: `Communications (${dealComms.length})`, icon: MessageSquare },
              { id: 'approvals', label: `Approvals & Audit (${dealApprovals.length})`, icon: ShieldCheck }
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as typeof tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                    active ? 'bg-[#D4AF37] text-black font-semibold' : 'text-slate-300 hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Stage Transition Control */}
          <div className="flex items-center gap-2">
            <select
              value={targetStage}
              onChange={(e) => setTargetStage(e.target.value as ExecutiveDealStage)}
              className="bg-[#070D1B] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
            >
              {EXECUTIVE_STAGE_META.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} {s.requiresAdminToEnter ? '(Admin)' : ''}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void handleStageChange()}
              disabled={targetStage === deal.stage}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-white"
            >
              Move Stage
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`px-5 py-2 text-xs font-mono border-b ${
              feedback.type === 'ok'
                ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                : 'bg-red-950/50 border-red-700/60 text-red-300'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Workspace Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {tab === 'summary' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleSaveSummary} className="lg:col-span-7 space-y-4">
                <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-4">
                  <h3 className="text-sm font-semibold text-white">Deal Brief &amp; Financials</h3>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Executive Summary</label>
                    <textarea
                      rows={3}
                      value={summaryText}
                      onChange={(e) => setSummaryText(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Estimated Pipeline (USD)</label>
                      <input
                        type="number"
                        min={0}
                        value={estValue}
                        onChange={(e) => setEstValue(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        Verified Value (USD) {!isAdminAuthenticated && '· Admin'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        disabled={!isAdminAuthenticated}
                        value={verifiedValue}
                        onChange={(e) => setVerifiedValue(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 disabled:opacity-60 text-xs text-white tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Probability (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={probability}
                        onChange={(e) => setProbability(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Next Action Summary</label>
                      <input
                        type="text"
                        value={nextAction}
                        onChange={(e) => setNextAction(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Next Action Deadline</label>
                      <input
                        type="date"
                        value={nextDeadline}
                        onChange={(e) => setNextDeadline(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Payment Terms &amp; Commercial Notes</label>
                    <input
                      type="text"
                      value={paymentTerms}
                      onChange={(e) => setPaymentTerms(e.target.value)}
                      placeholder="e.g., Milestone tranche 30/40/30 upon verified SLA"
                      className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-amber-400 text-black text-xs font-bold"
                    >
                      Save Deal Changes
                    </button>
                  </div>
                </div>
              </form>

              <div className="lg:col-span-5 space-y-4">
                {/* Partner Organization Summary */}
                <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-2">
                  <div className="text-[11px] font-mono uppercase text-slate-400">Partner Organization</div>
                  <div className="text-sm font-semibold text-white">{org?.name || deal.organizationName}</div>
                  {org ? (
                    <div className="text-xs text-slate-400 space-y-1">
                      <div>{org.primaryContactName} · {org.primaryContactRole}</div>
                      <div className="font-mono text-[11px] text-slate-300">{org.verifiedEmail || 'No email logged'}</div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500">Organization profile not linked yet.</div>
                  )}
                </div>

                {/* Assigned Team */}
                <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#D4AF37]" /> Assigned Team
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">Owner: {deal.ownerName}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {deal.assignedTeam.map((member) => (
                      <span key={member} className="px-2 py-1 rounded bg-[#081020] border border-slate-700 text-[11px] text-slate-200">
                        {member}
                      </span>
                    ))}
                    {deal.assignedTeam.length === 0 && (
                      <span className="text-[11px] text-slate-500">No additional collaborators assigned.</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTeamMember}
                      onChange={(e) => setNewTeamMember(e.target.value)}
                      placeholder="Add collaborator name..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => void handleAddTeamMember()}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-white hover:bg-slate-700"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Checklist & Milestones */}
                <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-3">
                  <div className="text-xs font-semibold text-white">Action Checklist ({deal.tasks.filter((t) => t.completed).length}/{deal.tasks.length})</div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {deal.tasks.map((task) => (
                      <label
                        key={task.id}
                        className="flex items-center gap-2.5 p-2 rounded-lg bg-[#081020] border border-slate-800 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => void handleToggleTask(task.id)}
                          className="accent-[#D4AF37]"
                        />
                        <span className={`text-xs ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                          {task.title}
                        </span>
                      </label>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Add deal milestone..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => void handleAddTask()}
                      className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-black text-xs font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'documents' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleDocUpload} className="lg:col-span-5 p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-3 h-fit">
                <h3 className="text-sm font-semibold text-white">Upload Deal Document</h3>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="Document title (re-using title bumps version)"
                  className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                />
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value as DealDocumentRecord['category'])}
                  className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                >
                  <option value="proposal">Proposal</option>
                  <option value="contract">Contract / Agreement</option>
                  <option value="financial_model">Financial Model</option>
                  <option value="pitch_deck">Pitch Deck</option>
                  <option value="compliance">Compliance / Due Diligence</option>
                  <option value="supporting">Supporting Evidence</option>
                </select>
                <input
                  type="text"
                  value={docVersionNotes}
                  onChange={(e) => setDocVersionNotes(e.target.value)}
                  placeholder="Version notes (optional)"
                  className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                />
                <input
                  type="file"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" /> Save Document Version
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-sm font-semibold text-white">Document Repository ({dealDocs.length})</h3>
                {dealDocs.length === 0 ? (
                  <div className="p-8 rounded-xl bg-[#0D1628] border border-slate-800 text-center text-xs text-slate-400">
                    No documents uploaded to this deal yet.
                  </div>
                ) : (
                  dealDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3.5 rounded-xl bg-[#0D1628] border border-slate-800 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white">{doc.title}</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300">
                            v{doc.version}
                          </span>
                          <span className="text-[10px] font-mono uppercase text-[#D4AF37]">{doc.category}</span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                          {doc.versionNotes} · {(doc.fileSizeBytes / 1024).toFixed(1)} KB · Uploaded by {doc.uploadedBy}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void onToggleDocShare(doc.id, !doc.isSharedExternally)}
                          className={`px-2.5 py-1 rounded text-[11px] font-mono border ${
                            doc.isSharedExternally
                              ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-300'
                              : 'bg-[#081020] border-slate-700 text-slate-400'
                          }`}
                        >
                          {doc.isSharedExternally ? 'Shared Externally' : 'Internal Only'}
                        </button>
                        <a
                          href={doc.downloadUrl}
                          download={doc.fileName}
                          className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                          title="Download file"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'videos' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Select From Media Registry</label>
                    <select
                      value={selectedMediaId}
                      onChange={(e) => setSelectedMediaId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                    >
                      {mediaItems.map((m) => (
                        <option key={m.id} value={m.id}>{m.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Presentation Role</label>
                    <select
                      value={videoRole}
                      onChange={(e) => setVideoRole(e.target.value as DealVideoAttachment['presentationRole'])}
                      className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                    >
                      <option value="pitch">Investor / Partner Pitch</option>
                      <option value="executive_brief">Executive Brief</option>
                      <option value="walkthrough">Technical Walkthrough</option>
                      <option value="demo">Product Demo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Notes</label>
                    <input
                      type="text"
                      value={videoNotes}
                      onChange={(e) => setVideoNotes(e.target.value)}
                      placeholder="Optional context..."
                      className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleAttachExistingVideo()}
                    className="px-3.5 py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold"
                  >
                    Attach Video
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadVideoOpen(true)}
                    className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload New Pitch Video
                  </button>
                </div>
              </div>

              {dealVideos.length === 0 ? (
                <div className="p-8 rounded-xl bg-[#0D1628] border border-slate-800 text-center text-xs text-slate-400">
                  No pitch videos or executive briefings attached to this deal yet. Attach an existing video or upload a new MP4 presentation above.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {dealVideos.map((att) => {
                    const media = resolveMediaByIdOrSlug(att.mediaId);
                    return (
                      <div key={att.id} className="rounded-xl bg-[#0D1628] border border-slate-800 overflow-hidden space-y-3 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-mono uppercase text-[#D4AF37]">{att.presentationRole.replace(/_/g, ' ')}</span>
                            <h4 className="text-xs font-bold text-white">{media?.title || att.mediaId}</h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => void onDetachVideo(deal.id, att.id)}
                            className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-400 hover:text-red-400"
                            title="Remove attachment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <UniversalVideoPlayer
                          media={media || null}
                          videoId={att.mediaId}
                          title={media?.title || att.mediaId}
                          compact={true}
                        />
                        {att.notes && <p className="text-[11px] text-slate-400">{att.notes}</p>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'comms' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleAddComm} className="lg:col-span-5 p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-3 h-fit">
                <h3 className="text-sm font-semibold text-white">Log Note, Meeting or Outreach Draft</h3>
                <select
                  value={commType}
                  onChange={(e) => setCommType(e.target.value as DealCommunicationRecord['commType'])}
                  className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                >
                  <option value="note">Internal Executive Note</option>
                  <option value="outreach_draft">External Outreach Draft (Approval Required)</option>
                  <option value="meeting">Meeting Summary</option>
                  <option value="follow_up_reminder">Follow-Up Reminder</option>
                  <option value="received_reply">Log Partner Reply</option>
                </select>
                <input
                  type="text"
                  value={commSubject}
                  onChange={(e) => setCommSubject(e.target.value)}
                  placeholder="Subject / Topic"
                  className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                />
                {commType === 'outreach_draft' && (
                  <input
                    type="email"
                    value={commRecipient}
                    onChange={(e) => setCommRecipient(e.target.value)}
                    placeholder="Partner recipient email"
                    className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                  />
                )}
                <textarea
                  rows={4}
                  required
                  value={commBody}
                  onChange={(e) => setCommBody(e.target.value)}
                  placeholder="Enter message body, meeting notes, or summary..."
                  className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                />
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Follow-Up Reminder Date (Optional)</label>
                  <input
                    type="date"
                    value={commFollowUp}
                    onChange={(e) => setCommFollowUp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Save Communication Entry
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-sm font-semibold text-white">Communication Timeline ({dealComms.length})</h3>
                {dealComms.length === 0 ? (
                  <div className="p-8 rounded-xl bg-[#0D1628] border border-slate-800 text-center text-xs text-slate-400">
                    No notes, meetings, or outreach logged for this deal yet.
                  </div>
                ) : (
                  dealComms.map((comm) => (
                    <div key={comm.id} className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono uppercase text-[#D4AF37]">
                            {comm.commType.replace(/_/g, ' ')}
                          </span>
                          <span className="text-xs font-semibold text-white">{comm.subject}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {comm.deliveryStatus.replace(/_/g, ' ')} · {new Date(comm.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 whitespace-pre-wrap">{comm.body}</p>
                      {comm.deliveryStatus === 'pending_approval' && (
                        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                          <span className="text-[11px] font-mono text-amber-300 flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Requires Executive Approval to mark dispatched
                          </span>
                          {isAdminAuthenticated ? (
                            <button
                              type="button"
                              onClick={() => void onDispatchOutreach(comm.id)}
                              className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
                            >
                              Approve &amp; Dispatch
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={onOpenAdminSignIn}
                              className="px-3 py-1 rounded bg-slate-800 text-[#D4AF37] text-[11px] font-semibold"
                            >
                              Owner Sign-In
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'approvals' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleSubmitApproval} className="lg:col-span-5 p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-3 h-fit">
                <h3 className="text-sm font-semibold text-white">Request Executive Sign-Off</h3>
                <p className="text-xs text-slate-400">
                  Submitting moves this deal into Awaiting Approval so leadership can Approve, Request Changes, Hold, or Reject.
                </p>
                <input
                  type="text"
                  required
                  value={approvalTitle}
                  onChange={(e) => setApprovalTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                />
                <select
                  value={approvalStage}
                  onChange={(e) => setApprovalStage(e.target.value as ExecutiveDealStage)}
                  className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                >
                  <option value="approved">Advance to Approved</option>
                  <option value="active_partnership">Advance to Active Partnership</option>
                  <option value="completed">Mark Completed</option>
                </select>
                <textarea
                  rows={3}
                  value={approvalSummary}
                  onChange={(e) => setApprovalSummary(e.target.value)}
                  placeholder="Summary of terms, readiness, and verification evidence..."
                  className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold"
                >
                  Submit for Executive Approval
                </button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-white">Deal Approval History ({dealApprovals.length})</h3>
                  {dealApprovals.map((apr) => (
                    <div key={apr.id} className="p-3.5 rounded-xl bg-[#0D1628] border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">{apr.title}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono uppercase text-[#D4AF37]">
                          {apr.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{apr.summary}</p>
                      {apr.decisionRationale && (
                        <p className="text-[11px] font-mono text-slate-400">
                          Decision ({apr.decidedBy}): {apr.decisionRationale}
                        </p>
                      )}
                    </div>
                  ))}
                  {dealApprovals.length === 0 && (
                    <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 text-xs text-slate-500">
                      No approval requests submitted for this deal yet.
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-white">Immutable Audit Log ({dealAudit.length})</h3>
                  <div className="rounded-xl bg-[#0D1628] border border-slate-800 divide-y divide-slate-800/80 max-h-60 overflow-y-auto">
                    {dealAudit.map((entry) => (
                      <div key={entry.id} className="p-3 text-xs space-y-0.5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                          <span className="text-slate-200 font-semibold">{entry.actorName} ({entry.actorRole})</span>
                          <span>{new Date(entry.createdAt).toLocaleString()}</span>
                        </div>
                        <div className="text-slate-300">{entry.details}</div>
                      </div>
                    ))}
                    {dealAudit.length === 0 && (
                      <div className="p-4 text-xs text-slate-500">No audit entries yet.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {uploadVideoOpen && (
        <MediaUploadModal
          defaultModuleOrigin="deal_room"
          defaultDealId={deal.id}
          publishImmediately={true}
          onClose={() => setUploadVideoOpen(false)}
          onUploaded={async (item) => {
            setUploadVideoOpen(false);
            await onAttachVideo(deal.id, item.id, videoRole, 'Uploaded directly in Deal Workspace');
          }}
        />
      )}
    </div>
  );
};
export default ExecutiveWorkspaceModal;
