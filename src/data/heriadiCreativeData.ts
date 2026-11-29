import { buildWhatsAppUrl, formatRupiah, isValidIndonesianPhone } from '../utils/umkmLogic';

export interface WebsitePackagePlan {
  id: 'lite' | 'basic' | 'business' | 'premium';
  code: string;
  name: 'Lite' | 'Basic' | 'Business' | 'Premium';
  normalPrice: number;
  promoPrice: number;
  isPopular: boolean;
  promoLabel: string;
  description: string;
  features: readonly string[];
}

export interface OrderFlowStep {
  stepNumber: string;
  title: string;
}

export const HERIADI_CREATIVE_IDENTITY = {
  brandName: 'HERIADI DIGITAL CREATIVE',
  tagline: 'Creative Ideas, Digital Solutions.',
  managerName: 'Heriadi',
  sectionTitle: 'BUTUH WEBSITE PROFESIONAL UNTUK BISNIS ANDA?',
  sectionIntro: 'Bangun identitas digital bisnis Anda bersama Heriadi Digital Creative.',
  sectionDescription:
    'Kami membantu UMKM, bisnis, organisasi, dan individu memiliki website profesional dengan desain modern, responsif, informatif, serta disesuaikan dengan kebutuhan.',
  promoInvitation:
    'Sudah terdaftar di etalase Cisaga Hub? Miliki juga website profesional milik usaha Anda sendiri agar profil bisnis, katalog produk, dan kontak usaha lebih mudah ditemukan pelanggan serta mitra kerja.',
  packagesTitle: 'PAKET PEMBUATAN WEBSITE',
  packagesSubtitle:
    'Solusi digital profesional dengan harga terjangkau untuk membantu bisnis Anda berkembang.',
  orderFlowTitle: 'BAGAIMANA CARA MEMESAN?',
} as const;

export const HERIADI_SERVICE_TYPES: readonly string[] = [
  'Website Company Profile.',
  'Website UMKM.',
  'Website Katalog Produk.',
  'Website Personal Portfolio.',
  'Website Organisasi.',
  'Landing Page.',
  'Website Custom.',
] as const;

export const HERIADI_WEBSITE_PACKAGES: readonly WebsitePackagePlan[] = [
  {
    id: 'lite',
    code: 'PAKET 01 — LITE',
    name: 'Lite',
    normalPrice: 199000,
    promoPrice: 149000,
    isPopular: false,
    promoLabel: 'Promo Khusus UMKM Cisaga',
    description: 'Cocok untuk usaha kecil yang ingin mulai hadir secara digital.',
    features: [
      'Landing page sederhana.',
      'Profil usaha.',
      'Informasi produk atau jasa.',
      'Tombol WhatsApp.',
      'Desain responsif.',
      '1 kali revisi.',
    ],
  },
  {
    id: 'basic',
    code: 'PAKET 02 — BASIC',
    name: 'Basic',
    normalPrice: 399000,
    promoPrice: 299000,
    isPopular: false,
    promoLabel: 'Promo Khusus UMKM Cisaga',
    description: 'Cocok untuk UMKM yang membutuhkan website sederhana dan informatif.',
    features: [
      'Website maksimal 3 halaman.',
      'Profil usaha.',
      'Katalog produk sederhana.',
      'Galeri foto.',
      'Tombol WhatsApp.',
      'Integrasi Google Maps.',
      'Desain responsif.',
      '2 kali revisi.',
    ],
  },
  {
    id: 'business',
    code: 'PAKET 03 — BUSINESS',
    name: 'Business',
    normalPrice: 699000,
    promoPrice: 599000,
    isPopular: true,
    promoLabel: 'Promo Khusus UMKM Cisaga',
    description: 'Cocok untuk bisnis yang ingin tampil lebih profesional.',
    features: [
      'Website maksimal 5 halaman.',
      'Desain custom.',
      'Company profile.',
      'Katalog produk.',
      'Galeri dokumentasi.',
      'Informasi layanan.',
      'Integrasi WhatsApp.',
      'Google Maps.',
      'SEO dasar.',
      '3 kali revisi.',
    ],
  },
  {
    id: 'premium',
    code: 'PAKET 04 — PREMIUM',
    name: 'Premium',
    normalPrice: 999000,
    promoPrice: 899000,
    isPopular: false,
    promoLabel: 'Promo Khusus UMKM Cisaga',
    description: 'Cocok untuk bisnis yang membutuhkan tampilan dan fitur lebih lengkap.',
    features: [
      'Website maksimal 7 halaman.',
      'Desain premium.',
      'Company profile.',
      'Katalog produk.',
      'Galeri foto.',
      'Formulir kontak.',
      'Integrasi WhatsApp.',
      'Google Maps.',
      'SEO dasar.',
      'Dashboard pengelolaan konten sederhana.',
      '4 kali revisi.',
    ],
  },
] as const;

export const HERIADI_ORDER_STEPS: readonly OrderFlowStep[] = [
  { stepNumber: '01', title: 'Pilih paket website yang sesuai.' },
  { stepNumber: '02', title: 'Hubungi Heriadi Digital Creative melalui WhatsApp.' },
  { stepNumber: '03', title: 'Konsultasikan kebutuhan dan konsep website.' },
  { stepNumber: '04', title: 'Sepakati harga, fitur, dan waktu pengerjaan.' },
  { stepNumber: '05', title: 'Proses desain dan pengembangan website.' },
  { stepNumber: '06', title: 'Review dan revisi sesuai paket.' },
  { stepNumber: '07', title: 'Website dipublikasikan dan diserahkan kepada klien.' },
] as const;

export const HERIADI_ORDER_TERMS: readonly string[] = [
  'Harga merupakan harga awal sesuai spesifikasi paket.',
  'Harga promo berlaku khusus untuk UMKM yang terdaftar di Cisaga Hub.',
  'Waktu pengerjaan menyesuaikan kompleksitas proyek.',
  'Jumlah revisi mengikuti paket yang dipilih.',
  'Fitur dan ruang lingkup pengerjaan disepakati sebelum proyek dimulai.',
  'Pengerjaan dimulai setelah terdapat kesepakatan antara klien dan pengelola.',
] as const;

export function getConfiguredManagerWhatsApp(overridePhone?: string | null): string | null {
  const envCandidate =
    overridePhone !== undefined
      ? overridePhone
      : typeof import.meta !== 'undefined' && import.meta.env
        ? (import.meta.env.VITE_HERIADI_WHATSAPP ??
            import.meta.env.VITE_BUSINESS_WHATSAPP ??
            import.meta.env.VITE_MANAGER_WHATSAPP ??
            '')
        : '';

  const trimmed = typeof envCandidate === 'string' ? envCandidate.trim() : '';
  if (!trimmed) return null;

  const digits = trimmed.replace(/[^0-9]/g, '');
  if (!isValidIndonesianPhone(digits)) {
    return null;
  }

  return digits;
}

export function buildHeriadiConsultationMessage(): string {
  return 'Halo Heriadi Digital Creative, saya mengetahui layanan ini dari Cisaga Hub. Saya ingin berkonsultasi mengenai pembuatan website profesional untuk usaha saya.';
}

export function buildHeriadiPackageOrderMessage(
  pkg: Pick<WebsitePackagePlan, 'name' | 'promoPrice'>
): string {
  return `Halo Heriadi Digital Creative, saya mengetahui layanan ini dari Cisaga Hub. Saya tertarik memesan Paket ${pkg.name} dengan harga ${formatRupiah(pkg.promoPrice)}. Saya ingin berkonsultasi lebih lanjut mengenai pembuatan website.`;
}

export function getHeriadiWhatsAppHref(
  message: string,
  overridePhone?: string | null
): string | null {
  const configured = getConfiguredManagerWhatsApp(overridePhone);
  if (!configured) return null;
  return buildWhatsAppUrl(configured, message);
}
