import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Globe2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck
} from 'lucide-react';
import {
  AFRICA_INDUSTRY_DOMAINS,
  FLAGSHIP_PROGRAMMES,
  NIGERIA_GEOPOLITICAL_ZONES,
  PROGRAMME_TRACKS,
  type FlagshipProgrammeId,
  type ProtectedChildEnrollment,
  type SafeguardingIncidentReport
} from '../../types/nyaie';
import { PROGRAMME_BANNER_MAP } from './YouthHeroAndPrograms';

interface ProgramDetailViewsProps {
  activeProgramme: FlagshipProgrammeId;
  onSelectProgramme: (id: FlagshipProgrammeId) => void;
  onApplyForTrack: (programmeId: FlagshipProgrammeId, trackId: string) => void;
  onOpenLab: (labId: string, isChildSafe?: boolean) => void;
  onStateMutated: () => void;
}

const AFRICA_COUNTRY_PATHWAYS = [
  { region: 'West Africa', countries: 'Nigeria, Ghana, Senegal, Côte d’Ivoire', focus: 'AgriTech, FinTech inclusion & Francophone/Yoruba/Hausa NLP' },
  { region: 'East Africa', countries: 'Kenya, Rwanda, Uganda, Tanzania', focus: 'Clean Energy microgrids, HealthTech triage & Swahili AI' },
  { region: 'Southern Africa', countries: 'South Africa, Zambia, Botswana, Namibia', focus: 'Enterprise software synthesis, Mining safety & EdTech' },
  { region: 'North Africa', countries: 'Egypt, Morocco, Tunisia', focus: 'Arabic/French enterprise automation & research engineering' }
];

const GLOBAL_TIMEZONE_COHORTS = [
  { zone: 'UTC-5 / Americas Track', schedule: 'Tue & Thu · 18:00–20:00 EST', languages: 'English, Spanish, Portuguese' },
  { zone: 'UTC+0 / Africa & Europe Track', schedule: 'Mon, Wed & Sat · 17:00–19:00 WAT/GMT', languages: 'English, French, Yoruba, Hausa, Igbo' },
  { zone: 'UTC+3 / East Africa & Middle East', schedule: 'Tue, Thu & Sat · 18:00–20:00 EAT', languages: 'English, Swahili, Arabic' },
  { zone: 'UTC+8 / Asia-Pacific Track', schedule: 'Wed & Sat · 19:00–21:00 SGT', languages: 'English, Multilingual Guides' }
];

export const ProgramDetailViews: React.FC<ProgramDetailViewsProps> = ({
  activeProgramme,
  onSelectProgramme,
  onApplyForTrack,
  onOpenLab,
  onStateMutated
}) => {
  const programme = FLAGSHIP_PROGRAMMES.find((p) => p.id === activeProgramme) || FLAGSHIP_PROGRAMMES[0];
  const tracks = useMemo(
    () => PROGRAMME_TRACKS.filter((t) => t.programmeId === activeProgramme),
    [activeProgramme]
  );
  const [selectedTrackId, setSelectedTrackId] = useState<string>(tracks[0]?.id || '');

  // Children Portal Protected State
  const [guardianFullName, setGuardianFullName] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianRelationship, setGuardianRelationship] = useState('Mother / Father / Legal Guardian');
  const [childFirstName, setChildFirstName] = useState('');
  const [childAge, setChildAge] = useState<number>(10);
  const [childCountry, setChildCountry] = useState('Nigeria');
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [cSafety, setCSafety] = useState(false);
  const [cSandbox, setCSandbox] = useState(false);
  const [cNoFinance, setCNoFinance] = useState(false);
  const [cAuthority, setCAuthority] = useState(false);

  const [childSubmitting, setChildSubmitting] = useState(false);
  const [childNotice, setChildNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [issuedGuardianCode, setIssuedGuardianCode] = useState('');

  // Guardian Lookup & Safety Controls
  const [lookupCode, setLookupCode] = useState('');
  const [guardianChildren, setGuardianChildren] = useState<ProtectedChildEnrollment[]>([]);
  const [guardianIncidents, setGuardianIncidents] = useState<SafeguardingIncidentReport[]>([]);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Safeguarding Escalation Form
  const [reportCategory, setReportCategory] = useState('Content Safety Question');
  const [reportDesc, setReportDesc] = useState('');
  const [reportStatusMsg, setReportStatusMsg] = useState<string | null>(null);

  const activeTrack = tracks.find((t) => t.id === selectedTrackId) || tracks[0];
  const banner = PROGRAMME_BANNER_MAP[activeProgramme];

  const handleRegisterChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setChildSubmitting(true);
    setChildNotice(null);
    try {
      const res = await fetch('/api/nyaie/children/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guardianFullName,
          guardianEmail,
          guardianPhone,
          guardianRelationship,
          childFirstName,
          age: childAge,
          country: childCountry,
          preferredLanguage,
          consentDataSafety: cSafety,
          consentSupervisedSandbox: cSandbox,
          consentNoFinancialSpeculation: cNoFinance,
          consentGuardianAuthority: cAuthority
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setChildNotice({ type: 'err', text: data.error || 'Could not complete protected enrollment.' });
      } else {
        setIssuedGuardianCode(data.guardianAccessCode);
        setLookupCode(data.guardianAccessCode);
        setGuardianChildren([data.child]);
        setChildNotice({ type: 'ok', text: data.message });
        onStateMutated();
      }
    } catch {
      setChildNotice({ type: 'err', text: 'Network error while submitting guardian consent.' });
    } finally {
      setChildSubmitting(false);
    }
  };

  const handleLookupGuardian = async (codeOverride?: string) => {
    const code = (codeOverride ?? lookupCode).trim().toUpperCase();
    if (!code) return;
    setLookupError(null);
    try {
      const res = await fetch(`/api/nyaie/children/guardian/${encodeURIComponent(code)}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Guardian code not found.');
        setGuardianChildren([]);
      } else {
        setGuardianChildren(data.children || []);
        setGuardianIncidents(data.safeguardingIncidents || []);
      }
    } catch {
      setLookupError('Unable to reach guardian protection service.');
    }
  };

  const handleTogglePause = async (child: ProtectedChildEnrollment) => {
    const code = (lookupCode || issuedGuardianCode || child.guardianAccessCode).trim();
    const res = await fetch(`/api/nyaie/children/${encodeURIComponent(child.id)}/safety`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guardianAccessCode: code,
        learningPaused: !child.learningPaused
      })
    });
    const data = await res.json();
    if (res.ok && data.child) {
      setGuardianChildren((prev) => prev.map((c) => (c.id === child.id ? data.child : c)));
    }
  };

  const handleSubmitSafeguarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDesc.trim()) return;
    const res = await fetch('/api/nyaie/children/safeguarding-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        childId: guardianChildren[0]?.id,
        reportedBy: guardianChildren[0]?.guardianFullName || guardianFullName || 'Parent / Guardian',
        category: reportCategory,
        description: reportDesc,
        severity: 'high'
      })
    });
    const data = await res.json();
    if (res.ok) {
      setReportStatusMsg('Escalation recorded for the Safeguarding Officer queue.');
      setReportDesc('');
      if (data.report) setGuardianIncidents((prev) => [data.report, ...prev]);
    }
  };

  return (
    <div className="space-y-8">
      {/* Programme Switcher Bar */}
      <div className="flex flex-wrap gap-2">
        {FLAGSHIP_PROGRAMMES.map((p) => {
          const active = p.id === activeProgramme;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectProgramme(p.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-heading font-bold transition cursor-pointer border ${
                active
                  ? p.safeguardingTier === 'protected_minor'
                    ? 'bg-emerald-400 text-[#07090F] border-emerald-400'
                    : 'bg-[#FFD700] text-[#07090F] border-[#FFD700]'
                  : 'bg-[#0D111A] text-slate-300 border-[#1E273B] hover:border-[#38BDF8]'
              }`}
            >
              {p.shortName}
            </button>
          );
        })}
      </div>

      {/* Programme Header Banner */}
      <div className="rounded-2xl bg-[#0D111A] border border-[#1E273B] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 aspect-video lg:aspect-auto bg-[#060911]">
          <img
            src={banner.src}
            alt={banner.alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="text-xs font-mono text-[#38BDF8] uppercase tracking-wider">
              {programme.regionLabel} · {programme.ageRangeLabel}
            </div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white">
              {programme.title}
            </h2>
            <p className="text-sm font-semibold text-[#FFD700]">{programme.tagline}</p>
            <p className="text-sm text-slate-300 leading-relaxed">{programme.summary}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {programme.safeguardingTier === 'protected_minor' ? (
              <button
                type="button"
                onClick={() => onOpenLab('lab-14-children-safe', true)}
                className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#07090F] font-heading font-bold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Open Children Safe Discovery Sandbox (Lab 14)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onApplyForTrack(programme.id, activeTrack?.id || '')}
                className="px-5 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <span>Apply for {programme.shortName}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Curriculum Explorer */}
      <section className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="text-xs font-mono text-[#FFD700] uppercase">
              Structured Engineering Curriculum
            </div>
            <h3 className="text-xl font-heading font-bold text-white mt-0.5">
              {activeProgramme === 'nyaie'
                ? 'NYAIE Core Tracks (A–I)'
                : activeProgramme === 'children-ai'
                ? 'Age-Appropriate Discovery Bands (6–17)'
                : 'Programme Curriculum Tracks'}
            </h3>
          </div>
          <span className="text-xs text-slate-400 tabular-nums">
            {tracks.length} tracks available
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2">
            {tracks.map((trk) => {
              const isSelected = activeTrack?.id === trk.id;
              return (
                <button
                  key={trk.id}
                  type="button"
                  onClick={() => setSelectedTrackId(trk.id)}
                  className={`w-full text-left p-4 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#131B2E] border-[#FFD700]'
                      : 'bg-[#080B12] border-[#1A2233] hover:border-[#38BDF8]/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#FFD700] font-bold">{trk.code}</span>
                    <span className="text-slate-400 tabular-nums">{trk.durationWeeks} weeks · {trk.level}</span>
                  </div>
                  <div className="text-sm font-heading font-bold text-white mt-1">
                    {trk.title}
                  </div>
                </button>
              );
            })}
          </div>

          {activeTrack && (
            <div className="lg:col-span-7 rounded-2xl bg-[#080B12] border border-[#1E273B] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#38BDF8] font-mono">
                  <span>{activeTrack.code} · {activeTrack.level}</span>
                  <span className="tabular-nums">{activeTrack.durationWeeks} Weeks Guided Study</span>
                </div>
                <h4 className="text-2xl font-heading font-bold text-white">
                  {activeTrack.title}
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {activeTrack.summary}
                </p>

                <div className="space-y-2 pt-2">
                  <div className="text-xs font-semibold text-slate-200">Core Modules</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeTrack.modules.map((mod, idx) => (
                      <div
                        key={mod}
                        className="p-3 rounded-xl bg-[#0D111A] border border-[#1B2436] text-xs text-slate-200 flex items-start gap-2"
                      >
                        <span className="font-mono text-[#FFD700] font-bold tabular-nums">
                          0{idx + 1}
                        </span>
                        <span>{mod}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0D111A] border border-[#243047]">
                  <div className="text-xs font-mono text-emerald-400 uppercase">
                    Capstone Requirement
                  </div>
                  <div className="text-sm font-semibold text-white mt-1">
                    {activeTrack.capstone}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#182133]">
                {programme.safeguardingTier === 'protected_minor' ? (
                  <button
                    type="button"
                    onClick={() => onOpenLab('lab-14-children-safe', true)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#07090F] font-heading font-bold text-xs cursor-pointer"
                  >
                    Launch Safe Kids Lab 14
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onApplyForTrack(activeProgramme, activeTrack.id)}
                      className="px-5 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs cursor-pointer"
                    >
                      Apply With This Track
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLab('lab-01-prompt', false)}
                      className="px-4 py-2.5 rounded-xl bg-[#131B2E] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-white cursor-pointer"
                    >
                      Practise in Engineering Labs
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Programme-Specific Regional / Safeguarding Architecture */}
      {activeProgramme === 'nyaie' && (
        <section className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-5">
          <div>
            <div className="text-xs font-mono text-[#FFD700] uppercase">
              National Coverage Architecture
            </div>
            <h3 className="text-xl font-heading font-bold text-white mt-1">
              Nigeria 6 Geopolitical Zones &amp; State Coordinator Hubs
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Cohorts and partner hubs scale systematically across all 36 States &amp; FCT Abuja via verified admissions and invitation-only coordinators. No unverified government endorsements are claimed.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {NIGERIA_GEOPOLITICAL_ZONES.map((z) => (
              <div key={z.zone} className="p-4 rounded-xl bg-[#080B12] border border-[#1A2233] space-y-2">
                <div className="text-sm font-heading font-bold text-[#FFD700]">{z.zone}</div>
                <div className="text-xs text-slate-300 leading-relaxed">{z.states.join(' · ')}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeProgramme === 'africa-youth-ai' && (
        <section className="space-y-6">
          <div className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4">
            <h3 className="text-xl font-heading font-bold text-white">
              African Regional Pathways &amp; Country Hubs
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {AFRICA_COUNTRY_PATHWAYS.map((r) => (
                <div key={r.region} className="p-4 rounded-xl bg-[#080B12] border border-[#1A2233] space-y-1.5">
                  <div className="text-sm font-heading font-bold text-[#38BDF8]">{r.region}</div>
                  <div className="text-xs font-semibold text-white">{r.countries}</div>
                  <div className="text-xs text-slate-400">{r.focus}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4">
            <h3 className="text-xl font-heading font-bold text-white">
              7 Priority Industry Solution Domains
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {AFRICA_INDUSTRY_DOMAINS.map((dom) => (
                <div key={dom.id} className="p-4 rounded-xl bg-[#080B12] border border-[#1A2233] space-y-1.5">
                  <div className="text-sm font-heading font-bold text-[#FFD700]">{dom.name}</div>
                  <div className="text-xs text-slate-400 leading-relaxed">{dom.challenge}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {activeProgramme === 'intl-youth-ai' && (
        <section className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-heading font-bold text-white">
                Time-Zone Coordinated Global Class Bands
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Notice: Programme provides international technical skills &amp; verified project portfolios; it does not promise visas, automatic employment, or guaranteed paid internships.
              </p>
            </div>
            <Clock className="w-6 h-6 text-[#38BDF8] shrink-0" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GLOBAL_TIMEZONE_COHORTS.map((tz) => (
              <div key={tz.zone} className="p-4 rounded-xl bg-[#080B12] border border-[#1A2233] space-y-1.5">
                <div className="text-sm font-heading font-bold text-white">{tz.zone}</div>
                <div className="text-xs text-[#FFD700] font-mono">{tz.schedule}</div>
                <div className="text-xs text-slate-400">Study guides: {tz.languages}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* STRICTLY SEPARATED PROTECTED CHILDREN DISCOVERY PORTAL */}
      {activeProgramme === 'children-ai' && (
        <div className="space-y-6">
          {/* Safeguarding Charter Banner */}
          <div className="rounded-2xl bg-[#091815] border border-emerald-500/40 p-6 space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 text-sm font-heading font-bold">
              <ShieldCheck className="w-5 h-5" />
              <span>Child Safeguarding &amp; Protection Architecture (Strict Isolation Policy)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-200">
              <div className="p-3 rounded-xl bg-[#06100E] border border-emerald-500/25">
                <strong className="text-emerald-300 block mb-1">Verifiable Guardian Consent</strong>
                No child (ages 6–17) can register without parent or legal guardian verification.
              </div>
              <div className="p-3 rounded-xl bg-[#06100E] border border-emerald-500/25">
                <strong className="text-emerald-300 block mb-1">Zero Public Exposure</strong>
                Public profiles, public leaderboards, and direct peer/adult messaging are permanently disabled.
              </div>
              <div className="p-3 rounded-xl bg-[#06100E] border border-emerald-500/25">
                <strong className="text-emerald-300 block mb-1">Zero Financial Incentives</strong>
                No BaaCoin mining, no monetary payouts, no commercial speculation, and no targeted advertising.
              </div>
              <div className="p-3 rounded-xl bg-[#06100E] border border-emerald-500/25">
                <strong className="text-emerald-300 block mb-1">Separate Storage &amp; Controls</strong>
                Stored in an isolated protected database partition with instant guardian pause &amp; incident escalation.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Guardian Registration & Verifiable Consent Form */}
            <form
              onSubmit={handleRegisterChild}
              className="lg:col-span-7 rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase">
                <UserCheck className="w-4 h-4" />
                <span>Parent / Guardian Enrollment &amp; Consent</span>
              </div>
              <h3 className="text-xl font-heading font-bold text-white">
                Register a Young Learner (Ages 6–17)
              </h3>

              {childNotice && (
                <div
                  className={`p-3.5 rounded-xl border text-xs ${
                    childNotice.type === 'ok'
                      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                      : 'bg-red-950/60 border-red-500/50 text-red-200'
                  }`}
                >
                  {childNotice.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Parent / Guardian Full Name</label>
                  <input
                    required
                    value={guardianFullName}
                    onChange={(e) => setGuardianFullName(e.target.value)}
                    placeholder="e.g. Mrs. Ngozi Adeyemi"
                    className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Guardian Email</label>
                  <input
                    required
                    type="email"
                    value={guardianEmail}
                    onChange={(e) => setGuardianEmail(e.target.value)}
                    placeholder="guardian@family.org"
                    className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Guardian Phone</label>
                  <input
                    required
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    placeholder="+234 ..."
                    className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Relationship to Learner</label>
                  <input
                    required
                    value={guardianRelationship}
                    onChange={(e) => setGuardianRelationship(e.target.value)}
                    className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Child First Name / Alias Only</label>
                  <input
                    required
                    value={childFirstName}
                    onChange={(e) => setChildFirstName(e.target.value)}
                    placeholder="First name only (never published)"
                    className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Child Age (6–17)</label>
                  <input
                    required
                    type="number"
                    min={6}
                    max={17}
                    value={childAge}
                    onChange={(e) => setChildAge(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Country</label>
                  <input
                    required
                    value={childCountry}
                    onChange={(e) => setChildCountry(e.target.value)}
                    className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Preferred Language</label>
                  <input
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                    className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#1A2233] text-xs text-slate-300">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" checked={cAuthority} onChange={(e) => setCAuthority(e.target.checked)} className="mt-0.5 accent-emerald-400" />
                  <span>I confirm I am the parent or legal guardian with authority to consent for this learner.</span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" checked={cSafety} onChange={(e) => setCSafety(e.target.checked)} className="mt-0.5 accent-emerald-400" />
                  <span>I acknowledge strict data isolation: child profiles stay private with zero unmoderated messaging.</span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" checked={cSandbox} onChange={(e) => setCSandbox(e.target.checked)} className="mt-0.5 accent-emerald-400" />
                  <span>I approve supervised creative exercises inside the closed Children Safe Discovery Sandbox.</span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" checked={cNoFinance} onChange={(e) => setCNoFinance(e.target.checked)} className="mt-0.5 accent-emerald-400" />
                  <span>I understand this programme contains zero financial earning, crypto speculation, or ads.</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={childSubmitting}
                className="w-full py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#07090F] font-heading font-bold text-xs uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
              >
                {childSubmitting ? 'Verifying Consent...' : 'Submit Guardian Consent & Enroll Child Safely'}
              </button>
            </form>

            {/* Guardian Controls & Safeguarding Escalation */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8] uppercase">
                  <Lock className="w-4 h-4" />
                  <span>Guardian Oversight Dashboard</span>
                </div>
                <div className="flex gap-2">
                  <input
                    value={lookupCode}
                    onChange={(e) => setLookupCode(e.target.value)}
                    placeholder="Enter Guardian Access Code (BAA-GRD-...)"
                    className="flex-1 rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs font-mono text-white outline-none focus:border-[#38BDF8]"
                  />
                  <button
                    type="button"
                    onClick={() => handleLookupGuardian()}
                    className="px-3.5 py-2 rounded-xl bg-[#131B2E] border border-[#273452] hover:border-[#38BDF8] text-xs font-semibold text-white cursor-pointer"
                  >
                    Load
                  </button>
                </div>

                {lookupError && (
                  <p className="text-xs text-red-400">{lookupError}</p>
                )}

                {guardianChildren.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Enroll a learner or enter your Guardian Access Code above to pause/resume sandbox access and review completed safe activities.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {guardianChildren.map((ch) => (
                      <div key={ch.id} className="p-4 rounded-xl bg-[#080B12] border border-[#1E273B] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-bold text-white">{ch.childFirstName} (Band {ch.ageBand})</div>
                            <div className="text-[11px] font-mono text-emerald-400">Code: {ch.guardianAccessCode}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleTogglePause(ch)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              ch.learningPaused
                                ? 'bg-amber-400 text-black'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            }`}
                          >
                            {ch.learningPaused ? 'Paused (Resume)' : 'Active (Pause)'}
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-400 flex flex-wrap gap-3 tabular-nums">
                          <span>Safe Activities: {ch.completedSafeActivities}</span>
                          <span>Chat: Disabled</span>
                          <span>Rewards/Ads: Disabled</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmitSafeguarding} className="rounded-2xl bg-[#0D111A] border border-[#1E273B] p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono text-amber-300 uppercase">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Safeguarding Escalation &amp; Moderation Report</span>
                </div>
                <select
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value)}
                  className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none"
                >
                  <option>Content Safety Question</option>
                  <option>Guardian Consent / Access Request</option>
                  <option>Age Verification Review</option>
                  <option>Urgent Safeguarding Escalation</option>
                </select>
                <textarea
                  rows={3}
                  required
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Describe concern for Safeguarding Officer review..."
                  className="w-full rounded-xl bg-[#07090F] border border-[#243047] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                />
                {reportStatusMsg && (
                  <p className="text-xs text-emerald-300">{reportStatusMsg}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#07090F] font-heading font-bold text-xs cursor-pointer"
                >
                  Escalate to Safeguarding Officer
                </button>
                {guardianIncidents.length > 0 && (
                  <div className="text-[11px] text-slate-400 pt-1 tabular-nums">
                    Logged escalations for household: {guardianIncidents.length}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
