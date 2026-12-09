import React, { useState } from 'react';
import { ArrowRight, Building2, Globe2, GraduationCap, Shield } from 'lucide-react';
import { EXECUTIVE_LEADERSHIP_TRACKS } from '../../data/futureTechCatalogue';
import type { FutureTechAcademyPublicState } from '../../types/futureTechAcademy';

interface SpecialProgrammesHubSectionProps {
  state: FutureTechAcademyPublicState;
  onNavigatePage: (pageId: string) => void;
  onStateMutated: () => Promise<void>;
}

const YOUTH_AND_CHILDREN_PORTALS = [
  {
    id: 'nyaie',
    title: 'Nigeria Youth AI Engineering Programme (NYAIE)',
    audience: 'Nigerian Youth Workforce Pipeline (50,000 National Target)',
    summary:
      'Connects directly with the full NYAIE flagship portal, 14 AI Engineering Labs, state cohorts, project submissions, and scholarship governance.',
    safeguardNote: 'Full adult/youth engineering curriculum & career pathways',
    cta: 'Open NYAIE Dashboard'
  },
  {
    id: 'africa-youth-ai',
    title: 'Africa Youth AI Engineering & Innovation Programme',
    audience: 'Pan-African Youth Engineers, Founders & Builders',
    summary:
      'Continental engineering pathways covering African language NLP, renewable compute, agri-tech robotics, and enterprise AI deployment.',
    safeguardNote: 'Cross-country continental cohorts & regional labs',
    cta: 'Open Africa Youth Portal'
  },
  {
    id: 'intl-youth-ai',
    title: 'International Youth AI Programme',
    audience: 'Global Youth Cohorts & Diaspora Researchers',
    summary:
      'Multi-timezone collaborative AI architecture sprints, peer benchmarks, and cross-border innovation teams.',
    safeguardNote: 'Global open-cohort standards & ethics charter',
    cta: 'Open International AI Portal'
  },
  {
    id: 'children-ai',
    title: 'Global Children AI Discovery Programme (Ages 6–17)',
    audience: 'Supervised Young Learners (Age Bands 6–9, 10–13, 14–17)',
    summary:
      'Strict child safeguarding isolation: verified parental/guardian consent mandatory, age-appropriate creative sandboxes, zero monetization, zero ads, zero external employer outreach.',
    safeguardNote: 'Strict Guardian Consent & Isolated Minor Storage Enforced',
    cta: 'Open Children Safe Portal'
  }
];

export const SpecialProgrammesHubSection: React.FC<SpecialProgrammesHubSectionProps> = ({
  state,
  onNavigatePage,
  onStateMutated
}) => {
  const [leaderName, setLeaderName] = useState('');
  const [organization, setOrganization] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [email, setEmail] = useState('');
  const [focusTrack, setFocusTrack] = useState(EXECUTIVE_LEADERSHIP_TRACKS[0].id);
  const [tuitionUsd, setTuitionUsd] = useState<number>(0);
  const [execMsg, setExecMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleExecEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setExecMsg(null);
    try {
      const res = await fetch('/api/future-academy/executive/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leaderName,
          organization,
          roleTitle,
          email,
          focusTrack,
          tuitionUsd
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Executive enrollment failed');
      setLeaderName('');
      setOrganization('');
      setRoleTitle('');
      setEmail('');
      setExecMsg({
        type: 'ok',
        text: `Enrolled ${data.record.leaderName} (${data.record.organization}) in Executive Leadership Programme.`
      });
      await onStateMutated();
    } catch (err: any) {
      setExecMsg({ type: 'err', text: err?.message || 'Enrollment error' });
    }
  };

  return (
    <div className="space-y-8">
      {/* 4 Integrated Youth & Children Special Programmes */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-[#FFD700]" />
            <span>Special Education Programmes &amp; Dedicated Portals (5 Programmes)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Integrated directly with existing BAA Youth &amp; Children portals while keeping child safeguarding boundaries intact.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {YOUTH_AND_CHILDREN_PORTALS.map((prog) => (
            <div
              key={prog.id}
              className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-[#38BDF8] flex items-center gap-1.5">
                  {prog.id === 'children-ai' ? (
                    <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <GraduationCap className="w-3.5 h-3.5 text-[#FFD700]" />
                  )}
                  <span>{prog.audience}</span>
                </div>
                <h3 className="text-base font-heading font-bold text-white">{prog.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{prog.summary}</p>
              </div>

              <div className="pt-3 border-t border-[#182235] flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-400">{prog.safeguardNote}</span>
                <button
                  type="button"
                  onClick={() => onNavigatePage(prog.id)}
                  className="px-3.5 py-2 rounded-lg bg-[#162136] hover:bg-[#1E2D49] border border-[#2B3D5E] text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>{prog.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Programme 5: Dedicated AI Executive & Institutional Leadership Programme Dashboard */}
      <section className="p-6 rounded-2xl bg-[#0D111A] border border-[#243047] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#182235] pb-4">
          <div>
            <div className="text-xs font-mono text-[#FFD700]">
              Programme 5 · Dedicated Executive Dashboard
            </div>
            <h3 className="text-2xl font-heading font-bold text-white flex items-center gap-2 mt-1">
              <Building2 className="w-5 h-5 text-[#38BDF8]" />
              <span>AI Executive &amp; Institutional Leadership Programme</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Briefings and applied strategy tracks for institutional leaders, public-sector executives, founders, and academic deans.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235] text-xs tabular-nums shrink-0">
            <div className="text-slate-400">Enrolled Leaders</div>
            <div className="text-lg font-bold text-[#FFD700]">
              {state.executiveEnrollments.length}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 3 Executive Briefing Tracks */}
          <div className="lg:col-span-7 space-y-3">
            {EXECUTIVE_LEADERSHIP_TRACKS.map((track) => (
              <div
                key={track.id}
                className={`p-4 rounded-xl border transition ${
                  focusTrack === track.id
                    ? 'bg-[#11192A] border-[#FFD700]'
                    : 'bg-[#080C15] border-[#182235]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#38BDF8]">
                  <span>{track.duration}</span>
                  <button
                    type="button"
                    onClick={() => setFocusTrack(track.id)}
                    className="text-[#FFD700] underline cursor-pointer"
                  >
                    Select Track
                  </button>
                </div>
                <h4 className="text-sm font-heading font-bold text-white mt-1">{track.title}</h4>
                <div className="text-[11px] text-slate-400 mt-1">{track.audience}</div>
                <ul className="mt-2 space-y-1 text-xs text-slate-300">
                  {track.outcomes.map((o) => (
                    <li key={o}>· {o}</li>
                  ))}
                </ul>
              </div>
            ))}

            {state.executiveEnrollments.length > 0 && (
              <div className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-2">
                <div className="text-xs font-mono text-slate-400">
                  Recorded Executive Cohort Participants ({state.executiveEnrollments.length})
                </div>
                {state.executiveEnrollments.map((ex) => (
                  <div
                    key={ex.id}
                    className="text-xs text-slate-200 border-b border-[#141C2B] pb-1.5"
                  >
                    <strong>{ex.leaderName}</strong> — {ex.roleTitle}, {ex.organization} ·{' '}
                    <span className="text-[#38BDF8]">{ex.focusTrack}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Executive Registration Form */}
          <form
            onSubmit={handleExecEnroll}
            className="lg:col-span-5 p-5 rounded-xl bg-[#080C15] border border-[#182235] space-y-3"
          >
            <h4 className="text-sm font-heading font-bold text-white">
              Executive Cohort Enrollment
            </h4>
            <input
              required
              value={leaderName}
              onChange={(e) => setLeaderName(e.target.value)}
              placeholder="Executive Full Name"
              className="w-full px-3 py-2 rounded-lg bg-[#0D111A] border border-[#243047] text-xs text-white"
            />
            <input
              required
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Institution / Ministry / Enterprise"
              className="w-full px-3 py-2 rounded-lg bg-[#0D111A] border border-[#243047] text-xs text-white"
            />
            <input
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="Executive Role / Title"
              className="w-full px-3 py-2 rounded-lg bg-[#0D111A] border border-[#243047] text-xs text-white"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Institutional Email"
              className="w-full px-3 py-2 rounded-lg bg-[#0D111A] border border-[#243047] text-xs text-white"
            />
            <select
              value={focusTrack}
              onChange={(e) => setFocusTrack(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0D111A] border border-[#243047] text-xs text-white"
            >
              {EXECUTIVE_LEADERSHIP_TRACKS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              value={tuitionUsd}
              onChange={(e) => setTuitionUsd(Number(e.target.value))}
              placeholder="Verified Programme Fee ($ USD, 0 if sponsored)"
              className="w-full px-3 py-2 rounded-lg bg-[#0D111A] border border-[#243047] text-xs text-white"
            />

            {execMsg && (
              <div
                className={`p-2.5 rounded-lg border text-xs ${
                  execMsg.type === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/30 border-red-500/40 text-red-300'
                }`}
              >
                {execMsg.text}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#FFD700] hover:brightness-110 text-black font-bold text-xs cursor-pointer"
            >
              Enroll Executive Participant
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
