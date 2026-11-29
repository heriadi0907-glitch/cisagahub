import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type FieldValue,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  TOURISM_CATEGORIES,
  TOURISM_STATUSES,
  type GooglePlacesSyncResponse,
  type TourismCategory,
  type TourismDestination,
  type TourismDestinationFormData,
  type TourismOperationalStatus,
  type TourismSource,
  type TourismStatus,
  type TourismSyncLog,
} from '../types/tourism';
import {
  CISAGA_VILLAGE_SET,
  isSafeTourismHttpUrl,
  sanitizeTourismPhoneDisplay,
  validateTourismDestinationForm,
} from '../utils/tourismLogic';
import { isSafeUmkmImagePath } from '../utils/umkmLogic';
import { sanitizeClientText } from './firestoreService';

const VALID_TOURISM_CATEGORIES = new Set<TourismCategory>(TOURISM_CATEGORIES);
const VALID_TOURISM_STATUSES = new Set<TourismStatus>(TOURISM_STATUSES);

function isAllowedOfficialPhoto(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 255_000) return null;
  if (isSafeUmkmImagePath(trimmed)) return trimmed;
  if (isSafeTourismHttpUrl(trimmed) && trimmed.startsWith('http')) return trimmed;
  return null;
}

function normalizeOperationalStatus(raw: unknown): TourismOperationalStatus {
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

function mapDocToTourismDestination(id: string, data: DocumentData): TourismDestination {
  const category = VALID_TOURISM_CATEGORIES.has(data.category as TourismCategory)
    ? (data.category as TourismCategory)
    : 'Wisata Alam';
  const village =
    typeof data.village === 'string' && CISAGA_VILLAGE_SET.has(data.village)
      ? data.village
      : 'Desa Cisaga';
  const status = VALID_TOURISM_STATUSES.has(data.status as TourismStatus)
    ? (data.status as TourismStatus)
    : 'Menunggu Verifikasi';
  const source: TourismSource = data.source === 'google_places' ? 'google_places' : 'manual';

  const officialPhotos = Array.isArray(data.officialPhotos)
    ? data.officialPhotos.filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
    : [];
  const openingHours = Array.isArray(data.openingHours)
    ? data.openingHours.filter((h): h is string => typeof h === 'string' && h.trim().length > 0)
    : [];
  const facilities = Array.isArray(data.facilities)
    ? data.facilities.filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
    : [];

  return {
    id: typeof data.id === 'string' ? data.id : id,
    name: String(data.name ?? ''),
    category,
    village,
    description: String(data.description ?? ''),
    address: String(data.address ?? ''),
    officialPhotos,
    openingHours,
    facilities,
    source,
    status,
    ...(typeof data.placeId === 'string' && data.placeId.trim()
      ? { placeId: data.placeId.trim() }
      : {}),
    ...(typeof data.latitude === 'number' && Number.isFinite(data.latitude)
      ? { latitude: data.latitude }
      : {}),
    ...(typeof data.longitude === 'number' && Number.isFinite(data.longitude)
      ? { longitude: data.longitude }
      : {}),
    ...(typeof data.rating === 'number' && Number.isFinite(data.rating)
      ? { rating: data.rating }
      : {}),
    ...(typeof data.userRatingCount === 'number' && Number.isFinite(data.userRatingCount)
      ? { userRatingCount: data.userRatingCount }
      : {}),
    ...(typeof data.ticketPrice === 'string' && data.ticketPrice.trim()
      ? { ticketPrice: data.ticketPrice.trim() }
      : {}),
    ...(typeof data.phone === 'string' && data.phone.trim() ? { phone: data.phone.trim() } : {}),
    ...(typeof data.website === 'string' && data.website.trim()
      ? { website: data.website.trim() }
      : {}),
    ...(typeof data.googleMapsUri === 'string' && data.googleMapsUri.trim()
      ? { googleMapsUri: data.googleMapsUri.trim() }
      : {}),
    ...(data.operationalStatus
      ? { operationalStatus: normalizeOperationalStatus(data.operationalStatus) }
      : {}),
    ...(typeof data.lastSyncedAt === 'string' && data.lastSyncedAt.trim()
      ? { lastSyncedAt: data.lastSyncedAt.trim() }
      : {}),
    ...(typeof data.verifiedAt === 'string' && data.verifiedAt.trim()
      ? { verifiedAt: data.verifiedAt.trim() }
      : {}),
    ...(typeof data.needsReviewReason === 'string' && data.needsReviewReason.trim()
      ? { needsReviewReason: data.needsReviewReason.trim() }
      : {}),
    createdAt: String(data.createdAt ?? new Date().toISOString().slice(0, 10)),
  };
}

function mapDocToSyncLog(id: string, data: DocumentData): TourismSyncLog {
  const mode = data.mode === 'scheduled' ? 'scheduled' : 'manual';
  const status =
    data.status === 'success' ||
    data.status === 'partial' ||
    data.status === 'unconfigured' ||
    data.status === 'error'
      ? data.status
      : 'success';

  return {
    id: typeof data.id === 'string' ? data.id : id,
    triggeredBy: String(data.triggeredBy ?? 'admin'),
    mode,
    scannedCount: Number(data.scannedCount) || 0,
    addedPendingCount: Number(data.addedPendingCount) || 0,
    updatedCount: Number(data.updatedCount) || 0,
    flaggedCount: Number(data.flaggedCount) || 0,
    status,
    note: String(data.note ?? ''),
    syncedAt: String(data.syncedAt ?? ''),
  };
}

export function subscribePublicActiveTourism(
  onData: (destinations: TourismDestination[]) => void
): Unsubscribe {
  const q = query(collection(db, 'tourism_destinations'), where('status', '==', 'Aktif'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToTourismDestination(d.id, d.data()))
        .sort((a, b) => (b.verifiedAt || b.createdAt).localeCompare(a.verifiedAt || a.createdAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tourism_destinations');
    }
  );
}

export function subscribeAllTourismAdmin(
  onData: (destinations: TourismDestination[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'tourism_destinations'),
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToTourismDestination(d.id, d.data()))
        .sort((a, b) => (b.lastSyncedAt || b.createdAt).localeCompare(a.lastSyncedAt || a.createdAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tourism_destinations');
    }
  );
}

export function subscribeTourismSyncLogsAdmin(
  onData: (logs: TourismSyncLog[]) => void
): Unsubscribe {
  const q = query(collection(db, 'tourism_sync_logs'), orderBy('syncedAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const logs = snapshot.docs.slice(0, 15).map((d) => mapDocToSyncLog(d.id, d.data()));
      onData(logs);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tourism_sync_logs');
    }
  );
}

function parseLineList(raw: string, maxItems: number, maxLen: number): string[] {
  return raw
    .split(/\n|,/)
    .map((line) => sanitizeClientText(line, false).slice(0, maxLen))
    .filter((line) => line.length > 0)
    .slice(0, maxItems);
}

function parseOpeningHoursList(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => sanitizeClientText(line, false).slice(0, 120))
    .filter((line) => line.length > 0)
    .slice(0, 10);
}

function buildValidatedTourismPayload(
  raw: TourismDestinationFormData,
  mode: 'create' | 'update',
  existing?: TourismDestination
): Record<string, unknown | FieldValue> {
  const validationErrors = validateTourismDestinationForm(raw);
  const firstError = Object.values(validationErrors).find(Boolean);
  if (firstError) {
    throw new Error(firstError);
  }

  const name = sanitizeClientText(raw.name, false).slice(0, 120);
  const category = raw.category;
  const village = sanitizeClientText(raw.village, false);
  const description = sanitizeClientText(raw.description, true).slice(0, 2000);
  const address = sanitizeClientText(raw.address, false).slice(0, 300);
  const officialPhotos = raw.officialPhotos
    .map((u) => isAllowedOfficialPhoto(u))
    .filter((u): u is string => Boolean(u))
    .slice(0, 6);
  const openingHours = parseOpeningHoursList(raw.openingHoursText);
  const facilities = parseLineList(raw.facilitiesText, 20, 80);
  const status = raw.status;

  const placeIdTrim = sanitizeClientText(raw.placeId, false).slice(0, 180);
  const latNum = raw.latitude.trim() !== '' ? Number(raw.latitude.trim()) : undefined;
  const lngNum = raw.longitude.trim() !== '' ? Number(raw.longitude.trim()) : undefined;
  const ratingNum = raw.rating.trim() !== '' ? Math.round(Number(raw.rating.trim()) * 10) / 10 : undefined;
  const reviewNum =
    raw.userRatingCount.trim() !== '' ? Math.round(Number(raw.userRatingCount.trim())) : undefined;

  const ticketPrice = sanitizeClientText(raw.ticketPrice, false).slice(0, 120);
  const phone = sanitizeTourismPhoneDisplay(raw.phone);
  const website = raw.website.trim().slice(0, 250);
  const googleMapsUri = raw.googleMapsUri.trim().slice(0, 350);
  const operationalStatus = normalizeOperationalStatus(raw.operationalStatus);

  const payload: Record<string, unknown | FieldValue> = {
    name,
    category,
    village,
    description,
    address,
    officialPhotos,
    openingHours,
    facilities,
    source: existing?.source ?? (placeIdTrim ? 'google_places' : 'manual'),
    status,
  };

  if (status === 'Aktif') {
    payload.verifiedAt = existing?.verifiedAt || new Date().toISOString().slice(0, 10);
    payload.needsReviewReason = '';
  }

  if (placeIdTrim) {
    payload.placeId = placeIdTrim;
  } else if (mode === 'update' && existing?.placeId) {
    payload.placeId = deleteField();
  }

  if (typeof latNum === 'number' && Number.isFinite(latNum)) {
    payload.latitude = latNum;
  } else if (mode === 'update' && existing?.latitude !== undefined) {
    payload.latitude = deleteField();
  }

  if (typeof lngNum === 'number' && Number.isFinite(lngNum)) {
    payload.longitude = lngNum;
  } else if (mode === 'update' && existing?.longitude !== undefined) {
    payload.longitude = deleteField();
  }

  if (typeof ratingNum === 'number' && Number.isFinite(ratingNum)) {
    payload.rating = ratingNum;
  } else if (mode === 'update' && existing?.rating !== undefined) {
    payload.rating = deleteField();
  }

  if (typeof reviewNum === 'number' && Number.isFinite(reviewNum)) {
    payload.userRatingCount = reviewNum;
  } else if (mode === 'update' && existing?.userRatingCount !== undefined) {
    payload.userRatingCount = deleteField();
  }

  if (ticketPrice) {
    payload.ticketPrice = ticketPrice;
  } else if (mode === 'update') {
    payload.ticketPrice = '';
  }

  if (phone) {
    payload.phone = phone;
  } else if (mode === 'update') {
    payload.phone = '';
  }

  if (website) {
    payload.website = website;
  } else if (mode === 'update') {
    payload.website = '';
  }

  if (googleMapsUri) {
    payload.googleMapsUri = googleMapsUri;
  } else if (mode === 'update') {
    payload.googleMapsUri = '';
  }

  if (operationalStatus) {
    payload.operationalStatus = operationalStatus;
  } else if (mode === 'update') {
    payload.operationalStatus = '';
  }

  if (new TextEncoder().encode(JSON.stringify(payload)).length > 900_000) {
    throw new Error(
      'Ukuran total data dan foto destinasi terlalu besar. Kurangi jumlah foto atau gunakan file lebih kecil.'
    );
  }

  return payload;
}

export async function createTourismDestinationInFirestore(
  raw: TourismDestinationFormData
): Promise<TourismDestination> {
  const id = `tour-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const createdAt = new Date().toISOString().slice(0, 10);
  const fields = buildValidatedTourismPayload(raw, 'create');

  const docPath = `tourism_destinations/${id}`;
  try {
    await setDoc(doc(db, 'tourism_destinations', id), {
      id,
      ...fields,
      createdAt,
      serverCreatedAt: serverTimestamp(),
    });
    return mapDocToTourismDestination(id, { id, ...fields, createdAt });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateTourismDestinationInFirestore(
  existing: TourismDestination,
  raw: TourismDestinationFormData
): Promise<void> {
  const fields = buildValidatedTourismPayload(raw, 'update', existing);
  const docPath = `tourism_destinations/${existing.id}`;
  try {
    await updateDoc(doc(db, 'tourism_destinations', existing.id), fields);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function updateTourismStatusInFirestore(
  existing: TourismDestination,
  nextStatus: TourismStatus
): Promise<TourismStatus> {
  const docPath = `tourism_destinations/${existing.id}`;
  const updatePayload: Record<string, unknown> = { status: nextStatus };
  if (nextStatus === 'Aktif') {
    updatePayload.verifiedAt = new Date().toISOString().slice(0, 10);
    updatePayload.needsReviewReason = '';
  }
  try {
    await updateDoc(doc(db, 'tourism_destinations', existing.id), updatePayload);
    return nextStatus;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteTourismDestinationInFirestore(id: string): Promise<void> {
  const docPath = `tourism_destinations/${id}`;
  try {
    await deleteDoc(doc(db, 'tourism_destinations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function recordTourismSyncLogInFirestore(
  logData: Omit<TourismSyncLog, 'id'>
): Promise<void> {
  const id = `sync-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const docPath = `tourism_sync_logs/${id}`;
  try {
    await setDoc(doc(db, 'tourism_sync_logs', id), {
      id,
      triggeredBy: sanitizeClientText(logData.triggeredBy, false).slice(0, 120) || 'admin',
      mode: logData.mode,
      scannedCount: Math.max(0, Math.round(logData.scannedCount)),
      addedPendingCount: Math.max(0, Math.round(logData.addedPendingCount)),
      updatedCount: Math.max(0, Math.round(logData.updatedCount)),
      flaggedCount: Math.max(0, Math.round(logData.flaggedCount)),
      status: logData.status,
      note: sanitizeClientText(logData.note, false).slice(0, 300),
      syncedAt: logData.syncedAt,
      serverSyncedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function syncGooglePlacesToFirestore(
  existingDestinations: TourismDestination[],
  triggeredByEmail: string,
  mode: 'manual' | 'scheduled' = 'manual'
): Promise<{
  response: GooglePlacesSyncResponse;
  addedPendingCount: number;
  updatedCount: number;
  flaggedCount: number;
}> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Autentikasi admin Firebase diperlukan untuk sinkronisasi Google Maps.');
  }
  const idToken = await currentUser.getIdToken();

  const res = await fetch('/api/admin/tourism/sync', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      mode,
      existingItems: existingDestinations.map((d) => ({
        id: d.id,
        placeId: d.placeId,
        operationalStatus: d.operationalStatus,
      })),
    }),
  });

  const payload = (await res.json()) as GooglePlacesSyncResponse & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || 'Gagal menjalankan sinkronisasi Google Maps Places.');
  }

  if (!payload.configured) {
    await recordTourismSyncLogInFirestore({
      triggeredBy: triggeredByEmail,
      mode,
      scannedCount: 0,
      addedPendingCount: 0,
      updatedCount: 0,
      flaggedCount: 0,
      status: 'unconfigured',
      note: payload.message.slice(0, 300),
      syncedAt: payload.syncedAt,
    });
    return {
      response: payload,
      addedPendingCount: 0,
      updatedCount: 0,
      flaggedCount: 0,
    };
  }

  const existingPlaceIds = new Set(
    existingDestinations.map((d) => d.placeId?.trim()).filter((p): p is string => Boolean(p))
  );
  const existingMap = new Map(existingDestinations.map((d) => [d.id, d]));

  let addedPendingCount = 0;
  let updatedCount = 0;
  let flaggedCount = 0;
  const today = new Date().toISOString().slice(0, 10);

  for (const candidate of payload.newCandidates) {
    if (!candidate.placeId || existingPlaceIds.has(candidate.placeId)) continue;
    existingPlaceIds.add(candidate.placeId);

    const id = `tour-gp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const docData: Record<string, unknown> = {
      id,
      name: sanitizeClientText(candidate.name, false).slice(0, 120),
      category: candidate.category,
      village: CISAGA_VILLAGE_SET.has(candidate.village) ? candidate.village : 'Desa Cisaga',
      description: sanitizeClientText(candidate.description, true).slice(0, 2000),
      address: sanitizeClientText(candidate.address, false).slice(0, 300),
      officialPhotos: [],
      openingHours: candidate.openingHours.slice(0, 10),
      facilities: [],
      source: 'google_places',
      status: 'Menunggu Verifikasi',
      placeId: candidate.placeId,
      lastSyncedAt: payload.syncedAt,
      createdAt: today,
      serverCreatedAt: serverTimestamp(),
    };

    if (typeof candidate.latitude === 'number') docData.latitude = candidate.latitude;
    if (typeof candidate.longitude === 'number') docData.longitude = candidate.longitude;
    if (typeof candidate.rating === 'number') docData.rating = candidate.rating;
    if (typeof candidate.userRatingCount === 'number') {
      docData.userRatingCount = candidate.userRatingCount;
    }
    if (candidate.phone) docData.phone = sanitizeTourismPhoneDisplay(candidate.phone);
    if (candidate.website && isSafeTourismHttpUrl(candidate.website)) {
      docData.website = candidate.website.slice(0, 250);
    }
    if (candidate.googleMapsUri && isSafeTourismHttpUrl(candidate.googleMapsUri)) {
      docData.googleMapsUri = candidate.googleMapsUri.slice(0, 350);
    }
    if (candidate.operationalStatus) docData.operationalStatus = candidate.operationalStatus;

    try {
      await setDoc(doc(db, 'tourism_destinations', id), docData);
      addedPendingCount += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `tourism_destinations/${id}`);
    }
  }

  const flaggedMap = new Map(payload.flaggedItems.map((f) => [f.id, f]));

  for (const upd of payload.updatedExisting) {
    const prev = existingMap.get(upd.id);
    if (!prev) continue;
    const flag = flaggedMap.get(upd.id);

    const patch: Record<string, unknown> = {
      lastSyncedAt: payload.syncedAt,
      operationalStatus: upd.operationalStatus,
    };
    if (typeof upd.rating === 'number') patch.rating = upd.rating;
    if (typeof upd.userRatingCount === 'number') patch.userRatingCount = upd.userRatingCount;
    if (Array.isArray(upd.openingHours) && upd.openingHours.length > 0) {
      patch.openingHours = upd.openingHours.slice(0, 10);
    }
    if (upd.address) patch.address = sanitizeClientText(upd.address, false).slice(0, 300);
    if (typeof upd.latitude === 'number') patch.latitude = upd.latitude;
    if (typeof upd.longitude === 'number') patch.longitude = upd.longitude;
    if (upd.phone) patch.phone = sanitizeTourismPhoneDisplay(upd.phone);
    if (upd.website && isSafeTourismHttpUrl(upd.website)) {
      patch.website = upd.website.slice(0, 250);
    }
    if (upd.googleMapsUri && isSafeTourismHttpUrl(upd.googleMapsUri)) {
      patch.googleMapsUri = upd.googleMapsUri.slice(0, 350);
    }

    if (flag) {
      patch.status =
        flag.operationalStatus === 'CLOSED_PERMANENTLY' ? 'Tutup Permanen' : 'Perlu Diperiksa';
      patch.needsReviewReason = sanitizeClientText(flag.reason, false).slice(0, 200);
      flaggedCount += 1;
    }

    try {
      await updateDoc(doc(db, 'tourism_destinations', upd.id), patch);
      updatedCount += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tourism_destinations/${upd.id}`);
    }
  }

  // Flag any existing Place IDs that returned 404 Not Found without an updatedExisting record
  const updatedIds = new Set(payload.updatedExisting.map((u) => u.id));
  for (const flag of payload.flaggedItems) {
    if (updatedIds.has(flag.id)) continue;
    try {
      await updateDoc(doc(db, 'tourism_destinations', flag.id), {
        status: 'Perlu Diperiksa',
        needsReviewReason: sanitizeClientText(flag.reason, false).slice(0, 200),
        lastSyncedAt: payload.syncedAt,
      });
      flaggedCount += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tourism_destinations/${flag.id}`);
    }
  }

  await recordTourismSyncLogInFirestore({
    triggeredBy: triggeredByEmail,
    mode,
    scannedCount: payload.scannedCount,
    addedPendingCount,
    updatedCount,
    flaggedCount,
    status: payload.message.includes('sebagian') ? 'partial' : 'success',
    note: payload.message.slice(0, 300),
    syncedAt: payload.syncedAt,
  });

  return {
    response: payload,
    addedPendingCount,
    updatedCount,
    flaggedCount,
  };
}
