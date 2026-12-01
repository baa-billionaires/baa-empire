import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Filter,
  Globe2,
  Inbox,
  Mail,
  MapPin,
  Plus,
  Send,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { WORLD_REGIONS_META } from '../../data/solutionFactoryInitialState';
import {
  CuratedLead,
  GlobalRegionName,
  LeadTriageStatus,
  LeadUrgencyLevel
} from '../../types/solutionFactory';

interface CuratedLeadsDashboardProps {
  leads: CuratedLead[];
  onRefreshState: () => Promise<void>;
  compactTitle?: string;
  onOpenAllUnifiedLeads?: () => void;
}

const SOURCE_CHANNEL_STYLES: Record<
  CuratedLead['sourceChannel'],
  { badge: string; shortLabel: string }
> = {
  'Data Center GPU Portal': {
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    shortLabel: 'Data Center GPU'
  },
  'Global Needs Discovery Intake': {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    shortLabel: '3D Needs Discovery'
  },
  'ABAU University Portal': {
    badge: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
    shortLabel: 'University Portal'
  },
  'Global Solutions Marketplace': {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    shortLabel: 'Marketplace SKU'
  },
  'Partner Referral / WhatsApp': {
    badge: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
    shortLabel: 'Partner / WhatsApp'
  }
};

const STATUS_BADGE: Record<LeadTriageStatus, { label: string; classes: string }> = {
  new_urgent: {
    label: 'URGENT TRIAGE',
    classes: 'bg-red-500/20 text-red-300 border-red-500/50'
  },
  escalated: {
    label: 'ESCALATED',
    classes: 'bg-orange-500/20 text-orange-300 border-orange-500/50'
  },
  in_review: {
    label: 'IN REVIEW',
    classes: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
  },
  responded: {
    label: 'REPLY QUEUED',
    classes: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
  },
  archived: {
    label: 'ARCHIVED',
    classes: 'bg-zinc-800 text-zinc-400 border-zinc-700'
  }
};

export const CuratedLeadsDashboard: React.FC<CuratedLeadsDashboardProps> = ({
  leads,
  onRefreshState,
  compactTitle,
  onOpenAllUnifiedLeads
}) => {
  const [triageFilter, setTriageFilter] = useState<'all' | 'urgent_only' | 'in_review' | 'responded'>('all');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | CuratedLead['sourceChannel']>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?.id || '');

  // Quick reply state
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyDocType, setReplyDocType] = useState<'proposal' | 'quotation' | 'onboarding'>('proposal');

  // New Lead Intake drawer state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSender, setNewSender] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRegion, setNewRegion] = useState<GlobalRegionName>('Africa');
  const [newCountry, setNewCountry] = useState('Nigeria');
  const [newSource, setNewSource] = useState<CuratedLead['sourceChannel']>('Data Center GPU Portal');
  const [newUrgency, setNewUrgency] = useState<LeadUrgencyLevel>('high');
  const [newUrgencyReason, setNewUrgencyReason] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newMessage, setNewMessage] = useState('');

  const [busyAction, setBusyAction] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Urgent leads ranked first
  const urgentLeads = useMemo(
    () =>
      leads.filter(
        (l) =>
          (l.needsUrgentAttention || l.urgency === 'urgent' || l.status === 'escalated') &&
          l.status !== 'responded' &&
          l.status !== 'archived'
      ),
    [leads]
  );

  // Source channel breakdown
  const sourceStats = useMemo(() => {
    const channels: CuratedLead['sourceChannel'][] = [
      'Data Center GPU Portal',
      'Global Needs Discovery Intake',
      'ABAU University Portal',
      'Global Solutions Marketplace',
      'Partner Referral / WhatsApp'
    ];
    return channels.map((channel) => {
      const items = leads.filter((l) => l.sourceChannel === channel);
      const urgentInChannel = items.filter(
        (l) => l.needsUrgentAttention && l.status !== 'responded' && l.status !== 'archived'
      ).length;
      const pct = leads.length > 0 ? Math.round((items.length / leads.length) * 100) : 0;
      return { channel, count: items.length, urgentInChannel, pct };
    });
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const urgencyRank: Record<LeadUrgencyLevel, number> = { urgent: 0, high: 1, normal: 2 };
    return leads
      .filter((l) => {
        if (triageFilter === 'urgent_only') {
          const isUrgent =
            (l.needsUrgentAttention || l.urgency === 'urgent' || l.status === 'escalated') &&
            l.status !== 'responded' &&
            l.status !== 'archived';
          if (!isUrgent) return false;
        } else if (triageFilter === 'in_review' && l.status !== 'in_review') {
          return false;
        } else if (triageFilter === 'responded' && l.status !== 'responded') {
          return false;
        }

        if (sourceFilter !== 'ALL' && l.sourceChannel !== sourceFilter) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            l.senderName.toLowerCase().includes(q) ||
            l.organizationName.toLowerCase().includes(q) ||
            l.country.toLowerCase().includes(q) ||
            l.region.toLowerCase().includes(q) ||
            l.subject.toLowerCase().includes(q) ||
            l.message.toLowerCase().includes(q) ||
            l.sourceChannel.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aResolved = a.status === 'responded' || a.status === 'archived' ? 1 : 0;
        const bResolved = b.status === 'responded' || b.status === 'archived' ? 1 : 0;
        if (aResolved !== bResolved) return aResolved - bResolved;
        if (urgencyRank[a.urgency] !== urgencyRank[b.urgency]) {
          return urgencyRank[a.urgency] - urgencyRank[b.urgency];
        }
        return new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime();
      });
  }, [leads, triageFilter, sourceFilter, searchQuery]);

  const activeLead =
    filteredLeads.find((l) => l.id === selectedLeadId) || filteredLeads[0] || leads[0];

  const handleUpdateLead = async (
    leadId: string,
    payload: {
      status?: LeadTriageStatus;
      urgency?: LeadUrgencyLevel;
      needsUrgentAttention?: boolean;
      lastActionNote?: string;
    },
    successText: string
  ) => {
    setBusyAction(true);
    setNotice(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/solution-factory/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed updating curated lead.');
      } else {
        setNotice(successText);
        await onRefreshState();
      }
    } catch {
      setErrorMsg('Network error updating curated lead.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleQueueReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead || !replyBody.trim()) return;
    setBusyAction(true);
    setNotice(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/solution-factory/leads/${activeLead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          queueReply: {
            subject: replySubject.trim() || `Re: ${activeLead.subject}`,
            body: replyBody.trim(),
            docType: replyDocType
          }
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed queueing reply.');
      } else {
        setNotice(
          `Queued approval-gated response for ${activeLead.organizationName} in Outbox and marked lead responded.`
        );
        setReplySubject('');
        setReplyBody('');
        await onRefreshState();
      }
    } catch {
      setErrorMsg('Network error queueing reply.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    setNotice(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/solution-factory/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: newSender,
          organizationName: newOrg,
          contactEmail: newEmail,
          region: newRegion,
          country: newCountry,
          sourceChannel: newSource,
          sourceDetail: `Manual / Partner Intake (${newSource})`,
          urgency: newUrgency,
          urgencyReason: newUrgencyReason,
          subject: newSubject,
          message: newMessage
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed recording curated lead.');
      } else {
        setNotice(
          `Captured curated lead from ${data.lead.organizationName} (${data.lead.sourceChannel}).`
        );
        setSelectedLeadId(data.lead.id);
        setShowAddForm(false);
        setNewSender('');
        setNewOrg('');
        setNewEmail('');
        setNewSubject('');
        setNewMessage('');
        setNewUrgencyReason('');
        await onRefreshState();
      }
    } catch {
      setErrorMsg('Network error logging new curated lead.');
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <section
      id="curated-leads-dashboard"
      className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 sm:p-7 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2.5 py-0.5 rounded bg-[#FFD700]/15 border border-[#FFD700]/40 text-[#FFD700] font-bold uppercase">
              Curated Leads Triage &amp; Source Attribution
            </span>
            <span
              className={`px-2.5 py-0.5 rounded border font-bold uppercase ${
                urgentLeads.length > 0
                  ? 'bg-red-500/20 border-red-500/50 text-red-300'
                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
              }`}
            >
              {urgentLeads.length} Urgent Attention Needed
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-heading font-black text-white">
            {compactTitle || 'Curated Leads Intelligence, Messages & Urgent Triage'}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl">
            Inspect exactly where every inbound lead originated, read full inquiry messages, identify SLA-critical leads needing urgent attention, and queue human-approved responses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenAllUnifiedLeads && (
            <button
              type="button"
              onClick={onOpenAllUnifiedLeads}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-[#00FF88]/45 text-[#00FF88] hover:bg-emerald-950/40 text-xs font-mono font-bold transition cursor-pointer flex items-center gap-1.5"
            >
              <span>All Ecosystem Leads</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
          {urgentLeads.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setTriageFilter('urgent_only');
                setSelectedLeadId(urgentLeads[0].id);
              }}
              className="px-3.5 py-2 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 hover:bg-red-500/30 text-xs font-mono font-bold transition cursor-pointer flex items-center gap-1.5"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
              <span>Focus Urgent Queue ({urgentLeads.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddForm((s) => !s)}
            className="px-3.5 py-2 rounded-xl bg-[#00D4FF] text-black text-xs font-mono font-bold hover:brightness-110 transition cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log New Lead / Inquiry</span>
          </button>
        </div>
      </div>

      {/* Urgent Attention Priority Callout Banner */}
      {urgentLeads.length > 0 && (
        <div className="p-4 rounded-2xl bg-red-950/35 border border-red-500/40 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs">
              <div className="font-mono font-bold text-red-300 uppercase">
                Immediate Operator Attention Required ({urgentLeads.length} Lead
                {urgentLeads.length === 1 ? '' : 's'})
              </div>
              <p className="text-zinc-200">
                Top urgent lead: <strong className="text-white">{urgentLeads[0].organizationName}</strong> ({urgentLeads[0].country} &bull; from{' '}
                <span className="text-cyan-300">{urgentLeads[0].sourceChannel}</span>) &mdash;{' '}
                <span className="text-red-200">{urgentLeads[0].urgencyReason}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setTriageFilter('all');
              setSourceFilter('ALL');
              setSelectedLeadId(urgentLeads[0].id);
            }}
            className="px-3.5 py-2 rounded-xl bg-red-500 text-white text-xs font-mono font-bold hover:brightness-110 cursor-pointer shrink-0 whitespace-nowrap"
          >
            Inspect Urgent Lead Now &rarr;
          </button>
        </div>
      )}

      {/* Optional Add New Curated Lead Drawer */}
      {showAddForm && (
        <form
          onSubmit={handleCreateLead}
          className="p-4 sm:p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-[#00D4FF] uppercase">
              Capture Incoming Lead / Inquiry to Curated Leads Pipeline
            </span>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-zinc-400 hover:text-white font-mono cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newSender}
              onChange={(e) => setNewSender(e.target.value)}
              placeholder="Contact person name"
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
            />
            <input
              type="text"
              required
              value={newOrg}
              onChange={(e) => setNewOrg(e.target.value)}
              placeholder="Organization / Institution"
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
            />
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Work email"
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={newSource}
              onChange={(e) => setNewSource(e.target.value as CuratedLead['sourceChannel'])}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
            >
              <option value="Data Center GPU Portal">Data Center GPU Portal</option>
              <option value="Global Needs Discovery Intake">Global Needs Discovery Intake</option>
              <option value="ABAU University Portal">ABAU University Portal</option>
              <option value="Global Solutions Marketplace">Global Solutions Marketplace</option>
              <option value="Partner Referral / WhatsApp">Partner Referral / WhatsApp</option>
            </select>
            <select
              value={newRegion}
              onChange={(e) => setNewRegion(e.target.value as GlobalRegionName)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
            >
              {WORLD_REGIONS_META.map((r) => (
                <option key={r.region} value={r.region}>
                  {r.region}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={newCountry}
              onChange={(e) => setNewCountry(e.target.value)}
              placeholder="Country (e.g. Nigeria)"
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
            />
            <select
              value={newUrgency}
              onChange={(e) => setNewUrgency(e.target.value as LeadUrgencyLevel)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
            >
              <option value="urgent">Urgency: URGENT ATTENTION</option>
              <option value="high">Urgency: High Priority</option>
              <option value="normal">Urgency: Normal</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              placeholder="Inquiry subject line"
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
            />
            <input
              type="text"
              value={newUrgencyReason}
              onChange={(e) => setNewUrgencyReason(e.target.value)}
              placeholder="Why urgent / SLA trigger (optional)"
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
            />
          </div>
          <textarea
            rows={2}
            required
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Full lead inquiry message..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busyAction}
              className="px-4 py-2 rounded-xl bg-[#00FF88] text-black font-mono font-bold uppercase cursor-pointer"
            >
              Save to Curated Leads
            </button>
          </div>
        </form>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs font-mono text-red-300">
          {errorMsg}
        </div>
      )}
      {notice && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs font-mono text-emerald-300">
          {notice}
        </div>
      )}

      {/* Where Leads Come From: Live Source Attribution Strip */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
          <span className="uppercase font-bold text-[#FFD700]">
            Where Leads Come From &bull; Live Origin Channels
          </span>
          <span className="tabular-nums">{leads.length} total curated leads tracked</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {sourceStats.map((st) => {
            const active = sourceFilter === st.channel;
            return (
              <button
                key={st.channel}
                type="button"
                onClick={() => setSourceFilter(active ? 'ALL' : st.channel)}
                className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                  active
                    ? 'bg-zinc-900 border-[#00D4FF]'
                    : 'bg-zinc-900/45 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                  <span className="text-zinc-400 truncate">
                    {SOURCE_CHANNEL_STYLES[st.channel].shortLabel}
                  </span>
                  {st.urgentInChannel > 0 && (
                    <span className="px-1.5 py-0.2 rounded bg-red-500/20 text-red-300 font-bold tabular-nums">
                      {st.urgentInChannel} urgent
                    </span>
                  )}
                </div>
                <div className="flex items-baseline justify-between mt-1 tabular-nums">
                  <span className="text-lg font-mono font-black text-white">{st.count}</span>
                  <span className="text-[11px] font-mono text-zinc-400">{st.pct}%</span>
                </div>
                <div className="w-full h-1 rounded-full bg-zinc-800 mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-[#00D4FF]"
                    style={{ width: `${Math.max(st.count > 0 ? 12 : 0, st.pct)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: `All Leads (${leads.length})` },
            { id: 'urgent_only', label: `Urgent Attention (${urgentLeads.length})` },
            {
              id: 'in_review',
              label: `In Review (${leads.filter((l) => l.status === 'in_review').length})`
            },
            {
              id: 'responded',
              label: `Responded (${leads.filter((l) => l.status === 'responded').length})`
            }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTriageFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition cursor-pointer ${
                triageFilter === tab.id
                  ? tab.id === 'urgent_only'
                    ? 'bg-red-500 text-white'
                    : 'bg-[#00FF88] text-black'
                  : 'bg-zinc-950 text-zinc-300 border border-zinc-800 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
          {sourceFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSourceFilter('ALL')}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-zinc-950 border border-cyan-500/40 text-cyan-300 cursor-pointer"
            >
              Channel: {SOURCE_CHANNEL_STYLES[sourceFilter].shortLabel} &times;
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sender, message, country, or source..."
            className="w-full sm:w-64 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-[#00D4FF]"
          />
        </div>
      </div>

      {/* Master-Detail Lead Queue & Message Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Curated Lead Cards */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
          {filteredLeads.length === 0 ? (
            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 text-xs font-mono text-zinc-400 text-center">
              No curated leads match your current filter.
            </div>
          ) : (
            filteredLeads.map((lead) => {
              const isSelected = activeLead?.id === lead.id;
              const isUrgentActive =
                (lead.needsUrgentAttention || lead.urgency === 'urgent') &&
                lead.status !== 'responded' &&
                lead.status !== 'archived';
              return (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => setSelectedLeadId(lead.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer space-y-2 ${
                    isSelected
                      ? isUrgentActive
                        ? 'bg-red-950/25 border-red-500'
                        : 'bg-zinc-900 border-[#00D4FF]'
                      : isUrgentActive
                      ? 'bg-red-950/15 border-red-500/40 hover:border-red-400'
                      : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-mono">
                    <span
                      className={`px-2 py-0.5 rounded border font-bold ${
                        SOURCE_CHANNEL_STYLES[lead.sourceChannel].badge
                      }`}
                    >
                      From: {lead.sourceChannel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded border font-bold uppercase ${
                        STATUS_BADGE[lead.status].classes
                      }`}
                    >
                      {isUrgentActive ? 'URGENT ATTENTION' : STATUS_BADGE[lead.status].label}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-heading font-bold text-white truncate">
                        {lead.organizationName}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                        {lead.receivedAt.slice(0, 10)}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-[#FFD700] mt-0.5">
                      {lead.senderName} &bull; {lead.country} ({lead.region})
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-zinc-100 line-clamp-1">
                    {lead.subject}
                  </div>
                  <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                    &ldquo;{lead.message}&rdquo;
                  </p>

                  {isUrgentActive && (
                    <div className="text-[10px] font-mono text-red-300 bg-red-950/50 border border-red-500/30 rounded-lg px-2.5 py-1 flex items-center gap-1.5">
                      <AlertTriangle className="w-3 h-3 shrink-0 text-red-400" />
                      <span className="truncate">{lead.urgencyReason}</span>
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Right: Full Message, Origin & Triage Action Inspector */}
        <div className="lg:col-span-7 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5 space-y-4">
          {activeLead ? (
            <>
              {/* Lead Identity & Origin Strip */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-zinc-800 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                    <span
                      className={`px-2 py-0.5 rounded border font-bold ${
                        SOURCE_CHANNEL_STYLES[activeLead.sourceChannel].badge
                      }`}
                    >
                      Source: {activeLead.sourceChannel}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#FFD700]" />
                      {activeLead.country}, {activeLead.region}
                    </span>
                    <span className="text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {activeLead.receivedAt.replace('T', ' ').slice(0, 16)} UTC
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-heading font-black text-white">
                    {activeLead.subject}
                  </h3>
                  <div className="text-xs font-mono text-zinc-300">
                    From <strong className="text-white">{activeLead.senderName}</strong> &mdash;{' '}
                    <span className="text-[#FFD700]">{activeLead.organizationName}</span> (
                    <span className="text-cyan-300">{activeLead.contactEmail}</span>)
                  </div>
                  <div className="text-[11px] font-mono text-zinc-400">
                    Capture Path: {activeLead.sourceDetail}
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-lg border font-mono text-[10px] font-bold uppercase shrink-0 ${
                    STATUS_BADGE[activeLead.status].classes
                  }`}
                >
                  {STATUS_BADGE[activeLead.status].label}
                </span>
              </div>

              {/* Urgency Assessment Card */}
              <div
                className={`p-3.5 rounded-xl border space-y-1 text-xs ${
                  activeLead.needsUrgentAttention || activeLead.urgency === 'urgent'
                    ? 'bg-red-950/30 border-red-500/45'
                    : 'bg-zinc-950 border-zinc-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span
                    className={`font-bold uppercase flex items-center gap-1.5 ${
                      activeLead.needsUrgentAttention || activeLead.urgency === 'urgent'
                        ? 'text-red-300'
                        : 'text-[#00FF88]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Urgency Tier: {activeLead.urgency.toUpperCase()}
                    {activeLead.needsUrgentAttention ? ' — URGENT ACTION NEEDED' : ''}
                  </span>
                </div>
                <p className="text-zinc-200">{activeLead.urgencyReason}</p>
                {activeLead.lastActionNote && (
                  <p className="text-[11px] font-mono text-emerald-300 pt-1">
                    Last Action: {activeLead.lastActionNote}
                  </p>
                )}
              </div>

              {/* Complete Lead Inquiry Message */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#00D4FF]">
                  <Inbox className="w-3.5 h-3.5" />
                  <span>Full Lead Message</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed whitespace-pre-line">
                  {activeLead.message}
                </p>
              </div>

              {/* Operator Triage Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() =>
                    handleUpdateLead(
                      activeLead.id,
                      {
                        urgency: 'urgent',
                        needsUrgentAttention: true,
                        status: 'escalated',
                        lastActionNote: 'Manually escalated for urgent executive review.'
                      },
                      `Escalated ${activeLead.organizationName} as URGENT.`
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-[11px] font-mono font-bold hover:bg-red-500/30 cursor-pointer"
                >
                  Escalate Urgent
                </button>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() =>
                    handleUpdateLead(
                      activeLead.id,
                      {
                        status: 'in_review',
                        needsUrgentAttention: false,
                        lastActionNote: 'Acknowledged by operator; technical scoping in progress.'
                      },
                      `Moved ${activeLead.organizationName} to In Review.`
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 hover:border-[#00D4FF] text-zinc-200 text-[11px] font-mono font-bold cursor-pointer"
                >
                  Acknowledge / In Review
                </button>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() =>
                    handleUpdateLead(
                      activeLead.id,
                      {
                        status: 'responded',
                        needsUrgentAttention: false,
                        lastActionNote: 'Marked resolved / responded by operator.'
                      },
                      `Marked ${activeLead.organizationName} as Responded.`
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono font-bold cursor-pointer flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Responded</span>
                </button>
              </div>

              {/* Approval-Gated Reply Draft Form */}
              <form
                onSubmit={handleQueueReply}
                className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="font-bold text-[#FFD700] uppercase flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    Queue Human-Approved Outbox Reply to {activeLead.contactEmail}
                  </span>
                  <Globe2 className="w-3.5 h-3.5 text-zinc-500" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={replyDocType}
                    onChange={(e) => setReplyDocType(e.target.value as any)}
                    className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white outline-none"
                  >
                    <option value="proposal">Proposal Response</option>
                    <option value="quotation">GPU / SLA Quotation</option>
                    <option value="onboarding">Sandbox Onboarding</option>
                  </select>
                  <input
                    type="text"
                    value={replySubject}
                    onChange={(e) => setReplySubject(e.target.value)}
                    placeholder={`Re: ${activeLead.subject.slice(0, 42)}`}
                    className="sm:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-white outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder={`Draft technical response or SLA allocation plan for ${activeLead.senderName}...`}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="px-4 py-2 rounded-xl bg-[#FFD700] text-black font-mono font-bold uppercase cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Queue Reply in Outbox</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="text-xs font-mono text-zinc-400">
              Select a curated lead from the left queue to inspect its origin, message, and urgency.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
