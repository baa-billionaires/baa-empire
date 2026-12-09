import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Building2,
  Calendar,
  Camera,
  ChevronRight,
  Coins,
  Compass,
  Cpu,
  Film,
  Flame,
  Globe2,
  GraduationCap,
  Layers,
  Newspaper,
  Orbit,
  Play,
  Radio,
  Scale,
  Server,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  Tv,
  Wrench
} from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { useAmbience } from '../context/AmbienceContext';
import { useHomepageSpotlight } from '../context/HomepageSpotlightContext';
import { useExplainer } from '../context/ExplainerContext';
import { HeroBannerCarousel } from '../components/HeroBannerCarousel';
import { BaaFaqAccordion } from '../components/BaaFaqAccordion';
import { PROGRAMME_BANNER_MAP } from '../components/nyaie/YouthHeroAndPrograms';
import { FLAGSHIP_PROGRAMMES } from '../types/nyaie';
import { Course } from '../types';

const Baa4DEcosystemHero = lazy(() =>
  import('../components/Baa4DEcosystemHero').then((m) => ({ default: m.Baa4DEcosystemHero }))
);
const CourseBannerEditModal = lazy(() =>
  import('../components/CourseBannerEditModal').then((m) => ({ default: m.CourseBannerEditModal }))
);

interface HomePageProps {
  setCurrentPage: (page: string) => void;
  onSelectCourse: (courseId: string) => void;
}

type DirectoryGroup = 'all' | 'learning' | 'infrastructure' | 'commerce' | 'capital';

interface PlatformDestination {
  id: string;
  title: string;
  group: Exclude<DirectoryGroup, 'all'>;
  groupLabel: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
  actionLabel: string;
  bannerSrc: string;
  bannerAlt: string;
  bannerFit: 'cover' | 'contain';
  accentColor: string;
  storyFlow: [string, string, string];
}

const PLATFORM_DESTINATIONS: PlatformDestination[] = [
  {
    id: 'future-academy',
    title: 'Future Technologies & Certification Academy',
    group: 'learning',
    groupLabel: 'Learning & Credentials',
    summary: 'Six interconnected academic schools, 30 flagship certifications, sandboxed UADC labs, verified assessor grading & credential verification.',
    icon: GraduationCap,
    actionLabel: 'Open 6 Schools',
    bannerSrc: '/assets/classroom/pan_africa_hubs.jpg',
    bannerAlt: 'BAA Future Technologies & Professional Certification Academy across six schools',
    bannerFit: 'cover',
    accentColor: '#38BDF8',
    storyFlow: ['6 Schools', '30 Certs', 'Verified ID']
  },
  {
    id: 'nyaie',
    title: 'NYAIE & Global Youth AI Flagship',
    group: 'learning',
    groupLabel: 'Learning & Credentials',
    summary: '50,000-youth Nigeria pipeline, Pan-African & International cohorts, 14 Labs, and Guardian-Protected Children Discovery (6–17).',
    icon: GraduationCap,
    actionLabel: 'Open Youth AI Hub',
    bannerSrc: PROGRAMME_BANNER_MAP.nyaie.src,
    bannerAlt: PROGRAMME_BANNER_MAP.nyaie.alt,
    bannerFit: 'cover',
    accentColor: '#FFD700',
    storyFlow: ['50,000 Goal', '14 AI Labs', 'Safe Children']
  },
  {
    id: 'academy',
    title: '100 AI Masterclasses',
    group: 'learning',
    groupLabel: 'Learning & Credentials',
    summary: 'Structured hands-on courses paired with Learn-to-Mine rewards and verified project certificates.',
    icon: BookOpen,
    actionLabel: 'Browse courses',
    bannerSrc: '/assets/classroom/pan_africa_hubs.jpg',
    bannerAlt: 'Students collaborating across Pan-African AI and Web3 masterclass hubs',
    bannerFit: 'cover',
    accentColor: '#FFD700',
    storyFlow: ['100 Courses', 'Learn-to-Mine', 'NFT Proof']
  },
  {
    id: 'live-class',
    title: 'Live AI Classroom',
    group: 'learning',
    groupLabel: 'Learning & Credentials',
    summary: 'Interactive auditorium with multilingual AI tutors, visual smartboards, and student Q&A.',
    icon: Tv,
    actionLabel: 'Enter classroom',
    bannerSrc: '/assets/aistudio/multi_liqua_tutor_8feaaab3.png',
    bannerAlt: 'Multilingual AI Tutor live interactive smartboard classroom',
    bannerFit: 'contain',
    accentColor: '#38BDF8',
    storyFlow: ['9 Languages', 'Smartboard AI', 'Live Q&A']
  },
  {
    id: 'university',
    title: 'Africa Blockchain University',
    group: 'learning',
    groupLabel: 'Learning & Credentials',
    summary: 'Degree tracks, applied cryptography labs, and plug-and-play AI faculty tools for schools.',
    icon: GraduationCap,
    actionLabel: 'View programs',
    bannerSrc: '/assets/aistudio/africa_blockchain_university_4dedecab.png',
    bannerAlt: 'Africa Blockchain University degree tracks and research labs',
    bannerFit: 'contain',
    accentColor: '#FFD700',
    storyFlow: ['Degree Tracks', 'Crypto Labs', 'Campus AI']
  },
  {
    id: 'ebooks',
    title: 'BAA Digital Library',
    group: 'learning',
    groupLabel: 'Learning & Credentials',
    summary: 'Downloadable playbooks, technical guides, and study manuals across AI and digital commerce.',
    icon: Layers,
    actionLabel: 'Open library',
    bannerSrc: '/assets/hubs/hub_4d_library.jpg',
    bannerAlt: '4D holographic digital library codices and technical blueprints',
    bannerFit: 'cover',
    accentColor: '#38BDF8',
    storyFlow: ['Playbooks', 'Field Manuals', 'Instant Study']
  },
  {
    id: 'free',
    title: 'Free Builder Resources',
    group: 'learning',
    groupLabel: 'Learning & Credentials',
    summary: 'Zero-cost starter templates, guides, and onboarding tools for new learners and founders.',
    icon: Sparkles,
    actionLabel: 'Access free tools',
    bannerSrc: '/assets/classroom/kano_campus_lab.jpg',
    bannerAlt: 'Hands-on computer lab workstations for open starter builder templates',
    bannerFit: 'cover',
    accentColor: '#10B981',
    storyFlow: ['Starter Kits', 'Open Guides', 'Zero Cost']
  },
  {
    id: 'tv',
    title: 'AI TV Network 24/7',
    group: 'learning',
    groupLabel: 'Learning & Credentials',
    summary: 'Human + AI autonomous broadcast across 5 sovereign channels — watch, learn, interact, and earn BaaCoin per view.',
    icon: Tv,
    actionLabel: 'Tune in live',
    bannerSrc: '/assets/aistudio/ai_tv_22777be1.png',
    bannerAlt: 'BAA AI TV Network 24/7 Live Human + AI Broadcast with 5 Channels and BaaCoin Rewards',
    bannerFit: 'contain',
    accentColor: '#FFD700',
    storyFlow: ['5 Channels', 'Human + AI', 'Earn BaaCoin']
  },
  {
    id: 'uadc-lab',
    title: '4D Autonomous Data Center',
    group: 'infrastructure',
    groupLabel: 'Infrastructure & Hardware',
    summary: 'Operate distributed edge compute clusters, node health monitors, and monetization engines.',
    icon: Cpu,
    actionLabel: 'Open UADC lab',
    bannerSrc: '/assets/aistudio/autonomous_data_center_banner_main_8cbfd540.png',
    bannerAlt: 'Universal Autonomous AI Data Center distributed infrastructure',
    bannerFit: 'contain',
    accentColor: '#10B981',
    storyFlow: ['Edge Nodes', 'Health Monitor', 'Compute Yield']
  },
  {
    id: 'ce-colony',
    title: 'Universal CE ColonyV12 Lab',
    group: 'infrastructure',
    groupLabel: 'Infrastructure & Hardware',
    summary: 'Transform computer repair shops into sandboxed compute, telemetry, and local AI businesses.',
    icon: Wrench,
    actionLabel: 'Open CE Colony',
    bannerSrc: '/assets/aistudio/CE_COLONY_BANNER_40f130d4.png',
    bannerAlt: 'Universal CE ColonyV12 Lab workshop to sovereign infrastructure banner',
    bannerFit: 'contain',
    accentColor: '#FFD700',
    storyFlow: ['Repair Shop', 'Sandboxed Node', 'Local AI Hub']
  },
  {
    id: 'datacenter',
    title: 'Renewable GPU Clusters',
    group: 'infrastructure',
    groupLabel: 'Infrastructure & Hardware',
    summary: 'Inspect solar and hydroelectric compute nodes built for sustainable low-carbon workloads.',
    icon: Server,
    actionLabel: 'Inspect grid',
    bannerSrc: '/assets/classroom/kainji_dam_hydro.jpg',
    bannerAlt: 'Kainji hydroelectric facility powering renewable compute clusters',
    bannerFit: 'cover',
    accentColor: '#10B981',
    storyFlow: ['Hydro & Solar', '1.08 PUE Grid', 'GPU Power']
  },
  {
    id: 'code-vein',
    title: 'Code Vein V13 Software OS',
    group: 'infrastructure',
    groupLabel: 'Infrastructure & Hardware',
    summary: 'Containerized API builder and software foundry bound cleanly to sovereign compute nodes.',
    icon: Compass,
    actionLabel: 'Launch studio',
    bannerSrc: '/assets/hubs/hub_4d_code_vein.jpg',
    bannerAlt: '4D modular API container cubes linked across sovereign compute nodes',
    bannerFit: 'cover',
    accentColor: '#38BDF8',
    storyFlow: ['Micro-APIs', 'Containers', 'Node Bind']
  },
  {
    id: 'm2m-ore',
    title: 'Autonomous M2M Economy',
    group: 'commerce',
    groupLabel: 'AI Workforces & Commerce',
    summary: 'Explore UA-AIDC agent swarms, programmable escrow contracts, and automated clearinghouses.',
    icon: Bot,
    actionLabel: 'Explore M2M',
    bannerSrc: '/assets/aistudio/m2m_banner_8f6c85ec.png',
    bannerAlt: 'Autonomous Machine-to-Machine Service Economy banner',
    bannerFit: 'contain',
    accentColor: '#10B981',
    storyFlow: ['Agent Swarm', 'Escrow Lock', 'Clearinghouse']
  },
  {
    id: 'expoverse',
    title: 'BAA EXPOVERSE (12 Cities)',
    group: 'commerce',
    groupLabel: 'AI Workforces & Commerce',
    summary: 'Permanent 12-city global exhibition universe with AI Ambassadors, BOOTH FORGE, live events & verified exhibitors.',
    icon: Globe2,
    actionLabel: 'Enter EXPOVERSE',
    bannerSrc: '/assets/expoverse/expoverse_global_universe.jpg',
    bannerAlt: 'BAA EXPOVERSE twelve permanent exhibition cities aerial architectural campus',
    bannerFit: 'cover',
    accentColor: '#FFD700',
    storyFlow: ['12 Expo Cities', 'Booth Forge', '15 AI Legions']
  },
  {
    id: 'marketplace',
    title: '60/40 Prompt Marketplace',
    group: 'commerce',
    groupLabel: 'AI Workforces & Commerce',
    summary: 'Publish verified classroom workflows and retain 60% royalties on institutional and peer sales.',
    icon: Store,
    actionLabel: 'Visit market',
    bannerSrc: '/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png',
    bannerAlt: 'BAA Dual Prompt and Product Marketplace 60/40 royalty hub',
    bannerFit: 'contain',
    accentColor: '#FFD700',
    storyFlow: ['Build Workflow', 'Verify & List', '60% Royalty']
  },
  {
    id: 'ai-workforce',
    title: '24/7 AI Workforce',
    group: 'commerce',
    groupLabel: 'AI Workforces & Commerce',
    summary: 'Deploy specialized customer support, research, and operations agents for real businesses.',
    icon: Radio,
    actionLabel: 'View agents',
    bannerSrc: '/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg',
    bannerAlt: 'Autonomous humanoid robotics and smart operations agents',
    bannerFit: 'cover',
    accentColor: '#38BDF8',
    storyFlow: ['Assign Role', 'Auto Operations', '24/7 Output']
  },
  {
    id: 'wallet',
    title: 'BaaCoin Wallet & Staking',
    group: 'commerce',
    groupLabel: 'AI Workforces & Commerce',
    summary: 'Track earned mining balances, collateral allocations, staking pools, and transfer activity.',
    icon: Coins,
    actionLabel: 'Open wallet',
    bannerSrc: '/assets/aistudio/baa_coin_logo_main_25a362b5.png',
    bannerAlt: 'BaaCoin collateral wallet and staking vault emblem',
    bannerFit: 'contain',
    accentColor: '#FFD700',
    storyFlow: ['Mine Balance', '10x Collateral', 'Staking Yield']
  },
  {
    id: 'nova-protocol',
    title: 'NOVA V16 Protocol',
    group: 'commerce',
    groupLabel: 'AI Workforces & Commerce',
    summary: 'Inspect provenance DNA trees, mutation tracking, and automated attribution protection.',
    icon: Globe2,
    actionLabel: 'Open NOVA',
    bannerSrc: '/assets/hubs/hub_4d_nova_dna.jpg',
    bannerAlt: '4D golden provenance DNA lattice with verification shields',
    bannerFit: 'cover',
    accentColor: '#38BDF8',
    storyFlow: ['Origin DNA', 'Mutation Log', 'IP Guard']
  },
  {
    id: 'deal-room',
    title: 'Global Deal Room',
    group: 'capital',
    groupLabel: 'Capital & Governance',
    summary: 'Connect validated technical projects with enterprise buyers, sponsors, and capital partners.',
    icon: Building2,
    actionLabel: 'Enter deal room',
    bannerSrc: '/assets/hubs/hub_4d_deal_room.jpg',
    bannerAlt: '4D executive briefing room with global capital flow arcs',
    bannerFit: 'cover',
    accentColor: '#FFD700',
    storyFlow: ['Verified Build', 'Sponsor Match', 'Deal Bridge']
  },
  {
    id: 'growth-intelligence',
    title: 'Growth Intelligence Suite',
    group: 'capital',
    groupLabel: 'Capital & Governance',
    summary: 'Run 16 structured growth modules covering market positioning, outreach, and pipeline tracking.',
    icon: TrendingUp,
    actionLabel: 'Open Growth OS',
    bannerSrc: '/assets/hubs/hub_4d_growth_os.jpg',
    bannerAlt: '4D dimensional growth trajectory sculpture with cyan telemetry ribbons',
    bannerFit: 'cover',
    accentColor: '#38BDF8',
    storyFlow: ['16 Modules', 'Lead Engine', 'Market Scale']
  },
  {
    id: 'projects',
    title: 'Projects & Grants Hub',
    group: 'capital',
    groupLabel: 'Capital & Governance',
    summary: 'Browse open commercial bounties, institutional grant tracks, and milestone-based funding.',
    icon: Flame,
    actionLabel: 'View grants',
    bannerSrc: '/assets/classroom/smart_contract_vault.jpg',
    bannerAlt: 'Cryptographic milestone escrow vault for projects and grants',
    bannerFit: 'cover',
    accentColor: '#10B981',
    storyFlow: ['Open Bounties', 'Milestone Proof', 'Grant Release']
  },
  {
    id: 'governance',
    title: 'Governance & Policy Lab',
    group: 'capital',
    groupLabel: 'Capital & Governance',
    summary: 'Review cybersecurity standards, human oversight frameworks, and audit accountability rules.',
    icon: Scale,
    actionLabel: 'Read standards',
    bannerSrc: '/assets/hubs/hub_4d_governance.jpg',
    bannerAlt: '4D balanced golden and sapphire governance scales',
    bannerFit: 'cover',
    accentColor: '#38BDF8',
    storyFlow: ['Human Review', 'Cyber Policy', 'Audit Trail']
  }
];

interface Hub4DStoryBannerProps {
  dest: PlatformDestination;
}

const Hub4DStoryBanner: React.FC<Hub4DStoryBannerProps> = ({ dest }) => {
  const [imgError, setImgError] = useState(false);
  const Icon = dest.icon;
  const pathId = `arc-${dest.id}`;

  return (
    <div className="w-full shrink-0">
      <div className="relative h-32 w-full overflow-hidden bg-[#050811] border-b border-[#182133] [perspective:900px]">
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage: `linear-gradient(to right, ${dest.accentColor}14 1px, transparent 1px), linear-gradient(to bottom, ${dest.accentColor}14 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }}
        />

        {!imgError ? (
          <img
            src={dest.bannerSrc}
            alt={dest.bannerAlt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`relative z-10 w-full h-full transition-transform duration-500 ease-out group-hover:[transform:scale(1.035)_rotateX(3deg)] ${
              dest.bannerFit === 'contain' ? 'object-contain px-3 py-1.5' : 'object-cover'
            }`}
          />
        ) : (
          <div className="relative z-10 w-full h-full flex items-center justify-center gap-2.5 bg-[#080D18] px-4">
            <Icon className="w-6 h-6 text-[#FFD700] shrink-0" />
            <span className="text-xs font-heading font-bold text-slate-200 truncate">
              {dest.title}
            </span>
          </div>
        )}

        <div
          className="absolute inset-x-0 bottom-0 h-10 pointer-events-none z-20"
          style={{
            background: 'linear-gradient(to top, rgba(9, 13, 22, 0.85), rgba(9, 13, 22, 0))'
          }}
        />

        <svg
          viewBox="0 0 360 128"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-30"
        >
          <path d="M 10 20 L 10 10 L 22 10" fill="none" stroke={dest.accentColor} strokeWidth="1.4" strokeOpacity="0.6" />
          <path d="M 338 10 L 350 10 L 350 20" fill="none" stroke={dest.accentColor} strokeWidth="1.4" strokeOpacity="0.6" />
          <path d="M 10 108 L 10 118 L 22 118" fill="none" stroke={dest.accentColor} strokeWidth="1.4" strokeOpacity="0.45" />
          <path d="M 338 118 L 350 118 L 350 108" fill="none" stroke={dest.accentColor} strokeWidth="1.4" strokeOpacity="0.45" />

          <path
            id={pathId}
            d="M 12 116 Q 180 8 348 16"
            fill="none"
            stroke={dest.accentColor}
            strokeWidth="1"
            strokeOpacity="0.28"
            strokeDasharray="3 4"
          />
          <circle r="2.2" fill={dest.accentColor}>
            <animateMotion dur="4.2s" repeatCount="indefinite">
              <mpath href={`#${pathId}`} />
            </animateMotion>
          </circle>
        </svg>
      </div>

      <div className="px-4 py-2 bg-[#090D16] border-b border-[#182133] flex items-center justify-between gap-1.5 text-[11px] font-medium text-slate-300 tabular-nums">
        <span className="truncate">{dest.storyFlow[0]}</span>
        <span style={{ color: dest.accentColor }} aria-hidden="true">→</span>
        <span className="truncate">{dest.storyFlow[1]}</span>
        <span style={{ color: dest.accentColor }} aria-hidden="true">→</span>
        <span className="truncate text-white font-semibold">{dest.storyFlow[2]}</span>
      </div>
    </div>
  );
};

const DIRECTORY_TABS: Array<{ id: DirectoryGroup; label: string }> = [
  { id: 'all', label: 'All Hubs' },
  { id: 'learning', label: 'Learn & Earn' },
  { id: 'infrastructure', label: 'Infrastructure Labs' },
  { id: 'commerce', label: 'AI & Commerce' },
  { id: 'capital', label: 'Capital & Governance' }
];

export const HomePage: React.FC<HomePageProps> = ({ setCurrentPage, onSelectCourse }) => {
  const { courses, enrollInCourse, scoutStats, updateCourseBanner, isAdmin } = useEcosystem();
  const { openLiveClass } = useAmbience();
  const { newsStories, setSelectedNewsArticleId } = useHomepageSpotlight();
  const { videos: explainerVideos, openTheaterVideo } = useExplainer();

  const [directoryFilter, setDirectoryFilter] = useState<DirectoryGroup>('all');
  const [overviewTab, setOverviewTab] = useState<'steps' | 'pillars' | 'orbital'>('steps');
  const [calcPrice, setCalcPrice] = useState<number>(99);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const featuredCourses = useMemo(() => courses.slice(0, 6), [courses]);
  const spotlightPreviewStories = useMemo(() => newsStories.slice(0, 3), [newsStories]);
  const homeExplainerCards = useMemo(() => {
    const preferredIds = [
      'vid-baa-intro',
      'vid-uadc',
      'vid-academy',
      'vid-solution-factory',
      'vid-marketplace'
    ];
    const picked = preferredIds
      .map((id) => explainerVideos.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
    return picked.length > 0 ? picked : explainerVideos.slice(0, 5);
  }, [explainerVideos]);

  const filteredDestinations = useMemo(() => {
    if (directoryFilter === 'all') {
      return PLATFORM_DESTINATIONS;
    }
    return PLATFORM_DESTINATIONS.filter((item) => item.group === directoryFilter);
  }, [directoryFilter]);

  const handleOpenDestination = (destId: string) => {
    if (destId === 'live-class') {
      openLiveClass();
      return;
    }
    setCurrentPage(destId);
  };

  const handleEnrollNow = (courseId: string) => {
    enrollInCourse(courseId);
    onSelectCourse(courseId);
  };

  const handleOpenNewsStory = (storyId?: string) => {
    setSelectedNewsArticleId(storyId || null);
    setCurrentPage('news-centre');
  };

  return (
    <div className="relative z-10 min-h-screen bg-[#07090F] text-slate-100 overflow-x-hidden">
      {/* SECTION 3: FULL-WIDTH ROTATING HERO BANNERS + KEY FACTS STRIP */}
      <HeroBannerCarousel onNavigate={setCurrentPage} showManageShortcut={isAdmin} />

      <div className="bg-[#080C15] border-b border-[#1A2233]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
              <div className="text-2xl font-heading font-bold text-white">100</div>
              <div className="text-xs text-slate-400 mt-1">Hands-on AI &amp; Web3 courses</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
              <div className="text-2xl font-heading font-bold text-[#FFD700]">10x BAA</div>
              <div className="text-xs text-slate-400 mt-1">$99 tuition yields 990 BaaCoin</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
              <div className="text-2xl font-heading font-bold text-[#38BDF8]">60 / 40</div>
              <div className="text-xs text-slate-400 mt-1">Graduate prompt royalty share</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
              <div className="text-2xl font-heading font-bold text-emerald-400">
                {scoutStats.discovered.toLocaleString()}
              </div>
              <div className="text-xs text-slate-400 mt-1">Active AI Scout opportunities</div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3B: INSTITUTIONAL INTRODUCTION WRITE-UP (READABLE EDITORIAL PROSE) */}
      <section className="border-b border-[#1A2233] bg-[#080B12]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
          {/* Opening Declaration */}
          <header className="space-y-4 border-b border-[#1A2233] pb-8">
            <p className="text-xs sm:text-sm font-mono font-bold tracking-wider uppercase text-[#38BDF8]">
              🌍 THE FUTURE IS NOT WAITING. NEITHER SHOULD YOU.
            </p>
            <h2 className="text-2xl sm:text-5xl font-heading font-black text-white tracking-tight leading-tight">
              BILLIONAIRES AI ACADEMY &amp; AFRICA BLOCKCHAIN UNIVERSITY
            </h2>
            <p className="text-lg sm:text-xl font-heading font-semibold text-[#FFD700]">
              Africa&apos;s Sovereign AI, Blockchain &amp; Digital Empowerment Institution
            </p>
            <p className="text-base sm:text-lg font-semibold text-white pt-1">
              Don&apos;t just watch the AI revolution happen. Learn it. Build with it. Own a place in it.
            </p>
            <div className="space-y-3 text-sm sm:text-base text-slate-300 leading-relaxed pt-1">
              <p>
                Welcome to <strong className="text-white">Billionaires AI Academy (BAA) and Africa Blockchain University</strong> — an ambitious digital institution bringing together AI education, blockchain innovation, autonomous technologies, entrepreneurship and digital wealth creation.
              </p>
              <p>
                We are building an ecosystem where knowledge becomes practical skills, skills become innovations, and innovations become opportunities.
              </p>
            </div>
          </header>

          {/* Official Founder Box */}
          <div className="rounded-2xl overflow-hidden border border-[#FFD700]/45 bg-[#0C111C] shadow-xl shadow-[#FFD700]/10">
            <div className="aspect-video w-full bg-[#050811]">
              <img
                src="/assets/aistudio/founder_BAA_TITOWISE_deb791b4.png"
                alt="Ambassador Emmanuel Bassey Joe aka Titowise (DEORBITMAN) — Tech Host & Founder, Billionaires AI Academy & Africa Blockchain University"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="px-5 py-3.5 border-t border-[#1B2436] bg-[#0A0E18] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#FFD700] font-bold">
                  Founder Box · Tech Host &amp; Chief Visionary Architect
                </div>
                <div className="text-sm font-heading font-bold text-white">
                  Ambassador Emmanuel Bassey Joe (aka Titowise / DEORBITMAN)
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCurrentPage('about')}
                className="px-4 py-2 rounded-xl bg-[#FFD700]/15 hover:bg-[#FFD700]/25 border border-[#FFD700]/45 text-[#FFD700] font-heading font-bold text-xs flex items-center gap-1.5 transition shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <span>Founder Profile &amp; 11 Platforms</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Learn & UADC Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
            <article className="space-y-3.5 p-6 sm:p-7 rounded-2xl bg-[#0C111C] border border-[#1B2436]">
              <h3 className="text-lg sm:text-xl font-heading font-bold text-[#FFD700]">
                🎓 LEARN. INNOVATE. BECOME FUTURE-READY.
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                The world is changing rapidly. Traditional education alone may not prepare everyone for the opportunities and challenges of the AI age.
              </p>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                BAA empowers students, entrepreneurs, professionals, creators and businesses to explore Artificial Intelligence, blockchain, autonomous AI agents, digital business creation and emerging technologies.
              </p>
              <p className="text-sm sm:text-base text-slate-200 font-medium leading-relaxed">
                Learn, experiment, build projects, develop solutions and position yourself for the opportunities of tomorrow.
              </p>
            </article>

            <article className="space-y-3.5 p-6 sm:p-7 rounded-2xl bg-[#0C111C] border border-[#1B2436]">
              <h3 className="text-lg sm:text-xl font-heading font-bold text-[#38BDF8]">
                🌐 INTRODUCING THE UNIVERSAL AUTONOMOUS DATA CENTER (UADC)
              </h3>
              <p className="text-xs sm:text-sm font-mono font-bold tracking-wide text-emerald-400">
                MILLIONS OF DEVICES. MILLIONS OF AI AGENTS. ONE AUTONOMOUS DIGITAL UNIVERSE.
              </p>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Imagine a world where authorized smartphones, computers, GPUs, servers and other connected devices can work together as part of an intelligent distributed computing network.
              </p>
              <p className="text-sm sm:text-base text-white font-semibold leading-relaxed">
                That is the vision behind UADC.
              </p>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Through coordinated computing resources, autonomous AI agents, intelligent workload management and blockchain-enabled infrastructure, UADC aims to make powerful computing more accessible, collaborative and globally connected.
              </p>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Build your own data centre ecosystem. Contribute eligible computing resources. Develop and deploy AI services. Explore opportunities in compute sharing, digital infrastructure, storage, AI solutions and global technology markets.
              </p>
            </article>
          </div>

          {/* Ecosystem Bullet Points */}
          <article className="space-y-5 p-6 sm:p-8 rounded-2xl bg-[#0C111C] border border-[#1B2436]">
            <h3 className="text-xl sm:text-2xl font-heading font-bold text-white">
              🚀 MORE THAN AN ACADEMY. AN ENTIRE DIGITAL ECONOMY.
            </h3>
            <p className="text-sm sm:text-base text-slate-300">
              Explore an expanding ecosystem of opportunities:
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm sm:text-base text-slate-300 leading-relaxed">
              <li className="p-4 rounded-xl bg-[#080B12] border border-[#182133]">
                <strong className="text-[#FFD700] block mb-1">AI Innovation Labs:</strong>
                Discover, experiment and build intelligent applications and AI agents.
              </li>
              <li className="p-4 rounded-xl bg-[#080B12] border border-[#182133]">
                <strong className="text-[#38BDF8] block mb-1">Global Solution Factory:</strong>
                Discover real-world problems, invent solutions and take products to global markets.
              </li>
              <li className="p-4 rounded-xl bg-[#080B12] border border-[#182133]">
                <strong className="text-emerald-400 block mb-1">Blockchain &amp; Digital Assets:</strong>
                Explore decentralized technologies, token utilities and digital asset innovation.
              </li>
              <li className="p-4 rounded-xl bg-[#080B12] border border-[#182133]">
                <strong className="text-[#FFD700] block mb-1">Autonomous Business Systems:</strong>
                Build intelligent services, digital enterprises and automated business workflows.
              </li>
              <li className="p-4 rounded-xl bg-[#080B12] border border-[#182133]">
                <strong className="text-[#38BDF8] block mb-1">AssetMINT &amp; Digital Marketplace:</strong>
                Create, license, exchange and commercialize eligible digital assets.
              </li>
              <li className="p-4 rounded-xl bg-[#080B12] border border-[#182133]">
                <strong className="text-emerald-400 block mb-1">Global Compute Economy:</strong>
                Explore opportunities to contribute, access and commercialize computing resources.
              </li>
              <li className="md:col-span-2 p-4 rounded-xl bg-[#080B12] border border-[#182133]">
                <strong className="text-[#FFD700] block mb-1">Creator &amp; Developer Economy:</strong>
                Turn your knowledge, creativity, products and technical skills into market opportunities.
              </li>
            </ul>
          </article>

          {/* Why Join & Your Future Has A Place Here */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
            <article className="space-y-3.5 p-6 sm:p-7 rounded-2xl bg-[#0C111C] border border-[#1B2436]">
              <h3 className="text-lg sm:text-xl font-heading font-bold text-[#FFD700]">
                💡 WHY JOIN?
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Because the next generation of opportunity will belong to people who understand technology, create solutions and know how to put innovation to work.
              </p>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Whether you are a student, entrepreneur, developer, researcher, creator, investor, business owner or simply curious about the future, there is something here to discover.
              </p>
              <p className="text-sm sm:text-base text-white font-bold leading-relaxed pt-1">
                Learn new skills. Build new possibilities. Connect with innovators. Explore digital opportunities. Create value for the world.
              </p>
            </article>

            <article className="space-y-3.5 p-6 sm:p-7 rounded-2xl bg-[#0C111C] border border-[#1B2436]">
              <h3 className="text-lg sm:text-xl font-heading font-bold text-[#38BDF8]">
                👑 YOUR FUTURE HAS A PLACE HERE.
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                You do not need to know everything before you begin. You need the curiosity to learn, the courage to build and the vision to grow.
              </p>
              <p className="text-sm sm:text-base text-white font-semibold leading-relaxed">
                Join Billionaires AI Academy &amp; Africa Blockchain University. Explore the Universal Autonomous Data Center. Discover the wider ecosystem. Become part of a new generation of African and global innovators.
              </p>
            </article>
          </div>

          {/* Closing Statement & Actions */}
          <footer className="p-6 sm:p-8 rounded-2xl bg-[#0C111C] border border-[#FFD700]/35 text-center space-y-5">
            <div className="space-y-2">
              <h3 className="text-2xl sm:text-4xl font-heading font-black text-white tracking-tight">
                BUILD. INNOVATE. DOMINATE WITH AI.
              </h3>
              <p className="text-sm sm:text-base font-bold text-[#FFD700]">
                BAA — Empower. Elevate. Excel.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => document.getElementById('home-directory')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-5 py-3 rounded-xl bg-[#131B2E] border border-[#2A3958] hover:border-[#38BDF8] text-white font-heading font-bold text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer"
              >
                Explore the Ecosystem
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage('academy')}
                className="px-6 py-3 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer"
              >
                Join the Academy
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage('uadc-lab')}
                className="px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#07090F] font-heading font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer"
              >
                Discover UADC
              </button>
            </div>
          </footer>
        </div>
      </section>

      {/* SECTION 3C: BAA FLAGSHIP INITIATIVE — GLOBAL YOUTH AI ENGINEERING & NYAIE */}
      <section className="border-b border-[#1A2233] bg-[#080C15]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono uppercase tracking-wider text-[#FFD700]">
                Flagship Department · Global Youth AI Engineering, Innovation &amp; Workforce Pipeline
              </div>
              <h2 className="text-2xl sm:text-4xl font-heading font-bold text-white tracking-tight">
                NYAIE (50,000 Youth Target) &amp; Four Global AI Programmes
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Train, engineer, innovate, and build across Nigeria&apos;s national AI workforce pipeline, Africa&apos;s continental cohorts, International multi-timezone teams, and our strictly safeguarded Children&apos;s AI Discovery hub (ages 6–17).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentPage('nyaie')}
              className="px-5 py-3 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs sm:text-sm flex items-center gap-2 transition shrink-0 cursor-pointer"
            >
              <span>Enter Flagship Youth AI Department</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {FLAGSHIP_PROGRAMMES.map((prog) => {
              const banner = PROGRAMME_BANNER_MAP[prog.id];
              const isMinor = prog.safeguardingTier === 'protected_minor';
              return (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => setCurrentPage(prog.id)}
                  className="group text-left rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/70 overflow-hidden transition flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="aspect-video w-full bg-[#050811] border-b border-[#182133] overflow-hidden">
                      <img
                        src={banner.src}
                        alt={banner.alt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 space-y-1.5">
                      <div className={`text-[11px] font-mono font-semibold ${isMinor ? 'text-emerald-400' : 'text-[#38BDF8]'}`}>
                        {prog.ageRangeLabel}
                      </div>
                      <h3 className="text-sm font-heading font-bold text-white group-hover:text-[#FFD700] transition">
                        {prog.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {prog.tagline}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 text-xs font-semibold text-[#FFD700] flex items-center gap-1">
                    <span>{isMinor ? 'Guardian Safe Portal' : 'Explore Programme'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: THREE FLAGSHIP ENTRY POINTS — BAA ACADEMY, ABU, UADC */}
      <section className="border-b border-[#1A2233] bg-[#07090F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-[#FFD700]">
              Core Institutional Pillars
            </div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
              Three Flagship Entry Points
            </h2>
            <p className="text-sm text-slate-400">
              Start directly in structured AI education, degree-level research labs, or distributed compute infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 1. BAA Academy */}
            <div className="rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/60 overflow-hidden transition flex flex-col justify-between">
              <div>
                <div className="h-44 w-full overflow-hidden bg-[#050811] border-b border-[#182133]">
                  <img
                    src="/assets/aistudio/baa_banner_for_courses_2a9e71cc.png"
                    alt="Billionaires AI Academy masterclass portal"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#FFD700] font-semibold">
                    <span>Pillar I · Masterclasses &amp; Smartboards</span>
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <h3 className="text-lg font-heading font-bold text-white">
                    Billionaires AI Academy
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Access 100 applied courses, multilingual live AI classrooms across 9 languages, Learn-to-Mine rewards, and 10x BaaCoin tuition collateral.
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage('academy')}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs transition cursor-pointer"
                >
                  Enter BAA Academy
                </button>
                <button
                  type="button"
                  onClick={openLiveClass}
                  className="px-3.5 py-2.5 rounded-xl bg-[#131B2E] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-slate-200 transition cursor-pointer"
                >
                  Live Class
                </button>
              </div>
            </div>

            {/* 2. Africa Blockchain University */}
            <div className="rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#38BDF8]/60 overflow-hidden transition flex flex-col justify-between">
              <div>
                <div className="h-44 w-full overflow-hidden bg-[#050811] border-b border-[#182133]">
                  <img
                    src="/assets/aistudio/africa_blockchain_university_4dedecab.png"
                    alt="Africa Blockchain University campus and cryptography labs"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#38BDF8] font-semibold">
                    <span>Pillar II · Research &amp; Faculty AI</span>
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <h3 className="text-lg font-heading font-bold text-white">
                    Africa Blockchain University
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Applied AI degree tracks, verifiable cryptography &amp; DeFi settlement labs, and embeddable department AI tutors built for partner institutions.
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6">
                <button
                  type="button"
                  onClick={() => setCurrentPage('university')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F] font-heading font-bold text-xs transition cursor-pointer"
                >
                  Explore University Programs
                </button>
              </div>
            </div>

            {/* 3. Universal Autonomous Data Center */}
            <div className="rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-emerald-400/60 overflow-hidden transition flex flex-col justify-between">
              <div>
                <div className="h-44 w-full overflow-hidden bg-[#050811] border-b border-[#182133]">
                  <img
                    src="/assets/aistudio/autonomous_data_center_banner_main_8cbfd540.png"
                    alt="Universal Autonomous Data Center distributed edge nodes"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold">
                    <span>Pillar III · Compute &amp; Renewable Nodes</span>
                    <Cpu className="w-4 h-4" />
                  </div>
                  <h3 className="text-lg font-heading font-bold text-white">
                    Universal Autonomous Data Center
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Connect smartphones, workstations, repair workshops, and solar-hydro GPU clusters into sandboxed commercial compute networks.
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage('uadc-lab')}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#07090F] font-heading font-bold text-xs transition cursor-pointer"
                >
                  Open UADC Lab
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage('datacenter')}
                  className="px-3.5 py-2.5 rounded-xl bg-[#131B2E] border border-[#243047] hover:border-emerald-400 text-xs font-semibold text-slate-200 transition cursor-pointer"
                >
                  Grid
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4B: DISCOVER BAA THROUGH AI EXPLAINER VIDEOS */}
      {homeExplainerCards.length > 0 && (
        <section className="border-b border-[#1A2233] bg-[#080C15]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-7">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-[#FFD700]" />
                  <span>New to BAA? Watch our 2-minute introduction</span>
                </div>
                <h2
                  className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  DISCOVER BAA THROUGH AI EXPLAINER VIDEOS
                </h2>
                <p className="text-sm text-slate-400">
                  Stream interactive walkthroughs for the Academy, UADC Compute Labs, Global Solution Factory, and Digital Economy—complete with timestamped AI Q&amp;A.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {homeExplainerCards[0] && (
                  <button
                    type="button"
                    onClick={() => openTheaterVideo(homeExplainerCards[0])}
                    className="px-4 py-2.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Watch 2-Min Intro</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCurrentPage('explainer-studio')}
                  className="px-4 py-2.5 rounded-xl bg-[#0E131F] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-white flex items-center gap-1.5 transition cursor-pointer"
                >
                  <span>Open AI Explainer Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {homeExplainerCards.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => openTheaterVideo(vid)}
                  className="group text-left rounded-xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/70 overflow-hidden transition flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="relative aspect-video w-full overflow-hidden bg-black border-b border-[#182133]">
                      <img
                        src={vid.thumbnailUrl}
                        alt={vid.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="w-10 h-10 rounded-full bg-[#FFD700] text-black flex items-center justify-center shadow">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </span>
                      </div>
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 border border-slate-700 text-[10px] font-mono text-white tabular-nums">
                        {Math.floor(vid.durationSeconds / 60)}:{String(vid.durationSeconds % 60).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="p-3.5 space-y-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 block truncate">
                        {vid.subtitle}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-[#FFD700] transition">
                        {vid.title}
                      </h3>
                    </div>
                  </div>
                  <div className="px-3.5 pb-3.5 text-[11px] font-semibold text-[#38BDF8] flex items-center gap-1">
                    <span>Play &amp; Ask AI</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: GLOBAL SOLUTION FACTORY FEATURE SECTION */}
      <section className="border-b border-[#1A2233] bg-[#0A0D15]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="text-xs font-semibold text-[#FFD700]">
                Flagship Engine · UADC Intelligence &amp; Foundry
              </div>
              <h2
                className="text-2xl sm:text-4xl font-heading font-bold text-white tracking-tight leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Global Solution Factory
              </h2>
              <p className="text-base font-medium text-[#38BDF8]">
                Discover the World&apos;s Needs. Invent the Future. Build Solutions. Sell Globally.
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Identify real operational challenges across 15 global domains—from agriculture, power grids, and healthcare diagnostics to financial rails—assemble tested prototypes inside sandboxed build pipelines, and publish finished solutions directly into international markets.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                  <div className="text-xs font-bold text-[#FFD700]">01. Global Needs Radar</div>
                  <div className="text-xs text-slate-400 mt-1">15 industry domains scanned for verified demand.</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                  <div className="text-xs font-bold text-[#38BDF8]">02. 10-Stage Invention Foundry</div>
                  <div className="text-xs text-slate-400 mt-1">Structured prototyping, QA audit &amp; IP minting.</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage('solution-factory')}
                  className="px-6 py-3 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-sm flex items-center gap-2 transition cursor-pointer"
                >
                  <span>Launch Global Solution Factory</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage('deal-room')}
                  className="px-5 py-3 rounded-xl bg-[#0E131F] border border-[#243047] hover:border-[#38BDF8] text-slate-200 text-sm font-semibold transition cursor-pointer"
                >
                  Global Deal Room
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#243047] bg-[#07090F]">
                <img
                  src="/assets/hero/feature_solution_blueprint.jpg"
                  alt="Global Solution Factory architectural engineering blueprint"
                  loading="lazy"
                  className="w-full h-auto block object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: EXPLORE THE WIDER DIGITAL ECONOMY & MONETIZATION OPPORTUNITIES */}
      <section className="border-b border-[#1A2233] bg-[#07090F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-semibold text-emerald-400">
                The Digital Economy · Learn. Create. Connect. Build. Monetize. Grow.
              </div>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                Digital Economy &amp; Infrastructure Opportunities
              </h2>
              <p className="text-sm text-slate-400">
                Connect classroom mastery to sandboxed hardware labs, containerized software engines, autonomous agent escrow contracts, and verifiable BaaCoin collateral.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <button
              type="button"
              onClick={() => setCurrentPage('ce-colony')}
              className="group text-left p-5 rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/70 transition flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#FFD700]/10 border border-[#FFD700]/30 flex items-center justify-center text-[#FFD700]">
                  <Wrench className="w-4 h-4" />
                </div>
                <h3 className="text-base font-heading font-bold text-white group-hover:text-[#FFD700] transition">
                  CE ColonyV12 Lab
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Monetize computer workshop compute, router telemetry, digitized records &amp; private AI appliances.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#38BDF8] flex items-center gap-1">
                <span>Open CE Colony</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage('m2m-ore')}
              className="group text-left p-5 rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-emerald-400/70 transition flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-400/10 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                  <Bot className="w-4 h-4" />
                </div>
                <h3 className="text-base font-heading font-bold text-white group-hover:text-emerald-400 transition">
                  Autonomous M2M Economy
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  UA-AIDC machine swarms executing escrow contracts, digital passports &amp; clearinghouse rules.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#38BDF8] flex items-center gap-1">
                <span>Explore M2M ORE</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage('code-vein')}
              className="group text-left p-5 rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#38BDF8]/70 transition flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#38BDF8]/10 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                  <Compass className="w-4 h-4" />
                </div>
                <h3 className="text-base font-heading font-bold text-white group-hover:text-[#38BDF8] transition">
                  Code Vein V13 Foundry
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Package APIs and containerized software modules bound cleanly to sovereign compute nodes.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#38BDF8] flex items-center gap-1">
                <span>Launch Code Vein</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage('wallet')}
              className="group text-left p-5 rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/70 transition flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#FFD700]/10 border border-[#FFD700]/30 flex items-center justify-center text-[#FFD700]">
                  <Coins className="w-4 h-4" />
                </div>
                <h3 className="text-base font-heading font-bold text-white group-hover:text-[#FFD700] transition">
                  BaaCoin Wallet &amp; Staking
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Manage earned study rewards, collateral unlocks, staking yield pools, and payouts.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#38BDF8] flex items-center gap-1">
                <span>Open Wallet</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>

          {/* 10x Collateral Allocation Calculator */}
          <div className="rounded-2xl bg-[#0E131F] border border-[#243047] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-medium text-[#38BDF8]">
                10x Collateral Allocation Calculator
              </div>
              <h3 className="text-2xl font-heading font-bold text-white">
                Preview Your BaaCoin Allocation
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Slide to compare tuition tiers and inspect your locked networth collateral and graduation unlock amount.
              </p>

              <div className="pt-2 space-y-2 tabular-nums">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Selected tuition tier</span>
                  <span className="text-[#FFD700] font-bold text-sm">${calcPrice} USD</span>
                </div>
                <input
                  type="range"
                  min="49"
                  max="299"
                  step="50"
                  value={calcPrice}
                  onChange={(e) => setCalcPrice(Number(e.target.value))}
                  aria-label="Select Tuition Tier"
                  className="w-full accent-[#FFD700] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>$49 Starter</span>
                  <span>$99 Standard</span>
                  <span>$199 Advanced</span>
                  <span>$299 Executive</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
              <div className="p-5 rounded-xl bg-[#090C14] border border-[#1B2436]">
                <div className="text-xs text-slate-400">Tuition paid</div>
                <div className="text-2xl font-heading font-bold text-white mt-1">${calcPrice}</div>
                <div className="text-xs text-slate-500 mt-1">100 courses accessible</div>
              </div>

              <div className="p-5 rounded-xl bg-[#090C14] border border-[#FFD700]/40">
                <div className="text-xs text-[#FFD700]">10x Collateral</div>
                <div className="text-2xl font-heading font-bold text-[#FFD700] mt-1">
                  {calcPrice * 10} BAA
                </div>
                <div className="text-xs text-slate-400 mt-1">${calcPrice * 10} collateral value</div>
              </div>

              <div className="p-5 rounded-xl bg-[#090C14] border border-[#38BDF8]/40">
                <div className="text-xs text-[#38BDF8]">Graduation unlock (20%)</div>
                <div className="text-2xl font-heading font-bold text-white mt-1">
                  {(calcPrice * 10 * 0.2).toFixed(0)} BAA
                </div>
                <div className="text-xs text-slate-400 mt-1">Spendable + daily vest</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: FEATURED LEARNING PROGRAMMES & INNOVATION LABS */}
      <section id="home-directory" className="border-b border-[#1A2233] bg-[#0A0D15]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
          {/* Featured 6 Courses */}
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-[#FFD700]">
                  100 Masterclasses · Featured Learning Programmes
                </div>
                <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                  Featured Academy Courses
                </h2>
                <p className="text-sm text-slate-400 max-w-2xl">
                  Start with any flagship track below or open the complete 100-course directory.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage('academy')}
                className="px-5 py-2.5 rounded-xl bg-[#0E131F] border border-[#27324A] hover:border-[#FFD700] text-xs font-semibold text-white transition flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View All 100 Courses</span>
                <ArrowRight className="w-4 h-4 text-[#FFD700]" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCourses.map((c) => (
                <div
                  key={c.id}
                  className="group bg-[#0E131F] rounded-2xl border border-[#1E273B] hover:border-[#FFD700]/60 overflow-hidden transition flex flex-col"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#07090F] border-b border-[#1E273B]">
                    <img
                      src={c.thumbnail_url}
                      alt={c.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCourse(c);
                      }}
                      className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-[#07090F]/90 hover:bg-[#FFD700] text-slate-200 hover:text-[#07090F] border border-[#27324A] text-[11px] font-medium transition flex items-center gap-1 cursor-pointer"
                      title="Change course banner photo"
                    >
                      <Camera className="w-3 h-3" />
                      <span>Photo</span>
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
                        <span className="truncate">{c.category}</span>
                        <span className="font-semibold text-[#FFD700] shrink-0">${c.price} USD</span>
                      </div>

                      <h3 className="font-heading font-bold text-white text-base leading-snug group-hover:text-[#FFD700] transition">
                        {c.title}
                      </h3>

                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {c.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#182032] space-y-3">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="text-slate-400">Networth allocation</span>
                        <span className="text-emerald-400 font-semibold">
                          +{c.baacoin_value} BaaCoin
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEnrollNow(c.id)}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-xs transition text-center cursor-pointer"
                        >
                          Enroll &amp; Mine
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectCourse(c.id)}
                          className="px-4 py-2.5 rounded-xl bg-[#131A2B] border border-[#243047] text-slate-200 hover:text-white text-xs font-medium transition cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 18-Hub Platform Map Directory */}
          <div className="pt-8 border-t border-[#182133] space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-medium text-[#38BDF8]">
                  Platform Map · Innovation Labs &amp; Learning Hubs
                </div>
                <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                  Choose Where You Want to Start
                </h2>
                <p className="text-sm text-slate-400">
                  Every core workspace is grouped below by purpose so you can jump straight into learning, lab engineering, or capital tools without searching.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                {DIRECTORY_TABS.map((tab) => {
                  const isActive = directoryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDirectoryFilter(tab.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#FFD700] text-[#07090F]'
                          : 'text-slate-300 hover:text-white hover:bg-[#161D2F]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDestinations.map((dest) => {
                const Icon = dest.icon;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => handleOpenDestination(dest.id)}
                    className="group text-left rounded-xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/70 overflow-hidden transition flex flex-col justify-between cursor-pointer"
                  >
                    <Hub4DStoryBanner dest={dest} />

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4 w-full">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-400 font-medium">
                            {dest.groupLabel}
                          </span>
                          <Icon className="w-4 h-4 text-[#FFD700] shrink-0" />
                        </div>
                        <h3 className="text-base font-heading font-bold text-white group-hover:text-[#FFD700] transition">
                          {dest.title}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {dest.summary}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] group-hover:text-[#FFD700] transition pt-1">
                        <span>{dest.actionLabel}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* System Architecture & Interactive 4D Map Switcher */}
          <div className="pt-8 border-t border-[#182133] space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#FFD700]">System Architecture</div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-white mt-1">
                  How Learning, Labs &amp; Infrastructure Connect
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0E131F] border border-[#1E273B]">
                <button
                  type="button"
                  onClick={() => setOverviewTab('steps')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    overviewTab === 'steps'
                      ? 'bg-[#FFD700] text-[#07090F]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  01. 3-Step Flow
                </button>
                <button
                  type="button"
                  onClick={() => setOverviewTab('pillars')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    overviewTab === 'pillars'
                      ? 'bg-[#FFD700] text-[#07090F]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  02. Pillar Breakdown
                </button>
                <button
                  type="button"
                  onClick={() => setOverviewTab('orbital')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                    overviewTab === 'orbital'
                      ? 'bg-[#38BDF8] text-[#07090F]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Orbit className="w-3.5 h-3.5" />
                  <span>03. 4D Ecosystem Map</span>
                </button>
              </div>
            </div>

            {overviewTab === 'steps' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
                  <div className="text-xs font-mono text-[#FFD700]">Step 01</div>
                  <h4 className="text-base font-heading font-bold text-white">
                    Enroll &amp; Receive 10x Collateral
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Choose any masterclass in the catalog. Tuition creates an immediate 10x BaaCoin allocation held toward your graduation milestone.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
                  <div className="text-xs font-mono text-[#FFD700]">Step 02</div>
                  <h4 className="text-base font-heading font-bold text-white">
                    Learn With Multilingual AI Tutors
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Study on interactive smartboards across 9 languages while completing verified practical lab tasks.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
                  <div className="text-xs font-mono text-[#FFD700]">Step 03</div>
                  <h4 className="text-base font-heading font-bold text-white">
                    Graduate, Publish &amp; Operate
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Mint your on-chain certificate, list verified prompt tools in the 60/40 marketplace, or connect hardware into sandboxed lab workloads.
                  </p>
                </div>
              </div>
            )}

            {overviewTab === 'pillars' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#FFD700]" />
                  <h4 className="text-base font-heading font-bold text-white">BAA Academy Governance</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Structured course progress tracking, smartboard Q&amp;A verification, and graduation NFT credentialing.
                  </p>
                </div>
                <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
                  <GraduationCap className="w-5 h-5 text-[#38BDF8]" />
                  <h4 className="text-base font-heading font-bold text-white">ABU Academic Research</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    University-partnered blockchain engineering tracks, applied cryptography labs, and faculty tutoring engines.
                  </p>
                </div>
                <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] space-y-2.5">
                  <Server className="w-5 h-5 text-emerald-400" />
                  <h4 className="text-base font-heading font-bold text-white">UADC Sovereign Grid</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Hydro and solar cluster coordination with sandboxed execution boundaries across CE ColonyV12 and UDWN nodes.
                  </p>
                </div>
              </div>
            )}

            {overviewTab === 'orbital' && (
              <div className="rounded-2xl border border-[#1E273B] overflow-hidden bg-[#07090F]">
                <Suspense
                  fallback={
                    <div className="h-[420px] flex items-center justify-center text-xs font-mono text-slate-400">
                      Loading 4D Ecosystem Map...
                    </div>
                  }
                >
                  <Baa4DEcosystemHero
                    onNavigate={setCurrentPage}
                    onSelectCourse={onSelectCourse}
                  />
                </Suspense>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 8: MARKETPLACE & DIGITAL ASSET OPPORTUNITIES */}
      <section className="border-b border-[#1A2233] bg-[#07090F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-semibold text-[#FFD700]">
                Asset Exchanges · Royalties &amp; Autonomous Commerce
              </div>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                Marketplace &amp; Digital Asset Opportunities
              </h2>
              <p className="text-sm text-slate-400">
                Publish verified AI workflows with a 60/40 creator split, trade physical and digital goods in multi-currency markets, or deploy autonomous AI teams.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <button
              type="button"
              onClick={() => setCurrentPage('marketplace')}
              className="group text-left rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/70 overflow-hidden transition flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="h-36 w-full bg-[#050811] border-b border-[#182133]">
                  <img
                    src="/assets/aistudio/dual_prompt_and_product_marketplace_banner_1a307613.png"
                    alt="60/40 Prompt & Asset Marketplace"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#FFD700] font-semibold">
                    <span>60/40 Royalties</span>
                    <Store className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-white group-hover:text-[#FFD700] transition">
                    Prompt &amp; Tutor Marketplace
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Monetize tested prompts, study assistants, and institutional embeds with transparent payouts.
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 text-xs font-semibold text-[#38BDF8] flex items-center gap-1">
                <span>Browse Marketplace</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage('general-marketplace')}
              className="group text-left rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#38BDF8]/70 overflow-hidden transition flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="h-36 w-full bg-[#050811] border-b border-[#182133]">
                  <img
                    src="/assets/hero/hero_digital_economy.jpg"
                    alt="General Marketplace across Africa and global commerce"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#38BDF8] font-semibold">
                    <span>Multi-Currency Market</span>
                    <ShoppingCart className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-white group-hover:text-[#38BDF8] transition">
                    General Commerce Market
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Verified technology hardware, commercial equipment &amp; real-world listings payable in NGN, USD, or BAA.
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 text-xs font-semibold text-[#38BDF8] flex items-center gap-1">
                <span>Visit General Market</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage('ai-workforce')}
              className="group text-left rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-emerald-400/70 overflow-hidden transition flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="h-36 w-full bg-[#050811] border-b border-[#182133]">
                  <img
                    src="/assets/aistudio/the_future_is_autonomous_69fb2bcc.jpg"
                    alt="Autonomous 24/7 AI Workforce deployment"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold">
                    <span>24/7 Operations</span>
                    <Radio className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-white group-hover:text-emerald-400 transition">
                    24/7 AI Workforce
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Configure specialized support, research, and workflow agents tailored to client organizations.
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 text-xs font-semibold text-[#38BDF8] flex items-center gap-1">
                <span>View Agent Workforce</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage('nova-protocol')}
              className="group text-left rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/70 overflow-hidden transition flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="h-36 w-full bg-[#050811] border-b border-[#182133]">
                  <img
                    src="/assets/hubs/hub_4d_nova_dna.jpg"
                    alt="NOVA V16 Origin DNA provenance and NFT certificate protection"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#FFD700] font-semibold">
                    <span>Provenance &amp; NFTs</span>
                    <Award className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-white group-hover:text-[#FFD700] transition">
                    NOVA Provenance &amp; NFTs
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Origin DNA attribution trees and on-chain graduation certificates verifiable globally.
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 text-xs font-semibold text-[#38BDF8] flex items-center gap-1">
                <span>Inspect NOVA V16</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 9: COMMUNITY, EVENTS & LIVE SPOTLIGHT ANNOUNCEMENTS */}
      <section className="border-b border-[#1A2233] bg-[#0A0D15]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
          {/* Live News Spotlight Preview */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#38BDF8] flex items-center gap-1.5">
                  <Newspaper className="w-3.5 h-3.5" />
                  <span>Live Spotlight &amp; Announcements</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-tight">
                  Latest AI News, Events &amp; Institutional Updates
                </h2>
              </div>

              <button
                type="button"
                onClick={() => handleOpenNewsStory()}
                className="px-4 py-2.5 rounded-xl bg-[#0E131F] border border-[#243047] hover:border-[#38BDF8] text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Open AI News Centre</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {spotlightPreviewStories.map((story) => {
                const isBaa = story.storyKind === 'baa_announcement';
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => handleOpenNewsStory(story.id)}
                    className="group text-left rounded-2xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/60 p-5 flex flex-col justify-between gap-4 transition cursor-pointer"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span
                          className={`px-2 py-0.5 rounded border font-semibold ${
                            isBaa
                              ? 'bg-[#FFD700]/10 text-[#FFD700] border-[#FFD700]/30'
                              : 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/30'
                          }`}
                        >
                          {isBaa ? 'BAA Announcement' : 'External News'}
                        </span>
                        <span className="text-slate-400 flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3 h-3" />
                          <span>{story.publishedDate}</span>
                        </span>
                      </div>

                      <h3 className="text-base font-heading font-bold text-white group-hover:text-[#FFD700] transition leading-snug">
                        {story.headline}
                      </h3>

                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                        {story.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#182032] flex items-center justify-between text-[11px] text-slate-400">
                      <span className="truncate">{story.sourceName}</span>
                      <span className="text-[#38BDF8] font-semibold flex items-center gap-1 shrink-0">
                        <span>Read story</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Community & University Proof */}
          <div className="pt-6 border-t border-[#182133] space-y-6">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-medium text-[#FFD700]">
                Community &amp; Institutional Proof
              </div>
              <h3 className="text-xl sm:text-2xl font-heading font-bold text-white tracking-tight">
                Graduates &amp; Partner Universities
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#FFD700]" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#FFD700]" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    &ldquo;When I graduated from the AI Instagram Millionaire course, my packaged prompt workflows sold 180 times in the Marketplace with a 60% creator royalty.&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-[#182032] text-xs">
                  <div className="font-bold text-white">Tunde Bakare</div>
                  <div className="text-slate-400">Lagos, Nigeria · Cohort Graduate</div>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#FFD700]" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#FFD700]" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    &ldquo;We embedded the AI Computer Science Mentor across our department so 1,200 students can access structured code reviews and Solidity guidance 24/7.&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-[#182032] text-xs">
                  <div className="font-bold text-white">Prof. Kwame Danquah</div>
                  <div className="text-slate-400">Accra, Ghana · Dean of Computing</div>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E273B] flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#FFD700]" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#FFD700]" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    &ldquo;Sharing a verifiable NFT certificate hash with prospective international clients helped establish technical credibility on day one.&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-[#182032] text-xs">
                  <div className="font-bold text-white">Fatima Oumar</div>
                  <div className="text-slate-400">Nairobi, Kenya · Web3 Consultant</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BaaFaqAccordion onNavigate={setCurrentPage} />

      {/* SECTION 10: MEMBERSHIP & REGISTRATION CALL TO ACTION */}
      <section className="bg-[#07090F] py-16 px-4 sm:px-6 lg:px-8 border-t border-[#1A2233]">
        <div className="max-w-3xl mx-auto text-center space-y-5">
          <div className="text-xs font-medium text-[#FFD700]">
            Membership &amp; Cohort Registration · 2026
          </div>

          <h2
            className="text-2xl sm:text-4xl font-heading font-bold text-white tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Start Learning, Building &amp; Operating Today
          </h2>

          <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            Enroll in any of the 100 masterclasses, launch your Student Portal, or access free starter guides to begin building in the sovereign AI economy.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCurrentPage('academy')}
              className="px-7 py-3.5 rounded-xl bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F] font-heading font-bold text-sm transition cursor-pointer"
            >
              Browse All 100 Courses
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage('dashboard')}
              className="px-6 py-3.5 rounded-xl bg-[#0E131F] border border-[#27324A] hover:border-[#38BDF8] text-white font-semibold text-sm transition cursor-pointer"
            >
              Open Student Portal
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage('free')}
              className="px-6 py-3.5 rounded-xl bg-[#0E131F] border border-[#27324A] hover:border-slate-400 text-slate-200 font-semibold text-sm transition cursor-pointer"
            >
              Free Starter Tools
            </button>
          </div>
        </div>
      </section>

      {editingCourse && (
        <Suspense fallback={null}>
          <CourseBannerEditModal
            course={editingCourse}
            isOpen={!!editingCourse}
            onClose={() => setEditingCourse(null)}
            onSaveBanner={updateCourseBanner}
          />
        </Suspense>
      )}
    </div>
  );
};

export default HomePage;
