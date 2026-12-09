import React, { useState } from 'react';
import { Cpu, HardDrive, Play, Server, ShieldCheck } from 'lucide-react';
import { UADC_CURRICULUM_TOPICS } from '../../data/futureTechCatalogue';
import type {
  FutureTechAcademyPublicState,
  UadcConsentedNode,
  UadcNodeClass,
  UadcWorkloadType
} from '../../types/futureTechAcademy';

interface UadcEngineeringAcademySectionProps {
  state: FutureTechAcademyPublicState;
  onStateMutated: () => Promise<void>;
}

export const UadcEngineeringAcademySection: React.FC<UadcEngineeringAcademySectionProps> = ({
  state,
  onStateMutated
}) => {
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [deviceLabel, setDeviceLabel] = useState('');
  const [nodeClass, setNodeClass] = useState<UadcNodeClass>('sandbox_emulator');
  const [cpuCores, setCpuCores] = useState<number>(8);
  const [gpuVramGb, setGpuVramGb] = useState<number>(16);
  const [storageGb, setStorageGb] = useState<number>(256);
  const [region, setRegion] = useState('Abuja Sandbox Zone');
  const [explicitConsent, setExplicitConsent] = useState(false);
  const [nodeMsg, setNodeMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string>('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(UADC_CURRICULUM_TOPICS[0].id);
  const [scheduledBy, setScheduledBy] = useState('');
  const [jobMsg, setJobMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const activeNodeId = selectedNodeId || state.uadcNodes[0]?.id || '';
  const selectedTopic =
    UADC_CURRICULUM_TOPICS.find((t) => t.id === selectedTopicId) || UADC_CURRICULUM_TOPICS[0];

  const handleRegisterNode = async (e: React.FormEvent) => {
    e.preventDefault();
    setNodeMsg(null);
    try {
      const res = await fetch('/api/future-academy/uadc/nodes/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerName,
          ownerEmail,
          deviceLabel,
          nodeClass,
          cpuCores,
          gpuVramGb,
          storageGb,
          region,
          explicitInformedConsent: explicitConsent
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration rejected');
      setSelectedNodeId(data.node.id);
      setDeviceLabel('');
      setExplicitConsent(false);
      setNodeMsg({
        type: 'ok',
        text: `Registered consented sandbox node "${data.node.deviceLabel}" with rootless isolation enabled.`
      });
      await onStateMutated();
    } catch (err: any) {
      setNodeMsg({ type: 'err', text: err?.message || 'Registration error' });
    }
  };

  const handleRunWorkload = async (e: React.FormEvent) => {
    e.preventDefault();
    setJobMsg(null);
    if (!activeNodeId) {
      setJobMsg({ type: 'err', text: 'Register a consented sandbox node first.' });
      return;
    }
    try {
      const res = await fetch('/api/future-academy/uadc/jobs/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodeId: activeNodeId,
          labTopic: selectedTopic.topic,
          workloadType: selectedTopic.workloadType as UadcWorkloadType,
          scheduledBy: scheduledBy || 'UADC Lab Student'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Workload failed');
      setJobMsg({
        type: 'ok',
        text: `Completed ${data.job.labTopic} in ${data.job.latencyMs}ms · ${data.job.executionSummary}`
      });
      await onStateMutated();
    } catch (err: any) {
      setJobMsg({ type: 'err', text: err?.message || 'Workload execution error' });
    }
  };

  const handleNodeStatus = async (nodeId: string, status: UadcConsentedNode['status']) => {
    const res = await fetch(`/api/future-academy/uadc/nodes/${nodeId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      await onStateMutated();
    }
  };

  return (
    <div className="space-y-8">
      {/* Safeguard Header & Live Telemetry */}
      <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#182235] pb-4">
          <div className="space-y-1.5">
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <Server className="w-5 h-5 text-[#38BDF8]" />
              <span>Dedicated UADC Engineering Academy</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
              Practical distributed computing laboratories inside sandbox environments, test networks, emulators, and explicitly authorized partner hardware. BAA never accesses or recruits external user devices without explicit informed consent.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs tabular-nums shrink-0">
            <div className="p-3 rounded-xl bg-[#080C15] border border-[#182235]">
              <div className="text-slate-400">Consented Nodes</div>
              <div className="text-lg font-bold text-[#38BDF8]">
                {state.metrics.consentedUadcNodesCount}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#080C15] border border-[#182235]">
              <div className="text-slate-400">Sandbox Runs</div>
              <div className="text-lg font-bold text-emerald-400">
                {state.metrics.uadcWorkloadRunsCount}
              </div>
            </div>
          </div>
        </div>

        {/* 12 Curriculum Modules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {UADC_CURRICULUM_TOPICS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedTopicId(item.id)}
              className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                selectedTopicId === item.id
                  ? 'bg-[#11192A] border-[#38BDF8]'
                  : 'bg-[#080C15] border-[#182235] hover:border-[#2B3D5E]'
              }`}
            >
              <div className="text-xs font-heading font-bold text-white">{item.topic}</div>
              <p className="text-[11px] text-slate-400 mt-1">{item.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Registration (Left) + Sandbox Scheduler & Telemetry (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleRegisterNode}
          className="lg:col-span-5 p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4"
        >
          <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Authorized Device / Emulator Mesh Registration</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Operator Name"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
            <input
              required
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder="Operator Email"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={deviceLabel}
              onChange={(e) => setDeviceLabel(e.target.value)}
              placeholder="Node Label (e.g. Lab-Emulator-01)"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
            <select
              value={nodeClass}
              onChange={(e) => setNodeClass(e.target.value as UadcNodeClass)}
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              <option value="sandbox_emulator">Sandbox Emulator</option>
              <option value="workstation_gpu">Authorized Workstation GPU</option>
              <option value="edge_sbc">Authorized Edge SBC</option>
              <option value="authorized_partner_server">Authorized Partner Server</option>
              <option value="mobile_edge_test">Mobile Edge Test Container</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">CPU Cores</label>
              <input
                type="number"
                min={1}
                max={512}
                value={cpuCores}
                onChange={(e) => setCpuCores(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">GPU VRAM (GB)</label>
              <input
                type="number"
                min={0}
                max={2048}
                value={gpuVramGb}
                onChange={(e) => setGpuVramGb(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Storage (GB)</label>
              <input
                type="number"
                min={1}
                max={100000}
                value={storageGb}
                onChange={(e) => setStorageGb(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
            </div>
          </div>

          <input
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="Sandbox / Partner Region"
            className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
          />

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#080C15] border border-[#243047] text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={explicitConsent}
              onChange={(e) => setExplicitConsent(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I confirm explicit informed consent to register this sandbox emulator or explicitly authorized hardware under strict workload isolation.
            </span>
          </label>

          {nodeMsg && (
            <div
              className={`p-3 rounded-lg border text-xs ${
                nodeMsg.type === 'ok'
                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/30 border-red-500/40 text-red-300'
              }`}
            >
              {nodeMsg.text}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#38BDF8] hover:brightness-110 text-black font-bold text-xs cursor-pointer"
          >
            Register Consented Lab Node
          </button>
        </form>

        {/* Workload Scheduler & Live Mesh Telemetry */}
        <div className="lg:col-span-7 space-y-5">
          <form
            onSubmit={handleRunWorkload}
            className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4"
          >
            <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#FFD700]" />
              <span>Sandbox Workload Scheduler &amp; Fault Recovery Lab</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={activeNodeId}
                onChange={(e) => setSelectedNodeId(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              >
                {state.uadcNodes.length === 0 && (
                  <option value="">No consented nodes registered yet</option>
                )}
                {state.uadcNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.deviceLabel} ({n.cpuCores}c / {n.gpuVramGb}GB) · {n.status}
                  </option>
                ))}
              </select>

              <input
                value={scheduledBy}
                onChange={(e) => setScheduledBy(e.target.value)}
                placeholder="Student / Engineer Name"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235] text-xs text-slate-300">
              <strong className="text-white">Selected Drill:</strong> {selectedTopic.topic} (
              {selectedTopic.workloadType}) — {selectedTopic.description}
            </div>

            {jobMsg && (
              <div
                className={`p-3 rounded-lg border text-xs ${
                  jobMsg.type === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/30 border-red-500/40 text-red-300'
                }`}
              >
                {jobMsg.text}
              </div>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#FFD700] hover:brightness-110 text-black font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Execute Isolated Sandbox Drill</span>
            </button>
          </form>

          {/* Registered Nodes + Recent Runs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-3">
              <div className="text-xs font-mono text-slate-400">
                Consented Node Mesh ({state.uadcNodes.length})
              </div>
              {state.uadcNodes.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No nodes registered yet. Register a sandbox emulator on the left.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto tabular-nums">
                  {state.uadcNodes.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 rounded-xl bg-[#080C15] border border-[#182235] space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">{n.deviceLabel}</span>
                        <span className="text-[11px] font-mono text-[#38BDF8]">{n.status}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {n.cpuCores} CPU · {n.gpuVramGb}GB VRAM · {n.storageGb}GB · {n.region}
                      </div>
                      <div className="flex gap-1.5 pt-1">
                        {(['online', 'draining', 'isolated', 'offline'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleNodeStatus(n.id, st)}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
                              n.status === st
                                ? 'bg-[#162136] border-[#38BDF8] text-white'
                                : 'bg-[#0D111A] border-[#1B2436] text-slate-500'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-3">
              <div className="text-xs font-mono text-slate-400">
                Sandbox Workload Telemetry ({state.uadcJobs.length})
              </div>
              {state.uadcJobs.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No sandbox workloads executed yet. Run a drill above to capture latency &amp; isolation metrics.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto tabular-nums">
                  {state.uadcJobs.map((job) => (
                    <div
                      key={job.id}
                      className="p-3 rounded-xl bg-[#080C15] border border-[#182235] space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">{job.labTopic}</span>
                        <span className="text-[11px] font-mono text-emerald-400">
                          {job.status} · {job.latencyMs}ms
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{job.executionSummary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
