import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CISAGA_CENTER_COORDINATES, CISAGA_VILLAGE_COORDINATES } from '../data/tourismData';
import type { TourismDestination } from '../types/tourism';
import { buildTourismMapsUrl } from '../utils/tourismLogic';

interface TourismMapProps {
  destinations: TourismDestination[];
  selectedVillage: string;
  onSelectDestination: (destination: TourismDestination) => void;
  onSelectVillage?: (village: string) => void;
}

const CLIENT_GOOGLE_MAPS_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

const SVG_BOUNDS = {
  minLat: -7.375,
  maxLat: -7.292,
  minLng: 108.46,
  maxLng: 108.556,
  width: 800,
  height: 440,
  padX: 64,
  padY: 46,
} as const;

function projectLatLngToSvg(lat: number, lng: number): { x: number; y: number } {
  const clampedLng = Math.min(SVG_BOUNDS.maxLng, Math.max(SVG_BOUNDS.minLng, lng));
  const clampedLat = Math.min(SVG_BOUNDS.maxLat, Math.max(SVG_BOUNDS.minLat, lat));

  const xRatio = (clampedLng - SVG_BOUNDS.minLng) / (SVG_BOUNDS.maxLng - SVG_BOUNDS.minLng);
  const yRatio = (SVG_BOUNDS.maxLat - clampedLat) / (SVG_BOUNDS.maxLat - SVG_BOUNDS.minLat);

  const x = SVG_BOUNDS.padX + xRatio * (SVG_BOUNDS.width - SVG_BOUNDS.padX * 2);
  const y = SVG_BOUNDS.padY + yRatio * (SVG_BOUNDS.height - SVG_BOUNDS.padY * 2);
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

function getDestinationCoordinates(dest: TourismDestination): { lat: number; lng: number } {
  if (
    typeof dest.latitude === 'number' &&
    typeof dest.longitude === 'number' &&
    Number.isFinite(dest.latitude) &&
    Number.isFinite(dest.longitude)
  ) {
    return { lat: dest.latitude, lng: dest.longitude };
  }
  const fallback = CISAGA_VILLAGE_COORDINATES.find((v) => v.name === dest.village);
  return fallback
    ? { lat: fallback.latitude, lng: fallback.longitude }
    : { lat: CISAGA_CENTER_COORDINATES.lat, lng: CISAGA_CENTER_COORDINATES.lng };
}

function LiveGoogleMapCanvas({
  destinations,
  selectedVillage,
  onSelectDestination,
  onSelectVillage,
}: TourismMapProps) {
  const loadingStatus = useApiLoadingStatus();
  const map = useMap();
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null);

  const activeMarker = useMemo(
    () => destinations.find((d) => d.id === activeMarkerId) ?? null,
    [destinations, activeMarkerId]
  );

  const center = useMemo(() => {
    if (selectedVillage !== 'Semua Desa') {
      const villageCoord = CISAGA_VILLAGE_COORDINATES.find((v) => v.name === selectedVillage);
      if (villageCoord) {
        return { lat: villageCoord.latitude, lng: villageCoord.longitude };
      }
    }
    return CISAGA_CENTER_COORDINATES;
  }, [selectedVillage]);

  useEffect(() => {
    if (!map) return;
    map.panTo(center);
    map.setZoom(selectedVillage === 'Semua Desa' ? 12 : 14);
  }, [map, center, selectedVillage]);

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <SpatialCisagaFallbackMap
        destinations={destinations}
        selectedVillage={selectedVillage}
        onSelectDestination={onSelectDestination}
        onSelectVillage={onSelectVillage}
      />
    );
  }

  return (
    <div className="relative w-full h-[380px] sm:h-[430px] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={center}
        defaultZoom={selectedVillage === 'Semua Desa' ? 12 : 14}
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="w-full h-full"
      >
        {destinations.map((dest) => {
          const coords = getDestinationCoordinates(dest);
          const isSelected = activeMarkerId === dest.id;
          return (
            <AdvancedMarker
              key={dest.id}
              position={coords}
              title={`${dest.name} (${dest.village})`}
              onClick={() => setActiveMarkerId(dest.id)}
            >
              <Pin
                background={isSelected ? '#EA580C' : '#0F2744'}
                borderColor="#FFFFFF"
                glyphColor="#FFFFFF"
                scale={isSelected ? 1.15 : 1}
              />
            </AdvancedMarker>
          );
        })}

        {activeMarker && (
          <InfoWindow
            position={getDestinationCoordinates(activeMarker)}
            onCloseClick={() => setActiveMarkerId(null)}
          >
            <div className="max-w-[240px] p-1 text-[#0F2744] space-y-1.5">
              <p className="text-[11px] font-semibold text-[#C2410C]">
                {activeMarker.category} · {activeMarker.village}
              </p>
              <p className="font-display text-sm font-bold text-[#0F2744] leading-snug">
                {activeMarker.name}
              </p>
              {activeMarker.address && (
                <p className="text-xs text-[#475569] line-clamp-2">{activeMarker.address}</p>
              )}
              <button
                type="button"
                onClick={() => onSelectDestination(activeMarker)}
                className="w-full px-3 py-1.5 text-xs font-semibold text-white bg-[#0F2744] hover:bg-[#0B1E36] rounded-md cursor-pointer"
              >
                Lihat Detail Destinasi
              </button>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}

function SpatialCisagaFallbackMap({
  destinations,
  selectedVillage,
  onSelectDestination,
  onSelectVillage,
}: TourismMapProps) {
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const focusedDestination = useMemo(
    () => destinations.find((d) => d.id === focusedId) ?? null,
    [destinations, focusedId]
  );

  const villageDestinationCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const v of CISAGA_VILLAGE_COORDINATES) counts[v.name] = 0;
    for (const d of destinations) {
      if (d.village in counts) counts[d.village] += 1;
    }
    return counts;
  }, [destinations]);

  return (
    <div
      data-testid="tourism-spatial-map"
      className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[#0F2744] font-semibold">
          <MapPin className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
          <span>Peta Persebaran 11 Desa Kecamatan Cisaga</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F2744] inline-block" />
            Titik Desa
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C] inline-block" />
            Destinasi Terverifikasi ({destinations.length})
          </span>
        </div>
      </div>

      <div className="relative bg-[#F8FAFC]">
        <svg
          viewBox={`0 0 ${SVG_BOUNDS.width} ${SVG_BOUNDS.height}`}
          role="img"
          aria-label="Peta persebaran destinasi wisata di 11 desa Kecamatan Cisaga"
          className="w-full h-[320px] sm:h-[380px] block select-none"
        >
          {/* Subtle geographic coordinate grid */}
          <defs>
            <pattern id="cisaga-grid" width="80" height="80" patternUnits="userSpaceOnUse">
              <path
                d="M 80 0 L 0 0 0 80"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width={SVG_BOUNDS.width} height={SVG_BOUNDS.height} fill="url(#cisaga-grid)" />

          {/* Stylized Citanduy river corridor along southern/eastern Cisaga border */}
          <path
            d="M 40 330 Q 220 355 410 320 T 760 285"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <text x="615" y="275" fontSize="10" fill="#0369A1" fontWeight="600">
            Aliran Sungai Citanduy
          </text>

          {/* 11 Village anchor markers */}
          {CISAGA_VILLAGE_COORDINATES.map((v) => {
            const pt = projectLatLngToSvg(v.latitude, v.longitude);
            const isSelected = selectedVillage === v.name;
            const count = villageDestinationCounts[v.name] ?? 0;

            return (
              <g
                key={v.name}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => onSelectVillage?.(isSelected ? 'Semua Desa' : v.name)}
                className="cursor-pointer"
              >
                <circle
                  r={isSelected ? 18 : 13}
                  fill={isSelected ? '#EA580C' : '#FFFFFF'}
                  fillOpacity={isSelected ? 0.16 : 0.9}
                  stroke={isSelected ? '#EA580C' : '#CBD5E1'}
                  strokeWidth="1.5"
                />
                <circle
                  r={5}
                  fill={isSelected ? '#EA580C' : '#0F2744'}
                />
                <text
                  y={-12}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isSelected ? '700' : '600'}
                  fill={isSelected ? '#C2410C' : '#0F2744'}
                >
                  {v.name.replace('Desa ', '')}
                  {count > 0 ? ` (${count})` : ''}
                </text>
              </g>
            );
          })}

          {/* Verified Destination markers */}
          {destinations.map((dest) => {
            const coords = getDestinationCoordinates(dest);
            const pt = projectLatLngToSvg(coords.lat, coords.lng);
            const active = focusedId === dest.id;

            return (
              <g
                key={dest.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => setFocusedId(dest.id)}
                className="cursor-pointer"
              >
                <circle
                  r={active ? 14 : 10}
                  fill="#EA580C"
                  fillOpacity={active ? 0.25 : 0.14}
                />
                <circle
                  r={active ? 7.5 : 6}
                  fill="#EA580C"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>

        {focusedDestination && (
          <div className="m-3 sm:m-0 sm:absolute sm:bottom-3 sm:right-3 sm:w-80 bg-white border border-[#E2E8F0] rounded-xl p-3.5 shadow-md space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-[#C2410C]">
                  {focusedDestination.category} · {focusedDestination.village}
                </p>
                <h4 className="font-display text-sm font-bold text-[#0F2744] mt-0.5">
                  {focusedDestination.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setFocusedId(null)}
                className="text-xs text-[#64748B] hover:text-[#0F2744] px-1.5 py-0.5 cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <p className="text-xs text-[#475569] line-clamp-2">
              {focusedDestination.address || 'Alamat belum tersedia'}
            </p>
            <div className="flex items-center justify-between gap-2 pt-1">
              {typeof focusedDestination.rating === 'number' ? (
                <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#0F2744]">
                  <Star className="w-3.5 h-3.5 text-[#EA580C] fill-[#EA580C]" aria-hidden="true" />
                  {focusedDestination.rating.toFixed(1)}
                </span>
              ) : (
                <span className="text-[11px] text-[#64748B]">Rating belum tersedia</span>
              )}
              <div className="flex items-center gap-1.5">
                {buildTourismMapsUrl(focusedDestination) && (
                  <a
                    href={buildTourismMapsUrl(focusedDestination) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#0F2744] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-md"
                  >
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    <span>Maps</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onSelectDestination(focusedDestination)}
                  className="px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#0F2744] hover:bg-[#0B1E36] rounded-md cursor-pointer"
                >
                  Detail
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TourismMap(props: TourismMapProps) {
  if (!CLIENT_GOOGLE_MAPS_KEY) {
    return <SpatialCisagaFallbackMap {...props} />;
  }

  return (
    <APIProvider
      apiKey={CLIENT_GOOGLE_MAPS_KEY}
      language="id"
      region="ID"
      libraries={['marker']}
    >
      <LiveGoogleMapCanvas {...props} />
    </APIProvider>
  );
}
