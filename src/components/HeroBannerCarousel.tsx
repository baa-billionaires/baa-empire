import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Pause,
  Play,
  SlidersHorizontal
} from 'lucide-react';
import { useHomepageSpotlight } from '../context/HomepageSpotlightContext';
import type { HeroBannerSlide, HeroFocalPoint } from '../types/homepageSpotlight';

interface HeroBannerCarouselProps {
  onNavigate: (page: string) => void;
  showManageShortcut?: boolean;
}

const FOCAL_CLASS_MAP: Record<HeroFocalPoint, string> = {
  center: 'object-center',
  top: 'object-top',
  bottom: 'object-bottom',
  left: 'object-left',
  right: 'object-right'
};

function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const HeroBannerCarousel: React.FC<HeroBannerCarouselProps> = ({
  onNavigate,
  showManageShortcut = false
}) => {
  const { banners, carouselSettings } = useHomepageSpotlight();
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isUserPaused, setIsUserPaused] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);

    const onVisibilityChange = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      mq.removeEventListener('change', onMqChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (activeIndex >= banners.length) {
      setActiveIndex(0);
    }
  }, [banners.length, activeIndex]);

  const goNext = useCallback(() => {
    if (banners.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const goPrev = useCallback(() => {
    if (banners.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }, [banners.length]);

  const isPaused =
    isUserPaused ||
    isTabHidden ||
    (carouselSettings.pauseOnHover && isHovered) ||
    !carouselSettings.autoRotate ||
    prefersReducedMotion ||
    banners.length <= 1;

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(goNext, carouselSettings.intervalMs);
    return () => window.clearInterval(timer);
  }, [isPaused, carouselSettings.intervalMs, goNext]);

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  if (banners.length === 0) {
    return null;
  }

  const activeSlide = banners[activeIndex] || banners[0];
  const transitionMs = prefersReducedMotion ? 0 : carouselSettings.transitionDurationMs;

  const renderSlideAction = (slide: HeroBannerSlide) => {
    const accentClasses =
      slide.accentTheme === 'cyan'
        ? 'bg-[#38BDF8] hover:bg-[#1FAEEB] text-[#07090F]'
        : slide.accentTheme === 'emerald'
        ? 'bg-emerald-400 hover:bg-emerald-300 text-[#07090F]'
        : 'bg-[#FFD700] hover:bg-[#F3C200] text-[#07090F]';

    if (slide.destinationType === 'external' && isSafeExternalUrl(slide.destinationTarget)) {
      return (
        <a
          href={slide.destinationTarget}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-heading font-bold text-sm transition whitespace-nowrap ${accentClasses}`}
        >
          <span>{slide.ctaLabel || 'Explore Destination'}</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onNavigate(slide.destinationTarget || 'academy')}
        className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-heading font-bold text-sm transition whitespace-nowrap cursor-pointer ${accentClasses}`}
      >
        <span>{slide.ctaLabel || 'Explore Now'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    );
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="BAA Featured Institutional Hero Banners"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden bg-[#050811] border-b border-[#1A2233] focus:outline-none"
    >
      {/* Responsive Full-Width Banner Stage */}
      <div className="relative w-full min-h-[430px] sm:min-h-[500px] lg:min-h-[560px]">
        {banners.map((slide, index) => {
          const isActive = index === activeIndex;
          const isSlideMode = carouselSettings.transitionStyle === 'slide' && !prefersReducedMotion;
          const isFadeZoom = carouselSettings.transitionStyle === 'fade_zoom' && !prefersReducedMotion;
          const focalClass = FOCAL_CLASS_MAP[slide.focalPoint] || 'object-center';
          const imgFailed = failedImages[slide.id];

          let transformStyle = 'none';
          if (isSlideMode) {
            const offset = index - activeIndex;
            transformStyle = `translateX(${offset * 100}%)`;
          } else if (isFadeZoom) {
            transformStyle = isActive ? 'scale(1)' : 'scale(1.035)';
          }

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              style={{
                transitionDuration: `${transitionMs}ms`,
                transform: transformStyle
              }}
              className={`absolute inset-0 w-full h-full transition-all ease-out ${
                isSlideMode
                  ? isActive
                    ? 'opacity-100 z-10'
                    : 'opacity-100 z-0 pointer-events-none'
                  : isActive
                  ? 'opacity-100 z-10'
                  : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {/* Full-bleed responsive picture preserving focal clarity */}
              {!imgFailed ? (
                <picture className="block w-full h-full">
                  {slide.mobileImageUrl && (
                    <source media="(max-width: 639px)" srcSet={slide.mobileImageUrl} />
                  )}
                  <img
                    src={slide.desktopImageUrl}
                    alt={slide.title}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    fetchPriority={index === 0 ? 'high' : 'low'}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [slide.id]: true
                      }))
                    }
                    className={`w-full h-full object-cover ${focalClass}`}
                  />
                </picture>
              ) : (
                <div className="w-full h-full bg-[#090E1A] flex items-center justify-center">
                  <GraduationCap className="w-16 h-16 text-[#FFD700]/40" />
                </div>
              )}

              {/* Scrim Overlay for WCAG AA readability across any uploaded artwork */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(5, 8, 17, 0.94) 0%, rgba(5, 8, 17, 0.78) 48%, rgba(5, 8, 17, 0.25) 100%)'
                }}
              />
              <div
                aria-hidden="true"
                className="sm:hidden absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(5, 8, 17, 0.96) 15%, rgba(5, 8, 17, 0.65) 60%, rgba(5, 8, 17, 0.3) 100%)'
                }}
              />

              {/* Clickable Artwork Backdrop Destination Link */}
              {slide.destinationType === 'external' && isSafeExternalUrl(slide.destinationTarget) ? (
                <a
                  href={slide.destinationTarget}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${slide.title}`}
                  className="absolute inset-0 z-10"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate(slide.destinationTarget || 'academy')}
                  aria-label={`Open ${slide.title}`}
                  className="absolute inset-0 z-10 w-full h-full cursor-pointer bg-transparent"
                />
              )}

              {/* Foreground Editorial Text & CTA */}
              <div className="relative z-20 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col justify-end sm:justify-center pointer-events-none">
                <div className="max-w-2xl space-y-4 pointer-events-auto">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-[#38BDF8]">
                    <span>{slide.themeLabel}</span>
                    <span className="text-slate-500" aria-hidden="true">·</span>
                    <span className="text-[#FFD700]">CAC BN: UY/009049</span>
                  </div>

                  <h1
                    className="text-2xl sm:text-4xl lg:text-[2.75rem] font-heading font-bold text-white leading-[1.12] tracking-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    {slide.title}
                  </h1>

                  {slide.subtitle && (
                    <p className="text-sm sm:text-lg font-heading font-semibold text-[#FFD700] leading-snug">
                      {slide.subtitle}
                    </p>
                  )}

                  {slide.description && (
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                      {slide.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {renderSlideAction(slide)}

                    <button
                      type="button"
                      onClick={() => onNavigate('dashboard')}
                      className="px-5 py-3 rounded-xl bg-[#0D1322]/90 border border-[#2C3A57] hover:border-[#38BDF8] text-slate-100 font-semibold text-sm transition cursor-pointer"
                    >
                      Student Portal
                    </button>

                    {showManageShortcut && (
                      <button
                        type="button"
                        onClick={() => onNavigate('banner-spotlight-admin')}
                        className="px-4 py-3 rounded-xl bg-[#0D1322]/90 border border-[#FFD700]/40 hover:border-[#FFD700] text-[#FFD700] font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Manage Banners</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Left / Right Arrow Controls */}
        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous hero banner"
              className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-xl bg-[#07090F]/80 hover:bg-[#0E131F] border border-[#27324A] hover:border-[#FFD700] items-center justify-center text-white transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next hero banner"
              className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-xl bg-[#07090F]/80 hover:bg-[#0E131F] border border-[#27324A] hover:border-[#FFD700] items-center justify-center text-white transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Bottom Slide Switcher Bar (Clean, accessible across desktop & mobile) */}
      <div className="relative z-30 bg-[#080C15] border-t border-[#182133]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {banners.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View slide ${idx + 1}: ${slide.themeLabel}`}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#FFD700] text-[#07090F] font-bold'
                      : 'bg-[#0E131F] border border-[#1E273B] text-slate-300 hover:text-white hover:border-[#303E5C]'
                  }`}
                >
                  <span className="tabular-nums">0{idx + 1}</span>
                  <span className="hidden sm:inline max-w-[190px] truncate">
                    {slide.themeLabel.replace(/^Banner \d+ · /, '')}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="hidden md:inline truncate max-w-[220px]">
              {activeSlide.subtitle}
            </span>
            {banners.length > 1 && (
              <button
                type="button"
                onClick={() => setIsUserPaused((prev) => !prev)}
                aria-label={isUserPaused ? 'Resume banner rotation' : 'Pause banner rotation'}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0E131F] border border-[#1E273B] hover:border-[#38BDF8] text-slate-200 transition cursor-pointer"
              >
                {isUserPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                <span>{isUserPaused ? 'Play' : 'Pause'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBannerCarousel;
