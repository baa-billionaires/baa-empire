import React, { useState, useEffect } from 'react';
import { EcosystemProvider, useEcosystem } from './context/EcosystemContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AdminLoginModal } from './components/AdminLoginModal';
import { Certificate } from './components/Certificate';
import { BaaLiveNewsHeader } from './components/BaaLiveNewsHeader';
import { BaaMiningLiveTicker } from './components/BaaMiningLiveTicker';
import { AdminGate } from './components/AdminGate';

// Pages
import { HomePage } from './pages/HomePage';
import { AcademyPage } from './pages/AcademyPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { LearnPage } from './pages/LearnPage';
import { UniversityPage } from './pages/UniversityPage';
import { DataCenterPage } from './pages/DataCenterPage';
import { GlobalSolutionFactoryPage } from './pages/GlobalSolutionFactoryPage';
import { ToolsPage } from './pages/ToolsPage';
import { EbooksPage } from './pages/EbooksPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { TutorDetailPage } from './pages/TutorDetailPage';
import { TutorEmbedPage } from './pages/TutorEmbedPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { FreePage } from './pages/FreePage';
import { TVPage } from './pages/TVPage';
import { TVLivePage } from './pages/TVLivePage';
import { TVStudioPage } from './pages/TVStudioPage';
import { TVWatchPage } from './pages/TVWatchPage';
import { BountiesPage } from './pages/BountiesPage';
import { MarketingCommandPage } from './pages/MarketingCommandPage';
import { SocialCommandPage } from './pages/SocialCommandPage';
import { WhatsAppBroadcastPage } from './pages/WhatsAppBroadcastPage';
import { WhatsAppCloserPage } from './pages/WhatsAppCloserPage';
import { WhatsAppContactsPage } from './pages/WhatsAppContactsPage';
import { AdminTranslationsPage } from './pages/AdminTranslationsPage';
import { CourseStudioPage } from './pages/CourseStudioPage';
import { BulkGenerateVideosPage } from './pages/BulkGenerateVideosPage';
import { UADCLab } from './pages/UADCLab';
import { CeColonyPage } from './pages/CeColonyPage';
import { CodeVeinPage } from './pages/CodeVeinPage';
import { AurumColonyPage } from './pages/AurumColonyPage';
import { GenesisCommandPage } from './pages/GenesisCommandPage';
import { MindHiveV20Page } from './pages/MindHiveV20Page';
import { SocialHivePage } from './pages/SocialHivePage';
import { MindHiveV22Page } from './pages/MindHiveV22Page';
import { NovaProtocolPage } from './pages/NovaProtocolPage';
import { M2MOrePage } from './pages/M2MOrePage';
import { LeadsOutputDashboardPage } from './pages/LeadsOutputDashboardPage';
import { AboutPage } from './pages/AboutPage';
import { PartnersPage } from './pages/PartnersPage';
import { InvestorOnePagerPage } from './pages/InvestorOnePagerPage';
import { WalletPage } from './pages/WalletPage';
import { AIWorkforcePage } from './pages/AIWorkforcePage';
import { OmniAdGrowthPage } from './pages/OmniAdGrowthPage';
import { ExchangePage } from './pages/ExchangePage';
import { ReferralHubPage } from './pages/ReferralHubPage';
import { ProjectsFundingPage } from './pages/ProjectsFundingPage';
import { GeneralMarketplacePage } from './pages/GeneralMarketplacePage';
import { AutonomousCyberEcoDashboard } from './components/AutonomousCyberEcoDashboard';
import { AutonomousGrowthMafiaPage } from './pages/AutonomousGrowthMafiaPage';
import { GrowthIntelligencePage } from './pages/GrowthIntelligencePage';
import { GlobalDealRoomPage } from './pages/GlobalDealRoomPage';
import { GlobalGovernanceInstitutePage } from './pages/GlobalGovernanceInstitutePage';
import { GlobalPolicyObservatoryPage } from './pages/GlobalPolicyObservatoryPage';
import { AIRecruiterPortal } from './components/AIRecruiterPortal';
import { AmbienceProvider } from './context/AmbienceContext';
import { AmbienceBackground } from './components/AmbienceBackground';
import { AmbienceCustomizerModal } from './components/AmbienceCustomizerModal';
import { GlobalLiveClassroomModal } from './components/GlobalLiveClassroomModal';

import { CertificateNFT } from './types';
import { ArrowLeft } from 'lucide-react';
import { ViewModeProvider } from './context/ViewModeContext';
import { DeviceViewportFrame } from './components/viewmodes/DeviceViewportFrame';
import { ComputerSmartReadingAssistant } from './components/viewmodes/ComputerSmartReadingAssistant';
import { ViewModeSwitcherBar } from './components/viewmodes/ViewModeSwitcherBar';

import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { HomepageSpotlightProvider, useHomepageSpotlight } from './context/HomepageSpotlightContext';
import { ExplainerProvider } from './context/ExplainerContext';
import { MediaRegistryProvider } from './context/MediaRegistryContext';
import { BaaSpotlightTicker } from './components/BaaSpotlightTicker';
import { AINewsCentrePage } from './pages/AINewsCentrePage';
import { BannerSpotlightManager } from './components/admin/BannerSpotlightManager';
import { ExplainerStudioPage } from './pages/ExplainerStudioPage';
import { ExplainerAdminManager } from './components/admin/ExplainerAdminManager';
import { ExplainerTheaterModal } from './components/explainer/ExplainerTheaterModal';
import { GlobalCheckoutModal } from './components/explainer/GlobalCheckoutModal';
import { UniversalPageNavigator } from './components/navigation/UniversalPageNavigator';
import { FloatingNavDock } from './components/navigation/FloatingNavDock';
import { AllPagesDirectoryModal } from './components/navigation/AllPagesDirectoryModal';
import { GlobalYouthFlagshipPage } from './pages/GlobalYouthFlagshipPage';

function AppContent() {
  const { isAdmin } = useEcosystem();
  const { currentPage, navigateTo } = useNavigation();
  const { setSelectedNewsArticleId } = useHomepageSpotlight();

  const [selectedCourseId, setSelectedCourseId] = useState<string>('course-1');
  const [selectedTutorId, setSelectedTutorId] = useState<string>('tutor-1');
  const [selectedShowId, setSelectedShowId] = useState<string>('show-1');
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
        } else if (hash === 'admin') {
          navigateTo('admin');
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
          'nyaie', 'youth-ai', 'africa-youth-ai', 'intl-youth-ai', 'children-ai'
        ].includes(hash)) {
          navigateTo(hash === 'library' ? 'ebooks' : (hash === 'mafia' ? 'growth-mafia' : (hash === 'aurum' ? 'aurum-colony' : (hash === 'mind-hive' ? 'genesis' : (hash === 'v22' ? 'mindhive-v22' : (hash === 'nova' ? 'nova-protocol' : (hash === 'm2m' ? 'm2m-ore' : (hash === 'leads' ? 'leads-dashboard' : (hash === 'growth-os' ? 'growth-intelligence' : (hash === 'youth-ai' ? 'nyaie' : hash))))))))));
        }
      }

    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [navigateTo]);

  const handleNav = (page: string) => {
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
    return <TutorEmbedPage tutorId={selectedTutorId} />;
  }

  return (
    <DeviceViewportFrame>
      <div className="min-h-screen text-slate-100 flex flex-col font-sans relative bg-[#07090F]">
      {/* Dynamic Animated Canvas & Video Ambience Background (inner workspace pages) */}
      {currentPage !== 'home' && <AmbienceBackground />}

      {/* Top Autonomous Live Breaking Video News & Headlines Header (inner pages) */}
      {currentPage !== 'home' && <BaaLiveNewsHeader onNavigate={handleNav} />}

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
      {currentPage !== 'home' && <UniversalPageNavigator />}

      {/* Real-Time BaaCoin Mining Telemetry Marquee Ticker (inner pages) */}
      {currentPage !== 'home' && <BaaMiningLiveTicker onNavigate={handleNav} />}

      <main className="flex-1">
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

      {/* Floating Device View Mode Switcher (inner pages) */}
      {currentPage !== 'home' && <ViewModeSwitcherBar />}

      {/* Floating Quick Navigation Dock on inner pages */}
      {currentPage !== 'home' && <FloatingNavDock />}

      {/* Searchable All Pages Directory Modal */}
      <AllPagesDirectoryModal />

      {/* Computer Smart Reading Assistant Companion Console */}
      {currentPage !== 'home' && <ComputerSmartReadingAssistant />}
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
