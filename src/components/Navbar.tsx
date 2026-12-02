import { ArrowLeft, Bookmark, Menu, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { buildAppPath, type AppPage, type AppRoute } from '../utils/appRoutes';
import { BrandLogo } from './BrandLogo';

export type AppView = 'public' | 'admin';

interface NavbarProps {
  currentPage: AppPage;
  savedCount: number;
  onNavigateRoute: (route: AppRoute) => void;
}

interface NavItemConfig {
  label: string;
  mobileLabel: string;
  route: AppRoute;
  matchPages: AppPage[];
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    label: 'Beranda',
    mobileLabel: 'Beranda',
    route: { page: 'beranda' },
    matchPages: ['beranda'],
  },
  {
    label: 'Katalog',
    mobileLabel: 'Katalog Produk',
    route: { page: 'katalog' },
    matchPages: ['katalog', 'umkm-detail', 'umkm-premium'],
  },
  {
    label: 'Direktori',
    mobileLabel: 'Direktori Desa',
    route: { page: 'direktori' },
    matchPages: ['direktori'],
  },
  {
    label: 'Jelajah Cisaga',
    mobileLabel: 'Jelajah Cisaga',
    route: { page: 'jelajah' },
    matchPages: ['jelajah', 'jelajah-detail'],
  },
  {
    label: 'Daftarkan UMKM',
    mobileLabel: 'Daftarkan UMKM',
    route: { page: 'daftar-mitra' },
    matchPages: ['daftar-mitra'],
  },
  {
    label: 'Hubungi Saya',
    mobileLabel: 'Hubungi Saya',
    route: { page: 'hubungi' },
    matchPages: ['hubungi'],
  },
  {
    label: 'Tentang',
    mobileLabel: 'Tentang CISAGA HUB',
    route: { page: 'tentang' },
    matchPages: ['tentang'],
  },
];

export function Navbar({ currentPage, savedCount, onNavigateRoute }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigateRoute(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-element brand wordmark & logo */}
        <a
          href={buildAppPath({ page: 'beranda' })}
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick({ page: 'beranda' });
          }}
          aria-label="CISAGA HUB Beranda"
          className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2744] rounded"
        >
          <BrandLogo size="sm" />
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-medium text-[#475569]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchPages.includes(currentPage);
            return (
              <a
                key={item.route.page}
                href={buildAppPath(item.route)}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`transition-colors duration-150 whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2744] rounded ${
                  isActive
                    ? 'text-[#0F2744] font-semibold underline underline-offset-4 decoration-[#EA580C]'
                    : 'hover:text-[#0F2744] hover:underline underline-offset-4 decoration-[#EA580C]'
                }`}
              >
                {item.label}
              </a>
            );
          })}

          <a
            href={buildAppPath({ page: 'admin' })}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick({ page: 'admin' });
            }}
            aria-current={currentPage === 'admin' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2744] rounded ${
              currentPage === 'admin'
                ? 'text-[#0F2744] font-semibold underline underline-offset-4 decoration-[#EA580C]'
                : 'hover:text-[#0F2744] hover:underline underline-offset-4 decoration-[#EA580C]'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#EA580C]" aria-hidden="true" />
            <span>Panel Admin</span>
          </a>
        </nav>

        {/* Zone 3: 1 primary action button (+ mobile menu button) */}
        <div className="flex items-center gap-2 shrink-0">
          {currentPage === 'admin' ? (
            <button
              type="button"
              onClick={() => handleLinkClick({ page: 'beranda' })}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0F2744] hover:bg-[#0B1E36] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F2744]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Lihat Etalase</span>
            </button>
          ) : (
            <a
              href={buildAppPath({ page: 'tersimpan' })}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick({ page: 'tersimpan' });
              }}
              aria-current={currentPage === 'tersimpan' ? 'page' : undefined}
              aria-label={`Buka halaman daftar UMKM tersimpan, ${savedCount} item`}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F2744] ${
                currentPage === 'tersimpan'
                  ? 'bg-[#C2410C]'
                  : 'bg-[#0F2744] hover:bg-[#0B1E36]'
              }`}
            >
              <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tersimpan</span>
              <span
                data-testid="saved-badge-count"
                className="font-mono tabular-nums text-xs bg-[#EA580C] text-white px-1.5 py-0.5 rounded"
              >
                {savedCount}
              </span>
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E2E8F0] text-[#0F2744] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & tablet navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchPages.includes(currentPage);
            return (
              <a
                key={item.route.page}
                href={buildAppPath(item.route)}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0F2744]/8 text-[#0F2744] font-semibold'
                    : 'text-[#0F2744] hover:bg-[#F1F5F9]'
                }`}
              >
                {item.mobileLabel}
              </a>
            );
          })}
          <a
            href={buildAppPath({ page: 'umkm-premium' })}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick({ page: 'umkm-premium' });
            }}
            aria-current={currentPage === 'umkm-premium' ? 'page' : undefined}
            className={`px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              currentPage === 'umkm-premium'
                ? 'bg-[#0F2744]/8 text-[#0F2744] font-semibold'
                : 'text-[#0F2744] hover:bg-[#F1F5F9]'
            }`}
          >
            UMKM Premium
          </a>
          <a
            href={buildAppPath({ page: 'layanan-website' })}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick({ page: 'layanan-website' });
            }}
            aria-current={currentPage === 'layanan-website' ? 'page' : undefined}
            className={`px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              currentPage === 'layanan-website'
                ? 'bg-[#0F2744]/8 text-[#0F2744] font-semibold'
                : 'text-[#0F2744] hover:bg-[#F1F5F9]'
            }`}
          >
            Layanan Website
          </a>
          <a
            href={buildAppPath({ page: 'admin' })}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick({ page: 'admin' });
            }}
            aria-current={currentPage === 'admin' ? 'page' : undefined}
            className="text-left px-3 py-2.5 text-sm font-semibold text-[#C2410C] hover:bg-[#F1F5F9] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Panel Admin
          </a>
        </nav>
      )}
    </header>
  );
}
