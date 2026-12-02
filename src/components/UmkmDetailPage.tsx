import {
  ArrowLeft,
  Bookmark,
  Check,
  ExternalLink,
  Globe,
  MapPin,
  MessageCircle,
  Store,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { SavedPromoItem, SocialPlatform, UmkmListing } from '../types/umkm';
import {
  buildUmkmAutoChatMessage,
  buildWhatsAppUrl,
  formatUmkmPriceDisplay,
  getListingAllImages,
  hasAnySocialLinks,
  isListingSaved,
  SOCIAL_LINK_PLATFORMS,
} from '../utils/umkmLogic';
import { ProductImage } from './ProductImage';
import { ScrollRevealHeading } from './ScrollRevealHeading';

interface UmkmDetailPageProps {
  listingId: string;
  listing: UmkmListing | null;
  isLoaded: boolean;
  savedItems: SavedPromoItem[];
  onSaveListing: (listing: UmkmListing, variantId: string) => void;
  onBackToCatalog: () => void;
  onOpenSavedPage: () => void;
}

const SOCIAL_LABELS: Record<SocialPlatform, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  website: 'Website / Toko',
};

export function UmkmDetailPage({
  listingId,
  listing,
  isLoaded,
  savedItems,
  onSaveListing,
  onBackToCatalog,
  onOpenSavedPage,
}: UmkmDetailPageProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [activeImageUrl, setActiveImageUrl] = useState<string>('');

  const allImages = useMemo(() => (listing ? getListingAllImages(listing) : []), [listing]);

  useEffect(() => {
    if (listing) {
      setSelectedVariantId(listing.variants[0]?.id ?? '');
      setActiveImageUrl(listing.image);
    }
  }, [listing]);

  if (!isLoaded) {
    return (
      <section data-testid="umkm-detail-loading" className="py-5 sm:py-6 bg-[#F8FAFC]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <div className="h-9 w-44 rounded-lg bg-[#E2E8F0] animate-pulse" />
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 aspect-[4/3] rounded-xl bg-[#F1F5F9] animate-pulse" />
            <div className="lg:col-span-6 space-y-3">
              <div className="h-4 w-48 rounded bg-[#E2E8F0] animate-pulse" />
              <div className="h-8 w-3/4 rounded bg-[#E2E8F0] animate-pulse" />
              <div className="h-20 w-full rounded bg-[#F1F5F9] animate-pulse" />
              <div className="h-11 w-full rounded-lg bg-[#E2E8F0] animate-pulse" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!listing) {
    return (
      <section data-testid="umkm-detail-not-found" className="py-6 sm:py-8 bg-[#F8FAFC]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 max-w-xl mx-auto text-center space-y-3">
            <Store className="w-9 h-9 text-[#94A3B8] mx-auto" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-[#0F2744] leading-tight">
              Halaman UMKM Tidak Ditemukan
            </h1>
            <p className="text-sm text-[#475569] leading-snug">
              Etalase UMKM dengan kode <span className="font-mono text-[#0F2744]">{listingId}</span>{' '}
              tidak tersedia atau sedang tidak aktif di CISAGA HUB.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onBackToCatalog}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2744] hover:bg-[#0B1E36] rounded-lg transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Katalog UMKM</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const activeVariant =
    listing.variants.find((v) => v.id === selectedVariantId) ?? listing.variants[0];
  const activePrice = activeVariant?.price ?? listing.price;
  const activeLabel = activeVariant?.label ?? listing.unitLabel;
  const activeVariantId = activeVariant?.id ?? `${listing.id}-default`;
  const isSaved = isListingSaved(savedItems, listing.id, activeVariantId);
  const displayedImage = activeImageUrl || listing.image;

  const whatsappMessage = buildUmkmAutoChatMessage(listing, activeLabel);
  const whatsappUrl = buildWhatsAppUrl(listing.whatsapp, whatsappMessage);
  const showSocialLinks = hasAnySocialLinks(listing.socialLinks);

  return (
    <section
      data-testid="umkm-detail-page"
      aria-labelledby="umkm-detail-title"
      className="py-5 sm:py-6 bg-[#F8FAFC]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
        {/* Top Breadcrumb & Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <button
            type="button"
            onClick={onBackToCatalog}
            data-testid="umkm-detail-back-button"
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0F2744] bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Katalog UMKM</span>
          </button>

          <nav aria-label="Breadcrumb" className="text-xs text-[#475569] flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="hover:text-[#0F2744] hover:underline cursor-pointer"
            >
              Katalog
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#0F2744]">{listing.category}</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#C2410C] truncate max-w-[200px]">
              {listing.businessName}
            </span>
          </nav>
        </div>

        {/* Dedicated 1-Page UMKM Showcase */}
        <article className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Media & Profile Column */}
          <div className="lg:col-span-6 bg-[#F8FAFC] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] flex flex-col">
            <div className="aspect-[4/3] bg-[#F1F5F9] overflow-hidden">
              <ProductImage
                src={displayedImage}
                alt={listing.productName}
                fallbackTitle={listing.productName}
                className="w-full h-full object-cover"
              />
            </div>

            {allImages.length > 1 && (
              <div
                data-testid="umkm-detail-gallery-strip"
                className="p-3.5 bg-white border-t border-[#E2E8F0] flex items-center gap-2.5 overflow-x-auto"
              >
                {allImages.map((imgUrl, idx) => {
                  const isSelected = imgUrl === displayedImage;
                  return (
                    <button
                      key={imgUrl}
                      type="button"
                      onClick={() => setActiveImageUrl(imgUrl)}
                      aria-label={`Lihat foto ${idx + 1} dari ${listing.businessName}`}
                      aria-pressed={isSelected}
                      className={`w-16 h-14 rounded-md overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#EA580C]'
                          : 'border-[#E2E8F0] opacity-80 hover:opacity-100'
                      }`}
                    >
                      <ProductImage
                        src={imgUrl}
                        alt={`${listing.productName} foto ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Business Identity Facts */}
            <div className="p-4 sm:p-5 border-t border-[#E2E8F0] grid grid-cols-2 gap-3 text-xs mt-auto bg-[#F8FAFC]">
              <div>
                <p className="text-[#64748B] font-medium">Nama Usaha</p>
                <p className="text-sm font-semibold text-[#0F2744] leading-snug mt-0.5">
                  {listing.businessName}
                </p>
              </div>
              <div>
                <p className="text-[#64748B] font-medium">Pemilik / Pengelola</p>
                <p className="text-sm font-semibold text-[#0F2744] leading-snug mt-0.5">
                  {listing.ownerName}
                </p>
              </div>
              <div>
                <p className="text-[#64748B] font-medium">Desa Asal</p>
                <p className="text-sm font-semibold text-[#0F2744] leading-snug mt-0.5 inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
                  <span>{listing.village}</span>
                </p>
              </div>
              <div>
                <p className="text-[#64748B] font-medium">Kontak WhatsApp</p>
                <p className="font-mono tabular-nums text-sm font-semibold text-[#0F2744] leading-snug mt-0.5">
                  {listing.whatsapp}
                </p>
              </div>
            </div>
          </div>

          {/* Right Info, Menu/Variants & Actions Column */}
          <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div>
                <div className="text-xs text-[#475569] flex flex-wrap items-center gap-1.5 mb-1">
                  <span
                    className={
                      listing.tier === 'premium'
                        ? 'font-semibold text-[#C2410C]'
                        : 'font-medium text-[#475569]'
                    }
                  >
                    {listing.tier === 'premium' ? 'Mitra Premium' : 'Reguler (Daftar Free)'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0F2744]">{listing.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{listing.village}, Kec. Cisaga</span>
                </div>

                <ScrollRevealHeading
                  as="h1"
                  id="umkm-detail-title"
                  text={listing.productName}
                  start="top 98%"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#0F2744] leading-tight mb-1"
                />
                <p className="text-xs sm:text-sm font-medium text-[#475569] leading-snug">
                  {listing.businessName} · Dikelola oleh {listing.ownerName}
                </p>
              </div>

              <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-[#64748B]">
                    {activeLabel || 'Harga Produk / Layanan'}
                  </p>
                  <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0F2744] leading-tight mt-0.5">
                    {formatUmkmPriceDisplay(activePrice, 'Harga Menyesuaikan')}
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#047857]">
                  {activeVariant?.availabilityNote ?? 'Siap Dipromosikan'}
                </p>
              </div>

              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1">
                  Profil &amp; Deskripsi Usaha
                </h2>
                <p className="text-sm text-[#334155] leading-snug whitespace-pre-line">
                  {listing.fullDescription || listing.shortDescription}
                </p>
              </div>

              {showSocialLinks && listing.socialLinks && (
                <div
                  data-testid="umkm-detail-social-links"
                  className="pt-3 border-t border-[#E2E8F0]"
                >
                  <p className="text-xs font-semibold text-[#0F2744] mb-2">
                    Media Sosial &amp; Tautan Resmi UMKM
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SOCIAL_LINK_PLATFORMS.map((platform) => {
                      const url = listing.socialLinks?.[platform];
                      if (!url) return null;
                      return (
                        <a
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Buka ${SOCIAL_LABELS[platform]} ${listing.businessName}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F2744] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                          <span>{SOCIAL_LABELS[platform]}</span>
                          <ExternalLink className="w-3 h-3 text-[#64748B]" aria-hidden="true" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {listing.variants.length > 0 && (
                <div className="pt-3 border-t border-[#E2E8F0]">
                  <p className="text-xs font-semibold text-[#0F2744] mb-2">
                    Daftar Menu, Produk &amp; Layanan ({listing.variants.length})
                  </p>
                  <div className="space-y-1.5">
                    {listing.variants.map((variant) => {
                      const isSelected = variant.id === activeVariantId;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            setSelectedVariantId(variant.id);
                            if (variant.image) setActiveImageUrl(variant.image);
                          }}
                          aria-pressed={isSelected}
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'border-[#0F2744] bg-[#0F2744]/5 text-[#0F2744]'
                              : 'border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F2744]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {variant.image && (
                              <div className="w-10 h-10 rounded overflow-hidden border border-[#E2E8F0] shrink-0">
                                <ProductImage
                                  src={variant.image}
                                  alt={variant.label}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-[#0F2744] truncate">
                                {variant.label}
                              </p>
                              <p className="text-[11px] text-[#475569] truncate">
                                {variant.availabilityNote}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0F2744] shrink-0">
                            {formatUmkmPriceDisplay(variant.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-5 border-t border-[#E2E8F0] space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="umkm-detail-whatsapp-cta"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Hubungi UMKM via WhatsApp</span>
              </a>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => onSaveListing(listing, activeVariantId)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0F2744] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
                >
                  {isSaved ? (
                    <Check className="w-4 h-4 text-[#047857]" aria-hidden="true" />
                  ) : (
                    <Bookmark className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{isSaved ? 'Sudah Tersimpan di Daftar' : 'Simpan ke Daftar Minat'}</span>
                </button>

                {isSaved && (
                  <button
                    type="button"
                    onClick={onOpenSavedPage}
                    className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-[#C2410C] bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FDBA74] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Buka Halaman Tersimpan
                  </button>
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
