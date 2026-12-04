import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Film,
  Lock,
  MessageSquare,
  Plus,
  Send,
  Settings,
  ShieldCheck,
  Upload,
  XCircle
} from 'lucide-react';
import {
  EXECUTIVE_STAGE_META,
  type DealApprovalRequest,
  type DealRoomSettings,
  type DealRoomStatePayload,
  type ExecutiveApprovalDecision,
  type ExecutiveDeal
} from '../../types/dealRoom';
import { useMediaRegistry } from '../../context/MediaRegistryContext';
import { UniversalVideoPlayer } from '../media/UniversalVideoPlayer';
import { MediaUploadModal } from '../media/MediaUploadModal';

export const OverviewSection: React.FC<{
  state: DealRoomStatePayload;
  onSelectDeal: (deal: ExecutiveDeal) => void;
  onOpenCreateDeal: () => void;
  onNavigateSection: (sec: 'opportunities' | 'pipeline' | 'approvals') => void;
}> = ({ state, onSelectDeal, onOpenCreateDeal, onNavigateSection }) => {
  const m = state.metrics;

  const cards = [
    { label: 'Total Deals', value: m.totalDeals, sub: 'In executive ledger', tone: 'text-white' },
    { label: 'Pending Approval', value: m.pendingApproval, sub: 'Awaiting sign-off', tone: 'text-amber-400' },
    { label: 'Active Negotiations', value: m.activeNegotiations, sub: 'Proposal / Negotiation', tone: 'text-cyan-400' },
    { label: 'Confirmed Partnerships', value: m.confirmedPartnerships, sub: 'Approved & Active', tone: 'text-emerald-400' },
    {
      label: 'Verified Deal Value',
      value: `$${m.verifiedDealValueUsd.toLocaleString()}`,
      sub: 'Admin-confirmed only',
      tone: 'text-[#D4AF37]'
    },
    {
      label: 'Estimated Pipeline',
      value: `$${m.estimatedPipelineValueUsd.toLocaleString()}`,
      sub: `${m.upcomingDeadlinesCount} deadlines approaching`,
      tone: 'text-slate-200'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 tabular-nums">
        {cards.map((c) => (
          <div key={c.label} className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-1">
            <div className="text-[11px] font-mono text-slate-400">{c.label}</div>
            <div className={`text-xl font-bold ${c.tone}`}>{c.value}</div>
            <div className="text-[10px] font-mono text-slate-500">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-xl bg-[#0D1628] border border-slate-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Recent Pipeline Deals</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateSection('pipeline')}
                className="text-xs font-mono text-slate-300 hover:text-white"
              >
                Full Pipeline →
              </button>
              <button
                type="button"
                onClick={onOpenCreateDeal}
                className="px-2.5 py-1 rounded bg-[#D4AF37] text-black text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> New Deal
              </button>
            </div>
          </div>

          {state.deals.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-medium text-white">No deals in the executive workspace yet.</p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Start by creating a structured deal record or importing a verified grant, tender, or corporate partnership from the Opportunities explorer.
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onOpenCreateDeal}
                  className="px-3.5 py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold"
                >
                  Create Deal
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateSection('opportunities')}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold"
                >
                  Explore Opportunities
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {state.deals.slice(0, 6).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelectDeal(d)}
                  className="w-full px-4 py-3 hover:bg-[#121D35] flex items-center justify-between gap-4 text-left transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[10px] font-mono">
                      <span className="text-[#D4AF37] font-bold">{d.dealCode}</span>
                      <span className="text-slate-400">{d.organizationName}</span>
                    </div>
                    <div className="text-xs font-semibold text-white truncate">{d.title}</div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 text-xs font-mono tabular-nums">
                    <span className="px-2 py-0.5 rounded bg-[#081020] border border-slate-700 text-[10px] uppercase text-slate-300">
                      {d.stage.replace(/_/g, ' ')}
                    </span>
                    <span className="text-slate-200">${d.estimatedPipelineValueUsd.toLocaleString()}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl bg-[#0D1628] border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Pending Approvals</h3>
              <button
                type="button"
                onClick={() => onNavigateSection('approvals')}
                className="text-xs font-mono text-[#D4AF37] hover:underline"
              >
                Review All
              </button>
            </div>
            {state.approvals.filter((a) => a.status === 'pending').length === 0 ? (
              <div className="text-xs text-slate-500">No approvals pending right now.</div>
            ) : (
              state.approvals
                .filter((a) => a.status === 'pending')
                .slice(0, 4)
                .map((apr) => (
                  <div key={apr.id} className="p-2.5 rounded-lg bg-[#081020] border border-slate-800 text-xs space-y-1">
                    <div className="font-semibold text-white truncate">{apr.title}</div>
                    <div className="text-[11px] font-mono text-amber-300">Requested by {apr.requestedBy}</div>
                  </div>
                ))
            )}
          </div>

          <div className="rounded-xl bg-[#0D1628] border border-slate-800 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">Workspace Activity</h3>
            {state.auditLogs.length === 0 ? (
              <div className="text-xs text-slate-500">All actions log cleanly here once deals begin.</div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {state.auditLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="text-[11px] text-slate-300 border-b border-slate-800/60 pb-1.5">
                    <span className="font-mono text-[#D4AF37]">{log.actorName}:</span> {log.details}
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

export const OrganizationsSection: React.FC<{
  state: DealRoomStatePayload;
  searchQuery: string;
  onOpenCreateOrg: () => void;
}> = ({ state, searchQuery, onOpenCreateOrg }) => {
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return state.organizations;
    return state.organizations.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.country.toLowerCase().includes(q) ||
        o.primaryContactName.toLowerCase().includes(q)
    );
  }, [state.organizations, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Organizations &amp; Contacts</h2>
          <p className="text-xs text-slate-400">Central partner, funder, ministry, and corporate counterpart directory.</p>
        </div>
        <button
          type="button"
          onClick={onOpenCreateOrg}
          className="px-3.5 py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Add Organization
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#0D1628] border border-slate-800 text-center space-y-2">
          <Building2 className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-sm font-medium text-white">No partner organizations recorded yet.</p>
          <button
            type="button"
            onClick={onOpenCreateOrg}
            className="px-4 py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold"
          >
            Add First Organization
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((org) => (
            <div key={org.id} className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#D4AF37]">{org.orgType.replace(/_/g, ' ')}</span>
                  <h3 className="text-sm font-semibold text-white">{org.name}</h3>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#081020] border border-slate-700 text-[10px] font-mono text-slate-300">
                  {org.country}
                </span>
              </div>
              {(org.primaryContactName || org.verifiedEmail) && (
                <div className="text-xs text-slate-300 space-y-0.5">
                  <div>{org.primaryContactName} {org.primaryContactRole ? `· ${org.primaryContactRole}` : ''}</div>
                  {org.verifiedEmail && <div className="font-mono text-[11px] text-slate-400">{org.verifiedEmail}</div>}
                </div>
              )}
              {org.notes && <p className="text-xs text-slate-400 line-clamp-2">{org.notes}</p>}
              {org.website && (
                <a
                  href={org.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-[#D4AF37] hover:underline"
                >
                  Official Portal <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const DocumentsSection: React.FC<{
  state: DealRoomStatePayload;
  onSelectDealById: (dealId: string) => void;
}> = ({ state, onSelectDealById }) => (
  <div className="space-y-4">
    <div>
      <h2 className="text-lg font-semibold text-white">Document Repository</h2>
      <p className="text-xs text-slate-400">Proposals, agreements, financial models, and due diligence attachments across all deals.</p>
    </div>
    {state.documents.length === 0 ? (
      <div className="p-10 rounded-xl bg-[#0D1628] border border-slate-800 text-center text-xs text-slate-400">
        No deal documents uploaded yet. Open any Deal Workspace to upload versioned proposals or contracts.
      </div>
    ) : (
      <div className="rounded-xl bg-[#0D1628] border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#081020] border-b border-slate-800 text-[11px] font-mono text-slate-400 uppercase">
            <tr>
              <th className="px-4 py-3">Document</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Version</th>
              <th className="px-4 py-3">Access</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {state.documents.map((doc) => (
              <tr key={doc.id}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">{doc.title}</div>
                  <div className="text-[11px] font-mono text-slate-400">{doc.uploadedBy}</div>
                </td>
                <td className="px-4 py-3 font-mono uppercase text-[#D4AF37]">{doc.category}</td>
                <td className="px-4 py-3 font-mono">v{doc.version}</td>
                <td className="px-4 py-3 font-mono">
                  {doc.isSharedExternally ? (
                    <span className="text-emerald-400">Shared Externally</span>
                  ) : (
                    <span className="text-slate-400">Internal Only</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => onSelectDealById(doc.dealId)}
                    className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 hover:bg-slate-700"
                  >
                    Open Deal
                  </button>
                  <a
                    href={doc.downloadUrl}
                    download={doc.fileName}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#D4AF37] text-black font-bold"
                  >
                    <Download className="w-3 h-3" /> File
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

export const PresentationsVideosSection: React.FC<{
  state: DealRoomStatePayload;
}> = ({ state }) => {
  const { items: mediaItems, resolveMediaByIdOrSlug } = useMediaRegistry();
  const [uploadOpen, setUploadOpen] = useState(false);

  const dealMediaItems = useMemo(() => {
    const attachedIds = new Set(state.videoAttachments.map((v) => v.mediaId));
    return mediaItems.filter(
      (m) => m.moduleOrigin === 'deal_room' || attachedIds.has(m.id) || m.id === 'vid-deal-brief'
    );
  }, [mediaItems, state.videoAttachments]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Presentations &amp; Video Briefings</h2>
          <p className="text-xs text-slate-400">
            Playable pitch videos, institution walkthroughs, and executive decks backed by the Universal Video Player.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="px-3.5 py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold flex items-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" /> Upload Pitch Video
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {dealMediaItems.map((media) => (
          <div key={media.id} className="rounded-xl bg-[#0D1628] border border-slate-800 p-4 space-y-3">
            <div>
              <div className="text-[10px] font-mono uppercase text-[#D4AF37]">{media.moduleOrigin.replace(/_/g, ' ')}</div>
              <h3 className="text-sm font-semibold text-white">{media.title}</h3>
              {media.description && <p className="text-xs text-slate-400 mt-0.5">{media.description}</p>}
            </div>
            <UniversalVideoPlayer media={media} compact={true} />
          </div>
        ))}
        {state.videoAttachments.map((att) => {
          const matched = resolveMediaByIdOrSlug(att.mediaId);
          if (dealMediaItems.some((m) => m.id === att.mediaId)) return null;
          return (
            <div key={att.id} className="rounded-xl bg-[#0D1628] border border-slate-800 p-4 space-y-3">
              <div className="text-xs font-semibold text-white">{matched?.title || att.mediaId}</div>
              <UniversalVideoPlayer media={matched || null} videoId={att.mediaId} compact={true} />
            </div>
          );
        })}
      </div>

      {uploadOpen && (
        <MediaUploadModal
          defaultModuleOrigin="deal_room"
          publishImmediately={true}
          onClose={() => setUploadOpen(false)}
        />
      )}
    </div>
  );
};

export const CommunicationsSection: React.FC<{
  state: DealRoomStatePayload;
  isAdminAuthenticated: boolean;
  onDispatchOutreach: (commId: string) => Promise<{ success: boolean; error?: string }>;
  onOpenAdminSignIn: () => void;
  onSelectDealById: (dealId: string) => void;
}> = ({ state, isAdminAuthenticated, onDispatchOutreach, onOpenAdminSignIn, onSelectDealById }) => (
  <div className="space-y-4">
    <div>
      <h2 className="text-lg font-semibold text-white">Communications &amp; Approval-Gated Outreach</h2>
      <p className="text-xs text-slate-400">
        Notes, meetings, follow-up reminders, and partner outreach drafts. External dispatches require Executive authorization.
      </p>
    </div>
    {state.communications.length === 0 ? (
      <div className="p-10 rounded-xl bg-[#0D1628] border border-slate-800 text-center text-xs text-slate-400">
        No communications logged yet. Open any Deal Workspace to log notes, meetings, or draft outreach.
      </div>
    ) : (
      <div className="space-y-3">
        {state.communications.map((c) => (
          <div key={c.id} className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#081020] border border-slate-700 text-[10px] font-mono uppercase text-[#D4AF37]">
                  {c.commType.replace(/_/g, ' ')}
                </span>
                <span className="text-sm font-semibold text-white">{c.subject}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <span>{c.deliveryStatus.replace(/_/g, ' ')}</span>
                <button
                  type="button"
                  onClick={() => onSelectDealById(c.dealId)}
                  className="text-[#D4AF37] hover:underline"
                >
                  View Deal
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-300">{c.body}</p>
            {c.deliveryStatus === 'pending_approval' && (
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-mono text-amber-300">Pending Executive Dispatch Sign-Off</span>
                {isAdminAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => void onDispatchOutreach(c.id)}
                    className="px-3 py-1 rounded bg-emerald-600 text-white text-xs font-semibold"
                  >
                    Approve &amp; Dispatch
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenAdminSignIn}
                    className="px-3 py-1 rounded bg-slate-800 text-[#D4AF37] text-xs font-semibold"
                  >
                    Owner Sign-In
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
);

export const ApprovalsSection: React.FC<{
  state: DealRoomStatePayload;
  isAdminAuthenticated: boolean;
  onDecideApproval: (
    approvalId: string,
    decision: ExecutiveApprovalDecision,
    rationale: string,
    verifiedDealValueUsd?: number
  ) => Promise<{ success: boolean; error?: string }>;
  onOpenAdminSignIn: () => void;
}> = ({ state, isAdminAuthenticated, onDecideApproval, onOpenAdminSignIn }) => {
  const [rationales, setRationales] = useState<Record<string, string>>({});
  const [verifiedInputs, setVerifiedInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const act = async (apr: DealApprovalRequest, decision: ExecutiveApprovalDecision) => {
    const valStr = verifiedInputs[apr.id];
    const verifiedVal = valStr !== undefined && valStr !== '' ? Number(valStr) : undefined;
    const res = await onDecideApproval(apr.id, decision, rationales[apr.id] || '', verifiedVal);
    if (!res.success) {
      setFeedback(res.error || 'Decision action failed.');
    } else {
      setFeedback(`Decision recorded: ${decision.toUpperCase()}`);
      setTimeout(() => setFeedback(null), 3500);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Executive Approvals &amp; Decision Centre</h2>
          <p className="text-xs text-slate-400">
            Review deal sign-off requests, confirm verified deal values, or request revisions with full audit logging.
          </p>
        </div>
        {!isAdminAuthenticated && (
          <button
            type="button"
            onClick={onOpenAdminSignIn}
            className="px-3.5 py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold flex items-center gap-1.5"
          >
            <Lock className="w-3.5 h-3.5" /> Owner Sign-In to Decide
          </button>
        )}
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-[#0D1628] border border-[#D4AF37]/40 text-xs font-mono text-[#D4AF37]">
          {feedback}
        </div>
      )}

      {state.approvals.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#0D1628] border border-slate-800 text-center text-xs text-slate-400">
          No approval requests submitted yet. Open any Deal Workspace to submit a deal for Executive Approval.
        </div>
      ) : (
        <div className="space-y-3">
          {state.approvals.map((apr) => (
            <div key={apr.id} className="p-4 rounded-xl bg-[#0D1628] border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#D4AF37]">
                    {apr.requestType.replace(/_/g, ' ')} · Target: {apr.requestedTargetStage?.replace(/_/g, ' ') || 'approved'}
                  </span>
                  <h3 className="text-sm font-semibold text-white">{apr.title}</h3>
                  <div className="text-xs text-slate-400">Deal: {apr.dealTitle} · Requested by {apr.requestedBy}</div>
                </div>
                <span className="px-2.5 py-1 rounded bg-[#081020] border border-slate-700 text-[11px] font-mono uppercase text-amber-300">
                  {apr.status}
                </span>
              </div>

              <p className="text-xs text-slate-300">{apr.summary}</p>

              {apr.status === 'pending' && isAdminAuthenticated && (
                <div className="pt-3 border-t border-slate-800 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={rationales[apr.id] || ''}
                      onChange={(e) => setRationales((p) => ({ ...p, [apr.id]: e.target.value }))}
                      placeholder="Executive decision rationale..."
                      className="px-3 py-1.5 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="number"
                      min={0}
                      value={verifiedInputs[apr.id] || ''}
                      onChange={(e) => setVerifiedInputs((p) => ({ ...p, [apr.id]: e.target.value }))}
                      placeholder="Verified Value USD (optional on approve)"
                      className="px-3 py-1.5 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white tabular-nums"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void act(apr, 'approve')}
                      className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => void act(apr, 'request_changes')}
                      className="px-3 py-1.5 rounded bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-semibold"
                    >
                      Request Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => void act(apr, 'hold')}
                      className="px-3 py-1.5 rounded bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold"
                    >
                      Hold
                    </button>
                    <button
                      type="button"
                      onClick={() => void act(apr, 'reject')}
                      className="px-3 py-1.5 rounded bg-red-700 hover:bg-red-600 text-white text-xs font-semibold"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              )}

              {apr.decidedAt && (
                <div className="text-[11px] font-mono text-slate-400">
                  Decided by {apr.decidedBy} on {new Date(apr.decidedAt).toLocaleString()}
                  {apr.decisionRationale ? ` — "${apr.decisionRationale}"` : ''}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AnalyticsSection: React.FC<{ state: DealRoomStatePayload }> = ({ state }) => {
  const m = state.metrics;
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-white">Verified Deal Room Analytics</h2>
        <p className="text-xs text-slate-400">
          Every figure below is computed directly from persisted Deal Room records and audit history.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
        <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800">
          <div className="text-[11px] font-mono text-slate-400">Verified Revenue / Value</div>
          <div className="text-xl font-bold text-[#D4AF37] mt-1">${m.verifiedDealValueUsd.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800">
          <div className="text-[11px] font-mono text-slate-400">Estimated Pipeline</div>
          <div className="text-xl font-bold text-white mt-1">${m.estimatedPipelineValueUsd.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800">
          <div className="text-[11px] font-mono text-slate-400">Organizations Tracked</div>
          <div className="text-xl font-bold text-cyan-400 mt-1">{m.totalOrganizations}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#0D1628] border border-slate-800">
          <div className="text-[11px] font-mono text-slate-400">Docs &amp; Pitch Videos</div>
          <div className="text-xl font-bold text-emerald-400 mt-1">{m.totalDocuments + m.totalVideoPresentations}</div>
        </div>
      </div>

      <div className="rounded-xl bg-[#0D1628] border border-slate-800 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-white">Pipeline Stage Distribution</h3>
        <div className="space-y-2.5">
          {EXECUTIVE_STAGE_META.map((s) => {
            const count = state.deals.filter((d) => d.stage === s.id).length;
            const pct = state.deals.length > 0 ? Math.round((count / state.deals.length) * 100) : 0;
            return (
              <div key={s.id} className="space-y-1 text-xs">
                <div className="flex justify-between font-mono text-slate-300 tabular-nums">
                  <span>{s.label}</span>
                  <span>{count} deals ({pct}%)</span>
                </div>
                <div className="w-full h-1.5 bg-[#081020] rounded-full overflow-hidden">
                  <div className="h-full bg-[#D4AF37]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const SettingsSection: React.FC<{
  settings: DealRoomSettings;
  isAdminAuthenticated: boolean;
  onSaveSettings: (patch: Partial<DealRoomSettings>) => Promise<{ success: boolean; error?: string }>;
  onOpenAdminSignIn: () => void;
}> = ({ settings, isAdminAuthenticated, onSaveSettings, onOpenAdminSignIn }) => {
  const [form, setForm] = useState<DealRoomSettings>(settings);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await onSaveSettings(form);
    setMsg(res.success ? 'Governance settings saved.' : res.error || 'Could not update settings.');
    setTimeout(() => setMsg(null), 3500);
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-white">Deal Room Governance &amp; Preferences</h2>
        <p className="text-xs text-slate-400">Configure approval enforcement, outreach locks, deadline alerts, and assistant policies.</p>
      </div>

      {!isAdminAuthenticated && (
        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-center justify-between gap-3 text-xs text-amber-200">
          <span>Administrator authentication required to modify governance controls.</span>
          <button
            type="button"
            onClick={onOpenAdminSignIn}
            className="px-3 py-1.5 rounded bg-[#D4AF37] text-black font-bold shrink-0"
          >
            Owner Sign-In
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="p-5 rounded-xl bg-[#0D1628] border border-slate-800 space-y-4 text-xs">
        <label className="flex items-center justify-between gap-3">
          <span className="text-slate-200">Require Executive Approval for Protected Stages (Approved / Active / Completed)</span>
          <input
            type="checkbox"
            disabled={!isAdminAuthenticated}
            checked={form.requireAdminForApproval}
            onChange={(e) => setForm((p) => ({ ...p, requireAdminForApproval: e.target.checked }))}
            className="accent-[#D4AF37]"
          />
        </label>

        <label className="flex items-center justify-between gap-3">
          <span className="text-slate-200">Require Executive Approval Before External Outreach Dispatch</span>
          <input
            type="checkbox"
            disabled={!isAdminAuthenticated}
            checked={form.requireAdminForExternalDispatch}
            onChange={(e) => setForm((p) => ({ ...p, requireAdminForExternalDispatch: e.target.checked }))}
            className="accent-[#D4AF37]"
          />
        </label>

        <label className="flex items-center justify-between gap-3">
          <span className="text-slate-200">Enable Contextual Deal Room AI Assistant</span>
          <input
            type="checkbox"
            disabled={!isAdminAuthenticated}
            checked={form.enableAiAssistant}
            onChange={(e) => setForm((p) => ({ ...p, enableAiAssistant: e.target.checked }))}
            className="accent-[#D4AF37]"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div>
            <label className="block font-mono text-slate-400 mb-1">Default Reporting Currency</label>
            <select
              disabled={!isAdminAuthenticated}
              value={form.defaultCurrency}
              onChange={(e) => setForm((p) => ({ ...p, defaultCurrency: e.target.value as DealRoomSettings['defaultCurrency'] }))}
              className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-white"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="NGN">NGN</option>
              <option value="BaaCoin">BaaCoin</option>
            </select>
          </div>
          <div>
            <label className="block font-mono text-slate-400 mb-1">Deadline Warning Window (Days)</label>
            <input
              type="number"
              min={1}
              max={90}
              disabled={!isAdminAuthenticated}
              value={form.deadlineWarningDays}
              onChange={(e) => setForm((p) => ({ ...p, deadlineWarningDays: Number(e.target.value) || 14 }))}
              className="w-full px-3 py-2 rounded-lg bg-[#081020] border border-slate-700 text-white tabular-nums"
            />
          </div>
        </div>

        {msg && <div className="font-mono text-[#D4AF37]">{msg}</div>}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!isAdminAuthenticated}
            className="px-4 py-2 rounded-lg bg-[#D4AF37] disabled:opacity-40 text-black font-bold"
          >
            Save Governance Settings
          </button>
        </div>
      </form>
    </div>
  );
};
