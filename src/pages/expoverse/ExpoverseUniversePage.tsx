import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  ExternalLink,
  Globe2,
  Handshake,
  Mail,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Ticket,
  Tv,
  Users
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import {
  DEFAULT_EXHIBITOR_PACKAGES,
  EXHIBITION_CITIES,
  GLOBAL_EVENT_CATEGORIES
} from '../../data/expoverseCatalog';
import { ExpoverseNavBar, type ExpoverseTab } from '../../components/expoverse/ExpoverseNavBar';
import { ExpoverseMediaFrame } from '../../components/expoverse/ExpoverseVisualScene';
import {
  GlobalProgrammeLandingView,
  GlobalProgrammesDirectorySection
} from '../../components/expoverse/ExpoverseGlobalProgrammesSection';
import { ExpoverseExhibitorPortal } from './ExpoverseExhibitorPortal';
import { ExpoverseParticipantHubSection } from '../../components/expoverse/ExpoverseParticipantHubSection';
import type {
  BoothMeetingBooking,
  CityCategoryId,
  EventDeliveryFormat,
  EventRegistration,
  ExhibitionBooth,
  ExhibitionCity,
  ExhibitionEvent,
  ExpoversePublicOverview,
  GlobalExhibitionProgramme,
  VisitorEnquiry
} from '../../types/expoverse';

interface ExpoverseUniversePageProps {
  initialTab?: ExpoverseTab;
  initialCitySlug?: string;
  initialBoothSlug?: string;
  initialProgrammeSlug?: string;
  onNavigateEcosystem: (page: string) => void;
}

const AMBASSADOR_LANGUAGES = [
  'English',
  'Yoruba',
  'Hausa',
  'Igbo',
  'Swahili',
  'French',
  'Arabic',
  'Chinese'
];

const DELIVERY_FORMAT_LABEL: Record<EventDeliveryFormat, string> = {
  live_human: 'Live Human Session',
  prerecorded: 'Prerecorded Showcase',
  ai_guided: 'AI-Guided Demonstration'
};

export const ExpoverseUniversePage: React.FC<ExpoverseUniversePageProps> = ({
  initialTab = 'entrance',
  initialCitySlug,
  initialBoothSlug,
  initialProgrammeSlug,
  onNavigateEcosystem
}) => {
  const { isAdmin } = useEcosystem();
  const [activeTab, setActiveTab] = useState<ExpoverseTab>(initialProgrammeSlug ? 'programme-detail' : initialTab);
  const [overview, setOverview] = useState<ExpoversePublicOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedCity, setSelectedCity] = useState<ExhibitionCity | null>(null);
  const [cityBooths, setCityBooths] = useState<ExhibitionBooth[]>([]);
  const [cityEvents, setCityEvents] = useState<ExhibitionEvent[]>([]);
  const [citySearch, setCitySearch] = useState('');
  const [cityCategoryFilter, setCityCategoryFilter] = useState<string>('ALL');

  const [selectedBooth, setSelectedBooth] = useState<ExhibitionBooth | null>(null);
  const [selectedProgramme, setSelectedProgramme] = useState<GlobalExhibitionProgramme | null>(null);

  // Exhibitor session token kept in browser sessionStorage (cleared on sign-out)
  const [exhibitorToken, setExhibitorTokenState] = useState<string | null>(() => {
    try {
      return window.sessionStorage.getItem('baa_expoverse_exhibitor_token');
    } catch {
      return null;
    }
  });
  const setExhibitorToken = useCallback((token: string | null) => {
    setExhibitorTokenState(token);
    try {
      if (token) {
        window.sessionStorage.setItem('baa_expoverse_exhibitor_token', token);
      } else {
        window.sessionStorage.removeItem('baa_expoverse_exhibitor_token');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Welcome & Booth Ambassador Q&A
  const [ambLang, setAmbLang] = useState('English');
  const [ambQuestion, setAmbQuestion] = useState('');
  const [ambLoading, setAmbLoading] = useState(false);
  const [ambReply, setAmbReply] = useState<{
    reply: string;
    aiProvider: string;
    escalationEmail: string;
  } | null>(null);

  // Story gallery expansion
  const [showAllStories, setShowAllStories] = useState(false);

  // Booth Enquiry & Meeting forms
  const [enqName, setEnqName] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqOrg, setEnqOrg] = useState('');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqNotice, setEnqNotice] = useState<string | null>(null);

  const [mtgName, setMtgName] = useState('');
  const [mtgEmail, setMtgEmail] = useState('');
  const [mtgTimezone, setMtgTimezone] = useState('Africa/Lagos (WAT)');
  const [mtgDate, setMtgDate] = useState('2026-12-20');
  const [mtgSlot, setMtgSlot] = useState('14:00 - 14:30');
  const [mtgTopic, setMtgTopic] = useState('');
  const [mtgNotice, setMtgNotice] = useState<string | null>(null);

  // Mining Intelligence consented educational simulator
  const [miningConsent, setMiningConsent] = useState(false);
  const [miningWatts, setMiningWatts] = useState('65');
  const [miningSimResult, setMiningSimResult] = useState<{
    estimatedTotalFacilityWatts: number;
    note: string;
  } | null>(null);

  // Global Events filter & registration
  const [eventCatFilter, setEventCatFilter] = useState('ALL');
  const [regEventId, setRegEventId] = useState<string | null>(null);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCountry, setRegCountry] = useState('Nigeria');
  const [regNotice, setRegNotice] = useState<string | null>(null);

  // Sponsorship proposal form
  const [sponTierId, setSponTierId] = useState('spon-city-sponsor');
  const [sponOrg, setSponOrg] = useState('');
  const [sponEmail, setSponEmail] = useState('');
  const [sponCityPref, setSponCityPref] = useState('AI Innovation City');
  const [sponNotes, setSponNotes] = useState('');
  const [sponNotice, setSponNotice] = useState<string | null>(null);

  // Visitor pass lookup
  const [visitorEmailQuery, setVisitorEmailQuery] = useState('');
  const [visitorData, setVisitorData] = useState<{
    enquiries: VisitorEnquiry[];
    meetings: BoothMeetingBooking[];
    eventRegistrations: EventRegistration[];
    savedBooths: ExhibitionBooth[];
  } | null>(null);
  const [visitorNotice, setVisitorNotice] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await fetch('/api/expoverse/overview');
      if (resp.ok) {
        const data = (await resp.json()) as ExpoversePublicOverview;
        setOverview(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const openCity = useCallback(async (slug: string) => {
    setCityCategoryFilter('ALL');
    setCitySearch('');
    const resp = await fetch(`/api/expoverse/cities/${encodeURIComponent(slug)}`);
    if (resp.ok) {
      const data = await resp.json();
      setSelectedCity(data.city);
      setCityBooths(data.booths || []);
      setCityEvents(data.events || []);
      setActiveTab('city-detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openBooth = useCallback(
    async (idOrSlug: string) => {
      setAmbReply(null);
      setEnqNotice(null);
      setMtgNotice(null);
      const resp = await fetch(`/api/expoverse/booths/${encodeURIComponent(idOrSlug)}`, {
        headers: exhibitorToken ? { Authorization: `Bearer ${exhibitorToken}` } : undefined
      });
      if (resp.ok) {
        const data = await resp.json();
        setSelectedBooth(data.booth);
        const matchCity = overview?.cities.find((c) => c.id === data.booth.cityId) || null;
        if (matchCity) setSelectedCity(matchCity);
        setActiveTab('booth-detail');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [exhibitorToken, overview?.cities]
  );

  const openProgramme = useCallback(async (slug: string, syncHash = true) => {
    const resp = await fetch(`/api/expoverse/programmes/${encodeURIComponent(slug)}`);
    if (resp.ok) {
      const data = await resp.json();
      setSelectedProgramme(data.programme);
      setActiveTab('programme-detail');
      if (syncHash) {
        window.location.hash = `expoverse-programmes/${slug}`;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openProgrammeRef = useRef(openProgramme);
  const openCityRef = useRef(openCity);
  const openBoothRef = useRef(openBooth);
  openProgrammeRef.current = openProgramme;
  openCityRef.current = openCity;
  openBoothRef.current = openBooth;

  useEffect(() => {
    if (initialProgrammeSlug) {
      openProgrammeRef.current(initialProgrammeSlug, false);
    } else if (initialCitySlug) {
      openCityRef.current(initialCitySlug);
    } else if (initialBoothSlug) {
      openBoothRef.current(initialBoothSlug);
    } else {
      setActiveTab(initialTab);
    }
  }, [initialProgrammeSlug, initialCitySlug, initialBoothSlug, initialTab]);

  const handleAskAmbassador = async (e: React.FormEvent, boothId?: string) => {
    e.preventDefault();
    if (!ambQuestion.trim()) return;
    setAmbLoading(true);
    try {
      const endpoint = boothId
        ? `/api/expoverse/booths/${encodeURIComponent(boothId)}/ambassador-chat`
        : '/api/expoverse/ambassador-welcome';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: ambQuestion, language: ambLang })
      });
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

  const handleSubmitEnquiry = async (e: React.FormEvent, escalateToHuman = false) => {
    e.preventDefault();
    if (!selectedBooth) return;
    setEnqNotice(null);
    const resp = await fetch('/api/expoverse/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        boothId: selectedBooth.id,
        visitorName: enqName,
        visitorEmail: enqEmail,
        visitorOrg: enqOrg,
        message: enqMessage,
        escalateToHuman
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setEnqNotice(data.error || 'Could not send enquiry.');
      return;
    }
    setEnqNotice(
      escalateToHuman
        ? 'Escalated directly to the exhibitor human team.'
        : 'Enquiry delivered to the exhibitor booth inbox.'
    );
    setEnqMessage('');
  };

  const handleSubmitMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooth) return;
    setMtgNotice(null);
    const resp = await fetch('/api/expoverse/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        boothId: selectedBooth.id,
        visitorName: mtgName,
        visitorEmail: mtgEmail,
        visitorTimezone: mtgTimezone,
        preferredDate: mtgDate,
        preferredSlot: mtgSlot,
        topic: mtgTopic
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setMtgNotice(data.error || 'Could not schedule meeting.');
      return;
    }
    setMtgNotice('Meeting request submitted. Track status anytime in Visitor Pass.');
    setMtgTopic('');
  };

  const handleRunMiningSim = async () => {
    const resp = await fetch('/api/expoverse/visitor/mining-sim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        explicitConsent: miningConsent,
        deviceClass: 'workstation',
        powerWatt: Number(miningWatts) || 65
      })
    });
    const data = await resp.json();
    if (resp.ok) {
      setMiningSimResult({
        estimatedTotalFacilityWatts: data.estimatedTotalFacilityWatts,
        note: data.note
      });
    }
  };

  const handleRegisterEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEventId) return;
    setRegNotice(null);
    const resp = await fetch(`/api/expoverse/events/${encodeURIComponent(regEventId)}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attendeeName: regName,
        attendeeEmail: regEmail,
        attendeeCountry: regCountry
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setRegNotice(data.error || 'Registration failed.');
      return;
    }
    setRegNotice(`Confirmed seat for "${data.registration.eventTitle}".`);
    setRegEventId(null);
    await fetchOverview();
  };

  const handleSubmitSponsorProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSponNotice(null);
    const resp = await fetch('/api/expoverse/sponsorships/propose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tierId: sponTierId,
        organizationName: sponOrg,
        contactEmail: sponEmail,
        cityPreference: sponCityPref,
        notes: sponNotes
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      setSponNotice(data.error || 'Unable to submit proposal.');
      return;
    }
    setSponNotice(data.notice || 'Sponsorship inquiry submitted for Platform Owner approval.');
    setSponNotes('');
  };

  const handleVisitorLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setVisitorNotice(null);
    const resp = await fetch(`/api/expoverse/visitor/lookup?email=${encodeURIComponent(visitorEmailQuery.trim())}`);
    const data = await resp.json();
    if (!resp.ok) {
      setVisitorNotice(data.error || 'Lookup failed.');
      return;
    }
    setVisitorData({
      enquiries: data.enquiries || [],
      meetings: data.meetings || [],
      eventRegistrations: data.eventRegistrations || [],
      savedBooths: data.savedBooths || []
    });
  };

  const handleSaveBoothPrompt = async (boothId: string) => {
    const email = enqEmail.trim() || mtgEmail.trim() || visitorEmailQuery.trim();
    if (!email || !email.includes('@')) {
      setEnqNotice('Enter your email in the enquiry or meeting field first to save this booth to your Visitor Pass.');
      return;
    }
    await fetch(`/api/expoverse/booths/${encodeURIComponent(boothId)}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorEmail: email })
    });
    setEnqNotice('Booth saved to your Visitor Pass.');
  };

  const filteredCityBooths = useMemo(() => {
    return cityBooths.filter((b) => {
      const matchCat = cityCategoryFilter === 'ALL' || b.category === cityCategoryFilter;
      const q = citySearch.trim().toLowerCase();
      const matchQ =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [cityBooths, cityCategoryFilter, citySearch]);

  const filteredEvents = useMemo(() => {
    const all = overview?.events || [];
    if (eventCatFilter === 'ALL') return all;
    return all.filter((ev) => ev.categoryName === eventCatFilter);
  }, [overview?.events, eventCatFilter]);

  const selectExpoverseTab = useCallback((t: ExpoverseTab) => {
    setActiveTab(t);
    if (t === 'programmes') {
      window.location.hash = 'expoverse-programmes';
    } else if (t === 'exhibitor') {
      window.location.hash = 'expoverse-exhibitor';
    } else if (t === 'cities') {
      window.location.hash = 'expoverse-cities';
    } else if (t === 'events') {
      window.location.hash = 'expoverse-events';
    } else if (t === 'sponsors') {
      window.location.hash = 'expoverse-sponsors';
    } else if (t === 'entrance') {
      window.location.hash = 'expoverse';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (loading && !overview && activeTab !== 'exhibitor') {
    return (
      <div className="min-h-[70vh] bg-[#07090F] flex items-center justify-center">
        <div className="text-xs font-mono uppercase tracking-widest text-slate-400">
          Loading BAA EXPOVERSE Universe...
        </div>
      </div>
    );
  }

  const cities = overview?.cities || EXHIBITION_CITIES;
  const stories = overview?.visualStories || [];
  const visibleStories = showAllStories ? stories : stories.slice(0, 6);

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100">
      <ExpoverseNavBar
        activeTab={activeTab}
        onSelectTab={selectExpoverseTab}
        isAdmin={isAdmin}
        onOpenOwnerCommand={() => onNavigateEcosystem('expoverse-owner')}
        onBackHome={() => onNavigateEcosystem('home')}
        selectedCityName={selectedCity?.name}
        selectedProgrammeTitle={selectedProgramme?.title}
      />

      {/* ================================================================= */}
      {/* TAB: UNIVERSE ENTRANCE                                            */}
      {/* ================================================================= */}
      {activeTab === 'entrance' && overview && (
        <div className="space-y-16 pb-16">
          {/* HERO SECTION */}
          <section className="border-b border-[#1A2233] bg-[#0A0D15]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div className="text-xs font-mono uppercase tracking-wider text-[#FFD700]">
                  BAA EXPOVERSE · 12 Cities &amp; {overview.stats.programmesCount} Global Summits
                </div>

                <h1
                  className="font-heading font-bold text-white tracking-tight leading-tight"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                >
                  Where Education, AI Agents, Web3 &amp; Global Builders Meet
                </h1>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  Explore permanent technology exhibition cities, browse 24 international exhibition &amp; world innovation summit programmes, build virtual booths with BOOTH FORGE, and connect across Billionaires AI Academy &amp; Africa Blockchain University.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('programmes')}
                    className="px-6 py-3 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-sm flex items-center gap-2 cursor-pointer transition"
                  >
                    <span>Explore {overview.stats.programmesCount} Global Summits</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('cities')}
                    className="px-5 py-3 rounded-xl bg-[#0E131F] border border-[#243047] hover:border-[#38BDF8] text-white font-semibold text-sm cursor-pointer transition"
                  >
                    12 Exhibition Cities
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('exhibitor')}
                    className="px-5 py-3 rounded-xl bg-[#0E131F] border border-[#243047] hover:border-[#FFD700] text-slate-200 font-semibold text-sm cursor-pointer transition"
                  >
                    Become an Exhibitor
                  </button>
                </div>

                {/* Live DB-backed summary strip (zero fabricated metrics) */}
                <div className="pt-4 border-t border-[#1A2233] grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
                  <div>
                    <div className="text-slate-400">Global Summits</div>
                    <div className="text-lg font-mono font-bold text-[#FFD700] tabular-nums">
                      {overview.stats.programmesCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Permanent Cities</div>
                    <div className="text-lg font-mono font-bold text-white tabular-nums">
                      {overview.stats.citiesCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Published Booths</div>
                    <div className="text-lg font-mono font-bold text-[#38BDF8] tabular-nums">
                      {overview.stats.publishedBoothsCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Scheduled Events</div>
                    <div className="text-lg font-mono font-bold text-white tabular-nums">
                      {overview.stats.upcomingEventsCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Active AI Legions</div>
                    <div className="text-lg font-mono font-bold text-emerald-400 tabular-nums">
                      {overview.stats.activeLegionsCount} / {overview.stats.legionsCount}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <ExpoverseMediaFrame
                  src="/assets/expoverse/expoverse_global_universe.jpg"
                  svgSceneId="ai-nexus"
                  alt="BAA EXPOVERSE architectural aerial campus showing twelve connected exhibition halls"
                  className="rounded-xl"
                />
                <div className="text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <span>Story 01 · Global Universe Campus Entrance</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('events')}
                    className="text-[#38BDF8] font-semibold hover:underline cursor-pointer"
                  >
                    View Scheduled Global Events →
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* AI WELCOME AMBASSADOR & POLYGLOT CONCIERGE */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-xl bg-[#0E131F] border border-[#1E273B] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <ExpoverseMediaFrame
                  src="/assets/expoverse/expoverse_grand_entrance.jpg"
                  svgSceneId="polyglot-stage"
                  alt="Grand Exhibition Entrance Atrium and International Ambassadors"
                  className="h-full border-0 rounded-none"
                />
              </div>

              <div className="lg:col-span-7 p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-[#38BDF8] font-bold">
                      AI WELCOME AMBASSADOR · POLYGLOT EDITION
                    </span>
                    <span className="text-slate-400">Clearly Identified AI Navigation Guide</span>
                  </div>
                  <h2 className="text-xl font-heading font-bold text-white">
                    Ask About Any City, Certification, Booth Package, or Global Event
                  </h2>
                  <p className="text-xs text-slate-300">
                    Powered by AVATAR AMBASSADOR and POLYGLOT across 8 exhibition languages, with direct escalation to human coordinators.
                  </p>
                </div>

                <form onSubmit={(e) => handleAskAmbassador(e)} className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={ambLang}
                      onChange={(e) => setAmbLang(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                      aria-label="Select Ambassador Language"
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
                      placeholder="Ask: Which city hosts data centers or certifications?"
                      className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white focus:border-[#FFD700] focus:outline-none"
                    />

                    <button
                      type="submit"
                      disabled={ambLoading}
                      className="px-4 py-2 rounded-lg bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-60"
                    >
                      {ambLoading ? 'Answering...' : 'Ask AI Guide'}
                    </button>
                  </div>
                </form>

                {ambReply && (
                  <div className="p-3.5 rounded-lg bg-[#07090F] border border-[#243047] space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Provider: {ambReply.aiProvider}</span>
                      <span>Human Escalation: {ambReply.escalationEmail}</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed">{ambReply.reply}</p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* BAA GLOBAL EXHIBITIONS & WORLD INNOVATION SUMMITS (24 PROGRAMMES PREVIEW) */}
          {(overview.globalProgrammes || []).length > 0 && (
            <GlobalProgrammesDirectorySection
              programmes={overview.globalProgrammes}
              cities={cities}
              onOpenProgramme={(slug) => openProgramme(slug)}
              compactPreview={true}
              onViewAllDirectory={() => {
                setActiveTab('programmes');
                window.location.hash = 'expoverse-programmes';
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* 12 PERMANENT EXHIBITION CITIES GATEWAY GRID */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#FFD700] uppercase">Permanent Virtual Gateways</p>
                <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                  The 12 Exhibition Cities of BAA EXPOVERSE
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('cities')}
                className="text-xs font-semibold text-[#38BDF8] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Open Full City Directory</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {cities.map((city) => {
                const countInCity = overview.booths.filter((b) => b.cityId === city.id).length;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => openCity(city.slug)}
                    className="group text-left rounded-xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/70 overflow-hidden flex flex-col justify-between transition cursor-pointer"
                  >
                    <div>
                      <ExpoverseMediaFrame
                        src={city.featuredVisualUrl}
                        svgSceneId={city.svgSceneId}
                        alt={city.name}
                        className="border-x-0 border-t-0"
                      />
                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                          <span>CITY {String(city.orderIndex).padStart(2, '0')}</span>
                          <span className="text-[#38BDF8]">{countInCity} Published Booth(s)</span>
                        </div>
                        <h3 className="text-base font-heading font-bold text-white group-hover:text-[#FFD700] transition">
                          {city.name}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                          {city.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 pb-4 text-xs font-semibold text-[#FFD700] flex items-center justify-between">
                      <span>Enter City Pavilion</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* FEATURED BOOTHS */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#38BDF8] uppercase">Official Anchor Pavilions &amp; Exhibitors</p>
                <h2 className="text-2xl font-heading font-bold text-white">Featured Exhibition Booths</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('exhibitor')}
                className="px-4 py-2 rounded-lg bg-[#0E131F] border border-[#243047] hover:border-[#FFD700] text-xs font-semibold text-white cursor-pointer"
              >
                Launch Your Booth with BOOTH FORGE
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {overview.booths.slice(0, 6).map((booth) => (
                <button
                  key={booth.id}
                  type="button"
                  onClick={() => openBooth(booth.slug)}
                  className="text-left rounded-xl bg-[#0E131F] border border-[#1E273B] hover:border-[#38BDF8]/70 overflow-hidden flex flex-col justify-between transition cursor-pointer"
                >
                  <div>
                    <ExpoverseMediaFrame
                      src={booth.bannerUrl}
                      alt={booth.name}
                      className="border-x-0 border-t-0"
                    />
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#FFD700]">
                          {booth.isBaaOfficial ? 'OFFICIAL BAA PAVILION' : 'VERIFIED EXHIBITOR'}
                        </span>
                        <span className="text-slate-400">{booth.country}</span>
                      </div>
                      <h3 className="text-base font-heading font-bold text-white leading-snug">
                        {booth.name}
                      </h3>
                      <p className="text-xs text-slate-300 line-clamp-2">{booth.tagline}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-4 text-xs font-semibold text-[#38BDF8] flex items-center justify-between">
                    <span>Enter Booth &amp; Meet AI Guide</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 18 EXPOVERSE VISUAL STORIES SHOWCASE */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#FFD700] uppercase">Visual Universe Library</p>
                <h2 className="text-2xl font-heading font-bold text-white">
                  18 Architectural &amp; Technological Exhibition Scenes
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAllStories(!showAllStories)}
                className="px-4 py-2 rounded-lg bg-[#0E131F] border border-[#243047] text-xs font-semibold text-white cursor-pointer"
              >
                {showAllStories ? 'Show Core 6 Scenes' : `View All ${stories.length} Scenes`}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleStories.map((story) => (
                <div
                  key={story.id}
                  className="rounded-xl bg-[#0E131F] border border-[#1E273B] overflow-hidden flex flex-col justify-between"
                >
                  <ExpoverseMediaFrame
                    src={story.imageUrl}
                    svgSceneId={story.svgSceneId}
                    alt={story.altText}
                    className="border-x-0 border-t-0"
                  />
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>STORY {String(story.storyNumber).padStart(2, '0')}</span>
                      <span>
                        {story.visualType === 'generated_photo'
                          ? 'Generated Showcase'
                          : story.visualType === 'baa_archive_photo'
                          ? 'BAA Scene Archive'
                          : 'Architectural Blueprint'}
                      </span>
                    </div>
                    <h3 className="text-sm font-heading font-bold text-white">{story.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{story.caption}</p>
                    {story.cityId && (
                      <button
                        type="button"
                        onClick={() => openCity(story.cityId!)}
                        className="text-xs font-semibold text-[#38BDF8] hover:underline pt-1 cursor-pointer"
                      >
                        Visit Connected City →
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 15 AUTONOMOUS EXHIBITION AI LEGIONS OVERVIEW */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-mono text-emerald-400 uppercase">Operational Intelligence &amp; Safeguards</p>
              <h2 className="text-2xl font-heading font-bold text-white">
                15 Autonomous Exhibition AI Legions
              </h2>
              <p className="text-xs text-slate-400 max-w-2xl">
                Every outreach, booth publish, sponsorship commitment, and financial metric operates under enforced human-oversight and anti-fabrication guardrails controlled from the private Owner Command Centre.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {overview.legions.map((legion) => (
                <div
                  key={legion.id}
                  className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#FFD700] font-bold">{legion.codeName}</span>
                      <span className={legion.paused ? 'text-amber-400' : 'text-emerald-400'}>
                        {legion.paused ? 'PAUSED BY OWNER' : 'OPERATIONAL'}
                      </span>
                    </div>
                    <h3 className="text-sm font-heading font-bold text-white">{legion.title}</h3>
                    <p className="text-xs text-slate-300 leading-snug">{legion.mandate}</p>
                  </div>
                  <div className="pt-2 border-t border-[#1E273B] text-[11px] text-slate-400">
                    Guardrail: {legion.safeguardRule}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB: ALL 12 EXHIBITION CITIES DIRECTORY                           */}
      {/* ================================================================= */}
      {activeTab === 'cities' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-heading font-bold text-white">
              All 12 Permanent Technology Exhibition Cities
            </h1>
            <p className="text-sm text-slate-300">
              Select any exhibition city to inspect verified exhibitors, product demonstrations, scheduled events, and connected BAA ecosystem labs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cities.map((city) => (
              <div
                key={city.id}
                className="rounded-xl bg-[#0E131F] border border-[#1E273B] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <ExpoverseMediaFrame
                    src={city.featuredVisualUrl}
                    svgSceneId={city.svgSceneId}
                    alt={city.name}
                    className="border-x-0 border-t-0"
                  />
                  <div className="p-5 space-y-2.5">
                    <div className="text-xs font-mono text-[#FFD700]">
                      CITY {String(city.orderIndex).padStart(2, '0')} · {city.categories.join(' · ')}
                    </div>
                    <h2 className="text-lg font-heading font-bold text-white">{city.name}</h2>
                    <p className="text-xs text-slate-300 leading-relaxed">{city.description}</p>
                  </div>
                </div>
                <div className="p-5 pt-0 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openCity(city.slug)}
                    className="flex-1 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                  >
                    Enter Exhibition City
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateEcosystem(city.baaIntegrationRoute)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-[#38BDF8] font-semibold cursor-pointer"
                  >
                    {city.baaIntegrationLabel}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB: 24+ GLOBAL EXHIBITION & WORLD INNOVATION SUMMIT PROGRAMMES   */}
      {/* ================================================================= */}
      {activeTab === 'programmes' && overview && (
        <GlobalProgrammesDirectorySection
          programmes={overview.globalProgrammes || []}
          cities={cities}
          onOpenProgramme={(slug) => openProgramme(slug)}
          compactPreview={false}
        />
      )}

      {/* ================================================================= */}
      {/* TAB: DEDICATED PROGRAMME LANDING VIEW                             */}
      {/* ================================================================= */}
      {activeTab === 'programme-detail' && selectedProgramme && (
        <GlobalProgrammeLandingView
          programme={selectedProgramme}
          cities={cities}
          commsConfigured={Boolean(overview?.commsConfigured)}
          onBackToDirectory={() => {
            setActiveTab('programmes');
            window.location.hash = 'expoverse-programmes';
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCity={(citySlug) => openCity(citySlug)}
          onNavigateEcosystem={onNavigateEcosystem}
          onInterestSubmitted={() => {
            openProgramme(selectedProgramme.slug, false);
            fetchOverview();
          }}
        />
      )}

      {/* ================================================================= */}
      {/* TAB: CITY DETAIL VIEW                                             */}
      {/* ================================================================= */}
      {activeTab === 'city-detail' && selectedCity && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          {/* City Gateway Banner */}
          <div className="rounded-xl bg-[#0E131F] border border-[#1E273B] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <ExpoverseMediaFrame
                src={selectedCity.featuredVisualUrl}
                svgSceneId={selectedCity.svgSceneId}
                alt={selectedCity.name}
                className="h-full border-0 rounded-none"
              />
            </div>
            <div className="lg:col-span-6 p-6 lg:p-8 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="text-xs font-mono text-[#FFD700]">
                  CITY {String(selectedCity.orderIndex).padStart(2, '0')} · PERMANENT EXHIBITION PAVILION
                </div>
                <h1 className="text-2xl sm:text-3xl font-heading font-bold text-white">
                  {selectedCity.name}
                </h1>
                <p className="text-sm text-[#38BDF8] font-medium">{selectedCity.gatewayHeadline}</p>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {selectedCity.description}
                </p>

                <div className="pt-2 space-y-1.5">
                  <div className="text-xs font-mono text-slate-400 uppercase">AI-Guided City Tour Highlights</div>
                  {selectedCity.tourHighlights.map((hl, i) => (
                    <div key={i} className="text-xs text-slate-200 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t border-[#1E273B]">
                <button
                  type="button"
                  onClick={() => onNavigateEcosystem(selectedCity.baaIntegrationRoute)}
                  className="px-4 py-2.5 rounded-lg bg-[#38BDF8] text-[#07090F] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{selectedCity.baaIntegrationLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('exhibitor')}
                  className="px-4 py-2.5 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Exhibit in {selectedCity.name}
                </button>
              </div>
            </div>
          </div>

          {/* Mining & Compute City Consented Educational Calculator */}
          {selectedCity.id === 'mining-autonomous-compute' && (
            <div className="p-6 rounded-xl bg-[#0E131F] border border-emerald-500/40 space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-mono text-emerald-400 font-bold">
                  MINING INTELLIGENCE · STRICT CONSENT EDUCATION LAB
                </div>
                <h2 className="text-lg font-heading font-bold text-white">
                  Clean Compute Power &amp; PUE Calculator (Zero Background Device Mining)
                </h2>
                <p className="text-xs text-slate-300">
                  Simulate UADC hydro-cooled facility efficiency (1.08 PUE). This calculator performs math only and never executes browser mining scripts on your device.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={miningConsent}
                    onChange={(e) => setMiningConsent(e.target.checked)}
                    className="rounded border-slate-600"
                  />
                  <span>I give explicit consent to run the educational PUE simulation calculation.</span>
                </label>

                <input
                  type="number"
                  value={miningWatts}
                  onChange={(e) => setMiningWatts(e.target.value)}
                  className="w-28 px-3 py-1.5 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white font-mono"
                  aria-label="Compute node wattage"
                />

                <button
                  type="button"
                  disabled={!miningConsent}
                  onClick={handleRunMiningSim}
                  className="px-4 py-2 rounded-lg bg-emerald-500 text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-40"
                >
                  Calculate Facility Load
                </button>
              </div>

              {miningSimResult && (
                <div className="p-3 rounded-lg bg-[#07090F] border border-[#1E273B] text-xs text-emerald-200">
                  Estimated Total Hydro Facility Power: <strong>{miningSimResult.estimatedTotalFacilityWatts} W</strong> — {miningSimResult.note}
                </div>
              )}
            </div>
          )}

          {/* City Search & Category Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder={`Search exhibitors & booths in ${selectedCity.name}...`}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0E131F] border border-[#1E273B] text-xs text-white focus:border-[#FFD700] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCityCategoryFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  cityCategoryFilter === 'ALL'
                    ? 'bg-[#FFD700] text-[#07090F]'
                    : 'bg-[#0E131F] text-slate-300 border border-[#1E273B]'
                }`}
              >
                All Booths
              </button>
              {selectedCity.categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCityCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    cityCategoryFilter === cat
                      ? 'bg-[#38BDF8] text-[#07090F]'
                      : 'bg-[#0E131F] text-slate-300 border border-[#1E273B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* City Booths Grid */}
          <div className="space-y-4">
            <h2 className="text-xl font-heading font-bold text-white">
              Exhibitors &amp; Booths ({filteredCityBooths.length})
            </h2>

            {filteredCityBooths.length === 0 ? (
              <div className="p-8 rounded-xl bg-[#0E131F] border border-[#1E273B] text-center space-y-3">
                <Building2 className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-sm text-slate-200">
                  No additional external booths published under this filter yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('exhibitor')}
                  className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Create the Next Verified Booth in {selectedCity.name}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCityBooths.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => openBooth(b.slug)}
                    className="text-left rounded-xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/70 overflow-hidden flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <ExpoverseMediaFrame src={b.bannerUrl} alt={b.name} className="border-x-0 border-t-0" />
                      <div className="p-5 space-y-2">
                        <div className="text-[11px] font-mono text-[#FFD700]">
                          {b.isBaaOfficial ? 'OFFICIAL BAA PAVILION' : 'VERIFIED EXHIBITOR'} · {b.country}
                        </div>
                        <h3 className="text-base font-heading font-bold text-white">{b.name}</h3>
                        <p className="text-xs text-slate-300 line-clamp-2">{b.description}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-4 text-xs font-semibold text-[#38BDF8] flex items-center justify-between">
                      <span>Visit Virtual Booth</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* City Upcoming Events */}
          {cityEvents.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-heading font-bold text-white">Scheduled City Sessions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cityEvents.map((ev) => (
                  <div key={ev.id} className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#38BDF8] font-bold">{DELIVERY_FORMAT_LABEL[ev.deliveryFormat]}</span>
                      <span className="text-slate-400">{ev.timezone}</span>
                    </div>
                    <h3 className="text-base font-heading font-bold text-white">{ev.title}</h3>
                    <p className="text-xs text-slate-300">{ev.description}</p>
                    <div className="flex items-center justify-between pt-2 text-xs">
                      <span className="text-slate-400 tabular-nums">
                        Registered: {ev.registeredCount} / {ev.capacity}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setRegEventId(ev.id);
                          setActiveTab('events');
                        }}
                        className="text-[#FFD700] font-bold hover:underline cursor-pointer"
                      >
                        Register →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* Global Exhibition & Summit Programmes Linked to This City */}
          {(overview?.globalProgrammes || []).some((p) => p.connectedCityIds.includes(selectedCity.id)) && (
            <div className="space-y-4 pt-2 border-t border-[#1E273B]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-[#FFD700] uppercase">Global Summits Cross-Link</p>
                  <h2 className="text-xl font-heading font-bold text-white">
                    Global Exhibition Programmes Connected to {selectedCity.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('programmes')}
                  className="text-xs font-semibold text-[#38BDF8] hover:underline cursor-pointer"
                >
                  View All {overview?.globalProgrammes?.length || 24} Programmes →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(overview?.globalProgrammes || [])
                  .filter((p) => p.connectedCityIds.includes(selectedCity.id))
                  .map((prog) => (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => openProgramme(prog.slug)}
                      className="text-left p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700] space-y-2 cursor-pointer transition"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-400">PROGRAMME {String(prog.programmeNumber).padStart(2, '0')}</span>
                        <span className="text-[#FFD700] font-bold">{prog.status.replace(/_/g, ' ').toUpperCase()}</span>
                      </div>
                      <h3 className="text-sm font-heading font-bold text-white">{prog.title}</h3>
                      <p className="text-xs text-slate-300 line-clamp-2">{prog.shortDescription}</p>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB: VIRTUAL BOOTH DETAIL VIEW                                    */}
      {/* ================================================================= */}
      {activeTab === 'booth-detail' && selectedBooth && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          {/* Booth Hero */}
          <div className="rounded-xl bg-[#0E131F] border border-[#1E273B] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <ExpoverseMediaFrame
                src={selectedBooth.bannerUrl}
                alt={selectedBooth.name}
                className="h-full border-0 rounded-none"
              />
            </div>

            <div className="lg:col-span-6 p-6 lg:p-8 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="text-[#FFD700] font-bold">
                    {selectedBooth.isBaaOfficial ? 'OFFICIAL BAA PAVILION' : 'VERIFIED BOOTH'}
                  </span>
                  <span>·</span>
                  <span className="text-slate-300">{selectedBooth.category}</span>
                  <span>·</span>
                  <span className="text-slate-400">{selectedBooth.country}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-heading font-bold text-white">
                  {selectedBooth.name}
                </h1>
                <p className="text-sm text-[#38BDF8] font-medium">{selectedBooth.tagline}</p>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {selectedBooth.description}
                </p>

                <div className="text-xs text-slate-400 tabular-nums">
                  Exhibitor: <span className="text-white font-semibold">{selectedBooth.exhibitorName}</span> · Views:{' '}
                  {selectedBooth.viewCount} · Enquiries: {selectedBooth.enquiryCount}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t border-[#1E273B]">
                {selectedBooth.baaModuleRoute && (
                  <button
                    type="button"
                    onClick={() => onNavigateEcosystem(selectedBooth.baaModuleRoute!)}
                    className="px-4 py-2.5 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Open Connected BAA Platform Module</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleSaveBoothPrompt(selectedBooth.id)}
                  className="px-4 py-2.5 rounded-lg bg-[#07090F] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-white cursor-pointer"
                >
                  Save Booth to Visitor Pass
                </button>
              </div>
            </div>
          </div>

          {/* Products & Demos Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="space-y-4">
              <h2 className="text-lg font-heading font-bold text-white">
                Products, Courses &amp; Technologies ({(selectedBooth.products || []).length})
              </h2>
              {(selectedBooth.products || []).length === 0 ? (
                <p className="text-xs text-slate-400 p-4 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                  No product cards listed yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {(selectedBooth.products || []).map((prod) => (
                    <div key={prod.id} className="p-4 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#38BDF8]">{prod.category}</span>
                        <span className="text-[#FFD700] font-bold">{prod.priceLabel}</span>
                      </div>
                      <h3 className="text-base font-heading font-bold text-white">{prod.title}</h3>
                      <p className="text-xs text-slate-300">{prod.summary}</p>
                      {prod.externalOrBaaRoute && (
                        <button
                          type="button"
                          onClick={() => onNavigateEcosystem(prod.externalOrBaaRoute)}
                          className="text-xs font-bold text-[#FFD700] hover:underline cursor-pointer"
                        >
                          {prod.ctaLabel} →
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-lg font-heading font-bold text-white">
                Demonstrations &amp; Briefings ({(selectedBooth.media || []).length})
              </h2>
              {(selectedBooth.media || []).length === 0 ? (
                <ExpoverseMediaFrame
                  src={selectedBooth.demoVideoUrl || '/assets/expoverse/expoverse_autonomous_booth.jpg'}
                  alt={selectedBooth.name}
                  className="rounded-xl"
                />
              ) : (
                <div className="space-y-3">
                  {(selectedBooth.media || []).map((med) => (
                    <div key={med.id} className="rounded-xl bg-[#0E131F] border border-[#1E273B] overflow-hidden">
                      <ExpoverseMediaFrame src={med.assetUrl} alt={med.title} className="border-0" />
                      <div className="p-4 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-bold text-white">{med.title}</div>
                          <div className="text-slate-400">
                            {DELIVERY_FORMAT_LABEL[med.deliveryFormat]} · {med.durationLabel}
                          </div>
                        </div>
                        <span className="font-mono text-[#38BDF8] uppercase">{med.mediaType.replace('_', ' ')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Interactive AI Booth Ambassador Q&A */}
          {selectedBooth.ambassador.enabled && (
            <section className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-[#38BDF8] font-bold">
                    {selectedBooth.ambassador.disclosureText}
                  </div>
                  <h2 className="text-lg font-heading font-bold text-white">
                    {selectedBooth.ambassador.ambassadorName}
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">{selectedBooth.ambassador.greeting}</p>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Languages: {selectedBooth.ambassador.languages.join(' · ')}
                </span>
              </div>

              <form onSubmit={(e) => handleAskAmbassador(e, selectedBooth.id)} className="flex flex-wrap gap-2">
                <select
                  value={ambLang}
                  onChange={(e) => setAmbLang(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                >
                  {AMBASSADOR_LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={ambQuestion}
                  onChange={(e) => setAmbQuestion(e.target.value)}
                  placeholder={`Ask ${selectedBooth.ambassador.ambassadorName} a question...`}
                  className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <button
                  type="submit"
                  disabled={ambLoading}
                  className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  {ambLoading ? 'Answering...' : 'Ask AI Ambassador'}
                </button>
              </form>

              {ambReply && (
                <div className="p-4 rounded-lg bg-[#07090F] border border-[#243047] space-y-2 text-xs">
                  <div className="flex justify-between font-mono text-[11px] text-slate-400">
                    <span>AI Response ({ambReply.aiProvider})</span>
                    <span>Escalation Desk: {ambReply.escalationEmail}</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{ambReply.reply}</p>
                </div>
              )}
            </section>
          )}

          {/* Direct Enquiry & 1-on-1 Meeting Scheduler */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
              <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#FFD700]" />
                <span>Send Enquiry or Escalate to Human Team</span>
              </h2>
              {enqNotice && (
                <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200">
                  {enqNotice}
                </div>
              )}
              <form onSubmit={(e) => handleSubmitEnquiry(e, false)} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name *"
                    value={enqName}
                    onChange={(e) => setEnqName(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Your Email *"
                    value={enqEmail}
                    onChange={(e) => setEnqEmail(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Organization (optional)"
                  value={enqOrg}
                  onChange={(e) => setEnqOrg(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Message or technical question *"
                  value={enqMessage}
                  onChange={(e) => setEnqMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                  >
                    Submit Booth Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleSubmitEnquiry(e, true)}
                    className="px-4 py-2 rounded-lg bg-[#07090F] border border-[#38BDF8] text-[#38BDF8] font-bold text-xs cursor-pointer"
                  >
                    Escalate to Human Representative
                  </button>
                </div>
              </form>
            </section>

            <section className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
              <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#38BDF8]" />
                <span>Book 1-on-1 Briefing Session</span>
              </h2>
              {mtgNotice && (
                <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200">
                  {mtgNotice}
                </div>
              )}
              <form onSubmit={handleSubmitMeeting} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name *"
                    value={mtgName}
                    onChange={(e) => setMtgName(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Your Email *"
                    value={mtgEmail}
                    onChange={(e) => setMtgEmail(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="date"
                    required
                    value={mtgDate}
                    onChange={(e) => setMtgDate(e.target.value)}
                    className="px-2.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                  <select
                    value={mtgSlot}
                    onChange={(e) => setMtgSlot(e.target.value)}
                    className="px-2.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  >
                    <option value="10:00 - 10:30">10:00 - 10:30</option>
                    <option value="14:00 - 14:30">14:00 - 14:30</option>
                    <option value="17:00 - 17:30">17:00 - 17:30</option>
                  </select>
                  <input
                    type="text"
                    value={mtgTimezone}
                    onChange={(e) => setMtgTimezone(e.target.value)}
                    className="px-2.5 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Discussion Topic *"
                  value={mtgTopic}
                  onChange={(e) => setMtgTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#38BDF8] text-[#07090F] font-bold text-xs cursor-pointer"
                >
                  Request Briefing Slot
                </button>
              </form>
            </section>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB: EXHIBITOR PORTAL                                             */}
      {/* ================================================================= */}
      {activeTab === 'exhibitor' && (
        <ExpoverseExhibitorPortal
          cities={cities}
          packages={overview?.packages || DEFAULT_EXHIBITOR_PACKAGES}
          publishedBooths={overview?.booths || []}
          programmesCount={overview?.stats?.programmesCount ?? 24}
          paystackConfigured={Boolean(overview?.paystackConfigured)}
          geminiConfigured={Boolean(overview?.geminiConfigured)}
          exhibitorToken={exhibitorToken}
          onSetExhibitorToken={setExhibitorToken}
          onOpenBooth={openBooth}
          onNavigateTab={selectExpoverseTab}
          onRefreshUniverse={fetchOverview}
        />
      )}

      {/* ================================================================= */}
      {/* TAB: GLOBAL EVENTS & LIVECAST                                     */}
      {/* ================================================================= */}
      {activeTab === 'events' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono text-[#38BDF8] uppercase">
                LIVECAST · Explicit Live Human vs Prerecorded vs AI-Guided Labels
              </p>
              <h1 className="text-3xl font-heading font-bold text-white">
                Global Exhibition Events, Keynotes &amp; Clinics
              </h1>
            </div>
            <button
              type="button"
              onClick={() => onNavigateEcosystem('tv')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0E131F] border border-[#243047] hover:border-[#FFD700] text-xs font-semibold text-white cursor-pointer"
            >
              <Tv className="w-4 h-4 text-[#FFD700]" />
              <span>Open BAA AI TV Network</span>
            </button>
          </div>

          {regNotice && (
            <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200">
              {regNotice}
            </div>
          )}

          {/* Event Category Filter */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setEventCatFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                eventCatFilter === 'ALL'
                  ? 'bg-[#FFD700] text-[#07090F]'
                  : 'bg-[#0E131F] text-slate-300 border border-[#1E273B]'
              }`}
            >
              All 12 Categories
            </button>
            {GLOBAL_EVENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setEventCatFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  eventCatFilter === cat
                    ? 'bg-[#38BDF8] text-[#07090F]'
                    : 'bg-[#0E131F] text-slate-300 border border-[#1E273B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-[#FFD700] font-bold">{ev.categoryName}</span>
                    <span
                      className={
                        ev.deliveryFormat === 'live_human'
                          ? 'text-emerald-400 font-bold'
                          : 'text-[#38BDF8] font-bold'
                      }
                    >
                      {DELIVERY_FORMAT_LABEL[ev.deliveryFormat]}
                    </span>
                  </div>
                  <h2 className="text-lg font-heading font-bold text-white">{ev.title}</h2>
                  <p className="text-xs text-slate-300 leading-relaxed">{ev.description}</p>
                  <div className="text-xs text-slate-400 pt-1 tabular-nums">
                    Speaker: {ev.speakerName} · {ev.timezone} · {ev.durationMinutes} min · Seats:{' '}
                    {ev.registeredCount} / {ev.capacity}
                  </div>
                </div>

                {regEventId === ev.id ? (
                  <form onSubmit={handleRegisterEvent} className="p-3 rounded-lg bg-[#07090F] border border-[#243047] space-y-2">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="email"
                        required
                        placeholder="Email *"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="Country"
                        value={regCountry}
                        onChange={(e) => setRegCountry(e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-[#0E131F] border border-[#1E273B] text-xs text-white"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
                      >
                        Confirm Seat
                      </button>
                      <button
                        type="button"
                        onClick={() => setRegEventId(null)}
                        className="px-3 py-1.5 rounded bg-zinc-800 text-slate-300 text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={ev.registeredCount >= ev.capacity}
                      onClick={() => setRegEventId(ev.id)}
                      className="px-4 py-2 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer disabled:opacity-40"
                    >
                      {ev.registeredCount >= ev.capacity ? 'Session Full' : 'Register for Event'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateEcosystem(ev.streamUrlOrRoute)}
                      className="px-4 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-slate-200 cursor-pointer"
                    >
                      Open Connected Hub
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB: SPONSORSHIPS                                                 */}
      {/* ================================================================= */}
      {activeTab === 'sponsors' && overview && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-mono text-[#FFD700] uppercase">
              SPONSOR MAGNET · Platform Owner Approval Required
            </p>
            <h1 className="text-3xl font-heading font-bold text-white">
              Global &amp; City Pavilion Sponsorship Inventory
            </h1>
            <p className="text-sm text-slate-300">
              Review configurable sponsorship scopes below. Every sponsorship proposal enters the Owner Approval Queue before any commitment or invoicing is finalized.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {overview.sponsorships.map((tier) => (
              <div key={tier.id} className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-mono text-[#38BDF8] tabular-nums">
                    Remaining Slots: {Math.max(0, tier.slotsTotal - tier.slotsCommitted)} / {tier.slotsTotal}
                  </div>
                  <h2 className="text-lg font-heading font-bold text-white">{tier.name}</h2>
                  <div className="text-xl font-mono font-bold text-[#FFD700] tabular-nums">
                    ${tier.priceUsd.toLocaleString()} USD / ₦{tier.priceNgn.toLocaleString()}
                  </div>
                  <p className="text-xs text-slate-300">{tier.scope}</p>
                  <ul className="pt-2 space-y-1 text-xs text-slate-400 border-t border-[#1E273B]">
                    {tier.benefits.map((b, i) => (
                      <li key={i}>· {b}</li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setSponTierId(tier.id)}
                  className={`py-2 rounded-lg font-bold text-xs cursor-pointer ${
                    sponTierId === tier.id
                      ? 'bg-[#FFD700] text-[#07090F]'
                      : 'bg-[#07090F] border border-[#243047] text-white'
                  }`}
                >
                  {sponTierId === tier.id ? 'Selected Tier' : 'Select Tier'}
                </button>
              </div>
            ))}
          </div>

          <div className="max-w-2xl p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-4">
            <h2 className="text-lg font-heading font-bold text-white">Submit Sponsorship Proposal</h2>
            {sponNotice && (
              <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200">
                {sponNotice}
              </div>
            )}
            <form onSubmit={handleSubmitSponsorProposal} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Organization Name *"
                  value={sponOrg}
                  onChange={(e) => setSponOrg(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
                <input
                  type="email"
                  required
                  placeholder="Executive Contact Email *"
                  value={sponEmail}
                  onChange={(e) => setSponEmail(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
                />
              </div>
              <input
                type="text"
                placeholder="Preferred Exhibition City"
                value={sponCityPref}
                onChange={(e) => setSponCityPref(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
              />
              <textarea
                required
                rows={3}
                placeholder="Sponsorship objectives & notes *"
                value={sponNotes}
                onChange={(e) => setSponNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#07090F] border border-[#243047] text-xs text-white"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
              >
                Submit Proposal for Owner Review
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB: VISITOR PASS & ACTIVITY LOOKUP                               */}
      {/* ================================================================= */}
      {activeTab === 'visitor' && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-heading font-bold text-white">Visitor Pass &amp; Activity Tracker</h1>
            <p className="text-sm text-slate-300">
              Enter the email used on exhibition forms to inspect your saved booths, enquiries, requested 1-on-1 meetings, and event registrations.
            </p>
          </div>

          <form onSubmit={handleVisitorLookup} className="flex flex-wrap gap-3">
            <input
              type="email"
              required
              value={visitorEmailQuery}
              onChange={(e) => setVisitorEmailQuery(e.target.value)}
              placeholder="visitor@example.com"
              className="flex-1 min-w-[240px] px-4 py-2.5 rounded-lg bg-[#0E131F] border border-[#243047] text-sm text-white"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#FFD700] text-[#07090F] font-bold text-xs cursor-pointer"
            >
              Load My Exhibition Activity
            </button>
          </form>

          {visitorNotice && <p className="text-xs text-red-400">{visitorNotice}</p>}

          {visitorData && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
                <h2 className="text-base font-heading font-bold text-white">
                  Registered Events ({visitorData.eventRegistrations.length})
                </h2>
                {visitorData.eventRegistrations.map((r) => (
                  <div key={r.id} className="p-3 rounded bg-[#07090F] border border-[#1E273B] text-xs">
                    <div className="font-bold text-white">{r.eventTitle}</div>
                    <div className="text-slate-400 mt-0.5">{r.attendeeTimezone}</div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
                <h2 className="text-base font-heading font-bold text-white">
                  1-on-1 Meetings ({visitorData.meetings.length})
                </h2>
                {visitorData.meetings.map((m) => (
                  <div key={m.id} className="p-3 rounded bg-[#07090F] border border-[#1E273B] text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold text-white">{m.boothName}</span>
                      <span className="font-mono text-[#FFD700]">{m.status.toUpperCase()}</span>
                    </div>
                    <div className="text-slate-400 mt-0.5 tabular-nums">
                      {m.preferredDate} · {m.preferredSlot} ({m.visitorTimezone})
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
                <h2 className="text-base font-heading font-bold text-white">
                  Sent Enquiries ({visitorData.enquiries.length})
                </h2>
                {visitorData.enquiries.map((q) => (
                  <div key={q.id} className="p-3 rounded bg-[#07090F] border border-[#1E273B] text-xs">
                    <div className="font-bold text-white">{q.boothName}</div>
                    <p className="text-slate-300 mt-0.5">{q.message}</p>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-3">
                <h2 className="text-base font-heading font-bold text-white">
                  Saved Booths ({visitorData.savedBooths.length})
                </h2>
                {visitorData.savedBooths.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => openBooth(b.slug)}
                    className="w-full text-left p-3 rounded bg-[#07090F] border border-[#1E273B] hover:border-[#38BDF8] text-xs cursor-pointer"
                  >
                    <div className="font-bold text-white">{b.name}</div>
                    <div className="text-[#38BDF8] mt-0.5">{b.tagline}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <ExpoverseParticipantHubSection onOpenProgramme={(slug) => openProgramme(slug)} />
        </div>
      )}
    </div>
  );
};

export default ExpoverseUniversePage;
