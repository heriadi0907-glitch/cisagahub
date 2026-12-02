import { Compass, ExternalLink, MapPin, RotateCcw, Search, Sparkles, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { TOURISM_CATEGORY_META } from '../data/tourismData';
import type {
  GooglePlacePhotoSummary,
  TourismCategory,
  TourismDestination,
} from '../types/tourism';
import {
  buildTourismMapsUrl,
  CISAGA_VILLAGE_NAMES,
  filterTourismDestinations,
  getNewestTourismDestinations,
  getPopularTourismDestinations,
  getTourismVillageCounts,
} from '../utils/tourismLogic';
import { TourismMap } from './TourismMap';
import { ScrollRevealHeading } from './ScrollRevealHeading';

interface JelajahCisagaSectionProps {
  destinations: TourismDestination[];
  onSelectDestination: (destination: TourismDestination) => void;
}

function DestinationThumbnail({
  destination,
  allowPlacesLookup,
}: {
  destination: TourismDestination;
  allowPlacesLookup: boolean;
}) {
  const officialUrl = destination.officialPhotos[0] ?? '';
  const [googlePhoto, setGooglePhoto] = useState<GooglePlacePhotoSummary | null>(null);

  useEffect(() => {
    if (officialUrl || !allowPlacesLookup || !destination.placeId) {
      setGooglePhoto(null);
      return;
    }

    let cancelled = false;
    fetch(`/api/places/${encodeURIComponent(destination.placeId)}/photos`)
      .then((res) => (res.ok ? res.json() : { photos: [] }))
      .then((payload: { photos?: GooglePlacePhotoSummary[] }) => {
        if (!cancelled && Array.isArray(payload.photos) && payload.photos.length > 0) {
          setGooglePhoto(payload.photos[0]);
        }
      })
      .catch(() => {
        if (!cancelled) setGooglePhoto(null);
      });

    return () => {
      cancelled = true;
    };
  }, [officialUrl, allowPlacesLookup, destination.placeId]);

  if (officialUrl) {
    return (
      <img
        src={officialUrl}
        alt={`${destination.name} — ${destination.village}`}
        loading="lazy"
        className="w-full h-full object-cover"
      />
    );
  }

  if (googlePhoto) {
    const firstAttr = googlePhoto.authorAttributions[0];
    return (
      <>
        <img
          src={googlePhoto.proxyUrl}
          alt={`${destination.name} — ${destination.village}`}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        {firstAttr && (
          <span className="absolute bottom-1.5 right-1.5 bg-[#0F2744]/85 text-white text-[10px] px-2 py-0.5 rounded max-w-[85%] truncate">
            Foto: {firstAttr.displayName}
          </span>
        )}
      </>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-3 text-center bg-[#F1F5F9]">
      <MapPin className="w-6 h-6 text-[#94A3B8] mb-1" aria-hidden="true" />
      <span className="text-[11px] font-medium text-[#64748B]">Foto resmi belum tersedia</span>
    </div>
  );
}

function DestinationCard({
  destination,
  allowPlacesLookup,
  badgeLabel,
  onSelect,
}: {
  destination: TourismDestination;
  allowPlacesLookup: boolean;
  badgeLabel?: string;
  onSelect: (dest: TourismDestination) => void;
}) {
  const mapsUrl = buildTourismMapsUrl(destination);

  return (
    <article
      data-testid={`tourism-card-${destination.id}`}
      className="bg-white border border-[#E2E8F0] hover:border-[#0F2744]/35 rounded-xl overflow-hidden flex flex-col transition-colors"
    >
      <div className="aspect-[16/10] w-full bg-[#F1F5F9] relative overflow-hidden border-b border-[#E2E8F0]">
        <DestinationThumbnail
          destination={destination}
          allowPlacesLookup={allowPlacesLookup}
        />
        {badgeLabel && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 text-[11px] font-semibold bg-[#0F2744] text-white rounded-md">
            {badgeLabel}
          </span>
        )}
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
            <span className="text-[#C2410C] truncate">{destination.category}</span>
            <span className="text-[#0F2744] shrink-0">{destination.village}</span>
          </div>

          <h3 className="font-display text-base font-bold text-[#0F2744] leading-tight line-clamp-2">
            {destination.name}
          </h3>

          <p className="text-xs text-[#475569] line-clamp-2 leading-snug">
            {destination.description || destination.address || 'Belum tersedia'}
          </p>
        </div>

        <div className="pt-2.5 border-t border-[#E2E8F0] space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            {typeof destination.rating === 'number' ? (
              <span className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-[#0F2744]">
                <Star className="w-3.5 h-3.5 text-[#EA580C] fill-[#EA580C]" aria-hidden="true" />
                {destination.rating.toFixed(1)}
                <span className="text-[#64748B] font-normal">
                  ({destination.userRatingCount ?? 0})
                </span>
              </span>
            ) : (
              <span className="text-[#64748B]">Rating: Belum tersedia</span>
            )}

            <span className="text-[11px] font-medium text-[#475569] truncate max-w-[140px]">
              {destination.ticketPrice || 'Tiket: Belum tersedia'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelect(destination)}
              className="flex-1 px-3 py-2 text-xs font-semibold text-white bg-[#0F2744] hover:bg-[#0B1E36] rounded-lg transition-colors cursor-pointer"
            >
              Detail Wisata
            </button>
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Buka lokasi ${destination.name} di Google Maps`}
                className="inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-[#0F2744] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function JelajahCisagaSection({
  destinations,
  onSelectDestination,
}: JelajahCisagaSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVillage, setSelectedVillage] = useState<string>('Semua Desa');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | TourismCategory>('Semua');
  const [placesApiConfigured, setPlacesApiConfigured] = useState(false);

  useEffect(() => {
    fetch('/api/tourism/config')
      .then((res) => (res.ok ? res.json() : { placesApiConfigured: false }))
      .then((data: { placesApiConfigured?: boolean }) => {
        setPlacesApiConfigured(Boolean(data.placesApiConfigured));
      })
      .catch(() => {
        setPlacesApiConfigured(false);
      });
  }, []);

  const villageCounts = useMemo(
    () => getTourismVillageCounts(destinations, true),
    [destinations]
  );

  const popularDestinations = useMemo(
    () => getPopularTourismDestinations(destinations, 3),
    [destinations]
  );

  const newestDestinations = useMemo(
    () => getNewestTourismDestinations(destinations, 3),
    [destinations]
  );

  const filteredDestinations = useMemo(
    () =>
      filterTourismDestinations(destinations, {
        query: searchQuery,
        village: selectedVillage,
        category: selectedCategory,
        onlyActive: true,
      }),
    [destinations, searchQuery, selectedVillage, selectedCategory]
  );

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    selectedVillage !== 'Semua Desa' ||
    selectedCategory !== 'Semua';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedVillage('Semua Desa');
    setSelectedCategory('Semua');
  };

  return (
    <section
      id="jelajah-cisaga"
      aria-labelledby="jelajah-cisaga-heading"
      data-testid="jelajah-cisaga-section"
      className="py-5 sm:py-6 border-t border-[#E2E8F0] bg-[#F8FAFC]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-5">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-3.5 border-b border-[#E2E8F0]">
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C]">
              <Compass className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              <span>Direktori Pariwisata 11 Desa Kecamatan Cisaga</span>
            </p>
            <ScrollRevealHeading
              as="h2"
              id="jelajah-cisaga-heading"
              text="JELAJAH CISAGA"
              className="font-display text-2xl sm:text-3xl font-bold text-[#0F2744] tracking-tight leading-tight"
            />
            <p className="text-sm text-[#475569] leading-snug">
              Temukan keindahan alam, kekayaan budaya, dan destinasi rekreasi yang tersebar di
              setiap sudut Kecamatan Cisaga.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-2">
              <p className="text-[11px] text-[#64748B]">Destinasi Aktif</p>
              <p
                data-testid="jelajah-active-count"
                className="font-mono tabular-nums text-xl font-bold text-[#0F2744]"
              >
                {destinations.length}
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-2">
              <p className="text-[11px] text-[#64748B]">Cakupan Wilayah</p>
              <p className="font-mono tabular-nums text-xl font-bold text-[#EA580C]">11 Desa</p>
            </div>
          </div>
        </div>

        {/* Search & Filter Panel */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <label htmlFor="jelajah-search" className="sr-only">
                Cari destinasi wisata
              </label>
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="jelajah-search"
                data-testid="jelajah-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari destinasi wisata, curug, situ, desa, atau fasilitas..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F2744]"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="jelajah-village-select" className="sr-only">
                Filter berdasarkan desa di Kecamatan Cisaga
              </label>
              <select
                id="jelajah-village-select"
                data-testid="jelajah-village-select"
                value={selectedVillage}
                onChange={(e) => setSelectedVillage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744] cursor-pointer"
              >
                <option value="Semua Desa">Semua Desa ({destinations.length})</option>
                {CISAGA_VILLAGE_NAMES.map((village) => (
                  <option key={village} value={village}>
                    {village} ({villageCounts[village] ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex">
              <button
                type="button"
                onClick={handleResetFilters}
                disabled={!hasActiveFilter}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-medium text-[#0F2744] bg-[#F8FAFC] hover:bg-[#F1F5F9] disabled:opacity-50 border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* 10 Category Filter Buttons */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter kategori wisata">
            <button
              type="button"
              onClick={() => setSelectedCategory('Semua')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                selectedCategory === 'Semua'
                  ? 'bg-[#0F2744] text-white border-[#0F2744]'
                  : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:text-[#0F2744]'
              }`}
            >
              Semua Kategori
            </button>
            {TOURISM_CATEGORY_META.map((cat) => {
              const Icon = cat.icon;
              const active = selectedCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EA580C] text-white border-[#EA580C]'
                      : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:text-[#0F2744]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{cat.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Popular & Newest highlights (shown when unfiltered and destinations exist) */}
        {!hasActiveFilter && destinations.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#0F2744]">Populer</h3>
              </div>
              <div
                className={`grid gap-3 ${
                  popularDestinations.slice(0, 2).length === 1
                    ? 'grid-cols-1'
                    : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
                {popularDestinations.slice(0, 2).map((dest) => (
                  <DestinationCard
                    key={`pop-${dest.id}`}
                    destination={dest}
                    allowPlacesLookup={placesApiConfigured}
                    badgeLabel="Populer"
                    onSelect={onSelectDestination}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0F2744]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#0F2744]">Terbaru</h3>
              </div>
              <div
                className={`grid gap-3 ${
                  newestDestinations.slice(0, 2).length === 1
                    ? 'grid-cols-1'
                    : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
                {newestDestinations.slice(0, 2).map((dest) => (
                  <DestinationCard
                    key={`new-${dest.id}`}
                    destination={dest}
                    allowPlacesLookup={placesApiConfigured}
                    badgeLabel="Terbaru"
                    onSelect={onSelectDestination}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Complete Active Destination List */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F2744]">
              Daftar Lengkap Destinasi ({filteredDestinations.length})
            </h3>
            {selectedVillage !== 'Semua Desa' && (
              <span className="text-xs font-semibold text-[#C2410C]">
                Menampilkan wilayah {selectedVillage}
              </span>
            )}
          </div>

          {filteredDestinations.length === 0 ? (
            <div
              data-testid="jelajah-empty-state"
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 text-center space-y-1.5"
            >
              <p className="font-display text-lg font-bold text-[#0F2744] leading-tight">
                {destinations.length === 0
                  ? 'Belum ada destinasi wisata terverifikasi yang ditayangkan'
                  : 'Tidak ada destinasi yang sesuai dengan filter pencarian'}
              </p>
              <p className="text-sm text-[#475569] max-w-xl mx-auto leading-snug">
                {destinations.length === 0
                  ? 'Pengelola CISAGA HUB sedang melakukan pendataan dan verifikasi destinasi wisata resmi dari 11 desa di Kecamatan Cisaga sebelum ditayangkan ke publik.'
                  : 'Coba ubah kata kunci pencarian, pilih desa lain, atau reset kategori wisata.'}
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F2744] hover:bg-[#0B1E36] rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tampilkan Semua Destinasi</span>
                </button>
              )}
            </div>
          ) : (
            <div
              className={`grid gap-4 ${
                filteredDestinations.length === 1
                  ? 'grid-cols-1 max-w-md'
                  : filteredDestinations.length === 2
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {filteredDestinations.map((dest) => (
                <DestinationCard
                  key={dest.id}
                  destination={dest}
                  allowPlacesLookup={placesApiConfigured}
                  onSelect={onSelectDestination}
                />
              ))}
            </div>
          )}
        </div>

        {/* Interactive Tourism Distribution Map */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F2744]">
                Peta Persebaran Wisata Kecamatan Cisaga
              </h3>
              <p className="text-xs sm:text-sm text-[#475569]">
                Klik pin destinasi atau nama desa untuk memfokuskan eksplorasi wisata di 11 desa.
              </p>
            </div>
          </div>

          <TourismMap
            destinations={filteredDestinations}
            selectedVillage={selectedVillage}
            onSelectDestination={onSelectDestination}
            onSelectVillage={setSelectedVillage}
          />
        </div>
      </div>
    </section>
  );
}
