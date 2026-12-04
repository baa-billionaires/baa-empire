import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Handshake,
  Search,
  ShieldCheck
} from 'lucide-react';
import {
  NIGERIA_GEOPOLITICAL_ZONES,
  PROGRAMME_TRACKS,
  type DeliveryMode,
  type FlagshipProgrammeId,
  type ScholarshipPool,
  type TrainingCohort
} from '../../types/nyaie';

interface AdmissionsAndPartnersSectionProps {
  defaultProgramme: FlagshipProgrammeId;
  defaultTrackId?: string;
  cohorts: TrainingCohort[];
  scholarships: ScholarshipPool[];
  publicPartners: Array<{
    id: string;
    organizationName: string;
    partnerType: string;
    country: string;
    scopeSummary: string;
    seatsSponsored: number;
  }>;
  onRedirectToChildrenPortal: () => void;
  onStateMutated: () => void;
}

export const AdmissionsAndPartnersSection: React.FC<AdmissionsAndPartnersSectionProps> = ({
  defaultProgramme,
  defaultTrackId,
  cohorts,
  scholarships,
  publicPartners,
  onRedirectToChildrenPortal,
  onStateMutated
}) => {
  const safeAdultProg: FlagshipProgrammeId =
    defaultProgramme === 'children-ai' ? 'nyaie' : defaultProgramme;

  const [programmeId, setProgrammeId] = useState<FlagshipProgrammeId>(safeAdultProg);
  const [trackId, setTrackId] = useState<string>(defaultTrackId || 'nyaie-a');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [stateOrRegion, setStateOrRegion] = useState('Lagos');
  const [age, setAge] = useState<number>(21);
  const [educationLevel, setEducationLevel] = useState('University Student / Graduate');
  const [preferredMode, setPreferredMode] = useState<DeliveryMode>('online');
  const [timezone, setTimezone] = useState('Africa/Lagos');
  const [motivation, setMotivation] = useState('');
  const [appMsg, setAppMsg] = useState<{ type: 'ok' | 'err'; text: string; trackingCode?: string } | null>(null);
  const [submittingApp, setSubmittingApp] = useState(false);

  // Application Tracker
  const [trackQuery, setTrackQuery] = useState('');
  const [trackedApps, setTrackedApps] = useState<
    Array<{
      id: string;
      trackingCode: string;
      programmeId: string;
      fullName: string;
      status: string;
      reviewNotes?: string;
      updatedAt: string;
    }>
  >([]);
  const [trackError, setTrackError] = useState<string | null>(null);

  // Partnership Proposal Form
  const [orgName, setOrgName] = useState('');
  const [partnerType, setPartnerType] = useState('university');
  const [partnerCountry, setPartnerCountry] = useState('Nigeria');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [seatsSponsored, setSeatsSponsored] = useState<number>(0);
  const [scopeSummary, setScopeSummary] = useState('');
  const [partnerMsg, setPartnerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Scholarship Application Form
  const [schName, setSchName] = useState('');
  const [schEmail, setSchEmail] = useState('');
  const [schCountry, setSchCountry] = useState('Nigeria');
  const [schRegion, setSchRegion] = useState('Lagos');
  const [schPoolId, setSchPoolId] = useState('');
  const [schNeed, setSchNeed] = useState('');
  const [schMsg, setSchMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const availableTracks = PROGRAMME_TRACKS.filter((t) => t.programmeId === programmeId);

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (age < 18) {
      setAppMsg({
        type: 'err',
        text: 'Applicants under 18 must be enrolled by a parent or guardian inside the Protected Children Discovery Portal.'
      });
      return;
    }
    setSubmittingApp(true);
    setAppMsg(null);
    try {
      const res = await fetch('/api/nyaie/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programmeId,
          trackId,
          fullName,
          email,
          phone,
          country,
          stateOrRegion,
          age,
          educationLevel,
          preferredMode,
          timezone,
          motivation
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAppMsg({ type: 'err', text: data.error || 'Application failed.' });
      } else {
        setAppMsg({
          type: 'ok',
          text: data.message,
          trackingCode: data.application?.trackingCode
        });
        if (data.application?.trackingCode) {
          setTrackQuery(data.application.trackingCode);
        }
        onStateMutated();
      }
    } catch {
      setAppMsg({ type: 'err', text: 'Network error submitting application.' });
    } finally {
      setSubmittingApp(false);
    }
  };

  const handleTrackStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;
    setTrackError(null);
    try {
      const res = await fetch(`/api/nyaie/applications/track/${encodeURIComponent(trackQuery.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setTrackError(data.error || 'Not found.');
        setTrackedApps([]);
      } else {
        setTrackedApps(data.records || []);
      }
    } catch {
      setTrackError('Error looking up application.');
    }
  };

  const handleSubmitPartnership = async (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerMsg(null);
    try {
      const res = await fetch('/api/nyaie/partnerships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationName: orgName,
          partnerType,
          country: partnerCountry,
          contactName,
          contactEmail,
          seatsSponsored,
          scopeSummary
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setPartnerMsg({ type: 'err', text: data.error || 'Submission failed.' });
      } else {
        setPartnerMsg({ type: 'ok', text: data.message });
        setOrgName('');
        setContactName('');
        setContactEmail('');
        setScopeSummary('');
        onStateMutated();
      }
    } catch {
      setPartnerMsg({ type: 'err', text: 'Network error submitting proposal.' });
    }
  };

  const handleSubmitScholarship = async (e: React.FormEvent) => {
    e.preventDefault();
    setSchMsg(null);
    try {
      const res = await fetch('/api/nyaie/scholarships/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scholarshipId: schPoolId || undefined,
          applicantName: schName,
          applicantEmail: schEmail,
          country: schCountry,
          stateOrRegion: schRegion,
          needStatement: schNeed
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setSchMsg({ type: 'err', text: data.error || 'Could not submit request.' });
      } else {
        setSchMsg({ type: 'ok', text: 'Scholarship application submitted for committee evaluation.' });
        setSchName('');
        setSchEmail('');
        setSchNeed('');
        onStateMutated();
      }
    } catch {
      setSchMsg({ type: 'err', text: 'Network error submitting scholarship request.' });
    }
  };

  return (
    <div className="space-y-10">
      {/* Admissions Application & Status Tracker */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmitApplication}
          className="lg:col-span-7 rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono text-[#FFD700] uppercase">
                Student Application &amp; Admissions Centre (Ages 18+)
              </div>
              <h2 className="text-2xl font-heading font-bold text-white mt-0.5">
                Apply to NYAIE, Africa Youth AI, or International AI
              </h2>
            </div>
            <GraduationCap className="w-6 h-6 text-[#FFD700] shrink-0" />
          </div>

          <div className="p-3 rounded-xl bg-[#080B12] border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-300">
              Enrolling a minor aged 6–17? Use the Parent/Guardian Consent Portal.
            </span>
            <button
              type="button"
              onClick={onRedirectToChildrenPortal}
              className="text-emerald-400 font-semibold hover:underline cursor-pointer"
            >
              Go to Children Safe Portal →
            </button>
          </div>

          {appMsg && (
            <div
              className={`p-3.5 rounded-xl border text-xs ${
                appMsg.type === 'ok'
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                  : 'bg-red-950/60 border-red-500/50 text-red-200'
              }`}
            >
              {appMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Programme</label>
              <select
                value={programmeId}
                onChange={(e) => {
                  const next = e.target.value as FlagshipProgrammeId;
                  setProgrammeId(next);
                  const first = PROGRAMME_TRACKS.find((t) => t.programmeId === next);
                  if (first) setTrackId(first.id);
                }}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2.5 text-xs text-white"
              >
                <option value="nyaie">Nigeria Youth AI Engineering (NYAIE)</option>
                <option value="africa-youth-ai">Africa Youth AI Engineering</option>
                <option value="intl-youth-ai">International Youth AI Engineering</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Primary Track</label>
              <select
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2.5 text-xs text-white"
              >
                {availableTracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.code}: {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FFD700]"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Email Address</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FFD700]"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Phone / WhatsApp</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Age (18+ required)</label>
              <input
                required
                type="number"
                min={18}
                max={95}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Country</label>
              <input
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">State / Region</label>
              <input
                required
                list="nyaie-states-list"
                value={stateOrRegion}
                onChange={(e) => setStateOrRegion(e.target.value)}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none"
              />
              <datalist id="nyaie-states-list">
                {NIGERIA_GEOPOLITICAL_ZONES.flatMap((z) => z.states).map((st) => (
                  <option key={st} value={st} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Preferred Learning Mode</label>
              <select
                value={preferredMode}
                onChange={(e) => setPreferredMode(e.target.value as DeliveryMode)}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2.5 text-xs text-white"
              >
                <option value="online">Online Self-Paced + Mentorship</option>
                <option value="live_virtual">Live Virtual Cohort Studio</option>
                <option value="physical_centre">Physical Hub / Partner Campus</option>
                <option value="hybrid">Hybrid Hub + Online</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Education / Background</label>
              <input
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Technical Goals &amp; Motivation</label>
            <textarea
              required
              rows={3}
              value={motivation}
              onChange={(e) => setMotivation(e.target.value)}
              placeholder="Explain what AI systems you want to learn to build and how you plan to apply them..."
              className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FFD700]"
            />
          </div>

          <button
            type="submit"
            disabled={submittingApp}
            className="w-full py-3 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
          >
            {submittingApp ? 'Submitting Application...' : 'Submit Verified Programme Application'}
          </button>
        </form>

        {/* Status Tracker & Active Cohorts */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleTrackStatus} className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8] uppercase">
              <Search className="w-4 h-4" />
              <span>Track Application Status</span>
            </div>
            <div className="flex gap-2">
              <input
                value={trackQuery}
                onChange={(e) => setTrackQuery(e.target.value)}
                placeholder="NYAIE-APP-XXXXXX or email"
                className="flex-1 rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs font-mono text-white outline-none focus:border-[#38BDF8]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F] font-heading font-bold text-xs cursor-pointer"
              >
                Check
              </button>
            </div>
            {trackError && <p className="text-xs text-red-400">{trackError}</p>}
            {trackedApps.map((a) => (
              <div key={a.id} className="p-4 rounded-xl bg-[#080B12] border border-[#1E273B] space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#FFD700]">{a.trackingCode}</span>
                  <span className="uppercase text-emerald-400 font-bold">{a.status.replace('_', ' ')}</span>
                </div>
                <div className="text-sm font-bold text-white">{a.fullName}</div>
                <div className="text-xs text-slate-400">Programme: {a.programmeId}</div>
                {a.reviewNotes && <div className="text-xs text-slate-300 pt-1">Reviewer note: {a.reviewNotes}</div>}
              </div>
            ))}
          </form>

          <div className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase">
              <Calendar className="w-4 h-4" />
              <span>Verified Active &amp; Enrolling Cohorts ({cohorts.length})</span>
            </div>
            {cohorts.length === 0 ? (
              <p className="text-xs text-slate-400">
                No cohorts have been published yet. National and Regional Coordinators can schedule verified cohorts inside the Coordinator Command tab.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                {cohorts.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl bg-[#080B12] border border-[#1A2233] space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#FFD700]">{c.programmeId}</span>
                      <span className="text-slate-400 tabular-nums">{c.enrolledCount}/{c.capacity} seats</span>
                    </div>
                    <div className="text-xs font-bold text-white">{c.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {c.regionOrState} · {c.deliveryMode} · Starts {c.startDate}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Institutional Partnerships & Scholarship Requests */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmitPartnership}
          className="lg:col-span-6 rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-mono text-[#FFD700] uppercase">
            <Handshake className="w-4 h-4" />
            <span>Institutional &amp; Strategic Partnership CRM</span>
          </div>
          <h3 className="text-xl font-heading font-bold text-white">
            Propose an Institutional Partnership or Sponsorship
          </h3>
          <p className="text-xs text-slate-400">
            All incoming proposals are logged transparently as Proposed until formal review and written agreement confirmation by BAA Administration.
          </p>

          {partnerMsg && (
            <div
              className={`p-3 rounded-xl text-xs border ${
                partnerMsg.type === 'ok'
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                  : 'bg-red-950/50 border-red-500/40 text-red-200'
              }`}
            >
              {partnerMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Organization / University / Agency Name"
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
            />
            <select
              value={partnerType}
              onChange={(e) => setPartnerType(e.target.value)}
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white"
            >
              <option value="university">University / Polytechnic</option>
              <option value="school_network">School Network</option>
              <option value="tech_firm">Technology Firm</option>
              <option value="government_agency">Public Agency Inquiry</option>
              <option value="ngo_foundation">NGO / Foundation</option>
              <option value="donor_sponsor">Scholarship Sponsor / Donor</option>
              <option value="compute_provider">Compute / Infrastructure Provider</option>
              <option value="employer">Employer / Apprenticeship Host</option>
            </select>
            <input
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Contact Full Name"
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
            />
            <input
              required
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="Official Contact Email"
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
            />
            <input
              required
              value={partnerCountry}
              onChange={(e) => setPartnerCountry(e.target.value)}
              placeholder="Country"
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
            />
            <input
              type="number"
              min={0}
              value={seatsSponsored}
              onChange={(e) => setSeatsSponsored(Number(e.target.value))}
              placeholder="Proposed student seats to sponsor (optional)"
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none tabular-nums"
            />
          </div>
          <textarea
            required
            rows={3}
            value={scopeSummary}
            onChange={(e) => setScopeSummary(e.target.value)}
            placeholder="Describe proposed collaboration (campus training hub, compute credits, scholarship pool, or apprenticeship track)..."
            className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2 text-xs text-white outline-none"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs cursor-pointer"
          >
            Submit Partnership Proposal
          </button>

          {publicPartners.length > 0 && (
            <div className="pt-3 border-t border-[#182133] space-y-2">
              <div className="text-xs font-semibold text-emerald-400">Confirmed Institutional Partners</div>
              {publicPartners.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[#080B12] border border-[#1E273B] text-xs">
                  <strong className="text-white">{p.organizationName}</strong> · {p.country} ({p.seatsSponsored} seats)
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Scholarship Application */}
        <form
          onSubmit={handleSubmitScholarship}
          className="lg:col-span-6 rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8] uppercase">
            <Building2 className="w-4 h-4" />
            <span>Scholarship Allocation &amp; Need Evaluation</span>
          </div>
          <h3 className="text-xl font-heading font-bold text-white">
            Apply for Training Scholarship Support
          </h3>
          <p className="text-xs text-slate-400">
            Active Sponsor Scholarship Pools: {scholarships.length}. Committees review merit and regional access needs transparently.
          </p>

          {schMsg && (
            <div
              className={`p-3 rounded-xl text-xs border ${
                schMsg.type === 'ok'
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                  : 'bg-red-950/50 border-red-500/40 text-red-200'
              }`}
            >
              {schMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={schName}
              onChange={(e) => setSchName(e.target.value)}
              placeholder="Applicant Full Name"
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
            />
            <input
              required
              type="email"
              value={schEmail}
              onChange={(e) => setSchEmail(e.target.value)}
              placeholder="Applicant Email"
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
            />
            <input
              required
              value={schCountry}
              onChange={(e) => setSchCountry(e.target.value)}
              placeholder="Country"
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
            />
            <input
              value={schRegion}
              onChange={(e) => setSchRegion(e.target.value)}
              placeholder="State / Region"
              className="rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
            />
          </div>

          {scholarships.length > 0 && (
            <select
              value={schPoolId}
              onChange={(e) => setSchPoolId(e.target.value)}
              className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white"
            >
              <option value="">General Scholarship Consideration</option>
              {scholarships.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.fundingStage} · {s.totalSeats} seats)
                </option>
              ))}
            </select>
          )}

          <textarea
            required
            rows={3}
            value={schNeed}
            onChange={(e) => setSchNeed(e.target.value)}
            placeholder="Describe your study readiness, computing access needs, and community objectives..."
            className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2 text-xs text-white outline-none"
          />

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F] font-heading font-bold text-xs cursor-pointer"
          >
            Submit Scholarship Application
          </button>
        </form>
      </section>
    </div>
  );
};
