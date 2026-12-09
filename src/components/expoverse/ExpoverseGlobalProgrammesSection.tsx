import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Globe2,
  Lock,
  Search,
  Send,
  ShieldCheck
} from 'lucide-react';
import {
  GLOBAL_SUMMITS_SECTION_TITLE,
  GLOBAL_SUMMITS_TAGLINE,
  PROGRAMME_INTEREST_LABELS,
  PROGRAMME_STATUS_META
} from '../../data/expoverseGlobalProgrammesCatalog';
import { ExpoverseMediaFrame } from './ExpoverseVisualScene';
import type {
  ExhibitionCity,
  GlobalExhibitionProgramme,
  GlobalProgrammeStatus,
  ProgrammeInterestType
} from '../../types/expoverse';

const INTEREST_OPTIONS: ProgrammeInterestType[] = [
  'notify_registration',
  'exhibitor_application',
  'sponsor_interest',
  'institutional_interest',
  'speaker_demo_proposal',
  'partnership_request',
  'topic_submission'
];

const AMBASSADOR_LANGUAGES = ['English', 'Yoruba', 'Hausa', 'Igbo', 'Swahili', 'French', 'Arabic', 'Chinese'];

export const GlobalProgrammesDirectorySection: React.FC<{
  programmes: GlobalExhibitionProgramme[];
  cities: ExhibitionCity[];
  onOpenProgramme: (slug: string) => void;
  compactPreview?: boolean;
  onViewAllDirectory?: () => void;
}> = ({ programmes, cities, onOpenProgramme, compactPreview = false, onViewAllDirectory }) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const categories = useMemo(
    () => Array.from(new Set(programmes.map((p) => p.category))).sort(),
    [programmes]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programmes.filter((p) => {
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [programmes, search, categoryFilter, statusFilter]);

  const displayed = compactPreview ? filtered.slice(0, 6) : filtered;
  const cityLookup = useMemo(() => new Map(cities.map((c) => [c.id, c])), [cities]);

  return (
    <section className={compactPreview ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8'}>
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1E273B] pb-5">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-mono text-[#FFD700] uppercase tracking-wider">
            {GLOBAL_SUMMITS_SECTION_TITLE}
          </p>
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
            {GLOBAL_SUMMITS_TAGLINE}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {programmes.length} specialized international technology exhibitions and world innovation summits. Every programme links into BAA Exhibition Cities, Academy tracks, and the Global Deal Room—while strictly reserving schedules, venues, speakers, and pricing until official Owner activation.
          </p>
        </div>

        {compactPreview && onViewAllDirectory && (
          <button
            type="button"
            onClick={onViewAllDirectory}
            className="px-4 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs flex items-center gap-1.5 cursor-pointer transition shrink-0"
          >
            <span>Explore All {programmes.length} Exhibition Programmes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Directory Filters */}
      {!compactPreview && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-[#0E131F] p-4 rounded-xl border border-[#1E273B]">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search all 24+ global exhibitions & summits by topic, sector, or title..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter programmes by sector category"
              className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
            >
              <option value="ALL">All Sectors ({categories.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter programmes by lifecycle status"
              className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
            >
              <option value="ALL">All Statuses ({programmes.length})</option>
              {(Object.keys(PROGRAMME_STATUS_META) as GlobalProgrammeStatus[]).map((st) => (
                <option key={st} value={st}>
                  {PROGRAMME_STATUS_META[st].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Grid */}
      {displayed.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#0E131F] border border-[#1E273B] text-center space-y-2">
          <p className="text-sm text-slate-200">No exhibition programmes match the active search or filter criteria.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('ALL');
              setStatusFilter('ALL');
            }}
            className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayed.map((prog) => {
            const stMeta = PROGRAMME_STATUS_META[prog.status] || PROGRAMME_STATUS_META.coming_soon;
            const totalInterest = prog.interestCounts?.total || 0;
            const cityNames = prog.connectedCityIds
              .map((cid) => cityLookup.get(cid)?.name)
              .filter(Boolean)
              .slice(0, 2);

            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => onOpenProgramme(prog.slug)}
                className="group text-left rounded-xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/75 overflow-hidden flex flex-col justify-between transition cursor-pointer"
              >
                <div>
                  <ExpoverseMediaFrame
                    src={prog.bannerUrl || undefined}
                    svgSceneId={prog.svgSceneId}
                    alt={prog.title}
                    className="border-x-0 border-t-0"
                  />

                  <div className="p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-slate-400 tabular-nums">
                        PROGRAMME {String(prog.programmeNumber).padStart(2, '0')}
                      </span>
                      <span className={`px-2 py-0.5 rounded border font-bold ${stMeta.toneClass}`}>
                        {stMeta.badgeText}
                      </span>
                    </div>

                    <div className="text-[11px] font-medium text-[#38BDF8] truncate">{prog.category}</div>

                    <h3 className="text-sm sm:text-base font-heading font-bold text-white group-hover:text-[#FFD700] leading-snug transition">
                      {prog.title}
                    </h3>

                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                      {prog.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-4 pt-3 border-t border-[#1E273B] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 tabular-nums">
                    <span className="truncate">
                      {cityNames.length > 0 ? cityNames.join(' · ') : 'BAA EXPOVERSE'}
                    </span>
                    <span className="shrink-0 font-mono text-slate-300">
                      {totalInterest} Alert{totalInterest === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-[#FFD700]">
                    <span>Inspect Programme &amp; Waitlist</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};

export const GlobalProgrammeLandingView: React.FC<{
  programme: GlobalExhibitionProgramme;
  cities: ExhibitionCity[];
  commsConfigured: boolean;
  onBackToDirectory: () => void;
  onOpenCity: (citySlug: string) => void;
  onNavigateEcosystem: (page: string) => void;
  onInterestSubmitted: () => void;
}> = ({
  programme,
  cities,
  commsConfigured,
  onBackToDirectory,
  onOpenCity,
  onNavigateEcosystem,
  onInterestSubmitted
}) => {
  const stMeta = PROGRAMME_STATUS_META[programme.status] || PROGRAMME_STATUS_META.coming_soon;
  const connectedCities = cities.filter((c) => programme.connectedCityIds.includes(c.id));

  // Waitlist & Interest state
  const [interestType, setInterestType] = useState<ProgrammeInterestType>('notify_registration');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [country, setCountry] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [proposalTitle, setProposalTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    ok: boolean;
    message: string;
    confirmationSent?: boolean;
    referenceId?: string;
  } | null>(null);

  // Dedicated AI Event Ambassador state
  const [ambLang, setAmbLang] = useState('English');
  const [ambQuestion, setAmbQuestion] = useState('');
  const [ambLoading, setAmbLoading] = useState(false);
  const [ambReply, setAmbReply] = useState<{
    reply: string;
    aiProvider: string;
    escalationEmail: string;
  } | null>(null);

  const selectedInterestMeta = PROGRAMME_INTEREST_LABELS[interestType];

  const handleSubmitInterest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitResult(null);
    try {
      const resp = await fetch(`/api/expoverse/programmes/${encodeURIComponent(programme.slug)}/interest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interestType,
          fullName,
          email,
          organization,
          country,
          roleTitle,
          proposalTitle,
          notes
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        setSubmitResult({ ok: false, message: data.error || 'Could not save submission.' });
        return;
      }
      setSubmitResult({
        ok: true,
        message: data.notice || 'Your registration was saved in the database.',
        confirmationSent: data.confirmationSent,
        referenceId: data.submission?.id
      });
      setNotes('');
      setProposalTitle('');
      onInterestSubmitted();
    } catch {
      setSubmitResult({ ok: false, message: 'Network error submitting registration.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAskAmbassador = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ambQuestion.trim()) return;
    setAmbLoading(true);
    try {
      const resp = await fetch(
        `/api/expoverse/programmes/${encodeURIComponent(programme.slug)}/ambassador-chat`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: ambQuestion, language: ambLang })
        }
      );
      const data = await resp.json();
      if (resp.ok) {
        setAmbReply({
          reply: data.reply,
          aiProvider: data.aiProvider,
          escalationEmail: data.escalationEmail
        });
        setAmbQuestion('');
      }
    } finally {
      setAmbLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDirectory}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0E131F] border border-[#243047] hover:border-[#FFD700] text-xs font-semibold text-white cursor-pointer transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#FFD700]" />
          <span>Back to All 24+ Global Exhibitions &amp; Summits</span>
        </button>

        <div className="text-xs font-mono text-slate-400">
          Deep Link: <span className="text-[#38BDF8]">#expoverse-programmes/{programme.slug}</span>
        </div>
      </div>

      {/* Hero Banner & Official Programme Status */}
      <section className="rounded-2xl bg-[#0E131F] border border-[#1E273B] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6 flex flex-col justify-between bg-[#090D16]">
          <ExpoverseMediaFrame
            src={programme.bannerUrl || undefined}
            svgSceneId={programme.svgSceneId}
            alt={programme.title}
            className="border-0 rounded-none h-full min-h-[260px]"
          />
          <div className="px-4 py-2.5 bg-[#07090F] border-t border-[#1E273B] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
            <span>
              Visual Identity:{' '}
              {programme.bannerAssetStatus === 'generated'
                ? 'Generated Bespoke Banner'
                : programme.bannerAssetStatus === 'custom_uploaded'
                ? 'Owner Banner Active'
                : 'Architectural Vector Preview (High-Res Render Queued)'}
            </span>
            <span>Programme #{String(programme.programmeNumber).padStart(2, '0')}</span>
          </div>
        </div>

        <div className="lg:col-span-6 p-6 lg:p-8 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
              <span className={`px-2.5 py-1 rounded border font-bold ${stMeta.toneClass}`}>
                {stMeta.badgeText}
              </span>
              <span className="text-[#38BDF8]">{programme.category}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-white leading-tight">
              {programme.title}
            </h1>

            <p className="text-sm text-slate-200 leading-relaxed">{programme.fullDescription}</p>

            {/* Non-Fabrication Official Notice */}
            <div className="p-3.5 rounded-xl bg-[#07090F] border border-[#FFD700]/35 text-xs text-slate-300 space-y-1">
              <div className="flex items-center gap-1.5 font-mono text-[#FFD700] font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>TRANSPARENCY &amp; NON-FABRICATION NOTICE</span>
              </div>
              <p>{programme.officialNotice}</p>
            </div>
          </div>

          {/* Real Interest Counters from DB */}
          <div className="pt-4 border-t border-[#1E273B] grid grid-cols-3 sm:grid-cols-4 gap-3 text-xs tabular-nums">
            <div>
              <div className="text-slate-400">Notify Alerts</div>
              <div className="text-base font-mono font-bold text-[#FFD700]">
                {programme.interestCounts?.notifyCount || 0}
              </div>
            </div>
            <div>
              <div className="text-slate-400">Exhibitor Apps</div>
              <div className="text-base font-mono font-bold text-[#38BDF8]">
                {programme.interestCounts?.exhibitorCount || 0}
              </div>
            </div>
            <div>
              <div className="text-slate-400">Sponsor / Inst.</div>
              <div className="text-base font-mono font-bold text-emerald-400">
                {(programme.interestCounts?.sponsorCount || 0) + (programme.interestCounts?.institutionalCount || 0)}
              </div>
            </div>
            <div>
              <div className="text-slate-400">Speaker / Topics</div>
              <div className="text-base font-mono font-bold text-white">
                {(programme.interestCounts?.speakerDemoCount || 0) +
                  (programme.interestCounts?.topicCount || 0) +
                  (programme.interestCounts?.partnershipCount || 0)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exhibition Preview Zones & Ecosystem Cross-Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#FFD700] uppercase">Architectural Preview Zones</p>
            <h2 className="text-xl font-heading font-bold text-white">
              Planned Exhibition Pavilions &amp; Technical Theatres
            </h2>
          </div>

          <div className="space-y-3">
            {programme.previewZones.map((zone, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-[#07090F] border border-[#243047] flex items-center justify-center text-xs font-mono font-bold text-[#FFD700] shrink-0">
                  Z{idx + 1}
                </div>
                <div>
                  <h3 className="text-sm font-heading font-bold text-white">{zone.title}</h3>
                  <p className="text-xs text-slate-300 mt-1">{zone.focus}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#38BDF8] uppercase">BAA Ecosystem Cross-Links</p>
            <h2 className="text-xl font-heading font-bold text-white">
              Connected Cities, Academy Labs &amp; Deal Room
            </h2>
          </div>

          <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400 uppercase">Connected Exhibition Cities</div>
              <div className="flex flex-wrap gap-2">
                {connectedCities.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => onOpenCity(city.slug)}
                    className="px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#FFD700] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Globe2 className="w-3.5 h-3.5 text-[#FFD700]" />
                    <span>{city.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#1E273B]">
              <div className="text-xs font-mono text-slate-400 uppercase">BAA Academy &amp; Research Labs</div>
              <div className="flex flex-wrap gap-2">
                {programme.baaAcademyRoutes.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onNavigateEcosystem(item.route)}
                    className="px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-[#38BDF8] flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#1E273B]">
              <div className="text-xs font-mono text-slate-400 uppercase">Global Deal Room Synergy</div>
              <p className="text-xs text-slate-300">{programme.dealRoomFocus}</p>
              <button
                type="button"
                onClick={() => onNavigateEcosystem('deal-room')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFD700] hover:underline cursor-pointer"
              >
                <span>Open BAA Global Deal Room</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Dedicated AI Event Ambassador */}
      <section className="p-6 rounded-2xl bg-[#0E131F] border border-[#1E273B] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-mono text-[#38BDF8] font-bold flex items-center gap-1.5">
              <Bot className="w-4 h-4" />
              <span>DEDICATED AI EVENT AMBASSADOR · CLEARLY IDENTIFIED AI GUIDE</span>
            </div>
            <h2 className="text-lg font-heading font-bold text-white mt-1">
              Ask About {programme.title} Scope, Connected Cities &amp; Application Pathways
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Status Guardrail Enforced ({stMeta.badgeText})
          </span>
        </div>

        <form onSubmit={handleAskAmbassador} className="flex flex-wrap gap-2">
          <select
            value={ambLang}
            onChange={(e) => setAmbLang(e.target.value)}
            aria-label="Select Programme AI Ambassador Language"
            className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
          >
            {AMBASSADOR_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={ambQuestion}
            onChange={(e) => setAmbQuestion(e.target.value)}
            placeholder={`Ask about ${programme.title} zones, how to register early, or connected BAA courses...`}
            className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
          />

          <button
            type="submit"
            disabled={ambLoading}
            className="px-4 py-2 rounded-lg bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-60"
          >
            {ambLoading ? 'Answering...' : 'Ask Event Ambassador'}
          </button>
        </form>

        {ambReply && (
          <div className="p-4 rounded-xl bg-[#07090F] border border-[#243047] space-y-2 text-xs">
            <div className="flex flex-wrap justify-between gap-2 font-mono text-[11px] text-slate-400">
              <span>AI Provider: {ambReply.aiProvider}</span>
              <span>Human Desk: {ambReply.escalationEmail}</span>
            </div>
            <p className="text-slate-200 leading-relaxed">{ambReply.reply}</p>
          </div>
        )}
      </section>

      {/* Waitlist & 7-Category Interest Registration Form */}
      <section className="p-6 lg:p-8 rounded-2xl bg-[#0E131F] border border-[#FFD700]/40 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-mono text-[#FFD700] uppercase">
            Official Pre-Launch &amp; Programme Intake Registry
          </p>
          <h2 className="text-2xl font-heading font-bold text-white">
            Waitlist, Exhibitor, Sponsor, Speaker &amp; Institutional Registration
          </h2>
          <p className="text-xs text-slate-300">
            Select your participation pathway below. All submissions are saved persistently in the BAA EXPOVERSE database and reviewed directly by the Platform Owner.{' '}
            {commsConfigured
              ? 'Outbound confirmation emails are active.'
              : 'Note: External email sending (RESEND_API_KEY) is not configured yet, so submissions are stored in the registry without claiming email dispatch.'}
          </p>
        </div>

        {/* 7 Category Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {INTEREST_OPTIONS.map((type) => {
            const meta = PROGRAMME_INTEREST_LABELS[type];
            const active = interestType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setInterestType(type);
                  setSubmitResult(null);
                }}
                className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                  active
                    ? 'bg-[#FFD700] text-[#07090F] border-[#FFD700]'
                    : 'bg-[#07090F] text-slate-200 border-[#243047] hover:border-[#38BDF8]'
                }`}
              >
                <div className="text-xs font-heading font-bold leading-snug">{meta.title}</div>
                <div className={`text-[11px] mt-1 line-clamp-2 ${active ? 'text-[#07090F]/80' : 'text-slate-400'}`}>
                  {meta.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {submitResult && (
          <div
            className={`p-4 rounded-xl border text-xs space-y-1 ${
              submitResult.ok
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                : 'bg-red-950/60 border-red-500/40 text-red-200'
            }`}
          >
            <div className="font-bold flex items-center gap-1.5">
              {submitResult.ok ? <CheckCircle2 className="w-4 h-4" /> : null}
              <span>{submitResult.message}</span>
            </div>
            {submitResult.referenceId && (
              <div className="font-mono text-[11px] opacity-90">
                Reference ID: {submitResult.referenceId} · Confirmation Email Dispatched:{' '}
                {submitResult.confirmationSent ? 'YES' : 'NO (Stored in DB Registry Only)'}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmitInterest} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Adaora Okafor"
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="delegate@organization.org"
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Nigeria / Global"
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Organization / University / Agency
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Organization or Institution Name"
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Role / Title</label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Founder / Dean / Principal Engineer / Policy Lead"
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
              />
            </div>
          </div>

          {interestType !== 'notify_registration' && (
            <>
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Proposal / Topic / Showcase Title *
                </label>
                <input
                  type="text"
                  required
                  value={proposalTitle}
                  onChange={(e) => setProposalTitle(e.target.value)}
                  placeholder="Title of proposed booth, sponsorship alignment, keynote, or summit track"
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Detailed Summary &amp; Objectives *
                </label>
                <textarea
                  required
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe your product demonstration, institutional alignment, or proposed programme session..."
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
                />
              </div>
            </>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-400">
              No payment is charged for waitlist or pre-launch interest submissions.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Submitting...' : selectedInterestMeta.cta}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Future Commercialization Architecture (Locked Until Owner Activation) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-slate-400 uppercase">
              Programme Commercial Pathways Architecture
            </p>
            <h2 className="text-xl font-heading font-bold text-white">
              Exhibitor Packages, Sponsorships &amp; Featured Placements
            </h2>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0E131F] border border-[#243047] text-xs font-mono">
            <Lock className="w-3.5 h-3.5 text-[#FFD700]" />
            <span className={programme.commercialActivationEnabled ? 'text-emerald-400' : 'text-[#FFD700]'}>
              {programme.commercialActivationEnabled
                ? 'OWNER COMMERCIAL PATHWAYS UNLOCKED (NO UNSET CHECKOUT CHARGES)'
                : 'BILLING LOCKED WHILE COMING SOON'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {programme.commercialOpportunities.map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#38BDF8]">PATHWAY 0{idx + 1}</span>
                <span className={item.activationState === 'ready_upon_owner_pricing' ? 'text-emerald-400' : 'text-amber-400'}>
                  {item.activationState === 'ready_upon_owner_pricing' ? 'OWNER READY' : 'LOCKED'}
                </span>
              </div>
              <h3 className="text-sm font-heading font-bold text-white">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
