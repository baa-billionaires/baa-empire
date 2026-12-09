import React, { useState } from 'react';
import { Building2, KeyRound, Plus, X } from 'lucide-react';
import {
  EXECUTIVE_STAGE_META,
  type DealRoomOrganization,
  type ExecutiveDeal,
  type ExecutiveDealPriority,
  type ExecutiveDealStage,
  type OpportunityCategory
} from '../../types/dealRoom';
import { useHomepageSpotlight } from '../../context/HomepageSpotlightContext';

interface CreateDealModalProps {
  organizations: DealRoomOrganization[];
  onClose: () => void;
  onCreate: (payload: Partial<ExecutiveDeal>) => Promise<{ success: boolean; error?: string }>;
}

export const CreateDealModal: React.FC<CreateDealModalProps> = ({
  organizations,
  onClose,
  onCreate
}) => {
  const [title, setTitle] = useState('');
  const [organizationId, setOrganizationId] = useState(organizations[0]?.id || '');
  const [organizationName, setOrganizationName] = useState('');
  const [category, setCategory] = useState<OpportunityCategory>('corporate_partnerships');
  const [stage, setStage] = useState<ExecutiveDealStage>('new_opportunities');
  const [estimatedPipelineValueUsd, setEstimatedPipelineValueUsd] = useState('0');
  const [priority, setPriority] = useState<ExecutiveDealPriority>('medium');
  const [submissionDeadline, setSubmissionDeadline] = useState('');
  const [summary, setSummary] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = await onCreate({
      title: title.trim(),
      organizationId: organizationId || undefined,
      organizationName: organizationName.trim() || undefined,
      category,
      stage,
      estimatedPipelineValueUsd: Math.max(0, Number(estimatedPipelineValueUsd) || 0),
      priority,
      submissionDeadline: submissionDeadline || undefined,
      summary: summary.trim()
    });
    setSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Could not create deal.');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl bg-[#081020] border border-slate-700 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0B152A] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Plus className="w-4 h-4 text-[#D4AF37]" />
            <span>Create Deal Room Record</span>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div>
            <label className="block font-mono text-slate-400 mb-1">Deal Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Pan-African Campus GPU Cloud Sponsorship"
              className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-slate-400 mb-1">Linked Organization</label>
              <select
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              >
                <option value="">Custom / New Partner Name</option>
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>

            {!organizationId && (
              <div>
                <label className="block font-mono text-slate-400 mb-1">Partner Name</label>
                <input
                  type="text"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="Partner organization name"
                  className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
                />
              </div>
            )}

            <div>
              <label className="block font-mono text-slate-400 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as OpportunityCategory)}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              >
                <option value="corporate_partnerships">Corporate Partnerships</option>
                <option value="grants_innovation">Grants &amp; Innovation</option>
                <option value="ai_contracts">AI Contracts &amp; Tenders</option>
                <option value="project_loans">Project Loans &amp; DFI</option>
                <option value="equity_vc">Equity &amp; Venture Capital</option>
                <option value="compute_credits">Compute &amp; Cloud Credits</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-mono text-slate-400 mb-1">Initial Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as ExecutiveDealStage)}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              >
                {EXECUTIVE_STAGE_META.filter((s) => !s.requiresAdminToEnter).map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-slate-400 mb-1">Estimated Value (USD)</label>
              <input
                type="number"
                min={0}
                value={estimatedPipelineValueUsd}
                onChange={(e) => setEstimatedPipelineValueUsd(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block font-mono text-slate-400 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ExecutiveDealPriority)}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-slate-400 mb-1">Target Deadline (Optional)</label>
            <input
              type="date"
              value={submissionDeadline}
              onChange={(e) => setSubmissionDeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
            />
          </div>

          <div>
            <label className="block font-mono text-slate-400 mb-1">Deal Scope &amp; Objectives</label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Outline partner deliverables, timeline, and compliance requirements..."
              className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
            />
          </div>

          {errorMsg && <div className="text-red-400">{errorMsg}</div>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#D4AF37] text-black font-bold"
            >
              {submitting ? 'Saving...' : 'Create Deal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CreateOrganizationModalProps {
  onClose: () => void;
  onCreate: (payload: Partial<DealRoomOrganization>) => Promise<{ success: boolean; error?: string }>;
}

export const CreateOrganizationModal: React.FC<CreateOrganizationModalProps> = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [orgType, setOrgType] = useState<DealRoomOrganization['orgType']>('corporate_buyer');
  const [country, setCountry] = useState('');
  const [website, setWebsite] = useState('');
  const [primaryContactName, setPrimaryContactName] = useState('');
  const [primaryContactRole, setPrimaryContactRole] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = await onCreate({
      name: name.trim(),
      orgType,
      country: country.trim() || 'Global',
      website: website.trim(),
      primaryContactName: primaryContactName.trim(),
      primaryContactRole: primaryContactRole.trim(),
      verifiedEmail: verifiedEmail.trim(),
      notes: notes.trim()
    });
    setSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Could not add organization.');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl bg-[#081020] border border-slate-700 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0B152A] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Building2 className="w-4 h-4 text-[#D4AF37]" />
            <span>Add Partner Organization</span>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-slate-400 mb-1">Organization Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block font-mono text-slate-400 mb-1">Type</label>
              <select
                value={orgType}
                onChange={(e) => setOrgType(e.target.value as DealRoomOrganization['orgType'])}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              >
                <option value="corporate_buyer">Corporate Partner</option>
                <option value="grant_foundation">Grant Foundation</option>
                <option value="government_agency">Government Agency</option>
                <option value="venture_capital">Venture Capital / Investor</option>
                <option value="commercial_bank">Commercial Bank / Lender</option>
                <option value="cloud_hyperscaler">Cloud Hyperscaler</option>
                <option value="accelerator">Accelerator</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-slate-400 mb-1">Country / Region</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g., Nigeria / Global"
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block font-mono text-slate-400 mb-1">Official Website</label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-mono text-slate-400 mb-1">Contact Name</label>
              <input
                type="text"
                value={primaryContactName}
                onChange={(e) => setPrimaryContactName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block font-mono text-slate-400 mb-1">Role</label>
              <input
                type="text"
                value={primaryContactRole}
                onChange={(e) => setPrimaryContactRole(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block font-mono text-slate-400 mb-1">Email</label>
              <input
                type="email"
                value={verifiedEmail}
                onChange={(e) => setVerifiedEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-slate-400 mb-1">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-white"
            />
          </div>

          {errorMsg && <div className="text-red-400">{errorMsg}</div>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#D4AF37] text-black font-bold"
            >
              {submitting ? 'Saving...' : 'Save Organization'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ExecutiveAdminSignInModal: React.FC<{ onClose: () => void; onSuccess?: () => void }> = ({
  onClose,
  onSuccess
}) => {
  const { authStatus, setupAdminPasskey, loginAdminPasskey } = useHomepageSpotlight();
  const [passkey, setPasskey] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const serverReady = authStatus.envConfigured || authStatus.hasClaimedCredential || authStatus.needsSetup;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    const fn = authStatus.needsSetup ? setupAdminPasskey : loginAdminPasskey;
    const res = await fn(passkey);
    setLoading(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Authentication failed.');
      return;
    }
    setPasskey('');
    onSuccess?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-xl bg-[#081020] border border-slate-700 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <KeyRound className="w-4 h-4 text-[#D4AF37]" />
            <span>Executive / Owner Authorization</span>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-400">
          {!serverReady
            ? 'Executive login is locked until ADMIN_ACCESS_KEY and SESSION_SECRET are configured in server environment secrets.'
            : 'Enter your server-configured Owner Access Key to authorize approvals, external dispatches, and settings.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="password"
            required
            value={passkey}
            onChange={(e) => setPasskey(e.target.value)}
            placeholder="Enter server ADMIN_ACCESS_KEY"
            className="w-full px-3 py-2 rounded-lg bg-[#0D1628] border border-slate-700 text-xs text-white"
          />
          {errorMsg && <div className="text-xs text-red-400">{errorMsg}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold"
          >
            {loading ? 'Verifying...' : 'Unlock Executive Mode'}
          </button>
        </form>
      </div>
    </div>
  );
};
