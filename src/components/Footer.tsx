import { buildAppPath, type AppRoute } from '../utils/appRoutes';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigateRoute: (route: AppRoute) => void;
  className?: string;
}

const FOOTER_LINKS: Array<{ label: string; route: AppRoute }> = [
  { label: 'Beranda', route: { page: 'beranda' } },
  { label: 'Tentang CISAGA HUB', route: { page: 'tentang' } },
  { label: 'UMKM Premium', route: { page: 'umkm-premium' } },
  { label: 'Katalog Produk', route: { page: 'katalog' } },
  { label: 'Direktori Desa', route: { page: 'direktori' } },
  { label: 'Jelajah Cisaga', route: { page: 'jelajah' } },
  { label: 'Testimoni', route: { page: 'testimoni' } },
  { label: 'Daftarkan UMKM', route: { page: 'daftar-mitra' } },
  { label: 'Layanan Website', route: { page: 'layanan-website' } },
  { label: 'Hubungi Saya', route: { page: 'hubungi' } },
  { label: 'Panel Admin', route: { page: 'admin' } },
];

export function Footer({ onNavigateRoute, className = '' }: FooterProps) {
  return (
    <footer id="kontak" className={`bg-white border-t border-[#E2E8F0] py-5 ${className}`}>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pb-4 border-b border-[#E2E8F0]">
          <div className="md:col-span-4">
            <div className="mb-1.5">
              <BrandLogo size="md" />
            </div>
            <p className="text-xs font-semibold text-[#C2410C] mb-1">
              CISAGA HUB · Platform Digital UMKM Kecamatan Cisaga.
            </p>
            <p className="text-xs text-[#475569] leading-snug max-w-[42ch]">
              Pusat penghubung potensi dan pelaku UMKM Kecamatan Cisaga melalui teknologi digital
              untuk memperluas pasar produk unggulan daerah.
            </p>
            <div className="pt-2.5 mt-2.5 border-t border-[#E2E8F0]">
              <p className="text-[11px] font-medium text-[#64748B]">Developed &amp; Managed by:</p>
              <p className="font-display text-xs sm:text-sm font-bold text-[#0F2744] leading-tight mt-0.5">
                HERIADI DIGITAL CREATIVE
              </p>
              <p className="text-xs text-[#475569] italic">Creative Ideas, Digital Solutions.</p>
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#0F2744] mb-2">Navigasi Ekosistem</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-[#475569]">
              {FOOTER_LINKS.map((item) => (
                <li key={item.route.page}>
                  <a
                    href={buildAppPath(item.route)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateRoute(item.route);
                    }}
                    className="hover:text-[#0F2744] hover:underline underline-offset-2 transition-colors leading-snug inline-block"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#0F2744] mb-2">
              Kontak &amp; Informasi Sekretariat
            </p>
            <p className="text-xs text-[#475569] leading-snug">
              Jl. Raya Cisaga No. 48, Desa Cisaga, Kec. Cisaga, Kab. Ciamis, Jawa Barat 46386
            </p>
            <p className="text-xs text-[#475569] mt-1 font-mono tabular-nums">
              Senin – Sabtu · 08.00 – 16.30 WIB
            </p>
            <p className="text-xs text-[#0F2744] font-medium mt-1">
              Email: sekretariat@cisagahub.id
            </p>
          </div>
        </div>

        <div className="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#475569]">
          <p>© {new Date().getFullYear()} CISAGA HUB — Digital UMKM Ecosystem Kecamatan Cisaga.</p>
          <p>Connecting Local Business, Growing Together.</p>
        </div>
      </div>
    </footer>
  );
}
