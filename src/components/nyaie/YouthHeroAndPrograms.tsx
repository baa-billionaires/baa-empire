import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Cpu,
  Globe2,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import nyaieBannerImg from '../../assets/images/nyaie_nigeria_banner_1796395647236.jpg';
import africaBannerImg from '../../assets/images/africa_youth_ai_banner_1796395646466.jpg';
import intlBannerImg from '../../assets/images/intl_youth_ai_banner_1796395647586.jpg';
import childrenBannerImg from '../../assets/images/children_ai_discovery_banner_1796395646884.jpg';
import type { FlagshipProgrammeId, NyaieComputedMetrics } from '../../types/nyaie';
import { FLAGSHIP_PROGRAMMES } from '../../types/nyaie';

export const PROGRAMME_BANNER_MAP: Record<FlagshipProgrammeId, { src: string; alt: string }> = {
  nyaie: {
    src: nyaieBannerImg,
    alt: 'Nigerian youth AI engineers collaborating inside a Lagos AI laboratory'
  },
  'africa-youth-ai': {
    src: africaBannerImg,
    alt: 'Pan-African AI engineering researchers planning continental solutions'
  },
  'intl-youth-ai': {
    src: intlBannerImg,
    alt: 'International AI engineering cohort in a global synchronized auditorium'
  },
  'children-ai': {
    src: childrenBannerImg,
    alt: 'Children safely learning friendly robotics and visual AI concepts under educator supervision'
  }
};

interface YouthHeroAndProgramsProps {
  metrics: NyaieComputedMetrics;
  activeProgramme: FlagshipProgrammeId;
  onSelectProgramme: (id: FlagshipProgrammeId) => void;
  onNavigateSection: (tab: string) => void;
}

export const YouthHeroAndPrograms: React.FC<YouthHeroAndProgramsProps> = ({
  metrics,
  activeProgramme,
  onSelectProgramme,
  onNavigateSection
}) => {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const heroBanner = PROGRAMME_BANNER_MAP[activeProgramme] || PROGRAMME_BANNER_MAP.nyaie;

  return (
    <div className="space-y-10">
      {/* Flagship Institutional Hero */}
      <section className="rounded-2xl bg-[#0B0F1A] border border-[#1E273B] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#FFD700]">
                BAA Flagship Initiative · Powered by Billionaires AI Academy &amp; Africa Blockchain University
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-black text-white tracking-tight leading-tight">
                Global Youth AI Engineering, Innovation &amp; Workforce Development
              </h1>
              <p className="text-sm sm:text-base font-semibold text-[#38BDF8]">
                NYAIE — Nigeria Youth AI Engineering Training · National AI Workforce Pipeline
              </p>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                Uniting Nigeria&apos;s national AI workforce initiative, Africa&apos;s continental engineering pathways, an international multi-timezone AI cohort network, and a strictly safeguarded Children&apos;s AI Discovery environment.
              </p>
              <div className="text-xs font-mono tracking-widest uppercase text-slate-200 pt-1">
                Vision: Train · Engineer · Innovate · Build · Employ · Transform the World
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigateSection('admissions')}
                className="px-5 py-3 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer"
              >
                <span>Apply for NYAIE</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('programmes')}
                className="px-4 py-3 rounded-xl bg-[#131B2E] border border-[#273452] hover:border-[#38BDF8] text-white font-semibold text-xs sm:text-sm transition cursor-pointer"
              >
                Explore Training Programmes
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('partners')}
                className="px-4 py-3 rounded-xl bg-[#131B2E] border border-[#273452] hover:border-emerald-400 text-slate-200 font-semibold text-xs sm:text-sm transition cursor-pointer"
              >
                Become an Institutional Partner
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('partners')}
                className="px-4 py-3 rounded-xl bg-[#0D1322] border border-[#FFD700]/40 hover:border-[#FFD700] text-[#FFD700] font-semibold text-xs sm:text-sm transition cursor-pointer"
              >
                Sponsor a Young Innovator
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-[#070A12] border-t lg:border-t-0 lg:border-l border-[#1E273B]">
            {!imgErrors[activeProgramme] ? (
              <img
                src={heroBanner.src}
                alt={heroBanner.alt}
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, [activeProgramme]: true }))}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center gap-3 bg-[#090E1A]">
                <GraduationCap className="w-10 h-10 text-[#FFD700]" />
                <p className="text-sm font-heading font-bold text-white">
                  BAA Global Youth AI Engineering Network
                </p>
              </div>
            )}
            <div
              className="absolute inset-x-0 bottom-0 p-5"
              style={{ background: 'linear-gradient(to top, rgba(7,9,15,0.94), rgba(7,9,15,0.1))' }}
            >
              <div className="text-[11px] font-mono text-[#FFD700] uppercase">
                Programme Target Goal vs Verified Live Registry
              </div>
              <div className="text-lg font-heading font-bold text-white tabular-nums mt-0.5">
                {metrics.nyaieTargetCount.toLocaleString()} Nigerian Youth Target
              </div>
            </div>
          </div>
        </div>

        {/* Honest Verified Telemetry Ribbon */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-[#1E273B] bg-[#1A2233] gap-px tabular-nums">
          <div className="p-4 bg-[#080C16]">
            <div className="text-xs text-slate-400">NYAIE Target Goal</div>
            <div className="text-xl font-heading font-bold text-[#FFD700] mt-1">
              {metrics.nyaieTargetCount.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">National programme target</div>
          </div>
          <div className="p-4 bg-[#080C16]">
            <div className="text-xs text-slate-400">Verified Applications</div>
            <div className="text-xl font-heading font-bold text-white mt-1">
              {metrics.totalApplications.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">{metrics.pendingApplications} pending review</div>
          </div>
          <div className="p-4 bg-[#080C16]">
            <div className="text-xs text-slate-400">Enrolled Learners</div>
            <div className="text-xl font-heading font-bold text-[#38BDF8] mt-1">
              {metrics.enrolledLearners.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">{metrics.activeCohorts} open/active cohorts</div>
          </div>
          <div className="p-4 bg-[#080C16]">
            <div className="text-xs text-slate-400">Protected Children</div>
            <div className="text-xl font-heading font-bold text-amber-300 mt-1">
              {metrics.protectedChildrenEnrolledCount.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Guardian-consented only</div>
          </div>
          <div className="p-4 bg-[#080C16]">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-300 font-medium">
              <span>Active Projects</span>
              <span className="text-[10px] font-mono text-emerald-400">VERIFIED</span>
            </div>
            <div className="text-xl font-heading font-bold text-emerald-400 mt-1">
              {metrics.activeProjectsCount.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {metrics.totalProjectsCount} in student_projects · {metrics.pendingProjectsCount} pending
            </div>
          </div>
          <div className="p-4 bg-[#080C16]">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-300 font-medium">
              <span>Innovation Milestones</span>
              <span className="text-[10px] font-mono text-[#38BDF8]">VERIFIED</span>
            </div>
            <div className="text-xl font-heading font-bold text-[#38BDF8] mt-1">
              {metrics.innovationMilestonesCount.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {metrics.totalProjectSubmissionsCount} in project_submissions · {metrics.labSubmissionsCount} lab artifacts
            </div>
          </div>
          <div className="p-4 bg-[#080C16]">
            <div className="text-xs text-slate-400">Issued Certificates</div>
            <div className="text-xl font-heading font-bold text-white mt-1">
              {metrics.issuedCredentialsCount.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">SHA-256 registry verified</div>
          </div>
          <div className="p-4 bg-[#080C16]">
            <div className="text-xs text-slate-400">Confirmed Partners</div>
            <div className="text-xl font-heading font-bold text-[#FFD700] mt-1">
              {metrics.confirmedPartnersCount.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">{metrics.proposedPartnersCount} proposed</div>
          </div>
        </div>
      </section>

      {/* Four Unified Programmes With Bespoke Generated Banners */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
              Four Unified Flagship Programmes
            </div>
            <h2 className="text-2xl font-heading font-bold text-white tracking-tight mt-1">
              Select a Programme Ecosystem
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-md">
            Each division operates tailored curricula, cohorts, and safeguarding standards while sharing BAA&apos;s verified engineering infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FLAGSHIP_PROGRAMMES.map((prog) => {
            const banner = PROGRAMME_BANNER_MAP[prog.id];
            const isSelected = activeProgramme === prog.id;
            const isMinor = prog.safeguardingTier === 'protected_minor';

            return (
              <article
                key={prog.id}
                className={`rounded-2xl bg-[#0D111A] border transition overflow-hidden flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#FFD700]'
                    : 'border-[#1E273B] hover:border-[#38BDF8]/70'
                }`}
              >
                <div>
                  <div className="relative aspect-video w-full bg-[#060911] border-b border-[#1A2233] overflow-hidden">
                    {!imgErrors[prog.id] ? (
                      <img
                        src={banner.src}
                        alt={banner.alt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((prev) => ({ ...prev, [prog.id]: true }))}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#090D18] text-slate-300 text-sm font-semibold">
                        {prog.title}
                      </div>
                    )}
                    <div
                      className="absolute inset-x-0 bottom-0 px-4 py-3 flex items-center justify-between text-xs"
                      style={{ background: 'linear-gradient(to top, rgba(7,9,15,0.92), rgba(7,9,15,0))' }}
                    >
                      <span className="font-mono text-[#FFD700] font-semibold">
                        {prog.ageRangeLabel}
                      </span>
                      <span className={isMinor ? 'text-emerald-300 font-semibold' : 'text-slate-200'}>
                        {prog.targetGoalLabel}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#38BDF8] font-medium">
                      <span>{prog.regionLabel}</span>
                      {isMinor ? (
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : prog.id === 'nyaie' ? (
                        <Cpu className="w-4 h-4 text-[#FFD700] shrink-0" />
                      ) : prog.id === 'africa-youth-ai' ? (
                        <Globe2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                      ) : (
                        <Users className="w-4 h-4 text-[#FFD700] shrink-0" />
                      )}
                    </div>

                    <h3 className="text-xl font-heading font-bold text-white">
                      {prog.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#FFD700]">
                      {prog.tagline}
                    </p>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {prog.summary}
                    </p>

                    <ul className="space-y-1.5 pt-2 border-t border-[#182133]">
                      {prog.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProgramme(prog.id);
                      onNavigateSection('programmes');
                    }}
                    className={`flex-1 py-2.5 px-4 rounded-xl font-heading font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      isMinor
                        ? 'bg-emerald-400 hover:bg-emerald-300 text-[#07090F]'
                        : 'bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F]'
                    }`}
                  >
                    <span>{isMinor ? 'Open Guardian & Safe Child Portal' : `Open ${prog.shortName} Hub`}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProgramme(prog.id);
                      onNavigateSection(isMinor ? 'programmes' : 'admissions');
                    }}
                    className="px-3.5 py-2.5 rounded-xl bg-[#131B2E] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    {isMinor ? 'Guardian Consent' : 'Apply Now'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Cross-Platform Ecosystem Links */}
      <section className="rounded-2xl bg-[#0B0F1A] border border-[#1E273B] p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#FFD700]">
            <BookOpen className="w-4 h-4" />
            <span>BAA Academy &amp; University</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Connected to 100 AI courses, live multilingual classrooms, and digital library playbooks.
          </p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
            <Cpu className="w-4 h-4" />
            <span>UADC &amp; 14 Labs</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Supervised interactive labs with isolated client sandboxes and Gemini engineering tutoring.
          </p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <Sparkles className="w-4 h-4" />
            <span>Solution Factory (Adults)</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Verified adult team prototypes advance cleanly into Solution Factory &amp; Marketplace review.
          </p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <HeartHandshake className="w-4 h-4" />
            <span>Children Safeguarding Isolation</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Minor learners (6–17) remain strictly separated from monetization, tokens, and public chat.
          </p>
        </div>
      </section>
    </div>
  );
};
