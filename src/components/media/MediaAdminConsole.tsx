import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Film,
  HardDrive,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
  XCircle
} from 'lucide-react';
import { useMediaRegistry } from '../../context/MediaRegistryContext';
import { useHomepageSpotlight } from '../../context/HomepageSpotlightContext';
import type { MediaApprovalStatus, MediaRegistryItem } from '../../types/mediaRegistry';
import { MediaUploadModal } from './MediaUploadModal';
import { UniversalVideoPlayer } from './UniversalVideoPlayer';

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MediaAdminConsole: React.FC = () => {
  const {
    adminAllItems,
    adminUploadSessions,
    adminFailureReports,
    status,
    refreshAdminMedia,
    decideMediaApproval,
    updateMediaMetadata,
    deleteMediaItem
  } = useMediaRegistry();
  const { adminToken, authStatus, setupAdminPasskey, loginAdminPasskey } = useHomepageSpotlight();

  const [passkey, setPasskey] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<MediaRegistryItem | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const fn = authStatus.needsSetup ? setupAdminPasskey : loginAdminPasskey;
    const res = await fn(passkey);
    if (!res.success) {
      setAuthError(res.error || 'Authentication failed.');
      return;
    }
    setPasskey('');
    await refreshAdminMedia();
  };

  if (!adminToken) {
    const serverReady = authStatus.envConfigured || authStatus.hasClaimedCredential || authStatus.needsSetup;
    return (
      <div className="max-w-md mx-auto p-6 rounded-xl bg-[#0A1120] border border-slate-700 space-y-4">
        <div className="flex items-center gap-2.5">
          <Lock className="w-5 h-5 text-[#D4AF37]" />
          <div>
            <h3 className="text-sm font-bold text-white">Owner Sign-In · Media Management Centre</h3>
            <p className="text-xs text-slate-400">
              {!serverReady
                ? 'Locked until ADMIN_ACCESS_KEY and SESSION_SECRET are configured in server environment secrets.'
                : 'Sign in with server ADMIN_ACCESS_KEY to manage uploads, approvals, stream health, and storage.'}
            </p>
          </div>
        </div>
        <form onSubmit={handleAuth} className="space-y-3 text-xs">
          <input
            type="password"
            required
            value={passkey}
            onChange={(e) => setPasskey(e.target.value)}
            placeholder="Enter server ADMIN_ACCESS_KEY"
            className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white outline-none focus:border-[#D4AF37]"
          />
          {authError && <p className="text-red-400">{authError}</p>}
          <button type="submit" className="w-full py-2 rounded-lg bg-[#D4AF37] text-slate-950 font-bold">
            Unlock Media Management
          </button>
        </form>
      </div>
    );
  }

  const handleApproval = async (id: string, decision: MediaApprovalStatus) => {
    const res = await decideMediaApproval(id, decision);
    setBannerMsg(res.success ? `Updated status to "${decision}".` : res.error || 'Action failed.');
  };

  return (
    <div className="space-y-5">
      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-[#0A1120] border border-slate-800">
          <p className="text-[11px] font-mono text-slate-400">TOTAL REGISTRY ITEMS</p>
          <p className="text-xl font-bold text-white mt-1 tabular-nums">{status.totalMediaItems}</p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0A1120] border border-slate-800">
          <p className="text-[11px] font-mono text-slate-400">READY / PUBLISHED</p>
          <p className="text-xl font-bold text-emerald-400 mt-1 tabular-nums">
            {status.readyCount} / {status.publishedCount}
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0A1120] border border-slate-800">
          <p className="text-[11px] font-mono text-slate-400">RECORDED PLAYS</p>
          <p className="text-xl font-bold text-[#D4AF37] mt-1 tabular-nums">{status.totalRecordedPlays}</p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0A1120] border border-slate-800">
          <p className="text-[11px] font-mono text-slate-400">PLAYBACK FAILURES</p>
          <p className="text-xl font-bold text-amber-400 mt-1 tabular-nums">{status.totalRecordedFailures}</p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0A1120] border border-slate-800">
          <p className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <HardDrive className="w-3 h-3" /> DISK USAGE
          </p>
          <p className="text-xl font-bold text-cyan-300 mt-1 tabular-nums">{formatBytes(status.diskUsedBytes)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-400">{status.externalVideoSynthesisNote}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshAdminMedia()}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="px-3.5 py-1.5 rounded-lg bg-[#D4AF37] text-slate-950 text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Upload / Link Media
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div className="p-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-cyan-300">
          {bannerMsg}
        </div>
      )}

      {previewItem && (
        <div className="space-y-2 p-4 rounded-xl bg-[#080E1B] border border-slate-700">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white">Preview: {previewItem.title}</span>
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              className="px-2.5 py-1 rounded bg-slate-800 text-slate-300"
            >
              Close Preview
            </button>
          </div>
          <UniversalVideoPlayer media={previewItem} />
        </div>
      )}

      {/* Registry Table */}
      <div className="rounded-xl bg-[#0A1120] border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#060B15] text-slate-400 font-mono uppercase border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Media Title</th>
              <th className="py-3 px-3">Module</th>
              <th className="py-3 px-3">Processing</th>
              <th className="py-3 px-3">Approval</th>
              <th className="py-3 px-3">Plays / Comp</th>
              <th className="py-3 px-3">Size</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {adminAllItems.map((item) => (
              <tr key={item.id} className="hover:bg-slate-900/40">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-12 h-8 rounded object-cover border border-slate-700 shrink-0"
                    />
                    <div className="min-w-0 max-w-xs">
                      <p className="font-semibold text-white truncate">{item.title}</p>
                      <p className="text-[11px] text-slate-400 font-mono truncate">{item.id}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3 font-mono text-slate-300">{item.moduleOrigin}</td>
                <td className="py-3 px-3">
                  <span
                    className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase border ${
                      item.processingStatus === 'ready'
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                        : item.processingStatus === 'failed'
                        ? 'bg-red-950/50 border-red-500/40 text-red-300'
                        : 'bg-cyan-950/50 border-cyan-500/40 text-cyan-300'
                    }`}
                  >
                    {item.processingStatus}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <span
                    className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase border ${
                      item.approvalStatus === 'published'
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                        : item.approvalStatus === 'rejected'
                        ? 'bg-red-950/50 border-red-500/40 text-red-300'
                        : 'bg-amber-950/50 border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {item.approvalStatus}
                  </span>
                </td>
                <td className="py-3 px-3 font-mono tabular-nums text-slate-300">
                  {item.analytics.plays} / {item.analytics.completions}
                </td>
                <td className="py-3 px-3 font-mono tabular-nums text-slate-400">
                  {formatBytes(item.fileSizeBytes)}
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                      title="Preview Video"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    {item.approvalStatus !== 'published' && item.processingStatus === 'ready' && (
                      <button
                        type="button"
                        onClick={() => void handleApproval(item.id, 'published')}
                        className="p-1.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:text-white"
                        title="Publish"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {item.approvalStatus === 'published' && (
                      <button
                        type="button"
                        onClick={() => void handleApproval(item.id, 'archived')}
                        className="p-1.5 rounded bg-slate-900 border border-slate-700 text-amber-300"
                        title="Archive / Unpublish"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void updateMediaMetadata(item.id, { isFeatured: !item.isFeatured })}
                      className={`px-2 py-1 rounded border text-[10px] font-mono ${
                        item.isFeatured
                          ? 'bg-amber-950/50 border-amber-500 text-amber-300'
                          : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}
                    >
                      {item.isFeatured ? 'Featured' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteMediaItem(item.id)}
                      className="p-1.5 rounded bg-red-950/50 border border-red-500/40 text-red-300"
                      title="Delete Media"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Upload Sessions & Failure Reports */}
      {(adminUploadSessions.length > 0 || adminFailureReports.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#0A1120] border border-slate-800 space-y-2">
            <h4 className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-cyan-400" /> Recent Upload Pipeline Jobs ({adminUploadSessions.length})
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
              {adminUploadSessions.slice(0, 8).map((s) => (
                <div key={s.uploadId} className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">{s.fileName}</p>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {formatBytes(s.receivedBytes)} / {formatBytes(s.expectedSizeBytes)} · {s.errorMessage || s.status}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-cyan-300 shrink-0">
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0A1120] border border-slate-800 space-y-2">
            <h4 className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Recorded Playback Failures ({adminFailureReports.length})
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
              {adminFailureReports.length === 0 ? (
                <p className="text-slate-500">No playback failures recorded.</p>
              ) : (
                adminFailureReports.slice(0, 8).map((f) => (
                  <div key={f.id} className="p-2.5 rounded-lg bg-red-950/20 border border-red-900/40">
                    <p className="font-mono text-[11px] text-red-300">{f.errorCode} · {f.mediaId}</p>
                    <p className="text-slate-300 mt-0.5">{f.errorDetail}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {uploadOpen && <MediaUploadModal onClose={() => setUploadOpen(false)} />}
    </div>
  );
};
