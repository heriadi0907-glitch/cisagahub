import { buildAppPath, type AppRoute } from '../utils/appRoutes';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigateRoute: (route: AppRoute) => void;
}

const FOOTER_LINKS: Array<{ label: string; route: AppRoute }> = [
  { label: 'Beranda', route: { page: 'beranda' } },
  { label: 'Tentang CISAGA HUB', route: { page: 'tentang' } },
  { label: 'Promosi UMKM Premium', route: { page: 'umkm-premium' } },
  { label: 'Katalog Produk', route: { page: 'katalog' } },
  { label: 'Direktori Desa', route: { page: 'direktori' } },
  { label: 'Jelajah Cisaga', route: { page: 'jelajah' } },
  { label: 'Testimoni Pelanggan', route: { page: 'testimoni' } },
  { label: 'Daftarkan UMKM', route: { page: 'daftar-mitra' } },
  { label: 'Layanan Website (Heriadi Digital Creative)', route: { page: 'layanan-website' } },
  { label: 'Hubungi Saya', route: { page: 'hubungi' } },
  { label: 'Panel Admin Developer', route: { page: 'admin' } },
];

export function Footer({ onNavigateRoute }: FooterProps) {
  return (
    <footer id="kontak" className="bg-white border-t border-[#E2E8F0] py-7">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-5 border-b border-[#E2E8F0]">
          <div className="md:col-span-5">
            <div className="mb-2">
              <BrandLogo size="md" />
            </div>
            <p className="text-xs font-semibold text-[#C2410C] mb-1">
              CISAGA HUB · Platform Digital UMKM Kecamatan Cisaga.
            </p>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-[44ch]">
              Pusat penghubung potensi dan pelaku UMKM Kecamatan Cisaga melalui pemanfaatan
              teknologi digital untuk memperluas pasar produk unggulan daerah.
            </p>
            <div className="pt-3 mt-3 border-t border-[#E2E8F0]">
              <p className="text-[11px] font-medium text-[#64748B]">Developed &amp; Managed by:</p>
              <p className="font-display text-xs sm:text-sm font-bold text-[#0F2744] mt-0.5">
                HERIADI DIGITAL CREATIVE
              </p>
              <p className="text-xs text-[#475569] italic mt-0.5">
                Creative Ideas, Digital Solutions.
              </p>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#0F2744] mb-2">Navigasi Ekosistem</p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#475569]">
              {FOOTER_LINKS.map((item) => (
                <li key={item.route.page}>
                  <a
                    href={buildAppPath(item.route)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateRoute(item.route);
                    }}
                    className="hover:text-[#0F2744] transition-colors"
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
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Jl. Raya Cisaga No. 48, Desa Cisaga, Kec. Cisaga, Kab. Ciamis, Jawa Barat 46386
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5 font-mono tabular-nums">
              Senin – Sabtu · 08.00 – 16.30 WIB
            </p>
            <p className="text-xs sm:text-sm text-[#0F2744] font-medium mt-1.5">
              Email: sekretariat@cisagahub.id
            </p>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#475569]">
          <p>© {new Date().getFullYear()} CISAGA HUB — Digital UMKM Ecosystem Kecamatan Cisaga.</p>
          <p>Connecting Local Business, Growing Together.</p>
        </div>
      </div>
    </footer>
  );
}
