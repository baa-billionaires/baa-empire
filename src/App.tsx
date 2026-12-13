import React, { Suspense, lazy, useState, useEffect } from 'react';
import { EcosystemProvider, useEcosystem } from './context/EcosystemContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminGate } from './components/AdminGate';
import { HomePage } from './pages/HomePage';
import { AmbienceProvider } from './context/AmbienceContext';
import { CertificateNFT } from './types';
import { ArrowLeft } from 'lucide-react';
import { ViewModeProvider } from './context/ViewModeContext';
import { DeviceViewportFrame } from './components/viewmodes/DeviceViewportFrame';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { HomepageSpotlightProvider, useHomepageSpotlight } from './context/HomepageSpotlightContext';
import { ExplainerProvider } from './context/ExplainerContext';
import { MediaRegistryProvider } from './context/MediaRegistryContext';
import { BaaSpotlightTicker } from './components/BaaSpotlightTicker';

// Route-split secondary pages & overlays for instant initial homepage paint
const Certificate = lazy(() => import('./components/Certificate').then((m) => ({ default: m.Certificate })));
const BaaLiveNewsHeader = lazy(() => import('./components/BaaLiveNewsHeader').then((m) => ({ default: m.BaaLiveNewsHeader })));
const BaaMiningLiveTicker = lazy(() => import('./components/BaaMiningLiveTicker').then((m) => ({ default: m.BaaMiningLiveTicker })));
const AmbienceBackground = lazy(() => import('./components/AmbienceBackground').then((m) => ({ default: m.AmbienceBackground })));
const AmbienceCustomizerModal = lazy(() => import('./components/AmbienceCustomizerModal').then((m) => ({ default: m.AmbienceCustomizerModal })));
const GlobalLiveClassroomModal = lazy(() => import('./components/GlobalLiveClassroomModal').then((m) => ({ default: m.GlobalLiveClassroomModal })));
const ComputerSmartReadingAssistant = lazy(() => import('./components/viewmodes/ComputerSmartReadingAssistant').then((m) => ({ default: m.ComputerSmartReadingAssistant })));
const ViewModeSwitcherBar = lazy(() => import('./components/viewmodes/ViewModeSwitcherBar').then((m) => ({ default: m.ViewModeSwitcherBar })));
const UniversalPageNavigator = lazy(() => import('./components/navigation/UniversalPageNavigator').then((m) => ({ default: m.UniversalPageNavigator })));
const FloatingNavDock = lazy(() => import('./components/navigation/FloatingNavDock').then((m) => ({ default: m.FloatingNavDock })));
const AllPagesDirectoryModal = lazy(() => import('./components/navigation/AllPagesDirectoryModal').then((m) => ({ default: m.AllPagesDirectoryModal })));
const BannerSpotlightManager = lazy(() => import('./components/admin/BannerSpotlightManager').then((m) => ({ default: m.BannerSpotlightManager })));
const ExplainerAdminManager = lazy(() => import('./components/admin/ExplainerAdminManager').then((m) => ({ default: m.ExplainerAdminManager })));
const ExplainerTheaterModal = lazy(() => import('./components/explainer/ExplainerTheaterModal').then((m) => ({ default: m.ExplainerTheaterModal })));
const GlobalCheckoutModal = lazy(() => import('./components/explainer/GlobalCheckoutModal').then((m) => ({ default: m.GlobalCheckoutModal })));
const AutonomousCyberEcoDashboard = lazy(() => import('./components/AutonomousCyberEcoDashboard').then((m) => ({ default: m.AutonomousCyberEcoDashboard })));
const AIRecruiterPortal = lazy(() => import('./components/AIRecruiterPortal').then((m) => ({ default: m.AIRecruiterPortal })));

const AcademyPage = lazy(() => import('./pages/AcademyPage').then((m) => ({ default: m.AcademyPage })));
const CourseDetailPage = lazy(() => import('./pages/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage })));
const LearnPage = lazy(() => import('./pages/LearnPage').then((m) => ({ default: m.LearnPage })));
const UniversityPage = lazy(() => import('./pages/UniversityPage').then((m) => ({ default: m.UniversityPage })));
const DataCenterPage = lazy(() => import('./pages/DataCenterPage').then((m) => ({ default: m.DataCenterPage })));
const GlobalSolutionFactoryPage = lazy(() => import('./pages/GlobalSolutionFactoryPage').then((m) => ({ default: m.GlobalSolutionFactoryPage })));
const ToolsPage = lazy(() => import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const EbooksPage = lazy(() => import('./pages/EbooksPage').then((m) => ({ default: m.EbooksPage })));
const MarketplacePage = lazy(() => import('./pages/MarketplacePage').then((m) => ({ default: m.MarketplacePage })));
const TutorDetailPage = lazy(() => import('./pages/TutorDetailPage').then((m) => ({ default: m.TutorDetailPage })));
const TutorEmbedPage = lazy(() => import('./pages/TutorEmbedPage').then((m) => ({ default: m.TutorEmbedPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const FreePage = lazy(() => import('./pages/FreePage').then((m) => ({ default: m.FreePage })));
const TVPage = lazy(() => import('./pages/TVPage').then((m) => ({ default: m.TVPage })));
const TVLivePage = lazy(() => import('./pages/TVLivePage').then((m) => ({ default: m.TVLivePage })));
const TVStudioPage = lazy(() => import('./pages/TVStudioPage').then((m) => ({ default: m.TVStudioPage })));
const TVWatchPage = lazy(() => import('./pages/TVWatchPage').then((m) => ({ default: m.TVWatchPage })));
const BountiesPage = lazy(() => import('./pages/BountiesPage').then((m) => ({ default: m.BountiesPage })));
const MarketingCommandPage = lazy(() => import('./pages/MarketingCommandPage').then((m) => ({ default: m.MarketingCommandPage })));
const SocialCommandPage = lazy(() => import('./pages/SocialCommandPage').then((m) => ({ default: m.SocialCommandPage })));
const WhatsAppBroadcastPage = lazy(() => import('./pages/WhatsAppBroadcastPage').then((m) => ({ default: m.WhatsAppBroadcastPage })));
const WhatsAppCloserPage = lazy(() => import('./pages/WhatsAppCloserPage').then((m) => ({ default: m.WhatsAppCloserPage })));
const WhatsAppContactsPage = lazy(() => import('./pages/WhatsAppContactsPage').then((m) => ({ default: m.WhatsAppContactsPage })));
const AdminTranslationsPage = lazy(() => import('./pages/AdminTranslationsPage').then((m) => ({ default: m.AdminTranslationsPage })));
const CourseStudioPage = lazy(() => import('./pages/CourseStudioPage').then((m) => ({ default: m.CourseStudioPage })));
const BulkGenerateVideosPage = lazy(() => import('./pages/BulkGenerateVideosPage').then((m) => ({ default: m.BulkGenerateVideosPage })));
const UADCLab = lazy(() => import('./pages/UADCLab').then((m) => ({ default: m.UADCLab })));
const CeColonyPage = lazy(() => import('./pages/CeColonyPage').then((m) => ({ default: m.CeColonyPage })));
const CodeVeinPage = lazy(() => import('./pages/CodeVeinPage').then((m) => ({ default: m.CodeVeinPage })));
const AurumColonyPage = lazy(() => import('./pages/AurumColonyPage').then((m) => ({ default: m.AurumColonyPage })));
const GenesisCommandPage = lazy(() => import('./pages/GenesisCommandPage').then((m) => ({ default: m.GenesisCommandPage })));
const MindHiveV20Page = lazy(() => import('./pages/MindHiveV20Page').then((m) => ({ default: m.MindHiveV20Page })));
const SocialHivePage = lazy(() => import('./pages/SocialHivePage').then((m) => ({ default: m.SocialHivePage })));
const MindHiveV22Page = lazy(() => import('./pages/MindHiveV22Page').then((m) => ({ default: m.MindHiveV22Page })));
const NovaProtocolPage = lazy(() => import('./pages/NovaProtocolPage').then((m) => ({ default: m.NovaProtocolPage })));
const M2MOrePage = lazy(() => import('./pages/M2MOrePage').then((m) => ({ default: m.M2MOrePage })));
const LeadsOutputDashboardPage = lazy(() => import('./pages/LeadsOutputDashboardPage').then((m) => ({ default: m.LeadsOutputDashboardPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const PartnersPage = lazy(() => import('./pages/PartnersPage').then((m) => ({ default: m.PartnersPage })));
const InvestorOnePagerPage = lazy(() => import('./pages/InvestorOnePagerPage').then((m) => ({ default: m.InvestorOnePagerPage })));
const WalletPage = lazy(() => import('./pages/WalletPage').then((m) => ({ default: m.WalletPage })));
const AIWorkforcePage = lazy(() => import('./pages/AIWorkforcePage').then((m) => ({ default: m.AIWorkforcePage })));
const OmniAdGrowthPage = lazy(() => import('./pages/OmniAdGrowthPage').then((m) => ({ default: m.OmniAdGrowthPage })));
const ExchangePage = lazy(() => import('./pages/ExchangePage').then((m) => ({ default: m.ExchangePage })));
const ReferralHubPage = lazy(() => import('./pages/ReferralHubPage').then((m) => ({ default: m.ReferralHubPage })));
const ProjectsFundingPage = lazy(() => import('./pages/ProjectsFundingPage').then((m) => ({ default: m.ProjectsFundingPage })));
const GeneralMarketplacePage = lazy(() => import('./pages/GeneralMarketplacePage').then((m) => ({ default: m.GeneralMarketplacePage })));
const AutonomousGrowthMafiaPage = lazy(() => import('./pages/AutonomousGrowthMafiaPage').then((m) => ({ default: m.AutonomousGrowthMafiaPage })));
const GrowthIntelligencePage = lazy(() => import('./pages/GrowthIntelligencePage').then((m) => ({ default: m.GrowthIntelligencePage })));
const GlobalDealRoomPage = lazy(() => import('./pages/GlobalDealRoomPage').then((m) => ({ default: m.GlobalDealRoomPage })));
const GlobalGovernanceInstitutePage = lazy(() => import('./pages/GlobalGovernanceInstitutePage').then((m) => ({ default: m.GlobalGovernanceInstitutePage })));
const GlobalPolicyObservatoryPage = lazy(() => import('./pages/GlobalPolicyObservatoryPage').then((m) => ({ default: m.GlobalPolicyObservatoryPage })));
const AINewsCentrePage = lazy(() => import('./pages/AINewsCentrePage').then((m) => ({ default: m.AINewsCentrePage })));
const ExplainerStudioPage = lazy(() => import('./pages/ExplainerStudioPage').then((m) => ({ default: m.ExplainerStudioPage })));
const GlobalYouthFlagshipPage = lazy(() => import('./pages/GlobalYouthFlagshipPage').then((m) => ({ default: m.GlobalYouthFlagshipPage })));
const FutureTechAcademyPage = lazy(() => import('./pages/FutureTechAcademyPage').then((m) => ({ default: m.FutureTechAcademyPage })));
const AegisNexusCommandPage = lazy(() => import('./pages/AegisNexusCommandPage').then((m) => ({ default: m.AegisNexusCommandPage })));
const ExpoverseUniversePage = lazy(() => import('./pages/expoverse/ExpoverseUniversePage').then((m) => ({ default: m.ExpoverseUniversePage })));
const ExpoverseOwnerCommandPage = lazy(() => import('./pages/expoverse/ExpoverseOwnerCommandPage').then((m) => ({ default: m.ExpoverseOwnerCommandPage })));
const GdixExchangePage = lazy(() => import('./pages/gdix/GdixExchangePage').then((m) => ({ default: m.GdixExchangePage })));
const GdixCommandPage = lazy(() => import('./pages/gdix/GdixCommandPage').then((m) => ({ default: m.GdixCommandPage })));
import { EXHIBITION_CITIES } from './data/expoverseCatalog';

const PageLoadingFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-[#07090F] px-4">
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="w-8 h-8 rounded-full border-2 border-[#FFD700] border-t-transparent animate-spin" />
      <p className="text-xs font-mono uppercase tracking-widest text-slate-400">
        Loading Module...
      </p>
    </div>
  </div>
);

function AppContent() {
  const { isAdmin } = useEcosystem();
  const { currentPage, navigateTo } = useNavigation();
  const { setSelectedNewsArticleId } = useHomepageSpotlight();

  const [selectedCourseId, setSelectedCourseId] = useState<string>('course-1');
  const [selectedTutorId, setSelectedTutorId] = useState<string>('tutor-1');
  const [selectedShowId, setSelectedShowId] = useState<string>('show-1');
  const [selectedProgrammeSlug, setSelectedProgrammeSlug] = useState<string | undefined>(undefined);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateNFT | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // Sync with browser hash / path if desired
  useEffect(() => {
    const handleHashChange = () => {
      // Check pathname first
      if (window.location.pathname === '/investor-one-pager' || window.location.pathname === '/investor-one-pager/') {
        navigateTo('investor-one-pager');
        return;
      }
      if (window.location.pathname === '/wallet' || window.location.pathname === '/wallet/') {
        navigateTo('wallet');
        return;
      }
      if (window.location.pathname === '/ai-workforce' || window.location.pathname === '/ai-workforce/') {
        navigateTo('ai-workforce');
        return;
      }
      if (window.location.pathname === '/omni-ad-swarm' || window.location.pathname === '/omni-ad-swarm/') {
        navigateTo('omni-ad-swarm');
        return;
      }
      if (window.location.pathname === '/exchange' || window.location.pathname === '/exchange/') {
        navigateTo('exchange');
        return;
      }
      if (window.location.pathname === '/cyber-eco' || window.location.pathname === '/cyber-eco/') {
        navigateTo('cyber-eco');
        return;
      }
      if (window.location.pathname === '/referrals' || window.location.pathname === '/referral-hub') {
        navigateTo('referrals');
        return;
      }
      if (window.location.pathname === '/projects' || window.location.pathname === '/funding') {
        navigateTo('projects');
        return;
      }
      if (window.location.pathname === '/general-marketplace' || window.location.pathname === '/general-market') {
        navigateTo('general-marketplace');
        return;
      }

      if (window.location.pathname === '/deal-room' || window.location.pathname === '/funding-exchange' || window.location.pathname === '/deals') {
        navigateTo('deal-room');
        return;
      }

      if (window.location.pathname === '/governance' || window.location.pathname === '/policy-institute' || window.location.pathname === '/principles') {
        navigateTo('governance');
        return;
      }

      if (window.location.pathname === '/observatory' || window.location.pathname === '/policy-observatory' || window.location.pathname === '/policy') {
        navigateTo('observatory');
        return;
      }

      if (window.location.pathname === '/recruiter' || window.location.pathname === '/ai-recruiter' || window.location.pathname === '/scout') {
        navigateTo('recruiter');
        return;
      }

      if (window.location.pathname === '/growth-mafia' || window.location.pathname === '/mafia' || window.location.pathname === '/growth') {
        navigateTo('growth-mafia');
        return;
      }

      if (window.location.pathname === '/uaaig' || window.location.pathname === '/compute-passport' || window.location.pathname === '/passport') {
        navigateTo('uaaig');
        return;
      }

      if (window.location.pathname === '/ce-colony' || window.location.pathname === '/colony-v12' || window.location.pathname === '/computer-engineering') {
        navigateTo('ce-colony');
        return;
      }

      if (window.location.pathname === '/code-vein' || window.location.pathname === '/vein' || window.location.pathname === '/colony-v13' || window.location.pathname === '/software-economy') {
        navigateTo('code-vein');
        return;
      }

      if (window.location.pathname === '/aurum' || window.location.pathname === '/aurum-colony' || window.location.pathname === '/colony-v13-aurum' || window.location.pathname === '/digital-assets') {
        navigateTo('aurum-colony');
        return;
      }

      if (window.location.pathname === '/genesis' || window.location.pathname === '/mind-hive' || window.location.pathname === '/genesis-engine' || window.location.pathname === '/colony-v17') {
        navigateTo('genesis');
        return;
      }

      if (window.location.pathname === '/mindhive-v20' || window.location.pathname === '/v20' || window.location.pathname === '/knowledge-civilization' || window.location.pathname === '/mindhive') {
        navigateTo('mindhive-v20');
        return;
      }

      if (window.location.pathname === '/social-hive' || window.location.pathname === '/socialhive' || window.location.pathname === '/v21' || window.location.pathname === '/social-mining') {
        navigateTo('social-hive');
        return;
      }

      if (window.location.pathname === '/mindhive-v22' || window.location.pathname === '/v22' || window.location.pathname === '/knowledge-capital' || window.location.pathname === '/atlas') {
        navigateTo('mindhive-v22');
        return;
      }

      if (window.location.pathname === '/kcx') {
        navigateTo('kcx');
        return;
      }

      if (window.location.pathname === '/gka') {
        navigateTo('gka');
        return;
      }

      if (window.location.pathname === '/havc') {
        navigateTo('havc');
        return;
      }

      if (window.location.pathname === '/nova' || window.location.pathname === '/nova-protocol' || window.location.pathname === '/living-internet') {
        navigateTo('nova-protocol');
        return;
      }

      if (window.location.pathname === '/leads' || window.location.pathname === '/leads-dashboard' || window.location.pathname === '/leads-output') {
        navigateTo('leads-dashboard');
        return;
      }

      if (window.location.pathname === '/m2m' || window.location.pathname === '/m2m-ore' || window.location.pathname === '/machine-economy') {
        navigateTo('m2m-ore');
        return;
      }

      if (window.location.pathname === '/growth-intelligence' || window.location.pathname === '/growth-os') {
        navigateTo('growth-intelligence');
        return;
      }

      if (window.location.pathname === '/solution-factory' || window.location.pathname === '/global-solution-factory') {
        navigateTo('solution-factory');
        return;
      }

      if (window.location.pathname === '/news-centre' || window.location.pathname === '/ai-news') {
        navigateTo('news-centre');
        return;
      }

      if (window.location.pathname === '/banner-spotlight-admin') {
        navigateTo('banner-spotlight-admin');
        return;
      }

      if (window.location.pathname === '/nyaie' || window.location.pathname === '/youth-ai') {
        navigateTo('nyaie');
        return;
      }
      if (window.location.pathname === '/africa-youth-ai') {
        navigateTo('africa-youth-ai');
        return;
      }
      if (window.location.pathname === '/intl-youth-ai') {
        navigateTo('intl-youth-ai');
        return;
      }
      if (window.location.pathname === '/children-ai') {
        navigateTo('children-ai');
        return;
      }
      if (
        window.location.pathname === '/future-academy' ||
        window.location.pathname === '/future-tech-academy' ||
        window.location.pathname === '/certification-academy'
      ) {
        navigateTo('future-academy');
        return;
      }

      if (window.location.pathname === '/aegis-nexus') {
        navigateTo('aegis-nexus');
        return;
      }

      if (window.location.pathname === '/expoverse' || window.location.pathname === '/expo') {
        navigateTo('expoverse');
        return;
      }
      if (window.location.pathname === '/expoverse-cities') {
        setSelectedProgrammeSlug(undefined);
        navigateTo('expoverse-cities');
        return;
      }
      if (window.location.pathname === '/expoverse-programmes') {
        setSelectedProgrammeSlug(undefined);
        navigateTo('expoverse-programmes');
        return;
      }
      if (window.location.pathname.startsWith('/expoverse-programmes/')) {
        const slug = window.location.pathname.replace('/expoverse-programmes/', '').replace(/\/+$/, '');
        setSelectedProgrammeSlug(slug || undefined);
        navigateTo('expoverse-programmes');
        return;
      }
      if (window.location.pathname === '/expoverse-exhibitor') {
        setSelectedProgrammeSlug(undefined);
        navigateTo('expoverse-exhibitor');
        return;
      }
      if (window.location.pathname === '/expoverse-events') {
        setSelectedProgrammeSlug(undefined);
        navigateTo('expoverse-events');
        return;
      }
      if (window.location.pathname === '/expoverse-sponsors') {
        setSelectedProgrammeSlug(undefined);
        navigateTo('expoverse-sponsors');
        return;
      }
      if (window.location.pathname === '/expoverse-owner') {
        setSelectedProgrammeSlug(undefined);
        navigateTo('expoverse-owner');
        return;
      }
      if (window.location.pathname === '/gdix' || window.location.pathname === '/amin') {
        navigateTo('gdix');
        return;
      }
      if (window.location.pathname === '/gdix-command' || window.location.pathname === '/gdix-owner') {
        navigateTo('gdix-command');
        return;
      }

      const hash = window.location.hash.replace('#', '');
      if (hash) {
        if (hash.startsWith('learn/')) {
          setSelectedCourseId(hash.replace('learn/', ''));
          navigateTo('learn');
        } else if (hash.startsWith('tutor/')) {
          setSelectedTutorId(hash.replace('tutor/', ''));
          navigateTo('tutor-detail');
        } else if (hash.startsWith('embed/tutor/')) {
          setSelectedTutorId(hash.replace('embed/tutor/', ''));
          navigateTo('embed-tutor');
        } else if (hash.startsWith('show/')) {
          setSelectedShowId(hash.replace('show/', ''));
          navigateTo('tv-watch');
        } else if (hash.startsWith('expoverse-programmes/')) {
          const slug = hash.replace('expoverse-programmes/', '').replace(/\/+$/, '');
          setSelectedProgrammeSlug(slug || undefined);
          navigateTo('expoverse-programmes');
        } else if (hash === 'admin') {
          navigateTo('admin');
        } else if (hash === 'aegis-nexus') {
          navigateTo('aegis-nexus');
        } else if (hash === 'deal-room' || hash === 'funding-exchange' || hash === 'deals') {
          navigateTo('deal-room');
        } else if (hash === 'observatory' || hash === 'policy-observatory' || hash === 'policy') {
          navigateTo('observatory');
        } else if (hash === 'governance' || hash === 'policy-institute' || hash === 'principles') {
          navigateTo('governance');
        } else if (hash === 'recruiter' || hash === 'ai-recruiter' || hash === 'scout') {
          navigateTo('recruiter');
        } else if (hash === 'growth-mafia' || hash === 'mafia' || hash === 'growth') {
          navigateTo('growth-mafia');
        } else if (hash === 'referral-hub' || hash === 'referrals') {
          navigateTo('referrals');
        } else if (hash === 'funding' || hash === 'projects') {
          navigateTo('projects');
        } else if (hash === 'general-marketplace' || hash === 'general-market') {
          navigateTo('general-marketplace');
        } else if (hash === 'library') {
          navigateTo('ebooks');
        } else if (hash === 'ai-news' || hash === 'news' || hash === 'news-centre') {
          navigateTo('news-centre');
        } else if (hash === 'banner-spotlight-admin') {
          navigateTo('banner-spotlight-admin');
        } else if (hash === 'explainer-studio' || hash === 'explainers') {
          navigateTo('explainer-studio');
        } else if (hash === 'explainer-admin') {
          navigateTo('explainer-admin');
        } else if ([
          'home', 'deal-room', 'observatory', 'governance', 'recruiter', 'wallet', 'uadc-lab', 'ce-colony', 'code-vein', 'aurum-colony', 'aurum', 'genesis', 'mind-hive', 'uaaig', 'investor-one-pager', 'about', 'partners', 'academy', 'university', 'datacenter', 'tools', 'ebooks', 'library',
          'marketplace', 'dashboard', 'free', 'tv', 'tv-live', 'tv-studio',
          'bounties', 'marketing', 'social', 'whatsapp-broadcast', 
          'whatsapp-closer', 'whatsapp-contacts', 'translations', 
          'course-studio', 'bulk-videos', 'ai-workforce', 'omni-ad-swarm', 'exchange', 'cyber-eco', 'referrals', 'projects', 'general-marketplace', 'growth-mafia', 'mafia',
          'mindhive-v20', 'social-hive', 'mindhive-v22', 'v22', 'kcx', 'gka', 'havc',
          'nova-protocol', 'nova', 'm2m-ore', 'm2m', 'leads-dashboard', 'leads', 'growth-intelligence', 'growth-os', 'solution-factory',
          'news-centre', 'banner-spotlight-admin', 'explainer-studio', 'explainer-admin',
          'nyaie', 'youth-ai', 'africa-youth-ai', 'intl-youth-ai', 'children-ai',
          'future-academy', 'future-tech-academy', 'certification-academy',
          'expoverse', 'expo', 'expoverse-cities', 'expoverse-programmes', 'expoverse-exhibitor', 'expoverse-events', 'expoverse-sponsors', 'expoverse-owner'
        ].includes(hash)) {
          if (hash === 'expoverse-programmes') setSelectedProgrammeSlug(undefined);
          navigateTo(hash === 'library' ? 'ebooks' : (hash === 'mafia' ? 'growth-mafia' : (hash === 'aurum' ? 'aurum-colony' : (hash === 'mind-hive' ? 'genesis' : (hash === 'v22' ? 'mindhive-v22' : (hash === 'nova' ? 'nova-protocol' : (hash === 'm2m' ? 'm2m-ore' : (hash === 'leads' ? 'leads-dashboard' : (hash === 'growth-os' ? 'growth-intelligence' : (hash === 'youth-ai' ? 'nyaie' : ((hash === 'future-tech-academy' || hash === 'certification-academy') ? 'future-academy' : (hash === 'expo' ? 'expoverse' : hash))))))))))));
        }
      }

    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [navigateTo]);

  const handleNav = (page: string) => {
    if (page !== 'expoverse-programmes') {
      setSelectedProgrammeSlug(undefined);
    } else {
      setSelectedProgrammeSlug(undefined);
    }
    navigateTo(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSpotlightStory = (articleId?: string) => {
    setSelectedNewsArticleId(articleId || null);
    handleNav('news-centre');
  };

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    navigateTo('course-detail');
    window.location.hash = `course/${courseId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartLearning = (courseId: string) => {
    setSelectedCourseId(courseId);
    navigateTo('learn');
    window.location.hash = `learn/${courseId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTutor = (tutorId: string) => {
    setSelectedTutorId(tutorId);
    navigateTo('tutor-detail');
    window.location.hash = `tutor/${tutorId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWatchShow = (showId: string) => {
    setSelectedShowId(showId);
    navigateTo('tv-watch');
    window.location.hash = `show/${showId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCertificate = (cert: CertificateNFT) => {
    setSelectedCertificate(cert);
    navigateTo('certificate-view');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // If in pure iframe embed mode:
  if (currentPage === 'embed-tutor') {
    return (
      <Suspense fallback={<PageLoadingFallback />}>
        <TutorEmbedPage tutorId={selectedTutorId} />
      </Suspense>
    );
  }

  return (
    <DeviceViewportFrame>
      <div className="min-h-screen text-slate-100 flex flex-col font-sans relative bg-[#07090F] overflow-x-hidden">
      {/* Dynamic Animated Canvas & Video Ambience Background (inner workspace pages) */}
      {currentPage !== 'home' && (
        <Suspense fallback={null}>
          <AmbienceBackground />
        </Suspense>
      )}

      {/* Top Autonomous Live Breaking Video News & Headlines Header (inner pages) */}
      {currentPage !== 'home' && (
        <Suspense fallback={null}>
          <BaaLiveNewsHeader onNavigate={handleNav} />
        </Suspense>
      )}

      <Navbar
        currentPage={currentPage}
        setCurrentPage={handleNav}
        openAdminModal={() => setIsAdminModalOpen(true)}
      />

      {/* Permanent BAA AI Spotlight Live News Ticker directly beneath navigation */}
      {(currentPage === 'home' || currentPage === 'news-centre') && (
        <BaaSpotlightTicker onOpenStory={handleOpenSpotlightStory} />
      )}

      {/* Universal Sub-Header Navigation Bar (inner pages) */}
      {currentPage !== 'home' && (
        <Suspense fallback={null}>
          <UniversalPageNavigator />
        </Suspense>
      )}

      {/* Real-Time BaaCoin Mining Telemetry Marquee Ticker (inner pages) */}
      {currentPage !== 'home' && (
        <Suspense fallback={null}>
          <BaaMiningLiveTicker onNavigate={handleNav} />
        </Suspense>
      )}

      <main className="flex-1 min-w-0 w-full">
        <Suspense fallback={<PageLoadingFallback />}>
        {currentPage === 'home' && (
          <HomePage
            setCurrentPage={handleNav}
            onSelectCourse={handleSelectCourse}
          />
        )}

        {currentPage === 'news-centre' && (
          <AINewsCentrePage onNavigate={handleNav} />
        )}

        {currentPage === 'banner-spotlight-admin' && (
          <BannerSpotlightManager onNavigate={handleNav} />
        )}

        {currentPage === 'explainer-studio' && (
          <ExplainerStudioPage />
        )}

        {currentPage === 'explainer-admin' && (
          <ExplainerAdminManager onNavigate={handleNav} />
        )}

        {(currentPage === 'nyaie' ||
          currentPage === 'africa-youth-ai' ||
          currentPage === 'intl-youth-ai' ||
          currentPage === 'children-ai') && (
          <GlobalYouthFlagshipPage
            initialProgramme={
              currentPage === 'africa-youth-ai'
                ? 'africa-youth-ai'
                : currentPage === 'intl-youth-ai'
                ? 'intl-youth-ai'
                : currentPage === 'children-ai'
                ? 'children-ai'
                : 'nyaie'
            }
            initialSection={currentPage === 'nyaie' ? 'overview' : 'programmes'}
            onNavigateEcosystem={handleNav}
          />
        )}

        {currentPage === 'academy' && (
          <AcademyPage
            onSelectCourse={handleSelectCourse}
          />
        )}

        {currentPage === 'future-academy' && (
          <FutureTechAcademyPage
            onNavigateEcosystem={handleNav}
            onOpenAdminLogin={() => setIsAdminModalOpen(true)}
          />
        )}

        {(currentPage === 'expoverse' ||
          currentPage === 'expoverse-cities' ||
          currentPage === 'expoverse-programmes' ||
          currentPage === 'expoverse-exhibitor' ||
          currentPage === 'expoverse-events' ||
          currentPage === 'expoverse-sponsors') && (
          <ExpoverseUniversePage
            initialTab={
              currentPage === 'expoverse-cities'
                ? 'cities'
                : currentPage === 'expoverse-programmes'
                ? 'programmes'
                : currentPage === 'expoverse-exhibitor'
                ? 'exhibitor'
                : currentPage === 'expoverse-events'
                ? 'events'
                : currentPage === 'expoverse-sponsors'
                ? 'sponsors'
                : 'entrance'
            }
            initialProgrammeSlug={currentPage === 'expoverse-programmes' ? selectedProgrammeSlug : undefined}
            onNavigateEcosystem={handleNav}
          />
        )}

        {currentPage === 'expoverse-owner' && (
          isAdmin ? (
            <ExpoverseOwnerCommandPage
              cities={EXHIBITION_CITIES}
              onBack={() => handleNav('expoverse')}
            />
          ) : (
            <AdminGate
              targetFeatureName="BAA EXPOVERSE — Private Owner Command Centre"
              onBackToPublic={() => handleNav('expoverse')}
              onSuccess={() => handleNav('expoverse-owner')}
            />
          )
        )}

        {currentPage === 'gdix' && (
          <GdixExchangePage isAdmin={isAdmin} onNavigate={handleNav} />
        )}

        {currentPage === 'gdix-command' && (
          isAdmin ? (
            <GdixCommandPage
              onBack={() => handleNav('admin')}
              onOpenExchange={() => handleNav('gdix')}
            />
          ) : (
            <AdminGate
              targetFeatureName="BAA G-DIX — Global Data Economic Command Centre"
              onBackToPublic={() => handleNav('gdix')}
              onSuccess={() => handleNav('gdix-command')}
            />
          )
        )}

        {currentPage === 'course-detail' && (
          <CourseDetailPage
            courseId={selectedCourseId}
            onBack={() => handleNav('academy')}
            onStartLearning={handleStartLearning}
          />
        )}

        {currentPage === 'learn' && (
          <LearnPage
            courseId={selectedCourseId}
            onBack={() => handleNav('academy')}
            onNavigateToMarketplace={() => handleNav('marketplace')}
          />
        )}

        {currentPage === 'university' && (
          <UniversityPage
            onNavigateToAcademy={() => handleNav('academy')}
          />
        )}

        {currentPage === 'wallet' && (
          <WalletPage onNavigate={handleNav} />
        )}

        {currentPage === 'uaaig' && (
          <UADCLab onNavigate={handleNav} initialTab="uaaig" />
        )}

        {currentPage === 'uadc-lab' && (
          <UADCLab onNavigate={handleNav} initialTab="uadc-command" />
        )}

        {currentPage === 'udwn' && (
          <UADCLab onNavigate={handleNav} initialTab="udwn" />
        )}

        {currentPage === 'ce-colony' && (
          <CeColonyPage onNavigate={handleNav} />
        )}

        {currentPage === 'code-vein' && (
          <CodeVeinPage onNavigate={handleNav} />
        )}

        {(currentPage === 'aurum-colony' || currentPage === 'aurum') && (
          <AurumColonyPage />
        )}

        {(currentPage === 'genesis' || currentPage === 'mind-hive') && (
          <GenesisCommandPage />
        )}

        {(currentPage === 'mindhive-v20' || currentPage === 'v20') && (
          <MindHiveV20Page onNavigate={handleNav} />
        )}

        {(currentPage === 'social-hive' || currentPage === 'socialhive' || currentPage === 'v21') && (
          <SocialHivePage onNavigate={handleNav} />
        )}

        {(currentPage === 'mindhive-v22' || currentPage === 'v22') && (
          <MindHiveV22Page initialSystem="hub" onNavigate={handleNav} />
        )}

        {currentPage === 'kcx' && (
          <MindHiveV22Page initialSystem="kcx" onNavigate={handleNav} />
        )}

        {currentPage === 'gka' && (
          <MindHiveV22Page initialSystem="gka" onNavigate={handleNav} />
        )}

        {currentPage === 'havc' && (
          <MindHiveV22Page initialSystem="havc" onNavigate={handleNav} />
        )}

        {(currentPage === 'nova-protocol' || currentPage === 'nova') && (
          <NovaProtocolPage onNavigate={handleNav} />
        )}

        {(currentPage === 'm2m-ore' || currentPage === 'm2m') && (
          <M2MOrePage onNavigate={handleNav} />
        )}

        {(currentPage === 'leads-dashboard' || currentPage === 'leads') && (
          <LeadsOutputDashboardPage onNavigate={handleNav} />
        )}

        {currentPage === 'investor-one-pager' && (
          <InvestorOnePagerPage onBack={() => handleNav('home')} onNavigate={handleNav} />
        )}

        {currentPage === 'about' && (
          <AboutPage onNavigate={handleNav} />
        )}

        {currentPage === 'partners' && (
          <PartnersPage onNavigate={handleNav} />
        )}

        {currentPage === 'ai-workforce' && (
          <AIWorkforcePage />
        )}

        {currentPage === 'omni-ad-swarm' && (
          <OmniAdGrowthPage />
        )}

        {currentPage === 'growth-mafia' && (
          <AutonomousGrowthMafiaPage onNavigate={handleNav} />
        )}

        {(currentPage === 'growth-intelligence' || currentPage === 'growth-os') && (
          <GrowthIntelligencePage onNavigate={handleNav} />
        )}

        {currentPage === 'exchange' && (
          <ExchangePage />
        )}

        {currentPage === 'cyber-eco' && (
          <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <AutonomousCyberEcoDashboard onNavigate={handleNav} />
          </div>
        )}

        {currentPage === 'referrals' && (
          <ReferralHubPage />
        )}

        {currentPage === 'projects' && (
          <ProjectsFundingPage />
        )}

        {currentPage === 'deal-room' && (
          <GlobalDealRoomPage onNavigate={handleNav} />
        )}

        {currentPage === 'governance' && (
          <GlobalGovernanceInstitutePage onNavigate={handleNav} />
        )}

        {currentPage === 'observatory' && (
          <GlobalPolicyObservatoryPage onNavigate={handleNav} />
        )}

        {currentPage === 'recruiter' && (
          <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <AIRecruiterPortal
              onNavigateToAcademy={() => handleNav('academy')}
              onNavigateToDealRoom={() => handleNav('deal-room')}
              onOpenLeadsDashboard={() => handleNav('leads-dashboard')}
            />
          </div>
        )}


        {currentPage === 'datacenter' && (
          <DataCenterPage onNavigate={handleNav} />
        )}

        {currentPage === 'solution-factory' && (
          <GlobalSolutionFactoryPage onNavigate={handleNav} />
        )}

        {currentPage === 'tools' && (
          <ToolsPage />
        )}

        {currentPage === 'ebooks' && (
          <EbooksPage 
            onNavigateToCourse={handleSelectCourse}
            onNavigateToAcademy={() => handleNav('academy')}
          />
        )}

        {currentPage === 'marketplace' && (
          <MarketplacePage
            onSelectTutor={handleSelectTutor}
            onSelectCertificate={handleSelectCertificate}
          />
        )}

        {currentPage === 'general-marketplace' && (
          <GeneralMarketplacePage
            onNavigateToAcademy={() => handleNav('academy')}
            onNavigateToWallet={() => handleNav('wallet')}
          />
        )}

        {currentPage === 'tutor-detail' && (
          <TutorDetailPage
            tutorId={selectedTutorId}
            onBack={() => handleNav('marketplace')}
            onViewCertificate={handleSelectCertificate}
          />
        )}

        {/* AI TV Routes */}
        {currentPage === 'tv' && (
          <TVPage
            onWatchShow={handleWatchShow}
            onOpenLive={() => handleNav('tv-live')}
            onOpenStudio={() => handleNav('tv-studio')}
          />
        )}

        {currentPage === 'tv-live' && (
          <TVLivePage
            onBack={() => handleNav('tv')}
          />
        )}

        {currentPage === 'tv-studio' && (
          <TVStudioPage
            onBack={() => handleNav('tv')}
          />
        )}

        {currentPage === 'tv-watch' && (
          <TVWatchPage
            showId={selectedShowId}
            onBack={() => handleNav('tv')}
            onCloneShow={() => handleNav('tv-studio')}
          />
        )}

        {/* Bounties & Learn-to-Own */}
        {currentPage === 'bounties' && (
          <BountiesPage />
        )}

        {/* Autonomous Admin Command Routes (Guarded for Admins Only) */}
        {currentPage === 'marketing' && (
          isAdmin ? (
            <MarketingCommandPage onBack={() => handleNav('admin')} />
          ) : (
            <AdminGate
              targetFeatureName="Marketing Command Center (Multi-Channel Ads)"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('marketing')}
            />
          )
        )}

        {currentPage === 'social' && (
          isAdmin ? (
            <SocialCommandPage onBack={() => handleNav('admin')} />
          ) : (
            <AdminGate
              targetFeatureName="Social Media Autopilot (AI Viral Poster)"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('social')}
            />
          )
        )}

        {currentPage === 'whatsapp-broadcast' && (
          isAdmin ? (
            <WhatsAppBroadcastPage onBack={() => handleNav('admin')} />
          ) : (
            <AdminGate
              targetFeatureName="WhatsApp Mass Broadcast Console"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('whatsapp-broadcast')}
            />
          )
        )}

        {currentPage === 'whatsapp-closer' && (
          isAdmin ? (
            <WhatsAppCloserPage onBack={() => handleNav('admin')} onNavigate={handleNav} />
          ) : (
            <AdminGate
              targetFeatureName="WhatsApp 24/7 AI Closer Bot"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('whatsapp-closer')}
            />
          )
        )}

        {currentPage === 'whatsapp-contacts' && (
          isAdmin ? (
            <WhatsAppContactsPage onBack={() => handleNav('admin')} />
          ) : (
            <AdminGate
              targetFeatureName="WhatsApp Scraper &amp; Verified CRM"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('whatsapp-contacts')}
            />
          )
        )}

        {currentPage === 'translations' && (
          isAdmin ? (
            <AdminTranslationsPage onBack={() => handleNav('admin')} />
          ) : (
            <AdminGate
              targetFeatureName="Pan-African AI Course Translator"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('translations')}
            />
          )
        )}

        {currentPage === 'course-studio' && (
          isAdmin ? (
            <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-6">
              <button
                onClick={() => handleNav('admin')}
                className="flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Admin Vault</span>
              </button>
              <CourseStudioPage />
            </div>
          ) : (
            <AdminGate
              targetFeatureName="AI Video Course Studio"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('course-studio')}
            />
          )
        )}

        {currentPage === 'bulk-videos' && (
          isAdmin ? (
            <BulkGenerateVideosPage onBack={() => handleNav('admin')} />
          ) : (
            <AdminGate
              targetFeatureName="Bulk 100 Course Video Generator"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('bulk-videos')}
            />
          )
        )}

        {currentPage === 'certificate-view' && selectedCertificate && (
          <div className="min-h-screen bg-black text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto mb-6">
              <button
                onClick={() => handleNav('marketplace')}
                className="flex items-center gap-2 text-sm text-zinc-400 hover:text-[#FFD700] transition font-mono"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Marketplace</span>
              </button>
            </div>
            <div className="text-center mb-8">
              <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                ON-CHAIN PROOF OF MASTERY
              </span>
              <h1 className="text-3xl font-heading font-black text-white mt-1">
                Verified Sovereign Certificate
              </h1>
            </div>
            <Certificate certificate={selectedCertificate} showActions={true} />
          </div>
        )}

        {currentPage === 'dashboard' && (
          <DashboardPage
            onContinueCourse={handleStartLearning}
            onNavigateToAcademy={() => handleNav('academy')}
            onNavigateToMarketplace={() => handleNav('marketplace')}
          />
        )}

        {currentPage === 'admin' && (
          isAdmin ? (
            <AdminPage onNavigate={handleNav} />
          ) : (
            <AdminGate
              targetFeatureName="Admin Command Vault &amp; Sovereign Operations"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('admin')}
            />
          )
        )}

        {currentPage === 'aegis-nexus' && (
          isAdmin ? (
            <AegisNexusCommandPage onBack={() => handleNav('admin')} />
          ) : (
            <AdminGate
              targetFeatureName="AEGIS NEXUS — Restricted Cyber Defence Command"
              onBackToPublic={() => handleNav('academy')}
              onSuccess={() => handleNav('aegis-nexus')}
            />
          )
        )}

        {currentPage === 'free' && (
          <FreePage
            onNavigateToAcademy={() => handleNav('academy')}
          />
        )}
        {/* Ambience, Color, & Video Theme Customizer Modal */}
        <AmbienceCustomizerModal showFloatingTrigger={currentPage !== 'home'} />

        {/* Global Live Class Big Screen Theater Modal */}
        <GlobalLiveClassroomModal />

        {/* BAA AI Explainer Theater & Multi-Currency Checkout Modals */}
        <ExplainerTheaterModal />
        <GlobalCheckoutModal />
        </Suspense>
      </main>

      <Footer
        setCurrentPage={handleNav}
        openAdminModal={() => setIsAdminModalOpen(true)}
      />

      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onSuccess={() => handleNav('admin')}
      />

      <Suspense fallback={null}>
        {/* Floating Device View Mode Switcher (inner pages) */}
        {currentPage !== 'home' && <ViewModeSwitcherBar />}

        {/* Floating Quick Navigation Dock on inner pages */}
        {currentPage !== 'home' && <FloatingNavDock />}

        {/* Searchable All Pages Directory Modal */}
        <AllPagesDirectoryModal />

        {/* Computer Smart Reading Assistant Companion Console */}
        {currentPage !== 'home' && <ComputerSmartReadingAssistant />}
      </Suspense>
    </div>
    </DeviceViewportFrame>
  );
}

export default function App() {
  return (
    <EcosystemProvider>
      <HomepageSpotlightProvider>
        <MediaRegistryProvider>
          <ExplainerProvider>
            <AmbienceProvider>
              <ViewModeProvider>
                <NavigationProvider>
                  <AppContent />
                </NavigationProvider>
              </ViewModeProvider>
            </AmbienceProvider>
          </ExplainerProvider>
        </MediaRegistryProvider>
      </HomepageSpotlightProvider>
    </EcosystemProvider>
  );
}
