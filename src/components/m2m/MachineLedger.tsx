import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Fingerprint,
  Hash,
  RefreshCw,
  Search,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import {
  M2MJob,
  M2MMachine,
  M2MLedgerEntry,
  M2MServiceContract
} from '../../types/m2mOre';

export interface MachineLedgerProps {
  jobs: M2MJob[];
  machines: M2MMachine[];
  ledgerEntries: M2MLedgerEntry[];
  contracts?: M2MServiceContract[];
  onSelectMachine: (machine: M2MMachine) => void;
  onRefresh?: () => void;
  compact?: boolean;
}

export const MachineLedger: React.FC<MachineLedgerProps> = ({
  jobs,
  machines,
  ledgerEntries,
  contracts = [],
  onSelectMachine,
  onRefresh,
  compact = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SETTLED' | 'VERIFIED'>('ALL');
  const [autoSync, setAutoSync] = useState(true);
  const [showIdentityDirectory, setShowIdentityDirectory] = useState(!compact);

  useEffect(() => {
    if (!autoSync || !onRefresh) return;
    const timer = setInterval(() => {
      onRefresh();
    }, 10000);
    return () => clearInterval(timer);
  }, [autoSync, onRefresh]);

  const machineMap = new Map<string, M2MMachine>(machines.map((m) => [m.id, m]));

  const completedJobs = jobs.filter((job) => {
    const isCompleted = job.status === 'SETTLED' || job.status === 'VERIFIED';
    if (!isCompleted) return false;
    if (statusFilter !== 'ALL' && job.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;

    const q = searchQuery.trim().toLowerCase();
    const req = machineMap.get(job.requestingMachineId);
    const prov = job.providerMachineId ? machineMap.get(job.providerMachineId) : undefined;
    const ver = job.verifierMachineId ? machineMap.get(job.verifierMachineId) : undefined;

    return (
      job.jobCode.toLowerCase().includes(q) ||
      job.title.toLowerCase().includes(q) ||
      job.requestingMachineId.toLowerCase().includes(q) ||
      (job.providerMachineId || '').toLowerCase().includes(q) ||
      (job.verifierMachineId || '').toLowerCase().includes(q) ||
      (req?.apiIdentity || '').toLowerCase().includes(q) ||
      (prov?.apiIdentity || '').toLowerCase().includes(q) ||
      (ver?.apiIdentity || '').toLowerCase().includes(q) ||
      (job.resultEvidenceHash || '').toLowerCase().includes(q)
    );
  });

  const displayedJobs = compact ? completedJobs.slice(0, 5) : completedJobs;
  const totalSettledUsd = completedJobs
    .filter((j) => j.status === 'SETTLED')
    .reduce((sum, j) => sum + j.proposedPriceUsd, 0);
  const verifiedPendingSettleCount = completedJobs.filter((j) => j.status === 'VERIFIED').length;

  const renderMachineIdentityChip = (
    roleLabel: string,
    machineId: string | null | undefined,
    fallbackName?: string | null
  ) => {
    if (!machineId) {
      return (
        <div className="text-[11px] font-mono text-zinc-500">
          {roleLabel}: Unassigned
        </div>
      );
    }
    const machine = machineMap.get(machineId);
    if (!machine) {
      return (
        <div className="text-[11px] font-mono text-zinc-300">
          <span className="text-zinc-500">{roleLabel}:</span> {machineId}
          {fallbackName ? ` (${fallbackName})` : ''}
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onSelectMachine(machine)}
        className="group text-left flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-zinc-200 hover:text-emerald-400 transition cursor-pointer"
        title={`Open Digital Passport for ${machine.name}`}
      >
        <span className="text-zinc-500">{roleLabel}:</span>
        <span className="font-bold text-white group-hover:text-emerald-400">{machine.machineCode}</span>
        <span className="text-zinc-600">({machine.id})</span>
        <span className="text-cyan-400 truncate max-w-[190px]">{machine.apiIdentity}</span>
      </button>
    );
  };

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
        {/* Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-zinc-900 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-semibold">
              <Fingerprint className="w-4 h-4 shrink-0" />
              <span>REAL-TIME MACHINE LEDGER &amp; M2M IDENTITY CLEARINGHOUSE</span>
            </div>
            <h3 className="text-base sm:text-lg font-heading font-bold text-white">
              Verified &amp; Settled Service Transactions
            </h3>
            <p className="text-xs text-zinc-400">
              Every completed transaction carries participating Machine IDs, verifiable M2M API Identity &amp; Passport attestation, double-entry settlement breakdown, and SHA-256 evidence digest.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono tabular-nums text-zinc-300">
              Settled: <span className="text-emerald-400 font-bold">${totalSettledUsd.toFixed(2)}</span>
              {verifiedPendingSettleCount > 0 && (
                <span className="text-zinc-500"> · {verifiedPendingSettleCount} ready to settle</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setAutoSync((v) => !v)}
              className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono whitespace-nowrap cursor-pointer ${
                autoSync
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400'
              }`}
            >
              {autoSync ? 'Auto-Sync 10s: ON' : 'Auto-Sync: OFF'}
            </button>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-[11px] font-mono text-zinc-200 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                <span>Refresh</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by Job ID, Machine ID, M2M Identity, or hash..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-white placeholder:text-zinc-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'SETTLED' | 'VERIFIED')}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-white"
            >
              <option value="ALL">Completed &amp; Verified ({completedJobs.length})</option>
              <option value="SETTLED">SETTLED Only</option>
              <option value="VERIFIED">VERIFIED (Awaiting Settlement)</option>
            </select>
            <button
              type="button"
              onClick={() => setShowIdentityDirectory((v) => !v)}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-xs font-mono text-cyan-300 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{showIdentityDirectory ? 'Hide M2M Identities' : `M2M Identities (${machines.length})`}</span>
            </button>
          </div>
        </div>

        {/* Real-Time Completed Service Transactions Table */}
        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-black/60">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 font-mono text-[11px] text-zinc-400 uppercase">
                <th className="py-3 px-4">Transaction / Job</th>
                <th className="py-3 px-4">Machine IDs &amp; M2M Identity</th>
                <th className="py-3 px-4">Service Scope &amp; Evidence Hash</th>
                <th className="py-3 px-4">Payment &amp; Split</th>
                <th className="py-3 px-4">Verified Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {displayedJobs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center font-mono text-zinc-500">
                    No verified or settled M2M service transactions match the current filter.
                  </td>
                </tr>
              ) : (
                displayedJobs.map((job) => {
                  const jobEntries = ledgerEntries.filter(
                    (entry) => entry.jobId === job.id && entry.settlementState === 'settled'
                  );
                  const contract = contracts.find((c) => c.id === job.contractId);
                  const providerSplit = jobEntries.find((e) => e.category === 'provider_settlement')?.amountUsd;
                  const royaltySplit = jobEntries
                    .filter((e) => e.category === 'parent_royalty' || e.category === 'idea_asset_royalty')
                    .reduce((acc, e) => acc + e.amountUsd, 0);

                  return (
                    <tr key={job.id} className="hover:bg-zinc-900/40 transition align-top">
                      {/* 1. Transaction / Job */}
                      <td className="py-3.5 px-4 font-mono whitespace-nowrap space-y-1">
                        <div className="text-white font-bold">{job.jobCode}</div>
                        <div className="text-[11px] text-zinc-500">{job.sourceModule}</div>
                        <div className="text-[10px] text-zinc-500 tabular-nums">
                          {new Date(job.settledAt || job.verifiedAt || job.createdAt).toLocaleString()}
                        </div>
                        {contract && (
                          <div className="text-[10px] text-cyan-400">{contract.agreementCode}</div>
                        )}
                      </td>

                      {/* 2. Involved Machine IDs & M2M Identity */}
                      <td className="py-3.5 px-4 space-y-1.5 min-w-[260px]">
                        {renderMachineIdentityChip('REQ', job.requestingMachineId, job.requestingMachineName)}
                        {renderMachineIdentityChip('PRV', job.providerMachineId, job.providerMachineName)}
                        {renderMachineIdentityChip('VER', job.verifierMachineId)}
                      </td>

                      {/* 3. Service Scope & Evidence Hash */}
                      <td className="py-3.5 px-4 max-w-xs space-y-1">
                        <div className="font-semibold text-white">{job.title}</div>
                        {job.resultSummary && (
                          <div className="text-[11px] text-zinc-400 line-clamp-2">{job.resultSummary}</div>
                        )}
                        <div className="flex items-center gap-1 font-mono text-[10px] text-zinc-400">
                          <Hash className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span className="truncate max-w-[200px]" title={job.resultEvidenceHash || 'Pending hash'}>
                            {job.resultEvidenceHash || 'sha256:pending'}
                          </span>
                        </div>
                      </td>

                      {/* 4. Payment Amount & Asset */}
                      <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap space-y-1">
                        <div className="text-emerald-400 font-bold text-sm">
                          ${job.proposedPriceUsd.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-zinc-300">{job.paymentAsset}</div>
                        {providerSplit !== undefined && (
                          <div className="text-[10px] text-zinc-500">
                            Prv ${providerSplit.toFixed(2)} · Roy ${royaltySplit.toFixed(2)}
                          </div>
                        )}
                      </td>

                      {/* 5. Verified Status */}
                      <td className="py-3.5 px-4 font-mono whitespace-nowrap space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{job.status}</span>
                        </div>
                        <div className="text-[11px] text-zinc-300 truncate max-w-[180px]" title={job.verifiedBy}>
                          {job.verifiedBy || 'Independent M2M Verifier'}
                        </div>
                        {job.verifiedAt && (
                          <div className="text-[10px] text-zinc-500 tabular-nums">
                            Verified {new Date(job.verifiedAt).toLocaleTimeString()}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* M2M Identity Cryptographic Directory Strip */}
        {showIdentityDirectory && (
          <div className="pt-3 border-t border-zinc-900 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-mono text-cyan-400 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>M2M Identity &amp; Passport Attestation Directory ({machines.length} Machines)</span>
              </div>
              <span className="text-[11px] font-mono text-zinc-500">
                Click any identity to inspect full Digital Passport
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {machines.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMachine(m)}
                  className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800 hover:border-emerald-500/50 text-left space-y-1 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-white truncate">
                      {m.machineCode} · {m.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  </div>
                  <div className="font-mono text-[11px] text-cyan-400 truncate" title={m.apiIdentity}>
                    {m.apiIdentity}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                    <span>{m.passport.passportSerial}</span>
                    <span className={m.verificationStatus === 'certified' || m.verificationStatus === 'verified' ? 'text-emerald-400 uppercase' : 'text-amber-400 uppercase'}>
                      {m.verificationStatus}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
