import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Lock,
  Unlock,
  Eye,
  Cpu,
  Database,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Globe,
  FileText,
  Download,
  Terminal,
  Zap,
  KeyRound,
  FlaskConical,
  RotateCcw,
  PowerOff,
  Server
} from 'lucide-react';
import { getAdminAuthHeaders, setInMemoryAdminToken } from '../lib/adminSession';
import type {
  AegisAttributionConfidence,
  AegisIncident,
  AegisIncidentCategory,
  AegisOverviewPayload,
  AegisSeverity
} from '../types/aegisNexus';

interface AegisNexusCommandPageProps {
  onBack: () => void;
}

type CommandTab = 'radar' | 'incidents' | 'defence' | 'legions' | 'approvals';

const SEVERITY_BADGE: Record<AegisSeverity, string> = {
  critical: 'bg-red-500/20 text-red-300 border-red-500/50',
  high: 'bg-orange-500/20 text-orange-300 border-orange-500/50',
  medium: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
  low: 'bg-sky-500/20 text-sky-300 border-sky-500/40'
};

function projectEquirectangular(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng + 180) / 360) * 800;
  const y = ((90 - lat) / 180) * 360;
  return { x: Math.max(18, Math.min(782, x)), y: Math.max(18, Math.min(342, y)) };
}

export const AegisNexusCommandPage: React.FC<AegisNexusCommandPageProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<CommandTab>('radar');
  const [overview, setOverview] = useState<AegisOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionBanner, setActionBanner] = useState('');

  // Selected incident & decrypted forensic bundle
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [decryptedEvidence, setDecryptedEvidence] = useState<Record<string, unknown> | null>(null);
  const [triageLoading, setTriageLoading] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<AegisIncident['status']>('investigating');
  const [confidenceDraft, setConfidenceDraft] =
    useState<AegisAttributionConfidence>('confirmed_technical');

  // Step-up MFA Clearance State
  const [stepUpToken, setStepUpToken] = useState<string>('');
  const [mfaChallengeId, setMfaChallengeId] = useState<string>('');
  const [mfaPreviewCode, setMfaPreviewCode] = useState<string>('');
  const [mfaInputCode, setMfaInputCode] = useState<string>('');

  // Manual TITAN Containment Form
  const [manualTarget, setManualTarget] = useState('');
  const [manualAction, setManualAction] = useState<
    'quarantine_ip' | 'rate_limit_ip' | 'propose_permanent_block' | 'revoke_session' | 'propose_service_isolation'
  >('quarantine_ip');
  const [manualReason, setManualReason] = useState('');

  // EVOLVE Staging Policy Form
  const [policyName, setPolicyName] = useState('');
  const [policyPattern, setPolicyPattern] = useState('');
  const [policyCategory, setPolicyCategory] = useState<AegisIncidentCategory>('sqli_attempt');
  const [policyScope, setPolicyScope] = useState<'query_and_path' | 'body' | 'headers'>('query_and_path');
  const [policyAction, setPolicyAction] = useState<'alert_only' | 'rate_limit' | 'quarantine_15m'>('rate_limit');

  // Phase 2 Confirmation State (no browser dialogs)
  const [confirmRestoreArmed, setConfirmRestoreArmed] = useState(false);

  const buildHeaders = useCallback(
    (extra?: Record<string, string>) => {
      const headers = getAdminAuthHeaders({
        'Content-Type': 'application/json',
        ...(extra || {})
      });
      if (stepUpToken) {
        headers['X-Aegis-StepUp'] = stepUpToken;
      }
      return headers;
    },
    [stepUpToken]
  );

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch('/api/aegis/overview', {
        headers: buildHeaders()
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Unable to authenticate with BAA AEGIS NEXUS.');
        setLoading(false);
        return;
      }
      setError('');
      setOverview(data as AegisOverviewPayload);
      setLoading(false);
      if (!selectedIncidentId && Array.isArray(data.incidents) && data.incidents.length > 0) {
        setSelectedIncidentId(data.incidents[0].id);
      }
    } catch {
      setError('Network error communicating with AEGIS NEXUS Watchdog.');
      setLoading(false);
    }
  }, [buildHeaders, selectedIncidentId]);

  useEffect(() => {
    loadOverview();
    const timer = setInterval(loadOverview, 15000);
    return () => clearInterval(timer);
  }, [loadOverview]);

  const inspectIncident = async (incId: string) => {
    setSelectedIncidentId(incId);
    setDecryptedEvidence(null);
    try {
      const res = await fetch(`/api/aegis/incidents/${encodeURIComponent(incId)}`, {
        headers: buildHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setDecryptedEvidence(data.decryptedForensicBundle || null);
        if (data.incident) {
          setStatusDraft(data.incident.status);
          setConfidenceDraft(data.incident.attributionConfidence);
        }
      }
    } catch {
      // Ignore inspection error
    }
  };

  useEffect(() => {
    if (activeTab === 'incidents' && selectedIncidentId) {
      inspectIncident(selectedIncidentId);
    }
  }, [activeTab, selectedIncidentId]);

  const notify = (msg: string) => {
    setActionBanner(msg);
    setTimeout(() => setActionBanner(''), 7000);
  };

  const notifyApiFailure = (res: Response, data: Record<string, unknown> | null, fallback: string) => {
    if (res.status === 428 || data?.code === 'AEGIS_STEPUP_REQUIRED') {
      notify(
        'MANDATORY STEP-UP REQUIRED: Click "Issue Step-Up Challenge" at the top of the page and verify your Owner MFA code first.'
      );
      return;
    }
    notify((typeof data?.error === 'string' && data.error) || fallback);
  };

  const handleRequestMfaChallenge = async () => {
    const res = await fetch('/api/aegis/mfa/challenge', {
      method: 'POST',
      headers: buildHeaders()
    });
    const data = await res.json();
    if (res.ok) {
      setMfaChallengeId(data.challengeId);
      setMfaPreviewCode(data.previewCode || '');
      notify(
        data.previewCode
          ? 'Owner Step-Up verification code issued cleanly.'
          : 'Enter your configured AEGIS_MFA_SECRET code to verify step-up clearance.'
      );
    } else {
      notify(data?.error || 'Failed to initiate MFA challenge.');
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/aegis/mfa/verify', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ challengeId: mfaChallengeId, code: mfaInputCode })
    });
    const data = await res.json();
    if (res.ok && data.stepUpToken) {
      setStepUpToken(data.stepUpToken);
      setMfaInputCode('');
      setMfaPreviewCode('');
      notify('Owner Step-Up Security Clearance verified for 30 minutes.');
      loadOverview();
    } else {
      notify(data?.error || 'Step-up verification failed.');
    }
  };

  const handleOracleTriage = async (incidentId: string) => {
    setTriageLoading(true);
    try {
      const res = await fetch(`/api/aegis/incidents/${encodeURIComponent(incidentId)}/triage`, {
        method: 'POST',
        headers: buildHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        notify(
          `ORACLE triage complete (${data.incident?.oracleAssessment?.providerMode || 'fallback'}).`
        );
        await loadOverview();
      } else {
        notify(data?.error || 'ORACLE triage failed.');
      }
    } finally {
      setTriageLoading(false);
    }
  };

  const handleSaveAnnotation = async (incidentId: string) => {
    const res = await fetch(`/api/aegis/incidents/${encodeURIComponent(incidentId)}/annotate`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({
        note: noteDraft,
        status: statusDraft,
        attributionConfidence: confidenceDraft
      })
    });
    const data = await res.json();
    if (res.ok) {
      setNoteDraft('');
      notify('Forensic record updated in TRACE vault.');
      await loadOverview();
    } else {
      notify(data?.error || 'Failed to save annotation.');
    }
  };

  const handleExportForensics = async (incidentId: string) => {
    const res = await fetch(`/api/aegis/export/${encodeURIComponent(incidentId)}`, {
      headers: buildHeaders()
    });
    if (!res.ok) return;
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aegis-forensics-${incidentId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported NDPR-compliant forensic bundle for ${incidentId}.`);
  };

  const handleContainmentAction = async (
    action:
      | 'quarantine_ip'
      | 'rate_limit_ip'
      | 'release_rule'
      | 'revoke_session'
      | 'propose_permanent_block'
      | 'propose_service_isolation',
    targetValue: string,
    reason: string,
    incidentId?: string
  ) => {
    const res = await fetch('/api/aegis/containment/action', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ action, targetValue, reason, incidentId })
    });
    const data = await res.json();
    if (res.ok) {
      notify(data.message || 'TITAN containment action recorded.');
      setManualTarget('');
      setManualReason('');
      await loadOverview();
    } else {
      notifyApiFailure(res, data, 'Containment command failed.');
    }
  };

  const handleApprovalDecision = async (approvalId: string, decision: 'approved' | 'rejected') => {
    const res = await fetch(`/api/aegis/approvals/${encodeURIComponent(approvalId)}/decide`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ decision })
    });
    const data = await res.json();
    if (res.ok) {
      notify(`Owner Approval decision recorded: ${decision.toUpperCase()}.`);
      await loadOverview();
    } else {
      notifyApiFailure(res, data, 'Approval decision rejected.');
    }
  };

  const handleToggleEmergencyMode = async () => {
    if (!overview) return;
    const nextEnabled = !overview.watchdog.emergencyDefenceMode;
    const reason = nextEnabled
      ? 'Platform Owner enabled Emergency Defence Mode from SOVEREIGN Command'
      : 'Platform Owner restored adaptive monitoring posture';
    const res = await fetch('/api/aegis/emergency-mode', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ enabled: nextEnabled, reason })
    });
    const data = await res.json();
    if (res.ok) {
      notify(
        nextEnabled
          ? 'EMERGENCY DEFENCE MODE ACTIVE — sensitive mutations hardened while learning reads stay live.'
          : 'Emergency Defence Mode deactivated cleanly.'
      );
      await loadOverview();
    } else {
      notifyApiFailure(res, data, 'Failed to update Emergency Defence Mode.');
    }
  };

  const handleRunRecovery = async () => {
    const res = await fetch('/api/aegis/recovery/reset-watchdogs', {
      method: 'POST',
      headers: buildHeaders()
    });
    const data = await res.json();
    if (res.ok) {
      notify(
        `Recovery sweep complete: ${data.recoveredExpiredRules} expired rule(s) cleared, audit chain verified, backup=${data.backupWritten ? 'saved' : 'failed'}.`
      );
      await loadOverview();
    } else {
      notifyApiFailure(res, data, 'Recovery sweep failed.');
    }
  };

  const handleTriggerWatchdogTick = async () => {
    const res = await fetch('/api/aegis/watchdog/tick', {
      method: 'POST',
      headers: buildHeaders()
    });
    const data = await res.json();
    if (res.ok) {
      notify(
        data.executed
          ? `Watchdog cycle executed cleanly (lease holder: ${data.leaseHolderId || 'active'}).`
          : `Watchdog lease currently held by ${data.leaseHolderId || 'active peer'}.`
      );
      await loadOverview();
    } else {
      notifyApiFailure(res, data, 'Watchdog tick invocation failed.');
    }
  };

  const handleRotateSecretEpoch = async () => {
    const res = await fetch('/api/aegis/secrets/rotate', {
      method: 'POST',
      headers: buildHeaders()
    });
    const data = await res.json();
    if (res.ok) {
      setStepUpToken('');
      setInMemoryAdminToken(null);
      notify(
        `Secret rotation epoch bumped to v${data.newEpoch}. ${data.revokedSessions} prior session(s) invalidated — please sign in again.`
      );
      setError('Owner session epoch rotated. Re-authenticate via Admin Vault to continue.');
    } else {
      notifyApiFailure(res, data, 'Secret epoch rotation failed.');
    }
  };

  const handleRevokeAllSessions = async () => {
    const res = await fetch('/api/aegis/session/revoke-all', {
      method: 'POST',
      headers: buildHeaders()
    });
    const data = await res.json();
    if (res.ok) {
      setStepUpToken('');
      setInMemoryAdminToken(null);
      notify(`Revoked ${data.revokedCount} active Owner session(s).`);
      setError('All Owner sessions revoked. Re-authenticate via Admin Vault.');
    } else {
      notifyApiFailure(res, data, 'Session revocation failed.');
    }
  };

  const handleRestoreHotBackup = async () => {
    const res = await fetch('/api/aegis/backup/restore', {
      method: 'POST',
      headers: buildHeaders()
    });
    const data = await res.json();
    setConfirmRestoreArmed(false);
    if (res.ok) {
      notify(data.message || 'Verified SQLite hot backup restored cleanly.');
      await loadOverview();
    } else {
      notifyApiFailure(res, data, 'Hot backup restore failed.');
    }
  };

  const handleProposePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/aegis/evolve/propose', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({
        name: policyName,
        description: `EVOLVE staged signature for ${policyCategory}`,
        targetCategory: policyCategory,
        pattern: policyPattern,
        targetScope: policyScope,
        actionOnMatch: policyAction
      })
    });
    const data = await res.json();
    if (res.ok) {
      setPolicyName('');
      setPolicyPattern('');
      notify('Candidate rule created in staging. Run Staging Benchmark before Owner approval.');
      await loadOverview();
    } else {
      notify(data?.error || 'Failed to stage candidate policy.');
    }
  };

  const handleRunStagingTest = async (policyId: string) => {
    const res = await fetch('/api/aegis/evolve/stage-test', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ policyId })
    });
    const data = await res.json();
    if (res.ok) {
      notify(data.result?.notes || 'Staging validation finished.');
      await loadOverview();
    } else {
      notify(data?.error || 'Staging benchmark failed.');
    }
  };

  const handleAckAlert = async (alertId: string) => {
    await fetch(`/api/aegis/alerts/${encodeURIComponent(alertId)}/ack`, {
      method: 'POST',
      headers: buildHeaders()
    });
    await loadOverview();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07090F] flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-[#FFD700] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-mono uppercase tracking-widest text-slate-300">
            Initializing BAA AEGIS NEXUS Telemetry...
          </p>
        </div>
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="min-h-screen bg-[#07090F] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-[#0B1120] border border-red-500/40 rounded-2xl p-8 space-y-4">
          <div className="flex items-center gap-3 text-red-400">
            <ShieldAlert className="w-7 h-7" />
            <h1 className="text-lg font-heading font-black uppercase">
              AEGIS NEXUS Access Restricted
            </h1>
          </div>
          <p className="text-sm text-slate-300">{error || 'Unable to load command telemetry.'}</p>
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-mono uppercase"
          >
            Return to Admin Command Vault
          </button>
        </div>
      </div>
    );
  }

  const selectedIncident =
    overview.incidents.find((i) => i.id === selectedIncidentId) || overview.incidents[0] || null;
  const geoIncidents = overview.incidents.filter(
    (i) =>
      typeof i.ipIntelligence.approximateLat === 'number' &&
      typeof i.ipIntelligence.approximateLng === 'number'
  );

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* TOP RESTRICTED COMMAND BAR */}
        <div className="bg-[#0B1120] border border-cyan-500/30 rounded-2xl p-5 sm:p-6 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={onBack}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-slate-500 text-xs font-mono text-slate-300"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Admin Vault</span>
                </button>
                <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-red-500/15 text-red-300 border border-red-500/40">
                  RESTRICTED · OWNER SECURITY INFRASTRUCTURE
                </span>
                <span
                  className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded border ${
                    overview.watchdog.emergencyDefenceMode
                      ? 'bg-red-600/25 text-red-200 border-red-500 animate-pulse'
                      : overview.watchdog.pipelineOnline
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {overview.watchdog.emergencyDefenceMode
                    ? 'EMERGENCY DEFENCE MODE ACTIVE'
                    : overview.watchdog.pipelineOnline
                      ? '24/7 WATCHDOG ONLINE'
                      : 'WATCHDOG CHECK'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-heading font-black text-white tracking-tight flex items-center gap-2.5">
                <Shield className="w-7 h-7 text-[#FFD700]" />
                <span>AEGIS NEXUS — OWNER CYBER DEFENCE COMMAND</span>
              </h1>
              <p className="text-xs font-mono text-slate-400">
                {overview.classification} · DB: SQLITE WAL ({overview.watchdog.dbLatencyMs}ms) · Lease
                #{overview.watchdog.leaseCycleCount} · Epoch v{overview.watchdog.secretRotationEpoch} ·
                Chain: {overview.watchdog.auditChainLength} (
                {overview.watchdog.auditChainValid ? 'SHA-256 VERIFIED' : 'INTEGRITY CHECK REQUIRED'}) · AI
                Engine: {overview.watchdog.aiProviderMode.toUpperCase()}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={loadOverview}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-mono font-bold text-cyan-300"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Radar</span>
              </button>
              <button
                onClick={handleRunRecovery}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-cyan-500/40 text-xs font-mono font-bold text-slate-200"
              >
                <Database className="w-3.5 h-3.5 text-cyan-400" />
                <span>Verify &amp; Backup</span>
              </button>
              <button
                onClick={handleToggleEmergencyMode}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-heading font-black text-xs uppercase tracking-wider transition ${
                  overview.watchdog.emergencyDefenceMode
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-950/60'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>
                  {overview.watchdog.emergencyDefenceMode
                    ? 'Deactivate Emergency Mode'
                    : 'Emergency Defence Mode'}
                </span>
              </button>
            </div>
          </div>

          {/* OWNER STEP-UP CLEARANCE STRIP */}
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono">
              <KeyRound className="w-4 h-4 text-[#FFD700]" />
              <span className="text-slate-300">Owner Step-Up Security Clearance:</span>
              {overview.stepUpVerifiedUntilUtc || stepUpToken ? (
                <span className="text-emerald-400 font-bold">
                  VERIFIED STEP-UP ACTIVE
                </span>
              ) : (
                <span className="text-amber-300 font-bold">
                  MANDATORY STEP-UP MFA REQUIRED FOR APPROVALS, EMERGENCY MODE &amp; ROTATION
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleRequestMfaChallenge}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-[#FFD700]/40 text-[11px] font-mono text-[#FFD700] hover:bg-[#FFD700]/10"
              >
                Issue Step-Up Challenge
              </button>
              {mfaChallengeId && (
                <form onSubmit={handleVerifyMfa} className="flex items-center gap-2">
                  {mfaPreviewCode && (
                    <span className="text-[11px] font-mono px-2 py-1 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-500/40">
                      Preview Code: {mfaPreviewCode}
                    </span>
                  )}
                  <input
                    type="password"
                    value={mfaInputCode}
                    onChange={(e) => setMfaInputCode(e.target.value)}
                    placeholder="Enter step-up code"
                    className="px-2.5 py-1 rounded-lg bg-black border border-zinc-700 text-xs font-mono text-white w-40"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 rounded-lg bg-[#FFD700] text-black font-mono font-bold text-xs"
                  >
                    Verify
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {actionBanner && (
          <div className="bg-cyan-950/70 border border-cyan-500/50 rounded-xl px-4 py-3 text-xs font-mono text-cyan-200 flex items-center justify-between">
            <span>{actionBanner}</span>
            <button onClick={() => setActionBanner('')} className="text-cyan-400 hover:text-white">
              Dismiss
            </button>
          </div>
        )}

        {/* KPI METRICS ROW */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Events Inspected', value: overview.metrics.totalEventsRecorded, tone: 'text-cyan-300' },
            { label: 'Open Incidents', value: overview.metrics.openIncidents, tone: 'text-amber-300' },
            {
              label: 'Critical / High',
              value: overview.metrics.criticalAndHighIncidents,
              tone: 'text-red-400'
            },
            {
              label: 'Active Blocks / Rules',
              value: overview.metrics.activeQuarantinesAndBlocks,
              tone: 'text-[#FFD700]'
            },
            { label: 'PHANTOM Trap Hits', value: overview.metrics.honeypotHits, tone: 'text-purple-300' },
            {
              label: 'Pending Approvals',
              value: overview.metrics.pendingApprovals,
              tone: overview.metrics.pendingApprovals > 0 ? 'text-red-300' : 'text-emerald-300'
            }
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-[#0B1120] border border-slate-800 rounded-xl p-4 space-y-1"
            >
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                {kpi.label}
              </div>
              <div className={`text-2xl font-heading font-black ${kpi.tone}`}>{kpi.value}</div>
            </div>
          ))}
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {(
            [
              { id: 'radar', label: '1. Live Threat Radar & Geo Map', icon: Globe },
              { id: 'incidents', label: '2. Incident Investigation (TRACE & ORACLE)', icon: Eye },
              { id: 'defence', label: '3. Autonomous Defence (TITAN & PHANTOM)', icon: ShieldCheck },
              { id: 'legions', label: '4. Seven Legions & 24/7 Health', icon: Activity },
              {
                id: 'approvals',
                label: `5. Owner Approval Centre (${overview.metrics.pendingApprovals}) & EVOLVE Lab`,
                icon: FlaskConical
              }
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-heading font-bold transition ${
                  active
                    ? 'bg-[#FFD700] text-black shadow-lg shadow-[#FFD700]/15'
                    : 'bg-[#0B1120] text-slate-300 border border-slate-800 hover:border-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: LIVE THREAT RADAR & GLOBAL THREAT MAP */}
        {activeTab === 'radar' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* GLOBAL THREAT MAP */}
              <div className="lg:col-span-2 bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-heading font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-cyan-400" />
                    <span>Global Network Telemetry Map</span>
                  </h2>
                  <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded">
                    Approximate IP-Derived Region Only · Not Physical Location
                  </span>
                </div>

                <div className="bg-[#050811] border border-slate-800/80 rounded-xl p-3 overflow-hidden">
                  <svg viewBox="0 0 800 360" className="w-full h-auto max-h-[320px]">
                    <defs>
                      <pattern id="aegisGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path
                          d="M 40 0 L 0 0 0 40"
                          fill="none"
                          stroke="#1e293b"
                          strokeWidth="0.6"
                        />
                      </pattern>
                    </defs>
                    <rect width="800" height="360" fill="url(#aegisGrid)" />
                    {/* Subtle stylized continental outlines */}
                    <path
                      d="M110,95 L220,75 L255,145 L210,195 L165,285 L125,215 Z"
                      fill="#0f172a"
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    <path
                      d="M350,80 L470,70 L495,120 L435,145 L360,130 Z"
                      fill="#0f172a"
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    <path
                      d="M365,155 L465,155 L495,220 L440,305 L385,260 Z"
                      fill="#0f172a"
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    <path
                      d="M495,85 L685,75 L710,175 L585,210 L500,155 Z"
                      fill="#0f172a"
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    <path
                      d="M615,245 L710,245 L725,310 L625,305 Z"
                      fill="#0f172a"
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    {/* BAA Core Protected Node Marker (West Africa / Cloud Ingress) */}
                    <circle cx="418" cy="164" r="6" fill="#FFD700" />
                    <circle cx="418" cy="164" r="14" fill="none" stroke="#FFD700" strokeOpacity="0.4" />
                    <text x="432" y="168" fill="#FFD700" fontSize="10" fontFamily="monospace">
                      BAA CORE SHIELD
                    </text>

                    {geoIncidents.map((inc) => {
                      const { x, y } = projectEquirectangular(
                        inc.ipIntelligence.approximateLat!,
                        inc.ipIntelligence.approximateLng!
                      );
                      const color =
                        inc.severity === 'critical'
                          ? '#ef4444'
                          : inc.severity === 'high'
                            ? '#f97316'
                            : '#38bdf8';
                      return (
                        <g key={inc.id}>
                          <circle cx={x} cy={y} r="10" fill={color} fillOpacity="0.22" />
                          <circle cx={x} cy={y} r="4" fill={color} />
                          <title>
                            {inc.ipIntelligence.observedIp} · {inc.ipIntelligence.approximateCountry} (
                            {inc.severity})
                          </title>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <p className="text-[11px] font-mono text-slate-400">
                  {geoIncidents.length > 0
                    ? `Plotting ${geoIncidents.length} public IP network-routing estimate(s). Local/internal cloud runtime events are logged without artificial world map pins.`
                    : 'No public external IP geo-estimates recorded yet. Local/internal runtime telemetry appears in the Live Event Stream.'}
                </p>
              </div>

              {/* OWNER ALERTS PANEL */}
              <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-3">
                  <h2 className="text-sm font-heading font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#FFD700]" />
                    <span>Owner Security Alerts</span>
                  </h2>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {overview.alerts.length === 0 ? (
                      <p className="text-xs font-mono text-slate-400 py-6 text-center">
                        No active security alerts. All legions operating calmly.
                      </p>
                    ) : (
                      overview.alerts.map((al) => (
                        <div
                          key={al.id}
                          className={`p-3 rounded-xl border text-xs space-y-1 ${
                            al.acknowledged
                              ? 'bg-zinc-900/40 border-slate-800 text-slate-400'
                              : 'bg-red-950/20 border-red-500/40 text-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-[10px] uppercase text-[#FFD700]">
                              {al.legion} · {al.severity}
                            </span>
                            {!al.acknowledged && (
                              <button
                                onClick={() => handleAckAlert(al.id)}
                                className="text-[10px] font-mono text-cyan-300 hover:underline"
                              >
                                Acknowledge
                              </button>
                            )}
                          </div>
                          <div className="font-bold">{al.title}</div>
                          <div className="text-[11px] text-slate-400">{al.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* LIVE EVENT STREAM */}
            <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-heading font-black uppercase tracking-wider text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>SENTINEL Live Surveillance Feed (NDPR Privacy-Minimized)</span>
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-400">
                      <th className="py-2 pr-3">UTC Timestamp</th>
                      <th className="py-2 pr-3">Legion</th>
                      <th className="py-2 pr-3">Severity</th>
                      <th className="py-2 pr-3">Observed IP</th>
                      <th className="py-2 pr-3">Category</th>
                      <th className="py-2 pr-3">Target Endpoint</th>
                      <th className="py-2">Indicators</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {overview.recentEvents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-slate-500">
                          No security anomaly events captured yet. Benign traffic passes unflagged.
                        </td>
                      </tr>
                    ) : (
                      overview.recentEvents.map((ev) => (
                        <tr key={ev.id} className="hover:bg-slate-900/40">
                          <td className="py-2 pr-3 text-slate-400 whitespace-nowrap">
                            {ev.timestampUtc.replace('T', ' ').slice(0, 19)}
                          </td>
                          <td className="py-2 pr-3 text-cyan-300 font-bold">{ev.legion}</td>
                          <td className="py-2 pr-3">
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] uppercase ${SEVERITY_BADGE[ev.severity]}`}
                            >
                              {ev.severity}
                            </span>
                          </td>
                          <td className="py-2 pr-3 text-slate-200">{ev.clientIp}</td>
                          <td className="py-2 pr-3 text-amber-300">{ev.category}</td>
                          <td className="py-2 pr-3 text-slate-300">{ev.endpoint}</td>
                          <td className="py-2 text-slate-400">{ev.indicators.join(', ')}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INCIDENT INVESTIGATION (TRACE + ORACLE) */}
        {activeTab === 'incidents' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-[#0B1120] border border-slate-800 rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-heading font-black uppercase tracking-wider text-white">
                Correlated Security Incidents ({overview.incidents.length})
              </h2>
              <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
                {overview.incidents.length === 0 ? (
                  <p className="text-xs font-mono text-slate-500 py-8 text-center">
                    Zero incidents logged.
                  </p>
                ) : (
                  overview.incidents.map((inc) => (
                    <button
                      key={inc.id}
                      onClick={() => inspectIncident(inc.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition space-y-1.5 ${
                        selectedIncident?.id === inc.id
                          ? 'bg-slate-900 border-[#FFD700]'
                          : 'bg-zinc-950/60 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-cyan-300">{inc.id}</span>
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${SEVERITY_BADGE[inc.severity]}`}
                        >
                          {inc.severity} · {inc.hitCount} hits
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white">{inc.title}</div>
                      <div className="text-[11px] font-mono text-slate-400 flex flex-wrap gap-2">
                        <span>IP: {inc.ipIntelligence.observedIp}</span>
                        <span>·</span>
                        <span>Status: {inc.status}</span>
                        <span>·</span>
                        <span>Score: {inc.correlationConfidenceScore}/100</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-5">
              {!selectedIncident ? (
                <p className="text-xs font-mono text-slate-500 py-12 text-center">
                  Select an incident to inspect encrypted TRACE forensic evidence and ORACLE correlation.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-[#FFD700] font-bold">
                          {selectedIncident.id}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-200 uppercase">
                          {selectedIncident.attributionConfidence.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 uppercase">
                          {selectedIncident.containmentStatus.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h3 className="text-lg font-heading font-black text-white">
                        {selectedIncident.title}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleOracleTriage(selectedIncident.id)}
                        disabled={triageLoading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold"
                      >
                        <Cpu className="w-3.5 h-3.5" />
                        <span>{triageLoading ? 'Analyzing...' : 'Run ORACLE Triage'}</span>
                      </button>
                      <button
                        onClick={() => handleExportForensics(selectedIncident.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 text-xs font-mono font-bold"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export JSON</span>
                      </button>
                    </div>
                  </div>

                  {/* TECHNICAL IP INTELLIGENCE & ATTRIBUTION BOUNDARY */}
                  <div className="bg-zinc-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-mono font-bold text-cyan-300 uppercase">
                      TRACE Technical Network Intelligence
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                      <div>Observed IP: {selectedIncident.ipIntelligence.observedIp}</div>
                      <div>Classification: {selectedIncident.ipIntelligence.networkClassification}</div>
                      <div>Region Est.: {selectedIncident.ipIntelligence.approximateCountry}</div>
                      <div>ASN/ISP Est.: {selectedIncident.ipIntelligence.asnEstimate}</div>
                      <div>Reverse DNS: {selectedIncident.ipIntelligence.reverseDns || 'None / Local'}</div>
                      <div>Subject Ref: {selectedIncident.privacyMinimizedSubjectRef}</div>
                    </div>
                    <p className="text-[11px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2">
                      {selectedIncident.ipIntelligence.uncertaintyDisclaimer}
                    </p>
                  </div>

                  {/* ORACLE COGNITIVE ASSESSMENT */}
                  {selectedIncident.oracleAssessment && (
                    <div className="bg-cyan-950/20 border border-cyan-500/40 rounded-xl p-4 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between font-mono text-cyan-300 font-bold">
                        <span>
                          ORACLE Assessment ({selectedIncident.oracleAssessment.providerMode})
                        </span>
                        <span>Risk Score: {selectedIncident.oracleAssessment.riskScore}/100</span>
                      </div>
                      <p className="text-slate-200">{selectedIncident.oracleAssessment.summary}</p>
                      <p className="text-emerald-300 font-mono text-[11px]">
                        Recommended: {selectedIncident.oracleAssessment.recommendedAction}
                      </p>
                    </div>
                  )}

                  {/* DECRYPTED FORENSIC EVIDENCE BUNDLE */}
                  <div className="bg-black border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                      <span className="flex items-center gap-1.5 font-bold text-[#FFD700]">
                        <Lock className="w-3.5 h-3.5" />
                        <span>AES-256-GCM Decrypted Evidence Payload (Redacted)</span>
                      </span>
                      <span className="text-[10px] text-slate-500">
                        SHA-256: {selectedIncident.payloadSha256List[0]?.slice(0, 18)}...
                      </span>
                    </div>
                    <pre className="text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-40 whitespace-pre-wrap">
                      {decryptedEvidence
                        ? JSON.stringify(decryptedEvidence, null, 2)
                        : 'Select incident to decrypt vault envelope...'}
                    </pre>
                  </div>

                  {/* TITAN CONTAINMENT BUTTONS */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() =>
                        handleContainmentAction(
                          'quarantine_ip',
                          selectedIncident.ipIntelligence.observedIp,
                          `Manual 15m quarantine for ${selectedIncident.id}`,
                          selectedIncident.id
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-mono font-bold"
                    >
                      Quarantine IP (15m Reversible)
                    </button>
                    <button
                      onClick={() =>
                        handleContainmentAction(
                          'release_rule',
                          selectedIncident.ipIntelligence.observedIp,
                          `Released by Owner for ${selectedIncident.id}`,
                          selectedIncident.id
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-mono font-bold"
                    >
                      Release / Unblock IP
                    </button>
                    <button
                      onClick={() =>
                        handleContainmentAction(
                          'propose_permanent_block',
                          selectedIncident.ipIntelligence.observedIp,
                          `Owner review for permanent block from ${selectedIncident.id}`,
                          selectedIncident.id
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-mono font-bold"
                    >
                      Propose Permanent Block (Approval Centre)
                    </button>
                  </div>

                  {/* INVESTIGATOR NOTES & CLASSIFICATION */}
                  <div className="border-t border-slate-800 pt-4 space-y-3">
                    <div className="text-xs font-mono font-bold uppercase text-slate-300">
                      Investigator Classification &amp; Notes
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={statusDraft}
                        onChange={(e) => setStatusDraft(e.target.value as AegisIncident['status'])}
                        className="px-3 py-2 rounded-lg bg-black border border-slate-700 text-xs font-mono text-white"
                      >
                        <option value="open">Status: Open</option>
                        <option value="investigating">Status: Investigating</option>
                        <option value="contained">Status: Contained</option>
                        <option value="resolved">Status: Resolved</option>
                        <option value="false_positive">Status: False Positive</option>
                      </select>
                      <select
                        value={confidenceDraft}
                        onChange={(e) =>
                          setConfidenceDraft(e.target.value as AegisAttributionConfidence)
                        }
                        className="px-3 py-2 rounded-lg bg-black border border-slate-700 text-xs font-mono text-white"
                      >
                        <option value="confirmed_technical">Confirmed Technical Evidence</option>
                        <option value="probable_attribution">Probable Attribution</option>
                        <option value="unverified_intelligence">Unverified Intelligence</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add forensic investigator note..."
                        className="flex-1 px-3 py-2 rounded-lg bg-black border border-slate-700 text-xs text-white"
                      />
                      <button
                        onClick={() => handleSaveAnnotation(selectedIncident.id)}
                        className="px-4 py-2 rounded-lg bg-[#FFD700] text-black text-xs font-heading font-bold"
                      >
                        Save Record
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: AUTONOMOUS DEFENCE (TITAN & PHANTOM) */}
        {activeTab === 'defence' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* MANUAL TITAN COMMAND */}
              <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-3">
                <h2 className="text-sm font-heading font-black uppercase text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#FFD700]" />
                  <span>TITAN Containment Command</span>
                </h2>
                <div className="space-y-2.5 text-xs">
                  <select
                    value={manualAction}
                    onChange={(e) =>
                      setManualAction(
                        e.target.value as
                          | 'quarantine_ip'
                          | 'rate_limit_ip'
                          | 'propose_permanent_block'
                          | 'revoke_session'
                          | 'propose_service_isolation'
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black border border-slate-700 font-mono text-white"
                  >
                    <option value="quarantine_ip">Temporary IP Quarantine (15m Auto-Expiry)</option>
                    <option value="rate_limit_ip">Apply Strict IP Rate Limit (10m)</option>
                    <option value="revoke_session">Revoke Session Bearer Token / Hash</option>
                    <option value="propose_permanent_block">
                      Propose Permanent IP Block (Approval Required)
                    </option>
                    <option value="propose_service_isolation">
                      Propose Subsystem Isolation (Approval Required)
                    </option>
                  </select>
                  <input
                    type="text"
                    value={manualTarget}
                    onChange={(e) => setManualTarget(e.target.value)}
                    placeholder="Target IP, Token Hash, or /api/prefix"
                    className="w-full px-3 py-2 rounded-lg bg-black border border-slate-700 font-mono text-white"
                  />
                  <input
                    type="text"
                    value={manualReason}
                    onChange={(e) => setManualReason(e.target.value)}
                    placeholder="Operational justification"
                    className="w-full px-3 py-2 rounded-lg bg-black border border-slate-700 text-white"
                  />
                  <button
                    onClick={() => handleContainmentAction(manualAction, manualTarget, manualReason)}
                    className="w-full py-2.5 rounded-xl bg-[#FFD700] text-black font-heading font-black uppercase tracking-wider"
                  >
                    Execute TITAN Command
                  </button>
                </div>
              </div>

              {/* ACTIVE CONTAINMENT RULES */}
              <div className="lg:col-span-2 bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-3">
                <h2 className="text-sm font-heading font-black uppercase text-white">
                  Active &amp; Historical Containment Rules ({overview.containmentRules.length}) ·
                  Revoked Tokens: {overview.revokedSessionCount}
                </h2>
                <div className="overflow-x-auto max-h-[320px] overflow-y-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                        <th className="py-2 pr-3">Rule Type</th>
                        <th className="py-2 pr-3">Target</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2 pr-3">Expires UTC</th>
                        <th className="py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {overview.containmentRules.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-500">
                            No containment blocks active.
                          </td>
                        </tr>
                      ) : (
                        overview.containmentRules.map((rule) => (
                          <tr key={rule.id}>
                            <td className="py-2 pr-3 text-amber-300">{rule.type}</td>
                            <td className="py-2 pr-3 text-white">{rule.targetValue}</td>
                            <td className="py-2 pr-3">
                              {rule.active ? (
                                <span className="text-red-400 font-bold">ACTIVE</span>
                              ) : (
                                <span className="text-slate-500">RELEASED</span>
                              )}
                            </td>
                            <td className="py-2 pr-3 text-slate-400">
                              {rule.expiresAtUtc ? rule.expiresAtUtc.slice(0, 19) : 'Permanent (Owner)'}
                            </td>
                            <td className="py-2">
                              {rule.active && (
                                <button
                                  onClick={() =>
                                    handleContainmentAction(
                                      'release_rule',
                                      rule.id,
                                      'Owner manual release'
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[10px]"
                                >
                                  <Unlock className="w-3 h-3" />
                                  <span>Release</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* PHANTOM DECEPTION TELEMETRY */}
            <div className="bg-[#0B1120] border border-purple-500/30 rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-heading font-black uppercase text-purple-300">
                PHANTOM Isolated Honeypots &amp; Canary Trap Telemetry ({overview.honeypotHits.length})
              </h2>
              <p className="text-xs text-slate-400">
                Decoy traps are strictly isolated from student databases, financial endpoints, and
                real credentials. Only unauthorized scanners and probing attackers hit these routes.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                      <th className="py-2 pr-3">UTC</th>
                      <th className="py-2 pr-3">Trap Endpoint</th>
                      <th className="py-2 pr-3">Observed IP</th>
                      <th className="py-2 pr-3">Canary ID</th>
                      <th className="py-2">Incident</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {overview.honeypotHits.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-500">
                          Zero decoy traps triggered so far.
                        </td>
                      </tr>
                    ) : (
                      overview.honeypotHits.map((hit) => (
                        <tr key={hit.id}>
                          <td className="py-2 pr-3 text-slate-400">{hit.timestampUtc.slice(0, 19)}</td>
                          <td className="py-2 pr-3 text-purple-300 font-bold">{hit.trapPath}</td>
                          <td className="py-2 pr-3 text-white">{hit.clientIp}</td>
                          <td className="py-2 pr-3 text-amber-300">{hit.canaryIdTriggered || '—'}</td>
                          <td className="py-2 text-cyan-300">{hit.incidentId}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SEVEN LEGIONS & 24/7 HEALTH */}
        {activeTab === 'legions' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {overview.legions.map((leg) => (
                <div
                  key={leg.id}
                  className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-black text-base text-[#FFD700]">{leg.id}</span>
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                        leg.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : leg.status === 'emergency_posture'
                            ? 'bg-red-500/20 text-red-300 border-red-500/40'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {leg.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white">{leg.codename}</div>
                  <p className="text-xs text-slate-400">{leg.role}</p>
                  <div className="pt-2 border-t border-slate-800/80 text-[11px] font-mono text-cyan-300">
                    {leg.metricsSummary}
                  </div>
                </div>
              ))}
            </div>

            {/* INFRASTRUCTURE HEALTH, PERSISTENT DB & TAMPER-RESISTANT AUDIT CHAIN */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-heading font-black uppercase text-white flex items-center gap-2">
                    <Server className="w-4 h-4 text-cyan-400" />
                    <span>24/7 Infrastructure, DB &amp; Lease Telemetry</span>
                  </h2>
                  <button
                    onClick={handleTriggerWatchdogTick}
                    className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-cyan-500/40 text-[10px] font-mono text-cyan-300 hover:bg-cyan-950/40"
                  >
                    Trigger Watchdog Tick
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-black border border-slate-800">
                    <div className="text-slate-400 text-[10px]">WATCHDOG PIPELINE</div>
                    <div className={overview.watchdog.pipelineOnline ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                      {overview.watchdog.pipelineOnline
                        ? `ONLINE (CYCLE #${overview.watchdog.leaseCycleCount})`
                        : 'OFFLINE / STALE'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-black border border-slate-800">
                    <div className="text-slate-400 text-[10px]">RELATIONAL DB ENGINE</div>
                    <div className={overview.watchdog.dbHealthy ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                      {overview.watchdog.dbHealthy
                        ? `SQLITE WAL (${overview.watchdog.dbLatencyMs}ms)`
                        : `ERROR: ${overview.watchdog.lastDbError || 'OFFLINE'}`}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-black border border-slate-800">
                    <div className="text-slate-400 text-[10px]">LEASE HOLDER / MISSED</div>
                    <div className="text-slate-200 truncate">
                      {overview.watchdog.leaseHolderId || 'none'} · missed: {overview.watchdog.missedHeartbeats}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-black border border-slate-800">
                    <div className="text-slate-400 text-[10px]">LAST HEARTBEAT UTC</div>
                    <div className="text-slate-200">{overview.watchdog.lastHeartbeatUtc.slice(0, 19)}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-black border border-slate-800">
                    <div className="text-slate-400 text-[10px]">AES-256-GCM &amp; CHAIN</div>
                    <div className={overview.watchdog.auditChainValid ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                      {overview.watchdog.encryptedVaultReady ? 'SEALED' : 'UNSEALED'} ·{' '}
                      {overview.watchdog.auditChainValid ? 'SHA-256 VALID' : 'BROKEN'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-black border border-slate-800">
                    <div className="text-slate-400 text-[10px]">EXTERNAL ALERT CHANNELS</div>
                    <div className="text-slate-200">
                      Webhook: {overview.watchdog.externalAlertWebhookConfigured ? 'ON' : 'OFF'} · Email:{' '}
                      {overview.watchdog.externalEmailAlertConfigured ? 'ON' : 'OFF'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-black border border-slate-800">
                    <div className="text-slate-400 text-[10px]">MIGRATIONS &amp; RETENTION</div>
                    <div className="text-slate-200 truncate">
                      {overview.watchdog.migrationsApplied.length} applied · sweep:{' '}
                      {overview.watchdog.retentionLastSweepUtc
                        ? overview.watchdog.retentionLastSweepUtc.slice(11, 19)
                        : 'pending'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-black border border-slate-800">
                    <div className="text-slate-400 text-[10px]">EPOCH &amp; SESSION JTI</div>
                    <div className="text-[#FFD700] truncate">
                      v{overview.watchdog.secretRotationEpoch} · {overview.activeSessionJti || 'token-only'}
                    </div>
                  </div>
                </div>

                {/* PHASE 2 SESSION, KEY EPOCH & HOT RESTORE GOVERNANCE */}
                <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleRotateSecretEpoch}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/40 text-[11px] font-mono font-bold text-amber-300"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Rotate Secret Epoch (Step-Up)</span>
                  </button>
                  <button
                    onClick={handleRevokeAllSessions}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-[11px] font-mono font-bold text-red-300"
                  >
                    <PowerOff className="w-3.5 h-3.5" />
                    <span>Revoke All Sessions</span>
                  </button>
                  {!confirmRestoreArmed ? (
                    <button
                      onClick={() => setConfirmRestoreArmed(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-slate-700 text-[11px] font-mono text-slate-300"
                    >
                      <Database className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Restore Hot DB Backup</span>
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={handleRestoreHotBackup}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[11px] font-mono font-bold"
                      >
                        Confirm Restore (Step-Up)
                      </button>
                      <button
                        onClick={() => setConfirmRestoreArmed(false)}
                        className="px-2 py-1.5 rounded-lg bg-zinc-800 text-slate-300 text-[11px] font-mono"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-5 space-y-3">
                <h2 className="text-sm font-heading font-black uppercase text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#FFD700]" />
                  <span>Tamper-Resistant Hash-Chained Audit Log (Tail)</span>
                </h2>
                <div className="max-h-72 overflow-y-auto space-y-2 text-[11px] font-mono">
                  {overview.auditChainTail.map((entry) => (
                    <div key={entry.entryHash} className="p-2.5 rounded-lg bg-black border border-slate-800/80">
                      <div className="flex justify-between text-slate-400">
                        <span>
                          #{entry.index} · {entry.legion} · {entry.action}
                        </span>
                        <span>{entry.timestampUtc.slice(11, 19)}</span>
                      </div>
                      <div className="text-slate-200 truncate">{entry.detail}</div>
                      <div className="text-[10px] text-emerald-400/80 truncate">
                        hash: {entry.entryHash}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: OWNER APPROVAL CENTRE & EVOLVE STAGING LAB */}
        {activeTab === 'approvals' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* OWNER APPROVAL CENTRE */}
            <div className="bg-[#0B1120] border border-[#FFD700]/40 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-sm font-heading font-black uppercase text-[#FFD700]">
                  Owner Approval Centre
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  High-impact actions (permanent IP/subnet blocks, service isolations, AI policy
                  promotions) cannot execute autonomously without explicit Owner confirmation.
                </p>
              </div>
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {overview.approvals.length === 0 ? (
                  <p className="text-xs font-mono text-slate-500 py-8 text-center">
                    No high-impact approval requests queued.
                  </p>
                ) : (
                  overview.approvals.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-black border border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono uppercase text-cyan-300">
                          {item.actionType.replace(/_/g, ' ')} · {item.requestedByLegion}
                        </span>
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                            item.status === 'pending'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                              : item.status === 'approved'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                                : 'bg-red-500/20 text-red-300 border-red-500/50'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-white">{item.title}</div>
                      <p className="text-xs text-slate-400">{item.description}</p>
                      {item.status === 'pending' && (
                        <div className="flex gap-2 pt-2">
                          <button
                            onClick={() => handleApprovalDecision(item.id, 'approved')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleApprovalDecision(item.id, 'rejected')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-mono font-bold"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* EVOLVE POLICY STAGING LAB */}
            <div className="bg-[#0B1120] border border-cyan-500/30 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-sm font-heading font-black uppercase text-cyan-300">
                  EVOLVE Enzymic Policy Staging Lab
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Stage candidate signatures, validate false-positive rates against benign student
                  payloads, and submit clean rules to the Owner Approval Centre.
                </p>
              </div>

              <form onSubmit={handleProposePolicy} className="space-y-2.5 bg-black p-4 rounded-xl border border-slate-800 text-xs">
                <input
                  type="text"
                  value={policyName}
                  onChange={(e) => setPolicyName(e.target.value)}
                  placeholder="Rule Name (e.g. Stacked SQLi Guard)"
                  required
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={policyPattern}
                  onChange={(e) => setPolicyPattern(e.target.value)}
                  placeholder="Regex Pattern (e.g. union\\s+select)"
                  required
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-slate-700 font-mono text-white"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={policyCategory}
                    onChange={(e) => setPolicyCategory(e.target.value as AegisIncidentCategory)}
                    className="px-2 py-2 rounded-lg bg-zinc-950 border border-slate-700 font-mono text-white"
                  >
                    <option value="sqli_attempt">SQLi</option>
                    <option value="xss_attempt">XSS</option>
                    <option value="path_traversal">Path Traversal</option>
                    <option value="command_injection">Cmd Injection</option>
                    <option value="ssrf_probe">SSRF</option>
                  </select>
                  <select
                    value={policyScope}
                    onChange={(e) =>
                      setPolicyScope(e.target.value as 'query_and_path' | 'body' | 'headers')
                    }
                    className="px-2 py-2 rounded-lg bg-zinc-950 border border-slate-700 font-mono text-white"
                  >
                    <option value="query_and_path">Query &amp; Path</option>
                    <option value="body">Body JSON</option>
                    <option value="headers">Headers</option>
                  </select>
                  <select
                    value={policyAction}
                    onChange={(e) =>
                      setPolicyAction(e.target.value as 'alert_only' | 'rate_limit' | 'quarantine_15m')
                    }
                    className="px-2 py-2 rounded-lg bg-zinc-950 border border-slate-700 font-mono text-white"
                  >
                    <option value="rate_limit">Rate Limit</option>
                    <option value="quarantine_15m">Quarantine 15m</option>
                    <option value="alert_only">Alert Only</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-heading font-bold uppercase"
                >
                  Stage Candidate Rule
                </button>
              </form>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {overview.policies.map((pol) => (
                  <div key={pol.id} className="p-3.5 rounded-xl bg-black border border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">
                        {pol.name} (v{pol.version})
                      </span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-cyan-300">
                        {pol.status}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-amber-300 truncate">/{pol.pattern}/{pol.patternFlags}</div>
                    {pol.stagingResult && (
                      <div className="text-[11px] font-mono text-slate-300">
                        TP: {pol.stagingResult.truePositives} | FP: {pol.stagingResult.falsePositives} | FN:{' '}
                        {pol.stagingResult.falseNegatives} — {pol.stagingResult.notes}
                      </div>
                    )}
                    {pol.status === 'proposed_staging' && (
                      <button
                        onClick={() => handleRunStagingTest(pol.id)}
                        className="px-3 py-1 rounded-lg bg-[#FFD700] text-black font-mono font-bold text-[11px]"
                      >
                        Run Staging Benchmark
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
