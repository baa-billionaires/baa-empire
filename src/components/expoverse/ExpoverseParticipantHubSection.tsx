import React, { useState } from 'react';
import { CheckCircle2, Compass, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';
import { PARTICIPANT_AUDIENCE_ROLES } from '../../data/expoverseAcquisitionCatalog';
import type { GlobalExhibitionProgramme } from '../../types/expoverse';
import type { ParticipantAudienceRole } from '../../types/expoverseAcquisition';

interface ExpoverseParticipantHubSectionProps {
  onOpenProgramme: (slug: string) => void;
}

const INTEREST_TOPICS = [
  'Artificial Intelligence & Agents',
  'Data Centers & Cloud Compute',
  'Robotics & Automation',
  'Blockchain, Web3 & Tokenization',
  'Energy, Battery & Climate Tech',
  'Semiconductors & Quantum',
  'Cybersecurity & Digital Trust',
  'Biotech, Agritech & Space',
  'Fintech, Startups & Venture',
  'Education & African Innovation'
];

export const ExpoverseParticipantHubSection: React.FC<ExpoverseParticipantHubSectionProps> = ({
  onOpenProgramme
}) => {
  const [role, setRole] = useState<ParticipantAudienceRole>('Technology Professional');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Artificial Intelligence & Agents']);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [orgName, setOrgName] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [track, setTrack] = useState<
    | 'visitor_notice'
    | 'delegate_notice'
    | 'speaker_proposal'
    | 'demonstrator_proposal'
    | 'workshop_interest'
    | 'group_institutional_registration'
  >('delegate_notice');
  const [groupSize, setGroupSize] = useState('1');
  const [consentEmails, setConsentEmails] = useState(true);

  const [recommendations, setRecommendations] = useState<GlobalExhibitionProgramme[]>([]);
  const [statusDisclaimer, setStatusDisclaimer] = useState<string | null>(null);
  const [regMessage, setRegMessage] = useState<string | null>(null);
  const [regError, setRegError] = useState<string | null>(null);

  // Opt-out & Appeal mini-panel
  const [optOutEmail, setOptOutEmail] = useState('');
  const [optOutMessage, setOptOutMessage] = useState<string | null>(null);
  const [appealOrg, setAppealOrg] = useState('');
  const [appealNote, setAppealNote] = useState('');
  const [appealMessage, setAppealMessage] = useState<string | null>(null);

  const toggleInterest = (topic: string) => {
    setSelectedInterests((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleLoadRecommendations = async () => {
    const q = new URLSearchParams({
      role,
      interests: selectedInterests.join(',')
    });
    const resp = await fetch(`/api/expoverse/acquisition/recommendations?${q.toString()}`);
    if (resp.ok) {
      const data = await resp.json();
      setRecommendations(data.recommendedProgrammes || []);
      setStatusDisclaimer(data.statusDisclaimer || null);
    }
  };

  const handleRegisterParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegMessage(null);
    setRegError(null);
    const resp = await fetch('/api/expoverse/acquisition/participants/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName,
        email,
        organizationName: orgName,
        country,
        audienceRole: role,
        interests: selectedInterests,
        registrationTrack: track,
        groupSize: Number(groupSize) || 1,
        consentReminderEmails: consentEmails
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setRegError(data.error || 'Could not submit participant pass intake.');
      return;
    }
    setRecommendations(data.recommendedProgrammes || []);
    setStatusDisclaimer(data.statusDisclaimer || null);
    setRegMessage(
      data.suppressed
        ? 'Your profile was updated, however email reminders remain blocked because this address is currently opted out.'
        : `Recorded Coming Soon alert & intake pass for ${data.profile.fullName} (${data.profile.audienceRole}).`
    );
  };

  const handleOptOut = async (e: React.FormEvent) => {
    e.preventDefault();
    setOptOutMessage(null);
    const resp = await fetch('/api/expoverse/acquisition/consent/opt-out', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailOrDomain: optOutEmail })
    });
    const data = await resp.json();
    setOptOutMessage(data.message || data.error || 'Opt-out processed.');
    if (resp.ok) setOptOutEmail('');
  };

  const handleAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppealMessage(null);
    const resp = await fetch('/api/expoverse/acquisition/prospects/appeal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ organizationOrEmail: appealOrg, appealNote })
    });
    const data = await resp.json();
    setAppealMessage(data.message || data.error || 'Appeal status updated.');
    if (resp.ok) {
      setAppealOrg('');
      setAppealNote('');
    }
  };

  return (
    <section className="space-y-6 pt-6 border-t border-[#1E273B]">
      <div className="space-y-1">
        <div className="text-xs font-mono text-[#38BDF8]">
          GLOBAL PARTICIPANT ACQUISITION · 14 AUDIENCE PATHWAYS
        </div>
        <h2 className="text-2xl font-heading font-bold text-white">
          Match Your Role to Our 24 Global Exhibition Programmes
        </h2>
        <p className="text-xs text-slate-300">
          Get personalized recommendations across our 24 Coming Soon global editions, submit a speaker/demonstrator/delegate pass or institutional group request, or manage communication preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleRegisterParticipant} className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#FFD700]" />
              <span>Participant Pass &amp; Interest Intake</span>
            </h3>
            <button
              type="button"
              onClick={handleLoadRecommendations}
              className="text-xs font-semibold text-[#38BDF8] hover:underline cursor-pointer flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Preview Matches</span>
            </button>
          </div>

          {regMessage && (
            <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{regMessage}</span>
            </div>
          )}
          {regError && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200">
              {regError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Participant Category (14 Roles)</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as ParticipantAudienceRole)}
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
              >
                {PARTICIPANT_AUDIENCE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Registration Track</label>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as typeof track)}
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
              >
                <option value="visitor_notice">Visitor Registration (Coming Soon Alert)</option>
                <option value="delegate_notice">Delegate Registration (Coming Soon Alert)</option>
                <option value="speaker_proposal">Speaker / Panelist Proposal</option>
                <option value="demonstrator_proposal">Product Demonstrator Proposal</option>
                <option value="workshop_interest">Workshop Participation Interest</option>
                <option value="group_institutional_registration">Group / University / Gov Delegation</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1.5">Focus Areas for Programme Matching</label>
            <div className="flex flex-wrap gap-1.5">
              {INTEREST_TOPICS.map((topic) => {
                const active = selectedInterests.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleInterest(topic)}
                    className={`px-2.5 py-1 rounded text-[11px] border cursor-pointer ${
                      active
                        ? 'bg-[#38BDF8] text-[#07090F] border-[#38BDF8] font-semibold'
                        : 'bg-[#07090F] text-slate-300 border-[#243047]'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Organization / Institution"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
            />
            <input
              type="text"
              placeholder="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
            />
            <input
              type="number"
              min="1"
              placeholder="Group Size"
              value={groupSize}
              onChange={(e) => setGroupSize(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white tabular-nums"
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={consentEmails}
              onChange={(e) => setConsentEmails(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I consent to receive official Coming Soon launch notifications and programme updates for my selected tracks (unsubscribe anytime).
            </span>
          </label>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
          >
            Submit Coming Soon Pass &amp; Match Programmes
          </button>
        </form>

        <div className="space-y-6">
          {/* Matched Recommendations */}
          <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
            <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#38BDF8]" />
              <span>Recommended Coming Soon Programmes</span>
            </h3>
            {statusDisclaimer && (
              <p className="text-[11px] text-amber-200 bg-amber-950/40 border border-amber-500/30 p-2.5 rounded">
                {statusDisclaimer}
              </p>
            )}
            {recommendations.length === 0 ? (
              <p className="text-xs text-slate-400">
                Select your role and focus areas, then click Preview Matches or submit the intake form to see tailored recommendations across all 24 Global Exhibition Programmes.
              </p>
            ) : (
              <div className="space-y-2">
                {recommendations.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => onOpenProgramme(p.slug)}
                    className="w-full text-left p-3 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#FFD700] text-xs cursor-pointer"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-white">
                        #{p.programmeNumber} · {p.title}
                      </span>
                      <span className="font-mono text-[10px] text-[#FFD700] shrink-0">
                        COMING SOON
                      </span>
                    </div>
                    <div className="text-slate-400 mt-0.5">{p.shortDescription}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Consent Opt-Out & Human Verification Appeal Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form onSubmit={handleOptOut} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
              <div className="text-xs font-heading font-bold text-white flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                <span>Instant Unsubscribe / Opt-Out</span>
              </div>
              <input
                type="text"
                required
                placeholder="Email or domain to opt out"
                value={optOutEmail}
                onChange={(e) => setOptOutEmail(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
              />
              <button
                type="submit"
                className="w-full py-1.5 rounded bg-[#07090F] border border-red-500/40 text-red-300 text-xs font-semibold cursor-pointer"
              >
                Opt Out Permanently
              </button>
              {optOutMessage && <p className="text-[11px] text-emerald-300">{optOutMessage}</p>}
            </form>

            <form onSubmit={handleAppeal} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
              <div className="text-xs font-heading font-bold text-white">Human Verification Appeal</div>
              <input
                type="text"
                required
                placeholder="Organization name or domain"
                value={appealOrg}
                onChange={(e) => setAppealOrg(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
              />
              <input
                type="text"
                required
                placeholder="Public evidence / appeal note"
                value={appealNote}
                onChange={(e) => setAppealNote(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[#07090F] border border-[#243047] text-xs text-white"
              />
              <button
                type="submit"
                className="w-full py-1.5 rounded bg-[#07090F] border border-[#38BDF8]/50 text-[#38BDF8] text-xs font-semibold cursor-pointer"
              >
                Request Human Review
              </button>
              {appealMessage && <p className="text-[11px] text-amber-200">{appealMessage}</p>}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
