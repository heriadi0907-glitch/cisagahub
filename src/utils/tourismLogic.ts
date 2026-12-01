import { CISAGA_VILLAGES } from '../data/cisagaData.ts';
import {
  TOURISM_CATEGORIES,
  TOURISM_STATUSES,
  type TourismCategory,
  type TourismDestination,
  type TourismDestinationFormData,
  type TourismOperationalStatus,
  type TourismStatus,
} from '../types/tourism.ts';

export const TOURISM_CATEGORY_SET = new Set<TourismCategory>(TOURISM_CATEGORIES);
export const TOURISM_STATUS_SET = new Set<TourismStatus>(TOURISM_STATUSES);
export const CISAGA_VILLAGE_NAMES: readonly string[] = [
  'Desa Cisaga',
  'Desa Mekarmukti',
  'Desa Karyamulya',
  'Desa Sidamulya',
  'Desa Kepel',
  'Desa Wangunjaya',
  'Desa Sukahurip',
  'Desa Bangunharja',
  'Desa Tanjungjaya',
  'Desa Danasari',
  'Desa Girimukti',
];
export const CISAGA_VILLAGE_SET = new Set<string>(CISAGA_VILLAGES.map((v) => v.name));

export function isValidTourismId(id: string): boolean {
  return typeof id === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(id.trim());
}

export function isSafeTourismHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (trimmed.length > 350 || /[\s<>]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      Boolean(parsed.hostname && parsed.hostname.includes('.'))
    );
  } catch {
    return false;
  }
}

export function sanitizeTourismPhoneDisplay(raw: string | undefined): string {
  if (!raw) return '';
  return raw.replace(/[^0-9+\-\s()]/g, '').trim().slice(0, 30);
}

export function buildTourismContactAction(phone?: string): {
  type: 'whatsapp' | 'tel';
  href: string;
  label: string;
} | null {
  const cleaned = sanitizeTourismPhoneDisplay(phone);
  if (!cleaned) return null;
  const digits = cleaned.replace(/[^0-9]/g, '');
  if (digits.length < 8) return null;

  // Indonesian mobile numbers (08xx / 628xx / +62 8xx) open WhatsApp; landlines use tel:
  const normalizedWa = digits.startsWith('08')
    ? `62${digits.slice(1)}`
    : digits.startsWith('628')
      ? digits
      : digits.startsWith('8') && digits.length >= 9
        ? `62${digits}`
        : '';

  if (normalizedWa) {
    return {
      type: 'whatsapp',
      href: `https://wa.me/${normalizedWa}?text=${encodeURIComponent(
        'Halo pengelola wisata, saya mendapatkan informasi destinasi dari Jelajah Cisaga (CISAGA HUB). Boleh minta informasi kunjungan terbaru?'
      )}`,
      label: cleaned,
    };
  }

  return {
    type: 'tel',
    href: `tel:${cleaned.replace(/\s+/g, '')}`,
    label: cleaned,
  };
}

export function buildTourismMapsUrl(destination: {
  googleMapsUri?: string;
  latitude?: number;
  longitude?: number;
}): string | null {
  const explicit = (destination.googleMapsUri ?? '').trim();
  if (explicit && isSafeTourismHttpUrl(explicit)) {
    return explicit;
  }
  if (
    typeof destination.latitude === 'number' &&
    typeof destination.longitude === 'number' &&
    Number.isFinite(destination.latitude) &&
    Number.isFinite(destination.longitude)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${destination.latitude},${destination.longitude}`;
  }
  return null;
}

export function getOperationalStatusLabel(status?: TourismOperationalStatus): string {
  switch (status) {
    case 'OPERATIONAL':
      return 'Beroperasi Normal';
    case 'CLOSED_TEMPORARILY':
      return 'Tutup Sementara';
    case 'CLOSED_PERMANENTLY':
      return 'Tutup Permanen';
    case 'FUTURE_OPENING':
      return 'Segera Dibuka';
    default:
      return 'Belum tersedia';
  }
}

export function getTourismStatusBadgeClass(status: TourismStatus): string {
  switch (status) {
    case 'Aktif':
      return 'border-[#047857]/30 bg-[#047857]/10 text-[#047857]';
    case 'Menunggu Verifikasi':
      return 'border-[#EA580C]/30 bg-[#EA580C]/10 text-[#C2410C]';
    case 'Perlu Diperiksa':
      return 'border-[#B45309]/30 bg-[#FEF3C7] text-[#92400E]';
    case 'Tutup Permanen':
      return 'border-[#B91C1C]/30 bg-[#FEE2E2] text-[#991B1B]';
    case 'Nonaktif':
    default:
      return 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]';
  }
}

export function validateTourismDestinationForm(
  form: TourismDestinationFormData
): Partial<Record<keyof TourismDestinationFormData, string>> {
  const errors: Partial<Record<keyof TourismDestinationFormData, string>> = {};

  if (form.name.trim().length < 2 || form.name.trim().length > 120) {
    errors.name = 'Nama destinasi wisata harus 2–120 karakter.';
  }
  if (!TOURISM_CATEGORY_SET.has(form.category)) {
    errors.category = 'Pilih kategori wisata yang valid.';
  }
  if (!CISAGA_VILLAGE_SET.has(form.village.trim())) {
    errors.village = 'Pilih salah satu dari 11 desa di Kecamatan Cisaga.';
  }
  if (form.description.trim().length > 2000) {
    errors.description = 'Deskripsi destinasi maksimal 2.000 karakter.';
  }
  if (form.address.trim().length > 300) {
    errors.address = 'Alamat lengkap maksimal 300 karakter.';
  }
  if (!TOURISM_STATUS_SET.has(form.status)) {
    errors.status = 'Status publikasi tidak valid.';
  }

  const latTrim = form.latitude.trim();
  const lngTrim = form.longitude.trim();
  if (latTrim !== '' || lngTrim !== '') {
    const lat = Number(latTrim);
    const lng = Number(lngTrim);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      errors.latitude = 'Latitude harus angka valid antara -90 hingga 90.';
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      errors.longitude = 'Longitude harus angka valid antara -180 hingga 180.';
    }
  }

  const ratingTrim = form.rating.trim();
  if (ratingTrim !== '') {
    const r = Number(ratingTrim);
    if (!Number.isFinite(r) || r < 0 || r > 5) {
      errors.rating = 'Rating Google Maps harus antara 0 hingga 5.';
    }
  }

  const reviewCountTrim = form.userRatingCount.trim();
  if (reviewCountTrim !== '') {
    const c = Number(reviewCountTrim);
    if (!Number.isFinite(c) || c < 0) {
      errors.userRatingCount = 'Jumlah ulasan tidak boleh negatif.';
    }
  }

  if (form.placeId.trim() !== '' && !/^[a-zA-Z0-9_-]{5,180}$/.test(form.placeId.trim())) {
    errors.placeId = 'Format Place ID Google Maps tidak valid.';
  }
  if (form.website.trim() !== '' && !isSafeTourismHttpUrl(form.website)) {
    errors.website = 'URL website harus diawali http:// atau https:// dan tidak lebih dari 250 karakter.';
  }
  if (form.googleMapsUri.trim() !== '' && !isSafeTourismHttpUrl(form.googleMapsUri)) {
    errors.googleMapsUri = 'Link Google Maps harus diawali http:// atau https://.';
  }
  if (form.phone.trim().length > 30) {
    errors.phone = 'Nomor telepon pengelola maksimal 30 karakter.';
  }
  if (form.ticketPrice.trim().length > 120) {
    errors.ticketPrice = 'Informasi harga tiket maksimal 120 karakter.';
  }

  return errors;
}

export interface TourismFilterParams {
  query: string;
  village: string;
  category: 'Semua' | TourismCategory;
  onlyActive?: boolean;
}

export function filterTourismDestinations(
  destinations: TourismDestination[],
  params: TourismFilterParams
): TourismDestination[] {
  const q = params.query.trim().toLowerCase();

  return destinations.filter((item) => {
    if (params.onlyActive !== false && item.status !== 'Aktif') return false;
    if (params.village !== 'Semua Desa' && item.village !== params.village) return false;
    if (params.category !== 'Semua' && item.category !== params.category) return false;

    if (!q) return true;

    return (
      item.name.toLowerCase().includes(q) ||
      item.village.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.address.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.facilities.some((f) => f.toLowerCase().includes(q))
    );
  });
}

export function getPopularTourismDestinations(
  destinations: TourismDestination[],
  limit = 6
): TourismDestination[] {
  return [...destinations]
    .filter((d) => d.status === 'Aktif')
    .sort((a, b) => {
      const scoreA = (a.rating ?? 0) * Math.log10((a.userRatingCount ?? 0) + 2);
      const scoreB = (b.rating ?? 0) * Math.log10((b.userRatingCount ?? 0) + 2);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (b.userRatingCount ?? 0) - (a.userRatingCount ?? 0);
    })
    .slice(0, limit);
}

export function getNewestTourismDestinations(
  destinations: TourismDestination[],
  limit = 6
): TourismDestination[] {
  return [...destinations]
    .filter((d) => d.status === 'Aktif')
    .sort((a, b) => {
      const dateA = a.verifiedAt || a.createdAt || '';
      const dateB = b.verifiedAt || b.createdAt || '';
      return dateB.localeCompare(dateA);
    })
    .slice(0, limit);
}

export function getTourismVillageCounts(
  destinations: TourismDestination[],
  onlyActive = true
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const village of CISAGA_VILLAGE_NAMES) {
    counts[village] = 0;
  }
  for (const item of destinations) {
    if (onlyActive && item.status !== 'Aktif') continue;
    if (item.village in counts) {
      counts[item.village] += 1;
    }
  }
  return counts;
}

export function mapGooglePlaceToTourismCategory(input: {
  name: string;
  types?: string[];
  primaryType?: string;
  queryHint?: string;
}): TourismCategory {
  const combined = `${input.name} ${input.primaryType ?? ''} ${(input.types ?? []).join(' ')} ${input.queryHint ?? ''}`.toLowerCase();

  if (/\b(curug|air terjun|waterfall)\b/.test(combined)) {
    return 'Air Terjun dan Curug';
  }
  if (/\b(sungai|citanduy|river|arung jeram|rafting)\b/.test(combined)) {
    return 'Wisata Sungai';
  }
  if (/\b(situ|danau|bendungan|waduk|lake|dam|embung|reservoir)\b/.test(combined)) {
    return 'Wisata Situ dan Bendungan';
  }
  if (/\b(camp|camping|bumi perkemahan|kemah|glamping|campground)\b/.test(combined)) {
    return 'Tempat Camping';
  }
  if (/\b(sejarah|situs|cagar budaya|makam|petilasan|keraton|museum|monument|historical)\b/.test(combined)) {
    return 'Wisata Sejarah';
  }
  if (/\b(budaya|adat|kesenian|sanggar|batik|performing_arts|cultural)\b/.test(combined)) {
    return 'Wisata Budaya';
  }
  if (/\b(kuliner|saung|lesehan|restoran|rumah makan|kafe|cafe|restaurant|warung|coffee|bakery)\b/.test(combined)) {
    return 'Destinasi Kuliner';
  }
  if (/\b(wisata desa|kampung wisata|agro|agrowisata|desa wisata|edukasi)\b/.test(combined)) {
    return 'Wisata Desa';
  }
  if (/\b(taman|rekreasi|kolam renang|waterpark|playground|park|amusement|family)\b/.test(combined)) {
    return 'Rekreasi Keluarga';
  }
  return 'Wisata Alam';
}

const VILLAGE_KEYWORDS: Array<{ village: string; token: string }> = [
  { village: 'Desa Mekarmukti', token: 'mekarmukti' },
  { village: 'Desa Karyamulya', token: 'karyamulya' },
  { village: 'Desa Sidamulya', token: 'sidamulya' },
  { village: 'Desa Kepel', token: 'kepel' },
  { village: 'Desa Wangunjaya', token: 'wangunjaya' },
  { village: 'Desa Sukahurip', token: 'sukahurip' },
  { village: 'Desa Bangunharja', token: 'bangunharja' },
  { village: 'Desa Tanjungjaya', token: 'tanjungjaya' },
  { village: 'Desa Danasari', token: 'danasari' },
  { village: 'Desa Girimukti', token: 'girimukti' },
  { village: 'Desa Cisaga', token: 'cisaga' },
];

export function detectCisagaVillageAndScope(input: {
  formattedAddress: string;
  name: string;
  fallbackVillage?: string;
  latitude?: number;
  longitude?: number;
}): { isInCisaga: boolean; village: string | null } {
  const addrLower = input.formattedAddress.toLowerCase();
  const nameLower = input.name.toLowerCase();
  const combined = `${addrLower} ${nameLower}`;

  // Must explicitly mention Cisaga in address/name OR be within Cisaga bounding box with Ciamis/Jawa Barat
  const mentionsCisaga = combined.includes('cisaga');
  const inCisagaBoundingBox =
    typeof input.latitude === 'number' &&
    typeof input.longitude === 'number' &&
    input.latitude >= -7.39 &&
    input.latitude <= -7.27 &&
    input.longitude >= 108.45 &&
    input.longitude <= 108.57;

  if (!mentionsCisaga && !inCisagaBoundingBox) {
    return { isInCisaga: false, village: null };
  }

  // Reject clear neighboring subdistricts if explicitly listed in address
  if (
    addrLower.includes('kec. tambaksari') ||
    addrLower.includes('kec. rancah') ||
    addrLower.includes('kec. cijeungjing') ||
    addrLower.includes('kota banjar')
  ) {
    return { isInCisaga: false, village: null };
  }

  for (const entry of VILLAGE_KEYWORDS) {
    if (entry.token === 'cisaga') continue;
    if (addrLower.includes(entry.token) || nameLower.includes(entry.token)) {
      return { isInCisaga: true, village: entry.village };
    }
  }

  if (input.fallbackVillage && CISAGA_VILLAGE_SET.has(input.fallbackVillage)) {
    return { isInCisaga: true, village: input.fallbackVillage };
  }

  if (mentionsCisaga) {
    return { isInCisaga: true, village: 'Desa Cisaga' };
  }

  return { isInCisaga: false, village: null };
}
