import {
  CISAGA_VILLAGE_NAMES,
  detectCisagaVillageAndScope,
  mapGooglePlaceToTourismCategory,
} from '../src/utils/tourismLogic.ts';
import type {
  GooglePlacePhotoSummary,
  GooglePlacesSyncCandidate,
  GooglePlacesSyncFlaggedItem,
  GooglePlacesSyncResponse,
  TourismOperationalStatus,
} from '../src/types/tourism.ts';

const PLACES_API_BASE = 'https://places.googleapis.com/v1';
const SOLUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

const TEXT_SEARCH_FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.regularOpeningHours.weekdayDescriptions',
  'places.nationalPhoneNumber',
  'places.internationalPhoneNumber',
  'places.websiteUri',
  'places.googleMapsUri',
  'places.businessStatus',
  'places.editorialSummary',
  'places.primaryType',
  'places.types',
].join(',');

const PLACE_DETAILS_FIELD_MASK = [
  'id',
  'displayName',
  'formattedAddress',
  'location',
  'rating',
  'userRatingCount',
  'regularOpeningHours.weekdayDescriptions',
  'nationalPhoneNumber',
  'internationalPhoneNumber',
  'websiteUri',
  'googleMapsUri',
  'businessStatus',
  'editorialSummary',
  'primaryType',
  'types',
].join(',');

const PLACE_PHOTOS_FIELD_MASK = 'id,photos';

const VALID_PHOTO_RESOURCE_REGEX = /^places\/[a-zA-Z0-9_-]+\/photos\/[a-zA-Z0-9_.-]+$/;
const VALID_PLACE_ID_REGEX = /^[a-zA-Z0-9_-]{5,180}$/;

const CISAGA_RECTANGLE = {
  low: { latitude: -7.39, longitude: 108.45 },
  high: { latitude: -7.27, longitude: 108.57 },
};

interface GooglePlaceApiResult {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  businessStatus?: string;
  editorialSummary?: { text?: string };
  primaryType?: string;
  types?: string[];
  photos?: Array<{
    name?: string;
    widthPx?: number;
    heightPx?: number;
    authorAttributions?: Array<{
      displayName?: string;
      uri?: string;
    }>;
  }>;
}

export function getServerPlacesApiKey(): string {
  return (
    process.env.GOOGLE_MAPS_API_KEY?.trim() ||
    process.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ||
    ''
  );
}

export function isGooglePlacesApiConfigured(): boolean {
  return getServerPlacesApiKey().length > 0;
}

export function isClientGoogleMapConfigured(): boolean {
  return Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY?.trim());
}

function normalizeOperationalStatus(raw?: string): TourismOperationalStatus {
  switch (raw) {
    case 'OPERATIONAL':
    case 'CLOSED_TEMPORARILY':
    case 'CLOSED_PERMANENTLY':
    case 'FUTURE_OPENING':
      return raw;
    default:
      return '';
  }
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeHttpUrl(raw: unknown, maxLen: number): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLen || /[\s<>]/.test(trimmed)) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function sanitizeOpeningHours(raw?: string[]): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((line) => sanitizeText(line, 120))
    .filter((line) => line.length > 0)
    .slice(0, 10);
}

export function isValidPlaceIdParam(placeId: string): boolean {
  return VALID_PLACE_ID_REGEX.test(placeId.trim());
}

export function isValidPhotoResourceName(name: string): boolean {
  return VALID_PHOTO_RESOURCE_REGEX.test(name.trim());
}

async function searchPlacesText(
  apiKey: string,
  textQuery: string
): Promise<{ places: GooglePlaceApiResult[]; rateLimited: boolean }> {
  const response = await fetch(`${PLACES_API_BASE}/places:searchText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': TEXT_SEARCH_FIELD_MASK,
      'X-Goog-Maps-Solution-ID': SOLUTION_ID,
    },
    body: JSON.stringify({
      textQuery,
      languageCode: 'id',
      regionCode: 'ID',
      pageSize: 20,
      locationBias: {
        rectangle: CISAGA_RECTANGLE,
      },
    }),
  });

  if (response.status === 429) {
    return { places: [], rateLimited: true };
  }

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    if (bodyText.includes('RESOURCE_EXHAUSTED')) {
      return { places: [], rateLimited: true };
    }
    throw new Error(`Google Places Text Search error (${response.status})`);
  }

  const data = (await response.json()) as { places?: GooglePlaceApiResult[] };
  return {
    places: Array.isArray(data.places) ? data.places : [],
    rateLimited: false,
  };
}

async function fetchPlaceDetails(
  apiKey: string,
  placeId: string
): Promise<{ place: GooglePlaceApiResult | null; notFound: boolean; rateLimited: boolean }> {
  const response = await fetch(
    `${PLACES_API_BASE}/places/${encodeURIComponent(placeId)}?languageCode=id&regionCode=ID`,
    {
      method: 'GET',
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': PLACE_DETAILS_FIELD_MASK,
        'X-Goog-Maps-Solution-ID': SOLUTION_ID,
      },
    }
  );

  if (response.status === 429) {
    return { place: null, notFound: false, rateLimited: true };
  }
  if (response.status === 404) {
    return { place: null, notFound: true, rateLimited: false };
  }
  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    if (bodyText.includes('RESOURCE_EXHAUSTED')) {
      return { place: null, notFound: false, rateLimited: true };
    }
    return { place: null, notFound: false, rateLimited: false };
  }

  const place = (await response.json()) as GooglePlaceApiResult;
  return { place, notFound: false, rateLimited: false };
}

export async function fetchPlacePhotosMetadata(placeId: string): Promise<{
  configured: boolean;
  photos: GooglePlacePhotoSummary[];
  rateLimited?: boolean;
}> {
  const apiKey = getServerPlacesApiKey();
  if (!apiKey || !isValidPlaceIdParam(placeId)) {
    return { configured: Boolean(apiKey), photos: [] };
  }

  const response = await fetch(
    `${PLACES_API_BASE}/places/${encodeURIComponent(placeId)}?languageCode=id&regionCode=ID`,
    {
      method: 'GET',
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': PLACE_PHOTOS_FIELD_MASK,
        'X-Goog-Maps-Solution-ID': SOLUTION_ID,
      },
    }
  );

  if (response.status === 429) {
    return { configured: true, photos: [], rateLimited: true };
  }
  if (!response.ok) {
    return { configured: true, photos: [] };
  }

  const data = (await response.json()) as GooglePlaceApiResult;
  const photosRaw = Array.isArray(data.photos) ? data.photos : [];
  const photos: GooglePlacePhotoSummary[] = [];

  for (const photo of photosRaw.slice(0, 6)) {
    if (typeof photo?.name !== 'string' || !isValidPhotoResourceName(photo.name)) continue;
    const attributions = Array.isArray(photo.authorAttributions)
      ? photo.authorAttributions
          .map((attr) => ({
            displayName: sanitizeText(attr?.displayName, 120) || 'Kontributor Google Maps',
            uri: sanitizeHttpUrl(attr?.uri, 350) ?? '',
          }))
          .filter((attr) => attr.displayName.length > 0)
      : [];

    photos.push({
      proxyUrl: `/api/places/photo?name=${encodeURIComponent(photo.name)}&maxWidthPx=900`,
      ...(typeof photo.widthPx === 'number' ? { widthPx: photo.widthPx } : {}),
      ...(typeof photo.heightPx === 'number' ? { heightPx: photo.heightPx } : {}),
      authorAttributions: attributions,
    });
  }

  return { configured: true, photos };
}

export async function proxyPlacePhoto(
  photoName: string,
  maxWidthPx: number
): Promise<{
  ok: boolean;
  status: number;
  contentType?: string;
  buffer?: Buffer;
}> {
  const apiKey = getServerPlacesApiKey();
  if (!apiKey) {
    return { ok: false, status: 503 };
  }
  if (!isValidPhotoResourceName(photoName)) {
    return { ok: false, status: 400 };
  }

  const clampedWidth = Math.min(1200, Math.max(200, Math.round(maxWidthPx || 800)));
  const mediaUrl = `${PLACES_API_BASE}/${photoName}/media?maxWidthPx=${clampedWidth}&key=${encodeURIComponent(
    apiKey
  )}`;

  const response = await fetch(mediaUrl, {
    method: 'GET',
    headers: {
      'X-Goog-Maps-Solution-ID': SOLUTION_ID,
    },
  });

  if (!response.ok) {
    return { ok: false, status: response.status === 429 ? 429 : 404 };
  }

  const contentType = response.headers.get('content-type') || 'image/jpeg';
  if (!contentType.startsWith('image/')) {
    return { ok: false, status: 415 };
  }

  const arrayBuffer = await response.arrayBuffer();
  return {
    ok: true,
    status: 200,
    contentType,
    buffer: Buffer.from(arrayBuffer),
  };
}

export interface SyncExistingTourismRef {
  id: string;
  placeId?: string;
  operationalStatus?: string;
}

const CATEGORY_DISCOVERY_QUERIES: Array<{ query: string; hint: string }> = [
  { query: 'tempat wisata Kecamatan Cisaga Ciamis', hint: 'wisata alam' },
  { query: 'curug air terjun Kecamatan Cisaga Ciamis', hint: 'curug air terjun' },
  { query: 'wisata sungai Kecamatan Cisaga Ciamis', hint: 'wisata sungai' },
  { query: 'situ danau bendungan Kecamatan Cisaga Ciamis', hint: 'situ bendungan' },
  { query: 'taman rekreasi keluarga Kecamatan Cisaga Ciamis', hint: 'taman rekreasi' },
  { query: 'situs sejarah wisata budaya Kecamatan Cisaga Ciamis', hint: 'situs sejarah budaya' },
  { query: 'tempat camping wisata desa Kecamatan Cisaga Ciamis', hint: 'camping wisata desa' },
  { query: 'destinasi kuliner saung wisata Kecamatan Cisaga Ciamis', hint: 'kuliner saung' },
];

export async function syncCisagaTourismFromGooglePlaces(
  existingItems: SyncExistingTourismRef[]
): Promise<GooglePlacesSyncResponse> {
  const syncedAt = new Date().toISOString();
  const apiKey = getServerPlacesApiKey();

  if (!apiKey) {
    return {
      configured: false,
      message:
        'Google Places API Key belum dikonfigurasi pada server (GOOGLE_MAPS_API_KEY). Data eksisting tetap dipertahankan.',
      scannedCount: 0,
      newCandidates: [],
      updatedExisting: [],
      flaggedItems: [],
      syncedAt,
    };
  }

  const existingByPlaceId = new Map<string, SyncExistingTourismRef>();
  for (const item of existingItems) {
    if (typeof item.placeId === 'string' && VALID_PLACE_ID_REGEX.test(item.placeId.trim())) {
      existingByPlaceId.set(item.placeId.trim(), item);
    }
  }

  const seenPlaceIds = new Set<string>();
  const newCandidates: GooglePlacesSyncCandidate[] = [];
  const updatedExisting: GooglePlacesSyncResponse['updatedExisting'] = [];
  const flaggedItems: GooglePlacesSyncFlaggedItem[] = [];
  let scannedCount = 0;
  let rateLimited = false;

  const searchTasks: Array<{ query: string; fallbackVillage?: string; hint: string }> = [
    ...CISAGA_VILLAGE_NAMES.map((village) => ({
      query: `wisata ${village} Kecamatan Cisaga Ciamis`,
      fallbackVillage: village,
      hint: village,
    })),
    ...CATEGORY_DISCOVERY_QUERIES.map((entry) => ({
      query: entry.query,
      hint: entry.hint,
    })),
  ];

  for (const task of searchTasks) {
    if (rateLimited) break;
    const res = await searchPlacesText(apiKey, task.query);
    if (res.rateLimited) {
      rateLimited = true;
      break;
    }

    for (const place of res.places) {
      const placeId = typeof place.id === 'string' ? place.id.trim() : '';
      if (!placeId || !isValidPlaceIdParam(placeId)) continue;
      if (seenPlaceIds.has(placeId)) continue;
      seenPlaceIds.add(placeId);
      scannedCount += 1;

      const name = sanitizeText(place.displayName?.text, 120);
      const formattedAddress = sanitizeText(place.formattedAddress, 300);
      if (name.length < 2) continue;

      const lat = typeof place.location?.latitude === 'number' ? place.location.latitude : undefined;
      const lng =
        typeof place.location?.longitude === 'number' ? place.location.longitude : undefined;

      const scope = detectCisagaVillageAndScope({
        formattedAddress,
        name,
        fallbackVillage: task.fallbackVillage,
        latitude: lat,
        longitude: lng,
      });

      if (!scope.isInCisaga || !scope.village) {
        continue;
      }

      const operationalStatus = normalizeOperationalStatus(place.businessStatus);
      const openingHours = sanitizeOpeningHours(place.regularOpeningHours?.weekdayDescriptions);
      const phone = sanitizeText(
        place.internationalPhoneNumber || place.nationalPhoneNumber,
        30
      );
      const website = sanitizeHttpUrl(place.websiteUri, 250);
      const googleMapsUri = sanitizeHttpUrl(place.googleMapsUri, 350);
      const rating =
        typeof place.rating === 'number' && place.rating >= 0 && place.rating <= 5
          ? Math.round(place.rating * 10) / 10
          : undefined;
      const userRatingCount =
        typeof place.userRatingCount === 'number' && place.userRatingCount >= 0
          ? Math.round(place.userRatingCount)
          : undefined;

      const existingMatch = existingByPlaceId.get(placeId);
      if (existingMatch) {
        updatedExisting.push({
          id: existingMatch.id,
          placeId,
          ...(rating !== undefined ? { rating } : {}),
          ...(userRatingCount !== undefined ? { userRatingCount } : {}),
          ...(openingHours.length > 0 ? { openingHours } : {}),
          ...(formattedAddress ? { address: formattedAddress } : {}),
          ...(lat !== undefined ? { latitude: lat } : {}),
          ...(lng !== undefined ? { longitude: lng } : {}),
          ...(phone ? { phone } : {}),
          ...(website ? { website } : {}),
          ...(googleMapsUri ? { googleMapsUri } : {}),
          operationalStatus,
        });

        if (operationalStatus === 'CLOSED_PERMANENTLY') {
          flaggedItems.push({
            id: existingMatch.id,
            placeId,
            operationalStatus,
            reason: 'Google Maps menandai lokasi ini tutup permanen.',
          });
        } else if (operationalStatus === 'CLOSED_TEMPORARILY') {
          flaggedItems.push({
            id: existingMatch.id,
            placeId,
            operationalStatus,
            reason: 'Google Maps menandai lokasi ini tutup sementara.',
          });
        }
        continue;
      }

      const category = mapGooglePlaceToTourismCategory({
        name,
        primaryType: place.primaryType,
        types: place.types,
        queryHint: task.hint,
      });
      const editorial = sanitizeText(place.editorialSummary?.text, 1900);

      newCandidates.push({
        placeId,
        name,
        category,
        village: scope.village,
        description: editorial,
        address: formattedAddress,
        ...(lat !== undefined ? { latitude: lat } : {}),
        ...(lng !== undefined ? { longitude: lng } : {}),
        ...(rating !== undefined ? { rating } : {}),
        ...(userRatingCount !== undefined ? { userRatingCount } : {}),
        openingHours,
        ...(phone ? { phone } : {}),
        ...(website ? { website } : {}),
        ...(googleMapsUri ? { googleMapsUri } : {}),
        operationalStatus,
      });
    }
  }

  // Refresh existing Place IDs that didn't show up in Text Search
  const updatedExistingIds = new Set(updatedExisting.map((u) => u.id));
  for (const item of existingItems) {
    if (rateLimited) break;
    const placeId = typeof item.placeId === 'string' ? item.placeId.trim() : '';
    if (!placeId || !isValidPlaceIdParam(placeId)) continue;
    if (updatedExistingIds.has(item.id)) continue;

    const detailRes = await fetchPlaceDetails(apiKey, placeId);
    if (detailRes.rateLimited) {
      rateLimited = true;
      break;
    }
    if (detailRes.notFound) {
      flaggedItems.push({
        id: item.id,
        placeId,
        operationalStatus: '',
        reason: 'Place ID tidak lagi ditemukan di Google Maps; perlu verifikasi manual admin.',
      });
      continue;
    }
    const p = detailRes.place;
    if (!p) continue;

    const operationalStatus = normalizeOperationalStatus(p.businessStatus);
    const openingHours = sanitizeOpeningHours(p.regularOpeningHours?.weekdayDescriptions);
    const phone = sanitizeText(p.internationalPhoneNumber || p.nationalPhoneNumber, 30);
    const website = sanitizeHttpUrl(p.websiteUri, 250);
    const googleMapsUri = sanitizeHttpUrl(p.googleMapsUri, 350);
    const address = sanitizeText(p.formattedAddress, 300);
    const lat = typeof p.location?.latitude === 'number' ? p.location.latitude : undefined;
    const lng = typeof p.location?.longitude === 'number' ? p.location.longitude : undefined;
    const rating =
      typeof p.rating === 'number' && p.rating >= 0 && p.rating <= 5
        ? Math.round(p.rating * 10) / 10
        : undefined;
    const userRatingCount =
      typeof p.userRatingCount === 'number' && p.userRatingCount >= 0
        ? Math.round(p.userRatingCount)
        : undefined;

    updatedExisting.push({
      id: item.id,
      placeId,
      ...(rating !== undefined ? { rating } : {}),
      ...(userRatingCount !== undefined ? { userRatingCount } : {}),
      ...(openingHours.length > 0 ? { openingHours } : {}),
      ...(address ? { address } : {}),
      ...(lat !== undefined ? { latitude: lat } : {}),
      ...(lng !== undefined ? { longitude: lng } : {}),
      ...(phone ? { phone } : {}),
      ...(website ? { website } : {}),
      ...(googleMapsUri ? { googleMapsUri } : {}),
      operationalStatus,
    });

    if (operationalStatus === 'CLOSED_PERMANENTLY') {
      flaggedItems.push({
        id: item.id,
        placeId,
        operationalStatus,
        reason: 'Google Maps menandai lokasi ini tutup permanen.',
      });
    } else if (operationalStatus === 'CLOSED_TEMPORARILY') {
      flaggedItems.push({
        id: item.id,
        placeId,
        operationalStatus,
        reason: 'Google Maps menandai lokasi ini tutup sementara.',
      });
    }
  }

  return {
    configured: true,
    message: rateLimited
      ? 'Sinkronisasi selesai sebagian karena batas kuota Google Places API tercapai sementara.'
      : `Sinkronisasi Google Maps selesai. ${newCandidates.length} kandidat baru ditemukan (Menunggu Verifikasi).`,
    scannedCount,
    newCandidates,
    updatedExisting,
    flaggedItems,
    syncedAt,
  };
}
