import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { UmkmListing, VillageInfo } from '../types/umkm';
import {
  buildUmkmHeroSlides,
  getNextSlideIndex,
  type UmkmHeroSlide,
} from '../utils/umkmHeroSlides';
import { ProductImage } from './ProductImage';
import { ScrollRevealHeading } from './ScrollRevealHeading';

interface HeroSectionProps {
  totalPartnerCount: number;
  premiumCount: number;
  regulerCount: number;
  villages: VillageInfo[];
  listings: UmkmListing[];
  onSelectListing: (listing: UmkmListing) => void;
  onExplorePremium: () => void;
  onRegisterFreeUmkm: () => void;
}

const AUTOPLAY_INTERVAL_MS = 4500;

export function HeroSection({
  totalPartnerCount,
  premiumCount,
  regulerCount,
  villages,
  listings,
  onSelectListing,
  onExplorePremium,
  onRegisterFreeUmkm,
}: HeroSectionProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const slides = useMemo(() => buildUmkmHeroSlides(listings), [listings]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isPausedByHover, setIsPausedByHover] = useState(false);

  const tabListRef = useRef<HTMLDivElement | null>(null);
  const tabItemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const activeSlide = slides[safeIndex];

  useEffect(() => {
    tabItemRefs.current.length = slides.length;
  }, [slides.length]);

  useEffect(() => {
    if (!isAutoPlaying || isPausedByHover || prefersReducedMotion || slides.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => getNextSlideIndex(prev, 'next', slides.length));
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isPausedByHover, prefersReducedMotion, slides.length]);

  useEffect(() => {
    const container = tabListRef.current;
    const activeTab = tabItemRefs.current[safeIndex];
    if (!container || !activeTab) return;
    const targetLeft =
      activeTab.offsetLeft - container.clientWidth / 2 + activeTab.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [safeIndex, prefersReducedMotion]);

  const handleStep = (direction: 'prev' | 'next') => {
    setActiveIndex((prev) => getNextSlideIndex(prev, direction, slides.length));
  };

  const handleSelectSlide = (index: number) => {
    setActiveIndex(index);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep('next');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep('prev');
    }
  };

  const handleExploreSlide = (slide: UmkmHeroSlide) => {
    if (slide.listing) {
      onSelectListing(slide.listing);
    } else {
      onRegisterFreeUmkm();
    }
  };

  return (
    <section
      id="beranda"
      className="pt-4 pb-5 sm:pt-5 sm:pb-6 bg-white border-b border-[#E2E8F0]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Left Narrative Column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#C2410C] mb-1.5">
              CISAGA HUB · Digital UMKM Ecosystem Kecamatan Cisaga
            </p>
            <ScrollRevealHeading
              as="h1"
              text="Connecting Local Business, Growing Together."
              start="top 96%"
              className="font-display font-bold text-[#0F2744] tracking-tight leading-[1.06] mb-2.5"
              style={{ fontSize: 'clamp(2.05rem, 3.4vw, 2.85rem)', textWrap: 'balance' }}
            />
            <p className="text-sm sm:text-[15px] leading-[1.45] text-[#475569] max-w-[48ch] mb-4">
              Setiap usaha memiliki potensi untuk berkembang.{' '}
              <strong className="font-semibold text-[#0F2744]">CISAGA HUB</strong> hadir sebagai
              jembatan digital yang menghubungkan potensi usaha lokal Kecamatan Cisaga dengan
              peluang pasar yang lebih luas.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="/umkm-premium"
                onClick={(e) => {
                  e.preventDefault();
                  onExplorePremium();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EA580C]"
              >
                <span>Jelajahi UMKM Premium</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="/daftar-mitra"
                onClick={(e) => {
                  e.preventDefault();
                  onRegisterFreeUmkm();
                }}
                className="inline-flex items-center py-2 text-sm font-semibold text-[#0F2744] hover:text-[#EA580C] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Daftarkan UMKM Free
              </a>
            </div>
          </div>

          {/* Right Interactive UMKM Showcase Slider */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label="Slide Etalase UMKM CISAGA HUB"
              data-testid="cisaga-umkm-slider"
              onMouseEnter={() => setIsPausedByHover(true)}
              onMouseLeave={() => setIsPausedByHover(false)}
              onFocusCapture={() => setIsPausedByHover(true)}
              onBlurCapture={() => setIsPausedByHover(false)}
              className="flex flex-col h-full rounded-xl border border-[#E2E8F0] bg-white overflow-hidden"
            >
              {/* Slide Media & Measured Overlay */}
              <div className="relative min-h-[290px] sm:min-h-[320px] lg:flex-1 lg:min-h-[340px] bg-[#0F2744] overflow-hidden">
                <div key={activeSlide.id} className="absolute inset-0 cisaga-slide-enter">
                  <ProductImage
                    src={activeSlide.image}
                    alt={activeSlide.imageAlt}
                    fallbackTitle={activeSlide.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Top Subtle Scrim + Slide Index & Interactive Controls */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0B1E36]/75 via-[#0B1E36]/30 to-transparent"
                />

                <div className="relative z-10 flex items-center justify-between gap-3 px-4 pt-3.5 sm:px-5 sm:pt-4">
                  <div className="text-xs font-mono tabular-nums text-white/95 flex items-center gap-2 min-w-0">
                    <span className="font-semibold text-[#FDBA74] shrink-0">
                      {activeSlide.indexLabel} / {String(slides.length).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="text-white/50 shrink-0">
                      ·
                    </span>
                    <span className="truncate">{activeSlide.businessMeta}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsAutoPlaying((prev) => !prev)}
                      aria-label={
                        isAutoPlaying ? 'Jeda putar otomatis slide' : 'Putar otomatis slide'
                      }
                      aria-pressed={!isAutoPlaying}
                      className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#0B1E36]/75 hover:bg-[#0F2744] text-white border border-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {isAutoPlaying ? (
                        <Pause className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStep('prev')}
                      aria-label="Slide UMKM sebelumnya"
                      className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#0B1E36]/75 hover:bg-[#EA580C] text-white border border-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStep('next')}
                      aria-label="Slide UMKM berikutnya"
                      className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#0B1E36]/75 hover:bg-[#EA580C] text-white border border-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Bottom Measured Scrim + UMKM Showcase Copy */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-64 sm:h-72 bg-gradient-to-t from-[#0B1E36]/95 via-[#0B1E36]/80 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5">
                  <p className="text-xs font-semibold text-[#FDBA74] mb-0.5 truncate">
                    {activeSlide.kicker}
                  </p>
                  <h2
                    data-testid="active-slide-title"
                    className="font-display text-xl sm:text-2xl font-bold text-white leading-tight mb-1 truncate"
                  >
                    {activeSlide.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/90 leading-snug line-clamp-2 max-w-[58ch] mb-2">
                    {activeSlide.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/15">
                    <p className="text-xs font-mono tabular-nums text-white/90">
                      <span className="font-semibold text-white">{activeSlide.priceText}</span>{' '}
                      <span aria-hidden="true" className="text-white/50 mx-1">
                        ·
                      </span>{' '}
                      <span>{activeSlide.extraMeta}</span>
                    </p>

                    <button
                      type="button"
                      onClick={() => handleExploreSlide(activeSlide)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>
                        {activeSlide.listing ? 'Lihat Detail UMKM' : 'Daftarkan UMKM Free'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Interactive UMKM Selector Strip — scrollable so ALL active UMKM fit cleanly */}
              <div
                ref={tabListRef}
                role="tablist"
                aria-label="Pilih UMKM pada slide hero"
                onKeyDown={handleTabKeyDown}
                className="bg-[#F8FAFC] border-t border-[#E2E8F0] p-1.5 flex items-center gap-1.5 overflow-x-auto"
              >
                {slides.map((slide, index) => {
                  const isActive = index === safeIndex;
                  return (
                    <button
                      key={slide.id}
                      ref={(el) => {
                        tabItemRefs.current[index] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Slide ${slide.indexLabel}: ${slide.shortLabel} (${slide.title})`}
                      title={`${slide.shortLabel} — ${slide.title}`}
                      onClick={() => handleSelectSlide(index)}
                      className={`px-2.5 py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 max-w-[190px] truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2744] ${
                        isActive
                          ? 'bg-[#0F2744] text-white font-semibold'
                          : 'text-[#475569] hover:text-[#0F2744] hover:bg-white'
                      }`}
                    >
                      <span className="font-mono tabular-nums opacity-75 mr-1">
                        {slide.indexLabel}
                      </span>
                      {slide.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div>
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#0F2744] leading-none">
              {totalPartnerCount}
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-snug">
              Pelaku UMKM Terdata
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#EA580C] leading-none">
              {premiumCount} Premium
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-snug">
              Promosi Posisi Teratas
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#0F2744] leading-none">
              {regulerCount} Reguler
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-snug">
              Etalase Daftar Free
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#0F2744] leading-none">
              {villages.length} Desa
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-snug">
              Ekosistem Kec. Cisaga
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
