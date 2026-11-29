import {
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Ticket,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GooglePlacePhotoSummary, TourismDestination } from '../types/tourism';
import {
  buildTourismContactAction,
  buildTourismMapsUrl,
  getOperationalStatusLabel,
} from '../utils/tourismLogic';

interface TourismDetailModalProps {
  destination: TourismDestination | null;
  onClose: () => void;
}

interface GalleryDisplayItem {
  url: string;
  source: 'official' | 'google_places';
  attributions?: Array<{ displayName: string; uri: string }>;
}

export function TourismDetailModal({ destination, onClose }: TourismDetailModalProps) {
  const [placePhotos, setPlacePhotos] = useState<GooglePlacePhotoSummary[]>([]);
  const [isLoadingPlacePhotos, setIsLoadingPlacePhotos] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
    setPlacePhotos([]);
    if (!destination?.placeId) return;

    let cancelled = false;
    setIsLoadingPlacePhotos(true);
    fetch(`/api/places/${encodeURIComponent(destination.placeId)}/photos`)
      .then((res) => (res.ok ? res.json() : { photos: [] }))
      .then((payload: { photos?: GooglePlacePhotoSummary[] }) => {
        if (!cancelled && Array.isArray(payload.photos)) {
          setPlacePhotos(payload.photos);
        }
      })
      .catch(() => {
        if (!cancelled) setPlacePhotos([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPlacePhotos(false);
      });

    return () => {
      cancelled = true;
    };
  }, [destination]);

  useEffect(() => {
    if (!destination) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [destination, onClose]);

  if (!destination) return null;

  const galleryItems: GalleryDisplayItem[] = [
    ...destination.officialPhotos.map((url) => ({
      url,
      source: 'official' as const,
    })),
    ...placePhotos.map((p) => ({
      url: p.proxyUrl,
      source: 'google_places' as const,
      attributions: p.authorAttributions,
    })),
  ];

  const activePhoto = galleryItems[selectedIndex] ?? galleryItems[0] ?? null;
  const mapsUrl = buildTourismMapsUrl(destination);
  const contactAction = buildTourismContactAction(destination.phone);
  const hasCoordinates =
    typeof destination.latitude === 'number' &&
    typeof destination.longitude === 'number' &&
    Number.isFinite(destination.latitude) &&
    Number.isFinite(destination.longitude);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tourism-modal-title"
      data-testid="tourism-detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F2744]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E2E8F0] rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#C2410C] font-semibold mb-1">
              <span>{destination.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0F2744]">{destination.village}</span>
            </div>
            <h2
              id="tourism-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-[#0F2744] leading-snug"
            >
              {destination.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail destinasi wisata"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F2744] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Photo Gallery */}
          <div className="space-y-2.5">
            <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#F1F5F9] border border-[#E2E8F0] relative flex items-center justify-center">
              {activePhoto ? (
                <>
                  <img
                    src={activePhoto.url}
                    alt={`${destination.name} — ${destination.village}`}
                    className="w-full h-full object-cover"
                  />
                  {activePhoto.source === 'google_places' &&
                    activePhoto.attributions &&
                    activePhoto.attributions.length > 0 && (
                      <div className="absolute bottom-2 right-2 bg-[#0F2744]/85 text-white text-[11px] px-2.5 py-1 rounded-md max-w-[90%] truncate">
                        Foto:{' '}
                        {activePhoto.attributions.map((attr, idx) => (
                          <span key={`${attr.displayName}-${idx}`}>
                            {idx > 0 ? ', ' : ''}
                            {attr.uri ? (
                              <a
                                href={attr.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-[#FDBA74]"
                              >
                                {attr.displayName}
                              </a>
                            ) : (
                              attr.displayName
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                </>
              ) : (
                <div className="text-center px-4 py-8">
                  <MapPin className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#475569]">
                    {isLoadingPlacePhotos
                      ? 'Memuat foto lokasi...'
                      : 'Foto resmi belum tersedia'}
                  </p>
                </div>
              )}
            </div>

            {galleryItems.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {galleryItems.map((item, idx) => (
                  <button
                    key={`${item.url}-${idx}`}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-label={`Lihat foto ${idx + 1}`}
                    className={`w-16 h-12 rounded-lg overflow-hidden border shrink-0 cursor-pointer ${
                      idx === selectedIndex
                        ? 'border-[#EA580C] ring-2 ring-[#EA580C]/30'
                        : 'border-[#E2E8F0] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={`Pratinjau ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Rating & Operational Status Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs">
            <div>
              <p className="text-[#64748B]">Rating Google Maps</p>
              <p className="font-mono tabular-nums font-bold text-[#0F2744] text-sm mt-0.5 inline-flex items-center gap-1.5">
                {typeof destination.rating === 'number' ? (
                  <>
                    <Star className="w-4 h-4 text-[#EA580C] fill-[#EA580C]" aria-hidden="true" />
                    <span>{destination.rating.toFixed(1)}</span>
                    <span className="text-xs font-normal text-[#475569]">
                      ({destination.userRatingCount ?? 0} ulasan)
                    </span>
                  </>
                ) : (
                  <span className="font-sans font-medium text-[#475569]">Belum tersedia</span>
                )}
              </p>
            </div>

            <div>
              <p className="text-[#64748B]">Status Operasional</p>
              <p className="font-semibold text-[#0F2744] text-sm mt-0.5">
                {getOperationalStatusLabel(destination.operationalStatus)}
              </p>
            </div>

            <div>
              <p className="text-[#64748B]">Harga Tiket Masuk</p>
              <p className="font-semibold text-[#0F2744] text-sm mt-0.5 inline-flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                <span>{destination.ticketPrice || 'Belum tersedia'}</span>
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5">
              Deskripsi Destinasi
            </h3>
            <p className="text-sm text-[#0F2744] leading-relaxed whitespace-pre-line">
              {destination.description || 'Belum tersedia'}
            </p>
          </div>

          {/* Address, Coordinates, Hours, Facilities, Contact */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-3 text-xs">
              <div>
                <p className="text-[#64748B] font-semibold mb-0.5">Alamat Lengkap</p>
                <p className="text-[#0F2744] text-sm leading-relaxed">
                  {destination.address || 'Belum tersedia'}
                </p>
              </div>
              <div>
                <p className="text-[#64748B] font-semibold mb-0.5">Koordinat Lokasi</p>
                <p className="font-mono tabular-nums text-[#0F2744]">
                  {hasCoordinates
                    ? `${destination.latitude?.toFixed(6)}, ${destination.longitude?.toFixed(6)}`
                    : 'Belum tersedia'}
                </p>
              </div>
              <div>
                <p className="text-[#64748B] font-semibold mb-0.5">Kontak Pengelola</p>
                <p className="font-mono tabular-nums text-[#0F2744]">
                  {contactAction ? contactAction.label : 'Belum tersedia'}
                </p>
              </div>
              {destination.website && (
                <div>
                  <p className="text-[#64748B] font-semibold mb-0.5">Website Resmi</p>
                  <a
                    href={destination.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#C2410C] hover:underline break-all"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{destination.website}</span>
                  </a>
                </div>
              )}
            </div>

            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-3 text-xs">
              <div>
                <p className="text-[#64748B] font-semibold mb-1 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span>Jam Operasional</span>
                </p>
                {destination.openingHours.length > 0 ? (
                  <ul className="space-y-1 text-[#0F2744] font-mono tabular-nums">
                    {destination.openingHours.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[#475569]">Belum tersedia</p>
                )}
              </div>

              <div>
                <p className="text-[#64748B] font-semibold mb-1.5">Fasilitas Tersedia</p>
                {destination.facilities.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {destination.facilities.map((fac) => (
                      <span
                        key={fac}
                        className="px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-md text-[#0F2744] font-medium"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#475569]">Belum tersedia</p>
                )}
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#64748B] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#047857]" aria-hidden="true" />
              <span>
                Data terverifikasi pengelola CISAGA HUB · {destination.village}
              </span>
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              {mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F2744] hover:bg-[#0B1E36] rounded-lg transition-colors"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Lihat Lokasi</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#94A3B8] bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg cursor-not-allowed"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Lokasi Belum Tersedia</span>
                </button>
              )}

              {contactAction ? (
                <a
                  href={contactAction.href}
                  target={contactAction.type === 'whatsapp' ? '_blank' : undefined}
                  rel={contactAction.type === 'whatsapp' ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors"
                >
                  {contactAction.type === 'whatsapp' ? (
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>Hubungi Pengelola</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#94A3B8] bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg cursor-not-allowed"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Hubungi Pengelola (Belum tersedia)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
