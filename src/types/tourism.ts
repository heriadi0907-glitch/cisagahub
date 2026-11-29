export const TOURISM_CATEGORIES = [
  'Wisata Alam',
  'Air Terjun dan Curug',
  'Wisata Sungai',
  'Wisata Situ dan Bendungan',
  'Rekreasi Keluarga',
  'Wisata Sejarah',
  'Wisata Budaya',
  'Wisata Desa',
  'Tempat Camping',
  'Destinasi Kuliner',
] as const;

export type TourismCategory = (typeof TOURISM_CATEGORIES)[number];

export const TOURISM_STATUSES = [
  'Aktif',
  'Menunggu Verifikasi',
  'Perlu Diperiksa',
  'Tutup Permanen',
  'Nonaktif',
] as const;

export type TourismStatus = (typeof TOURISM_STATUSES)[number];

export type TourismSource = 'manual' | 'google_places';

export type TourismOperationalStatus =
  | ''
  | 'OPERATIONAL'
  | 'CLOSED_TEMPORARILY'
  | 'CLOSED_PERMANENTLY'
  | 'FUTURE_OPENING';

export interface TourismDestination {
  id: string;
  name: string;
  category: TourismCategory;
  village: string;
  description: string;
  address: string;
  officialPhotos: string[];
  openingHours: string[];
  facilities: string[];
  source: TourismSource;
  status: TourismStatus;
  placeId?: string;
  latitude?: number;
  longitude?: number;
  rating?: number;
  userRatingCount?: number;
  ticketPrice?: string;
  phone?: string;
  website?: string;
  googleMapsUri?: string;
  operationalStatus?: TourismOperationalStatus;
  lastSyncedAt?: string;
  verifiedAt?: string;
  needsReviewReason?: string;
  createdAt: string;
}

export interface TourismDestinationFormData {
  name: string;
  category: TourismCategory;
  village: string;
  description: string;
  address: string;
  officialPhotos: string[];
  openingHoursText: string;
  facilitiesText: string;
  status: TourismStatus;
  placeId: string;
  latitude: string;
  longitude: string;
  rating: string;
  userRatingCount: string;
  ticketPrice: string;
  phone: string;
  website: string;
  googleMapsUri: string;
  operationalStatus: TourismOperationalStatus;
}

export interface GooglePlacePhotoAttribution {
  displayName: string;
  uri: string;
}

export interface GooglePlacePhotoSummary {
  proxyUrl: string;
  widthPx?: number;
  heightPx?: number;
  authorAttributions: GooglePlacePhotoAttribution[];
}

export interface TourismSyncLog {
  id: string;
  triggeredBy: string;
  mode: 'manual' | 'scheduled';
  scannedCount: number;
  addedPendingCount: number;
  updatedCount: number;
  flaggedCount: number;
  status: 'success' | 'partial' | 'unconfigured' | 'error';
  note: string;
  syncedAt: string;
}

export interface GooglePlacesSyncCandidate {
  placeId: string;
  name: string;
  category: TourismCategory;
  village: string;
  description: string;
  address: string;
  latitude?: number;
  longitude?: number;
  rating?: number;
  userRatingCount?: number;
  openingHours: string[];
  phone?: string;
  website?: string;
  googleMapsUri?: string;
  operationalStatus: TourismOperationalStatus;
}

export interface GooglePlacesSyncFlaggedItem {
  id: string;
  placeId: string;
  operationalStatus: TourismOperationalStatus;
  reason: string;
}

export interface GooglePlacesSyncResponse {
  configured: boolean;
  message: string;
  scannedCount: number;
  newCandidates: GooglePlacesSyncCandidate[];
  updatedExisting: Array<{
    id: string;
    placeId: string;
    rating?: number;
    userRatingCount?: number;
    openingHours?: string[];
    address?: string;
    latitude?: number;
    longitude?: number;
    phone?: string;
    website?: string;
    googleMapsUri?: string;
    operationalStatus: TourismOperationalStatus;
  }>;
  flaggedItems: GooglePlacesSyncFlaggedItem[];
  syncedAt: string;
}
