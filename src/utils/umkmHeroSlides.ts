import type { UmkmListing } from '../types/umkm';
import {
  formatUmkmPriceDisplay,
  getListingAllImages,
  getStartingPrice,
} from './umkmLogic';

export interface UmkmHeroSlide {
  id: string;
  indexLabel: string;
  shortLabel: string;
  kicker: string;
  title: string;
  businessMeta: string;
  description: string;
  priceText: string;
  extraMeta: string;
  image: string;
  imageAlt: string;
  listing: UmkmListing | null;
}

const FALLBACK_HERO_IMAGE = '/src/assets/images/hero_cisaga_umkm_1795525158488.jpg';

/**
 * Membangun seluruh daftar slide hero dari UMKM yang berstatus 'Aktif'.
 * Semua UMKM aktif (baik Premium maupun Reguler) kebagian tampil bergantian
 * tanpa pemotongan jumlah, dengan prioritas urutan awal untuk mitra Premium.
 */
export function buildUmkmHeroSlides(listings: UmkmListing[]): UmkmHeroSlide[] {
  const activeListings = listings.filter((item) => item.status === 'Aktif');

  if (activeListings.length === 0) {
    return [
      {
        id: 'umkm-hero-empty',
        indexLabel: '01',
        shortLabel: 'Etalase UMKM',
        kicker: 'Etalase UMKM · Kecamatan Cisaga',
        title: 'Etalase UMKM CISAGA HUB',
        businessMeta: 'Menanti UMKM Aktif Pertama',
        description:
          'Seluruh UMKM aktif yang terdaftar di CISAGA HUB—baik paket Reguler Free maupun Premium—akan tampil bergantian di slide hero ini.',
        priceText: 'Gratis Daftar',
        extraMeta: '11 Desa Kec. Cisaga',
        image: FALLBACK_HERO_IMAGE,
        imageAlt: 'Etalase produk dan usaha lokal UMKM Kecamatan Cisaga di CISAGA HUB',
        listing: null,
      },
    ];
  }

  const premiumFirst = [
    ...activeListings.filter((item) => item.tier === 'premium'),
    ...activeListings.filter((item) => item.tier !== 'premium'),
  ];

  return premiumFirst.map((listing, idx) => {
    const allImages = getListingAllImages(listing);
    const startingPrice = getStartingPrice(listing);
    const tierLabel = listing.tier === 'premium' ? 'Mitra Premium' : 'UMKM Terdaftar';
    const extraMeta =
      listing.variants.length > 1
        ? `${listing.variants.length} Menu/Layanan`
        : listing.village;

    return {
      id: `umkm-slide-${listing.id}`,
      indexLabel: String(idx + 1).padStart(2, '0'),
      shortLabel: listing.businessName,
      kicker: `${tierLabel} · ${listing.category} · ${listing.village}`,
      title: listing.productName,
      businessMeta: `${listing.businessName} · ${listing.ownerName}`,
      description: listing.shortDescription,
      priceText:
        startingPrice > 0
          ? `Mulai ${formatUmkmPriceDisplay(startingPrice)}`
          : 'Harga Menyesuaikan',
      extraMeta,
      image: allImages[0] ?? '',
      imageAlt: `${listing.productName} — ${listing.businessName} (${listing.village})`,
      listing,
    };
  });
}

export function getNextSlideIndex(
  currentIndex: number,
  direction: 'prev' | 'next',
  totalSlides: number
): number {
  if (totalSlides <= 0) return 0;
  const safeCurrent = ((currentIndex % totalSlides) + totalSlides) % totalSlides;
  if (direction === 'next') {
    return (safeCurrent + 1) % totalSlides;
  }
  return (safeCurrent - 1 + totalSlides) % totalSlides;
}
