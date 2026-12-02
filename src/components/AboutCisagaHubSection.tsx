import {
  CheckCircle2,
  CircleDot,
  Cpu,
  Mountain,
  Palette,
  Quote,
  ShoppingCart,
  Store,
  Sun,
  Target,
} from 'lucide-react';
import { CISAGA_HUB_LOGO_PATH } from './BrandLogo';
import { ScrollRevealHeading } from './ScrollRevealHeading';

const LOGO_PHILOSOPHY_ITEMS = [
  {
    code: 'A',
    title: 'Huruf C dan Lingkaran',
    description:
      'Melambangkan identitas Kecamatan Cisaga sekaligus simbol konektivitas yang menghubungkan pelaku UMKM, konsumen, dan masyarakat dalam satu ekosistem digital.',
    icon: CircleDot,
    accentClass: 'text-[#0F2744] bg-[#0F2744]/8',
  },
  {
    code: 'B',
    title: 'Sawah dan Pegunungan',
    description:
      'Melambangkan kekayaan alam dan potensi pertanian Kecamatan Cisaga. Hamparan persawahan merepresentasikan kehidupan masyarakat serta sumber ekonomi lokal.',
    icon: Mountain,
    accentClass: 'text-[#047857] bg-[#047857]/10',
  },
  {
    code: 'C',
    title: 'Toko dan Produk UMKM',
    description:
      'Melambangkan berbagai usaha masyarakat—mulai dari perdagangan, produk olahan, kerajinan, hingga kuliner—bahwa setiap usaha lokal berkesempatan berkembang.',
    icon: Store,
    accentClass: 'text-[#0F2744] bg-[#0F2744]/8',
  },
  {
    code: 'D',
    title: 'Keranjang Belanja Digital',
    description:
      'Melambangkan aktivitas perdagangan dan transaksi ekonomi yang semakin mudah melalui pemanfaatan teknologi digital.',
    icon: ShoppingCart,
    accentClass: 'text-[#EA580C] bg-[#EA580C]/10',
  },
  {
    code: 'E',
    title: 'Elemen Pixel dan Teknologi',
    description:
      'Melambangkan transformasi digital, inovasi, dan perkembangan zaman. Cisaga Hub membantu UMKM beradaptasi dengan teknologi untuk menjangkau pasar lebih luas.',
    icon: Cpu,
    accentClass: 'text-[#0284C7] bg-[#0284C7]/10',
  },
  {
    code: 'F',
    title: 'Matahari',
    description:
      'Melambangkan harapan, awal baru, dan optimisme terhadap pertumbuhan ekonomi masyarakat Kecamatan Cisaga.',
    icon: Sun,
    accentClass: 'text-[#D97706] bg-[#D97706]/10',
  },
];

const COLOR_MEANINGS = [
  {
    name: 'Biru Tua',
    swatchClass: 'bg-[#0F2744]',
    meaning: 'Profesionalisme, kepercayaan, dan teknologi.',
  },
  {
    name: 'Biru Cerah',
    swatchClass: 'bg-[#0284C7]',
    meaning: 'Inovasi, konektivitas, dan perkembangan digital.',
  },
  {
    name: 'Hijau',
    swatchClass: 'bg-[#16A34A]',
    meaning: 'Pertanian, kesuburan, dan potensi alam Cisaga.',
  },
  {
    name: 'Oranye',
    swatchClass: 'bg-[#EA580C]',
    meaning: 'Semangat kewirausahaan, kreativitas, dan pertumbuhan ekonomi.',
  },
  {
    name: 'Putih',
    swatchClass: 'bg-white border border-[#CBD5E1]',
    meaning: 'Keterbukaan, kemudahan, dan transparansi.',
  },
];

const MISSION_ITEMS = [
  {
    title: 'Digitalisasi UMKM',
    description:
      'Membantu pelaku UMKM Cisaga memperkenalkan dan memasarkan produk melalui platform digital.',
  },
  {
    title: 'Promosi Produk Lokal',
    description:
      'Menyediakan wadah promosi untuk memperkenalkan produk unggulan masyarakat Kecamatan Cisaga.',
  },
  {
    title: 'Memperluas Jangkauan Pasar',
    description:
      'Menghubungkan pelaku usaha dengan konsumen dari berbagai wilayah melalui teknologi digital.',
  },
  {
    title: 'Mendukung Ekonomi Lokal',
    description:
      'Mendorong pertumbuhan usaha masyarakat di sektor pertanian, peternakan, kuliner, perdagangan, dan industri kreatif.',
  },
  {
    title: 'Membangun Ekosistem UMKM',
    description:
      'Menciptakan ruang kolaborasi antara pelaku usaha, konsumen, komunitas, dan pihak terkait.',
  },
];

const BRAND_IDENTITY_ROWS = [
  { label: 'Nama', value: 'Cisaga Hub' },
  { label: 'Kategori', value: 'Digital UMKM Ecosystem' },
  { label: 'Fokus', value: 'UMKM Kecamatan Cisaga' },
  { label: 'Konsep', value: 'Local Business, Digital Innovation' },
  { label: 'Slogan', value: 'Dukung UMKM Cisaga, Go Digital Bersama' },
  { label: 'Nilai Utama', value: 'Konektivitas, inovasi, pemberdayaan, kolaborasi' },
];

interface AboutCisagaHubSectionProps {
  onOpenLayananWebsite: () => void;
}

export function AboutCisagaHubSection({ onOpenLayananWebsite }: AboutCisagaHubSectionProps) {
  return (
    <section
      id="tentang"
      className="scroll-mt-14 py-5 sm:py-6 bg-white border-b border-[#E2E8F0]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-5">
        {/* Header & Logo Showcase + Meaning of Name & Slogan */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center pb-5 border-b border-[#E2E8F0]">
          <div className="lg:col-span-5">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="bg-white rounded-lg border border-[#E2E8F0] p-2.5 flex items-center justify-center">
                <img
                  src={CISAGA_HUB_LOGO_PATH}
                  alt="Logo Resmi CISAGA HUB — Dukung UMKM Cisaga, Go Digital Bersama"
                  className="w-full max-w-[260px] h-auto object-contain"
                />
              </div>
              <div className="mt-2.5 pt-2.5 border-t border-[#E2E8F0] text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C2410C]">
                  Filosofi Slogan
                </p>
                <p className="font-display text-base font-bold text-[#0F2744] leading-tight mt-0.5">
                  &ldquo;Dukung UMKM Cisaga, Go Digital Bersama.&rdquo;
                </p>
                <p className="text-xs text-[#475569] leading-snug mt-1">
                  Mengajak masyarakat bersama-sama mendukung perkembangan usaha lokal melalui
                  teknologi digital sebagai jembatan antara pelaku usaha dan konsumen.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#EA580C] mb-0.5">
                Tentang CISAGA HUB · Filosofi &amp; Makna Logo
              </p>
              <ScrollRevealHeading
                as="h2"
                text="Pusat Penghubung Potensi & Pelaku UMKM Kecamatan Cisaga"
                className="font-display text-2xl sm:text-3xl font-bold text-[#0F2744] tracking-tight leading-tight mb-1.5"
              />
              <p className="text-sm text-[#475569] leading-snug">
                Cisaga Hub merupakan platform digital yang hadir sebagai pusat informasi, promosi,
                dan pengembangan Usaha Mikro, Kecil, dan Menengah (UMKM) di Kecamatan Cisaga,
                Kabupaten Ciamis. Nama Cisaga Hub merepresentasikan semangat untuk menghubungkan
                potensi lokal dengan perkembangan teknologi digital agar produk dan usaha
                masyarakat Cisaga memiliki kesempatan lebih luas untuk dikenal.
              </p>
            </div>

            {/* Makna Nama CISAGA HUB */}
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 space-y-2">
              <h3 className="font-display text-sm sm:text-base font-bold text-[#0F2744] leading-tight">
                Makna Nama CISAGA HUB
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                <div className="bg-white border border-[#E2E8F0] rounded-lg p-2.5">
                  <p className="font-mono text-xs font-bold text-[#0F2744] mb-0.5">CISAGA</p>
                  <p className="text-xs text-[#475569] leading-snug">
                    Identitas wilayah dan representasi seluruh potensi masyarakat Kecamatan Cisaga.
                  </p>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-lg p-2.5">
                  <p className="font-mono text-xs font-bold text-[#C2410C] mb-0.5">HUB</p>
                  <p className="text-xs text-[#475569] leading-snug">
                    Pusat penghubung atau pusat ekosistem yang mempertemukan berbagai pihak dalam
                    satu wadah.
                  </p>
                </div>
              </div>
              <p className="text-xs font-medium text-[#0F2744] leading-snug">
                Makna utuh:{' '}
                <span className="text-[#475569] font-normal">
                  Pusat penghubung potensi dan pelaku UMKM Kecamatan Cisaga melalui pemanfaatan
                  teknologi digital.
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* 1. Filosofi 6 Unsur Logo */}
        <div className="space-y-3">
          <div className="max-w-[68ch]">
            <p className="text-xs font-semibold text-[#C2410C] mb-0.5">1. Filosofi Logo</p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F2744] tracking-tight leading-tight">
              Sinergi Potensi Alam, Ekonomi Masyarakat &amp; Teknologi Digital
            </h3>
            <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-snug">
              Logo Cisaga Hub menggabungkan unsur potensi alam, kegiatan ekonomi masyarakat, dan
              teknologi digital sebagai identitas daerah yang terus berkembang.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {LOGO_PHILOSOPHY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.code}
                  className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg inline-flex items-center justify-center ${item.accentClass}`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#64748B]">
                      Unsur {item.code}
                    </span>
                  </div>
                  <h4 className="font-display text-sm sm:text-base font-bold text-[#0F2744] leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#475569] leading-snug">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Makna Warna + 6. Identitas Utama Brand */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0F2744] leading-tight">
                2. Makna Warna
              </h3>
            </div>
            <div className="divide-y divide-[#E2E8F0] bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
              {COLOR_MEANINGS.map((color) => (
                <div key={color.name} className="px-3.5 py-2 flex items-start gap-3">
                  <span
                    className={`w-4 h-4 rounded-sm shrink-0 mt-0.5 ${color.swatchClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#0F2744] leading-tight">
                      {color.name}
                    </p>
                    <p className="text-xs text-[#475569] leading-snug">{color.meaning}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#0F2744]" aria-hidden="true" />
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0F2744] leading-tight">
                Identitas Utama Brand
              </h3>
            </div>
            <div className="divide-y divide-[#E2E8F0] bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
              {BRAND_IDENTITY_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="px-3.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    {row.label}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[#0F2744] sm:text-right leading-snug">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. Visi & Misi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5 bg-[#0F2744] text-white rounded-xl p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FDBA74] mb-1">
                Visi CISAGA HUB
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold mb-2 leading-tight">
                Ekosistem Digital UMKM Kecamatan Cisaga yang Inovatif &amp; Berkelanjutan
              </h3>
              <p className="text-xs sm:text-sm text-white/90 leading-snug">
                Menjadi pusat ekosistem digital UMKM Kecamatan Cisaga yang inovatif, inklusif, dan
                berkelanjutan dalam mendorong pertumbuhan ekonomi lokal serta memperluas jangkauan
                pasar produk unggulan daerah.
              </p>
            </div>
            <p className="text-xs text-[#FDBA74] font-medium pt-3 mt-3 border-t border-white/15">
              Dukung UMKM Cisaga, Go Digital Bersama.
            </p>
          </div>

          <div className="lg:col-span-7 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
              Misi CISAGA HUB
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MISSION_ITEMS.map((mission, idx) => (
                <div
                  key={mission.title}
                  className={`bg-white border border-[#E2E8F0] rounded-lg p-3 space-y-1 ${
                    idx === MISSION_ITEMS.length - 1 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" aria-hidden="true" />
                    <h4 className="text-xs sm:text-sm font-bold text-[#0F2744] leading-tight">
                      {mission.title}
                    </h4>
                  </div>
                  <p className="text-xs text-[#475569] leading-snug">{mission.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kesimpulan Filosofis */}
        <div className="bg-[#FFF7ED] border border-[#FDBA74]/60 rounded-xl p-4 flex flex-col sm:flex-row items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#EA580C] text-white inline-flex items-center justify-center shrink-0">
            <Quote className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
              Kesimpulan Filosofis
            </p>
            <p className="text-xs sm:text-sm text-[#0F2744] leading-snug">
              Cisaga Hub membawa gagasan bahwa setiap potensi lokal memiliki peluang untuk
              berkembang ketika dipertemukan dengan teknologi. Dari hasil pertanian, peternakan,
              hingga produk kuliner masyarakat, semuanya memiliki tempat untuk dikenal,
              dipromosikan, dan berkembang melalui satu ekosistem digital.
            </p>
            <p className="font-display text-sm font-bold text-[#0F2744] leading-tight">
              Cisaga Hub — Menghubungkan Potensi Lokal, Membangun Ekonomi Digital.
            </p>
          </div>
        </div>

        {/* Profil Pengelola: DI BALIK CISAGA HUB */}
        <div
          id="di-balik-cisaga-hub"
          data-testid="behind-cisaga-hub-section"
          className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div className="lg:col-span-4 space-y-2.5">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#C2410C] mb-0.5">
                  Profil Pengelola · Ekosistem CISAGA HUB
                </p>
                <ScrollRevealHeading
                  as="h3"
                  text="DI BALIK CISAGA HUB"
                  className="font-display text-xl sm:text-2xl font-bold text-[#0F2744] tracking-tight leading-tight"
                />
              </div>

              <div className="pt-2.5 border-t border-[#E2E8F0] space-y-1.5 text-xs">
                <div>
                  <p className="text-[#64748B]">Dikembangkan &amp; Dikelola oleh</p>
                  <p className="font-semibold text-[#0F2744]">Heriadi</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Identitas Pengelola &amp; Layanan Kreatif</p>
                  <p className="font-display text-sm font-bold text-[#0F2744]">
                    HERIADI DIGITAL CREATIVE
                  </p>
                  <p className="text-[#475569] italic">
                    &ldquo;Creative Ideas, Digital Solutions.&rdquo;
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-2 text-xs sm:text-sm text-[#475569] leading-snug">
              <p>
                Cisaga Hub merupakan inisiatif digital yang dikembangkan oleh{' '}
                <strong className="font-semibold text-[#0F2744]">Heriadi</strong> sebagai upaya
                mendukung perkembangan UMKM lokal melalui pemanfaatan teknologi digital.
              </p>
              <p>
                Dalam pengembangannya, Cisaga Hub dikelola oleh{' '}
                <strong className="font-semibold text-[#0F2744]">Heriadi Digital Creative</strong>,
                sebuah layanan kreatif digital yang berfokus pada pembuatan dan pengembangan website
                profesional.
              </p>
              <p>
                Selain mengembangkan Cisaga Hub, Heriadi Digital Creative juga menyediakan layanan
                pembuatan website untuk UMKM, bisnis, perusahaan, organisasi, komunitas, dan
                kebutuhan personal branding.
              </p>
              <p className="font-medium text-[#0F2744]">
                Kami percaya bahwa setiap usaha memiliki potensi untuk berkembang melalui teknologi
                digital.
              </p>
              <div className="pt-1">
                <a
                  href="/layanan-website"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenLayananWebsite();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#C2410C] hover:text-[#0F2744] hover:underline underline-offset-4 transition-colors"
                >
                  <span>Lihat Layanan &amp; Paket Website Heriadi Digital Creative &rarr;</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
