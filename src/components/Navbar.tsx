import React, { useState } from 'react';
import { Logo } from './Logo';
import { useEcosystem } from '../context/EcosystemContext';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from './LanguageChip';
import {
  Coins,
  Radar,
  Lock,
  Shield,
  Menu,
  X,
  Sparkles,
  BookOpen,
  Cpu,
  GraduationCap,
  Store,
  Compass,
  Gift,
  Radio,
  Briefcase,
  Brain,
  Bot,
  TrendingUp,
  Globe2,
  ChevronDown,
  Layers,
  Flame,
  ShoppingCart,
  Palette,
  Tv,
  Zap,
  ChevronLeft,
  ChevronRight,
  Grid,
  LayoutDashboard,
  Building2,
  Scale,
  Globe,
  Wrench,
  Code2,
  Share2,
  Activity,
  Database
} from 'lucide-react';
import { useAmbience } from '../context/AmbienceContext';
import { ViewModeSwitcherBar } from './viewmodes/ViewModeSwitcherBar';
import { useNavigation } from '../context/NavigationContext';
import { UaaidcModuleSwitcher } from './navigation/UaaidcModuleSwitcher';
import { BaaCoinBalanceDisplay } from './navigation/BaaCoinBalanceDisplay';

interface NavbarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  openAdminModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  setCurrentPage,
  openAdminModal
}) => {
  const { isAdmin, scoutStats, customLogoUrl, language, setLanguage, baacoinPrice, baacoinPriceChange } = useEcosystem();
  const { openThemeModal, openLiveClass, primaryAccent } = useAmbience();
  const { goBack, goForward, canGoBack, canGoForward, previousPage, nextPage, openAllPagesModal, allPages } = useNavigation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const activeLangObj = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  const navLinks = [
    { id: 'home', label: 'Home', icon: Compass },
    { id: 'expoverse', label: 'BAA EXPOVERSE (12 Cities)', icon: Globe2, badge: 'UNIVERSE' },
    { id: 'gdix', label: 'BAA G-DIX (Data Exchange)', icon: Database, badge: 'G-DIX' },
    { id: 'future-academy', label: 'Future Tech Academy (6 Schools)', icon: GraduationCap, badge: '30 CERTS' },
    { id: 'nyaie', label: 'NYAIE · Youth AI Flagship', icon: GraduationCap, badge: 'FLAGSHIP' },
    { id: 'children-ai', label: 'Children AI Safe Portal (6–17)', icon: Shield, badge: 'GUARDIAN' },
    { id: 'cyber-eco', label: 'Autonomous Hub', icon: Layers, badge: '5-PILLARS' },
    { id: 'growth-intelligence', label: 'Growth Intelligence (16M)', icon: TrendingUp, badge: '16 MODULES' },
    { id: 'growth-mafia', label: 'Growth OS & MAFIA™', icon: Zap, badge: '13-AGENTS' },
    { id: 'general-marketplace', label: '🛒 General Market', icon: ShoppingCart, badge: 'CARS/TECH' },
    { id: 'referrals', label: '🎁 Referral Hub', icon: Gift, badge: 'EARN BAA' },
    { id: 'recruiter', label: '🎯 AI Recruiter', icon: Radar, badge: 'RADAR' },
    { id: 'deal-room', label: '🏛️ Deal Room & Capital', icon: Building2, badge: 'EXCHANGE' },
    { id: 'observatory', label: '🌐 Policy Observatory', icon: Globe, badge: 'LEGAL AI' },
    { id: 'governance', label: '⚖️ Governance Lab', icon: Scale, badge: 'PVAIDC' },
    { id: 'projects', label: '🚀 Projects & Grants', icon: Flame, badge: 'FUNDING' },
    { id: 'ai-workforce', label: '🤖 AI Workforce', icon: Bot, badge: '24/7 AGENTS' },
    { id: 'omni-ad-swarm', label: '📡 Omni-Ad Swarm', icon: Radio, badge: 'GROWTH' },
    { id: 'exchange', label: '💱 Exchange & Pools', icon: TrendingUp, badge: 'DEFI' },
    { id: 'uadc-lab', label: 'UADC Lab 🧠', icon: Brain, badge: 'NODES' },
    { id: 'ce-colony', label: 'CE Colony V12 🛠️', icon: Wrench, badge: 'V12' },
    { id: 'code-vein', label: 'Code Vein V13 ⚡', icon: Code2, badge: 'V13' },
    { id: 'aurum-colony', label: 'Aurum Colony V13 🪙', icon: Coins, badge: 'V13' },
    { id: 'genesis', label: 'Mind Hive Genesis 🌌', icon: Sparkles, badge: 'V17' },
    { id: 'mindhive-v20', label: 'Mind Hive V20 🐝', icon: Brain, badge: 'V20' },
    { id: 'social-hive', label: 'Social Hive V21 🌐', icon: Share2, badge: 'V21' },
    { id: 'mindhive-v22', label: 'Mind Hive V22 🏛️', icon: Sparkles, badge: 'V22' },
    { id: 'nova-protocol', label: 'NOVA V16 🧬', icon: Activity, badge: 'M5 SOUL' },
    { id: 'm2m-ore', label: 'M2M ORE V18 🤖', icon: Bot, badge: 'M6 SWARM' },
    { id: 'leads-dashboard', label: 'Leads Output 📊', icon: Radar, badge: 'LEADS' },
    { id: 'wallet', label: 'Wallet 🪙', icon: Coins, badge: 'BASE' },
    { id: 'academy', label: 'Academy', icon: BookOpen },
    { id: 'ebooks', label: 'BAA Library', icon: BookOpen, badge: '4D EMPIRE' },
    { id: 'marketplace', label: 'Marketplace', icon: Store, badge: '60/40' },
    { id: 'investor-one-pager', label: 'Final Deck V16', icon: Sparkles, badge: 'YES DECK' },
    { id: 'news-centre', label: 'AI News Centre', icon: Radio, badge: 'SPOTLIGHT' },
    { id: 'tv', label: '📺 AI TV Network 24/7', icon: Tv, badge: 'LIVE 24/7' },
    { id: 'explainer-studio', label: 'BAA Explainer Studio', icon: Tv, badge: 'AI VIDEO' },
  ];

  const desktopPrimaryLinks = [
    { id: 'home', label: 'Home' },
    { id: 'expoverse', label: 'EXPOVERSE' },
    { id: 'gdix', label: 'G-DIX' },
    { id: 'nyaie', label: 'Youth AI · NYAIE' },
    { id: 'academy', label: 'Courses' },
    { id: 'explainer-studio', label: 'Explainers' },
    { id: 'uadc-lab', label: 'Labs & Compute' },
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'news-centre', label: 'AI News' },
    { id: 'wallet', label: 'Wallet' }
  ];


  const handleNav = (page: string) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#07090F] border-b border-[#1A2233]">
      {/* Top Autonomous Live Ticker Bar (shown on inner workspace/lab pages) */}
      {currentPage !== 'home' && (
        <div className="bg-gradient-to-r from-black via-zinc-950 to-black px-4 py-1.5 border-b border-zinc-800/60 text-[11px] font-mono flex items-center justify-between overflow-x-auto no-scrollbar gap-4">
        {/* BaaCoin Ticker with Dynamic Perpetual Ratchet */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => handleNav('exchange')}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FFD700]/10 text-[#FFD700] border border-[#FFD700]/30 font-bold hover:bg-[#FFD700]/20 transition cursor-pointer"
            title="Pegged at $1.00 USD Base + Perpetual Auto-Buyback Scarcity Ratchet"
          >
            <Coins className="w-3.5 h-3.5 text-[#FFD700] animate-spin-slow" />
            <span>$BAA COIN: ${(baacoinPrice || 1.00).toFixed(2)} USD</span>
            <span className="text-emerald-400 font-bold text-[10px] bg-emerald-500/20 px-1 rounded">{baacoinPriceChange || '+12.4%'}</span>
          </button>
          <span className="text-zinc-600 hidden sm:inline">•</span>
          <span className="text-zinc-400 hidden lg:inline text-[10px]">
            🔥 Perpetual Scarcity Ratchet (25% Auto-Buyback)
          </span>
        </div>

        {/* Instant Multi-Language Switcher (9 Languages) */}
        <div className="relative shrink-0">
          <button
            onClick={() => setLangDropdownOpen(!langDropdownOpen)}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 hover:border-[#FFD700] text-zinc-200 transition cursor-pointer text-xs"
          >
            <span>{activeLangObj.flag}</span>
            <span className="font-semibold">{activeLangObj.name}</span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {langDropdownOpen && (
            <div className="absolute top-7 left-0 sm:left-auto sm:right-0 w-52 bg-zinc-950 border border-zinc-800 rounded-xl p-1.5 shadow-2xl z-50 space-y-0.5 backdrop-blur-2xl">
              <div className="px-2 py-1 text-[9px] text-zinc-500 uppercase tracking-widest font-mono border-b border-zinc-800/80 mb-1 flex items-center justify-between">
                <span>Select Language</span>
                <Globe2 className="w-3 h-3 text-[#00D4FF]" />
              </div>
              {SUPPORTED_LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code as SupportedLanguage);
                    setLangDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition ${
                    language === lang.code
                      ? 'bg-[#FFD700]/15 text-[#FFD700] font-bold'
                      : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{lang.flag}</span>
                    <span>{lang.name}</span>
                  </span>
                  <span className="text-[10px] text-zinc-500 font-sans">{lang.native}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* AI Scout Recruiter Live Count */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/30">
            <Radar className="w-3.5 h-3.5 text-[#00D4FF] animate-pulse" />
            <span className="font-semibold hidden sm:inline">AI Scout:</span>
            <span className="text-white font-bold">{scoutStats.discovered.toLocaleString()}</span>
          </div>
          <span className="text-emerald-400 hidden md:inline font-semibold">
            ● Contacted {scoutStats.contacted}
          </span>
        </div>

        {/* Real-Time BaaCoin Mining Rewards & Total Holdings */}
        <BaaCoinBalanceDisplay onNavigate={handleNav} />
      </div>
      )}

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
        {/* Brand Logo & Back/Forward Quick Steppers */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => handleNav('home')}
            className="focus:outline-none transition hover:opacity-90 shrink-0 cursor-pointer"
          >
            <Logo size="md" variant="full" showText={true} customLogoUrl={customLogoUrl} />
          </button>

          {/* Quick Back & Forward Stepper on inner pages */}
          {currentPage !== 'home' && (
            <div className="flex items-center gap-1 pl-1.5 sm:pl-2 border-l border-zinc-800">
              <button
                onClick={goBack}
                disabled={!canGoBack}
                title={previousPage ? `Back to: ${previousPage.shortTitle}` : 'Go Back'}
                className={`p-1.5 rounded-lg border transition ${
                  canGoBack
                    ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-100 hover:text-white border-zinc-700 hover:border-[#FFD700] cursor-pointer'
                    : 'bg-zinc-950/40 text-zinc-600 border-zinc-900 cursor-not-allowed opacity-40'
                }`}
              >
                <ChevronLeft className="w-4 h-4 text-[#FFD700]" />
              </button>
              <button
                onClick={goForward}
                disabled={!canGoForward}
                title={nextPage ? `Forward to: ${nextPage.shortTitle}` : 'Go Forward'}
                className={`p-1.5 rounded-lg border transition ${
                  canGoForward
                    ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-100 hover:text-white border-zinc-700 hover:border-[#00D4FF] cursor-pointer'
                    : 'bg-zinc-950/40 text-zinc-600 border-zinc-900 cursor-not-allowed opacity-40'
                }`}
              >
                <ChevronRight className="w-4 h-4 text-[#00D4FF]" />
              </button>
            </div>
          )}
        </div>

        {/* Desktop Nav Links + UA-AIDC Modules Dropdown */}
        <nav className="hidden xl:flex items-center gap-5">
          {desktopPrimaryLinks.map((link) => {
            const isActive = currentPage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`text-xs font-medium tracking-wide transition whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-[#FFD700] border-[#FFD700]'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-slate-500'
                }`}
              >
                {link.label}
              </button>
            );
          })}

          <UaaidcModuleSwitcher
            currentPage={currentPage}
            onSelectModule={handleNav}
            variant="navbar"
          />
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Device View Mode Switcher (shown on inner workspace pages) */}
          {currentPage !== 'home' && (
            <div className="hidden lg:flex items-center">
              <ViewModeSwitcherBar variant="navbar" />
            </div>
          )}

          {/* Language Switcher on Home (when top bar is tucked away) */}
          {currentPage === 'home' && (
            <div className="relative hidden md:block">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0E131F] border border-[#1E273B] hover:border-[#FFD700]/60 text-slate-200 transition cursor-pointer text-xs whitespace-nowrap"
                title="Change Language"
              >
                <span>{activeLangObj.flag}</span>
                <span className="font-medium">{activeLangObj.name}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute top-11 right-0 w-52 bg-[#0D111A] border border-[#243047] rounded-xl p-1.5 shadow-2xl z-50 space-y-0.5">
                  <div className="px-2 py-1 text-[10px] text-slate-400 uppercase tracking-wider border-b border-[#1E273B] mb-1 flex items-center justify-between">
                    <span>Language</span>
                    <Globe2 className="w-3 h-3 text-[#38BDF8]" />
                  </div>
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code as SupportedLanguage);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                        language === lang.code
                          ? 'bg-[#FFD700]/15 text-[#FFD700] font-bold'
                          : 'text-slate-300 hover:bg-[#161D2F] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </span>
                      <span className="text-[10px] text-slate-500">{lang.native}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Ambience & Theme Quick Trigger (inner pages) */}
          {currentPage !== 'home' && (
            <button
              onClick={openThemeModal}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono transition bg-zinc-900/90 border border-zinc-800 hover:border-[#FFD700]/50 text-zinc-300 hover:text-white"
              title="Configure Ambience, Colors & Backgrounds"
            >
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: primaryAccent }} />
              <Palette className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden xl:inline">Ambience</span>
            </button>
          )}

          {/* Global Live Class Big Screen Trigger */}
          <button
            onClick={openLiveClass}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition bg-[#0E131F] border border-[#243047] text-slate-200 hover:border-[#38BDF8] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            title="Open Global Live Class with AI Tutors & Deans"
          >
            <Tv className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span className="hidden lg:inline">Live Class</span>
          </button>

          {/* All Pages Directory Trigger */}
          <button
            onClick={openAllPagesModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition bg-[#0E131F] border border-[#243047] hover:border-[#FFD700] text-slate-200 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            title="Open Directory of All Pages & Modules"
          >
            <Grid className="w-3.5 h-3.5 text-[#FFD700]" />
            <span className="hidden lg:inline">Directory ({allPages.length})</span>
          </button>

          {/* Student Dashboard Button */}
          <button
            onClick={() => handleNav('dashboard')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
              currentPage === 'dashboard'
                ? 'bg-gradient-to-r from-[#FFD700] to-[#E5A800] text-black shadow-lg shadow-[#FFD700]/25'
                : 'bg-zinc-900 text-[#FFD700] hover:bg-zinc-800 border border-[#FFD700]/30'
            }`}
          >
            <Coins className="w-4 h-4" />
            <span className="hidden sm:inline">Student Portal</span>
            <span className="sm:hidden">Dashboard</span>
          </button>

          {/* Admin Vault / SuperAdmin Badge & Quick Launcher */}
          {isAdmin ? (
            <div className="relative group">
              <button
                onClick={() => handleNav('admin')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-900/80 transition shadow-lg shadow-emerald-950/40"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Admin Hub</span>
              </button>

              {/* Hover Dropdown for Admin Tools */}
              <div className="absolute right-0 mt-2 w-64 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl p-2 hidden group-hover:block z-50 animate-fade-in font-mono text-xs">
                <div className="p-2 border-b border-zinc-800 text-[10px] text-zinc-400 uppercase tracking-wider font-bold flex items-center justify-between">
                  <span>Autonomous Engines</span>
                  <span className="text-emerald-400">ADMIN ONLY</span>
                </div>
                <div className="py-1 space-y-0.5">
                  <button
                    onClick={() => handleNav('admin')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>🏛️</span>
                    <span>Admin Vault &amp; SQL Schema</span>
                  </button>
                  <button
                    onClick={() => handleNav('expoverse-owner')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-emerald-300 transition flex items-center gap-2"
                  >
                    <span>🌐</span>
                    <span>EXPOVERSE Owner Command</span>
                  </button>
                  <button
                    onClick={() => handleNav('gdix-command')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-[#38BDF8] transition flex items-center gap-2"
                  >
                    <span>📊</span>
                    <span>G-DIX Economic Command</span>
                  </button>
                  <button
                    onClick={() => handleNav('banner-spotlight-admin')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>🖼️</span>
                    <span>Banner &amp; AI Spotlight CMS</span>
                  </button>
                  <button
                    onClick={() => handleNav('explainer-admin')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>🎥</span>
                    <span>AI Explainer Studio CMS</span>
                  </button>
                  <button
                    onClick={() => handleNav('marketing')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>🎯</span>
                    <span>Marketing Command (Ads)</span>
                  </button>
                  <button
                    onClick={() => handleNav('social')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>📡</span>
                    <span>Social Media Autopilot</span>
                  </button>
                  <button
                    onClick={() => handleNav('whatsapp-closer')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>🤖</span>
                    <span>WhatsApp AI Closer</span>
                  </button>
                  <button
                    onClick={() => handleNav('whatsapp-broadcast')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>💬</span>
                    <span>WhatsApp Broadcast</span>
                  </button>
                  <button
                    onClick={() => handleNav('course-studio')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>🎬</span>
                    <span>AI Course Video Studio</span>
                  </button>
                  <button
                    onClick={() => handleNav('bulk-videos')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>⚡</span>
                    <span>Bulk 100 Course Generator</span>
                  </button>
                  <button
                    onClick={() => handleNav('translations')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-zinc-900 text-white transition flex items-center gap-2"
                  >
                    <span>🌍</span>
                    <span>Pan-African Translations</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={openAdminModal}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono transition border bg-zinc-900/90 border-zinc-700 hover:border-[#00D4FF]/50 text-zinc-300 hover:text-white"
              title="Admin Portal Login"
            >
              <Lock className="w-3.5 h-3.5 text-[#00D4FF]" />
              <span className="hidden md:inline">Admin Login</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-zinc-950 border-b border-zinc-800 px-4 pt-2 pb-6 space-y-1">
          {/* Quick Back / Forward / Dashboard / All Pages Mobile Navigation Bar */}
          <div className="grid grid-cols-4 gap-1.5 py-2 mb-2 border-b border-zinc-800">
            <button
              onClick={() => {
                goBack();
                setMobileMenuOpen(false);
              }}
              disabled={!canGoBack}
              className={`py-2 px-1 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 border transition ${
                canGoBack
                  ? 'bg-zinc-900 text-zinc-100 border-zinc-700'
                  : 'bg-zinc-950/40 text-zinc-600 border-zinc-900 opacity-40'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5 text-[#FFD700]" />
              <span>Back</span>
            </button>
            <button
              onClick={() => {
                goForward();
                setMobileMenuOpen(false);
              }}
              disabled={!canGoForward}
              className={`py-2 px-1 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 border transition ${
                canGoForward
                  ? 'bg-zinc-900 text-zinc-100 border-zinc-700'
                  : 'bg-zinc-950/40 text-zinc-600 border-zinc-900 opacity-40'
              }`}
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#00D4FF]" />
            </button>
            <button
              onClick={() => {
                handleNav('dashboard');
                setMobileMenuOpen(false);
              }}
              className="py-2 px-1 rounded-lg text-xs font-bold flex items-center justify-center gap-1 bg-[#FFD700]/15 text-[#FFD700] border border-[#FFD700]/30"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dash</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openAllPagesModal();
              }}
              className="py-2 px-1 rounded-lg text-xs font-bold flex items-center justify-center gap-1 bg-zinc-900 text-white border border-zinc-700"
            >
              <Grid className="w-3.5 h-3.5 text-[#FFD700]" />
              <span>Pages</span>
            </button>
          </div>

          {/* Device Simulator Switcher in Mobile Drawer */}
          <div className="py-2 mb-2 border-b border-zinc-800">
            <span className="text-[10px] font-mono text-zinc-400 uppercase block mb-1.5 font-bold">
              Choose Viewport Mode:
            </span>
            <ViewModeSwitcherBar variant="navbar" />
          </div>

          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentPage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold transition ${
                  isActive
                    ? 'text-[#FFD700] bg-zinc-900 border border-[#FFD700]/30'
                    : 'text-zinc-300 hover:bg-zinc-900/60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-[#00D4FF]" />
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#00D4FF]/20 text-[#00D4FF] font-mono border border-[#00D4FF]/30">
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
          
          <div className="pt-3 border-t border-zinc-800/80 flex gap-2">
            <button
              onClick={() => handleNav('dashboard')}
              className="flex-1 py-2.5 bg-[#FFD700] text-black font-bold text-xs uppercase tracking-wider rounded-lg text-center"
            >
              Student Portal & Mining
            </button>
            <button
              onClick={() => {
                if (isAdmin) handleNav('admin');
                else openAdminModal();
              }}
              className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 text-[#00D4FF] font-mono text-xs rounded-lg"
            >
              {isAdmin ? 'Vault' : 'Admin'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
export default Navbar;
