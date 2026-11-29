import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Edit3,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { type FormEvent, useMemo, useRef, useState } from 'react';
import type {
  TourismDestination,
  TourismDestinationFormData,
  TourismStatus,
  TourismSyncLog,
} from '../types/tourism';
import {
  buildTourismMapsUrl,
  getOperationalStatusLabel,
  getTourismStatusBadgeClass,
  validateTourismDestinationForm,
} from '../utils/tourismLogic';
import { AdminTourismForm } from './AdminTourismForm';

interface AdminJelajahCisagaTabProps {
  destinations: TourismDestination[];
  syncLogs: TourismSyncLog[];
  onCreateDestination: (data: TourismDestinationFormData) => Promise<void>;
  onUpdateDestination: (id: string, data: TourismDestinationFormData) => Promise<void>;
  onChangeStatus: (id: string, nextStatus: TourismStatus) => Promise<void>;
  onDeleteDestination: (id: string) => Promise<void>;
  onUploadImage: (file: File) => Promise<string>;
  onSyncGooglePlaces: () => Promise<void>;
}

type AdminTourismFilter = 'all' | TourismStatus;

const createEmptyTourismForm = (): TourismDestinationFormData => ({
  name: '',
  category: 'Wisata Alam',
  village: '',
  description: '',
  address: '',
  officialPhotos: [],
  openingHoursText: '',
  facilitiesText: '',
  status: 'Aktif',
  placeId: '',
  latitude: '',
  longitude: '',
  rating: '',
  userRatingCount: '',
  ticketPrice: '',
  phone: '',
  website: '',
  googleMapsUri: '',
  operationalStatus: '',
});

export function AdminJelajahCisagaTab({
  destinations,
  syncLogs,
  onCreateDestination,
  onUpdateDestination,
  onChangeStatus,
  onDeleteDestination,
  onUploadImage,
  onSyncGooglePlaces,
}: AdminJelajahCisagaTabProps) {
  const [filterStatus, setFilterStatus] = useState<AdminTourismFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TourismDestinationFormData>(() => createEmptyTourismForm());
  const [errors, setErrors] = useState<Partial<Record<keyof TourismDestinationFormData, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(() => {
    const active = destinations.filter((d) => d.status === 'Aktif').length;
    const pending = destinations.filter((d) => d.status === 'Menunggu Verifikasi').length;
    const review = destinations.filter(
      (d) => d.status === 'Perlu Diperiksa' || d.status === 'Tutup Permanen'
    ).length;
    return { total: destinations.length, active, pending, review };
  }, [destinations]);

  const latestSync = syncLogs[0] ?? null;
  const isSyncStale = useMemo(() => {
    if (!latestSync?.syncedAt) return true;
    const diffMs = Date.now() - new Date(latestSync.syncedAt).getTime();
    return Number.isNaN(diffMs) || diffMs > 14 * 24 * 60 * 60 * 1000;
  }, [latestSync]);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return destinations.filter((item) => {
      if (filterStatus !== 'all' && item.status !== filterStatus) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.village.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q)
      );
    });
  }, [destinations, filterStatus, searchQuery]);

  const scrollToForm = () => {
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(createEmptyTourismForm());
    setErrors({});
    setSubmitError(null);
    setIsFormOpen(true);
    scrollToForm();
  };

  const openEditForm = (item: TourismDestination) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      village: item.village,
      description: item.description,
      address: item.address,
      officialPhotos: item.officialPhotos,
      openingHoursText: item.openingHours.join('\n'),
      facilitiesText: item.facilities.join(', '),
      status: item.status,
      placeId: item.placeId ?? '',
      latitude: typeof item.latitude === 'number' ? String(item.latitude) : '',
      longitude: typeof item.longitude === 'number' ? String(item.longitude) : '',
      rating: typeof item.rating === 'number' ? String(item.rating) : '',
      userRatingCount: typeof item.userRatingCount === 'number' ? String(item.userRatingCount) : '',
      ticketPrice: item.ticketPrice ?? '',
      phone: item.phone ?? '',
      website: item.website ?? '',
      googleMapsUri: item.googleMapsUri ?? '',
      operationalStatus: item.operationalStatus ?? '',
    });
    setErrors({});
    setSubmitError(null);
    setIsFormOpen(true);
    scrollToForm();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validationErrors = validateTourismDestinationForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    try {
      if (editingId) {
        await onUpdateDestination(editingId, form);
      } else {
        await onCreateDestination(form);
      }
      setIsFormOpen(false);
      setEditingId(null);
      setForm(createEmptyTourismForm());
      setErrors({});
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal menyimpan destinasi wisata.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTriggerSync = async () => {
    setIsSyncing(true);
    try {
      await onSyncGooglePlaces();
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div data-testid="admin-jelajah-view" className="space-y-4">
      {/* Top Sync & Action Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Compass className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <h2 className="font-display text-base sm:text-lg font-bold text-[#0F2744]">
              Manajemen Destinasi &amp; Sinkronisasi Google Maps
            </h2>
            {isSyncStale && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/30 rounded">
                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                Perlu Sinkronisasi Berkala
              </span>
            )}
          </div>
          <p className="text-xs text-[#475569]">
            Temuan baru dari Google Places API otomatis masuk berstatus{' '}
            <strong className="text-[#C2410C]">Menunggu Verifikasi</strong> agar tidak tampil ke
            publik sebelum disetujui admin.
            {latestSync?.syncedAt && (
              <span className="ml-1 font-mono text-[#0F2744]">
                Sinkronisasi terakhir: {new Date(latestSync.syncedAt).toLocaleString('id-ID')}.
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            data-testid="admin-tourism-sync-btn"
            disabled={isSyncing}
            onClick={() => void handleTriggerSync()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F2744] bg-[#F8FAFC] hover:bg-[#F1F5F9] disabled:opacity-60 border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 text-[#EA580C] ${isSyncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronisasi Data Google Maps'}</span>
          </button>

          <button
            type="button"
            data-testid="admin-tourism-create-btn"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Destinasi</span>
          </button>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bg-white border border-[#E2E8F0] rounded-xl px-3.5 py-2.5">
          <p className="text-xs text-[#64748B]">Total Destinasi</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0F2744] mt-0.5">
            {stats.total}
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl px-3.5 py-2.5">
          <p className="text-xs text-[#64748B]">Aktif (Tayang)</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#047857] mt-0.5">
            {stats.active}
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl px-3.5 py-2.5">
          <p className="text-xs text-[#64748B]">Menunggu Verifikasi</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#EA580C] mt-0.5">
            {stats.pending}
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl px-3.5 py-2.5">
          <p className="text-xs text-[#64748B]">Perlu Diperiksa / Tutup</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#B45309] mt-0.5">
            {stats.review}
          </p>
        </div>
      </div>

      {/* Add/Edit Form */}
      {isFormOpen && (
        <div ref={formRef}>
          <AdminTourismForm
            form={form}
            editingId={editingId}
            errors={errors}
            submitError={submitError}
            isSaving={isSaving}
            onUpdateForm={setForm}
            onClearError={(field) => setErrors((prev) => ({ ...prev, [field]: undefined }))}
            onUploadImage={onUploadImage}
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingId(null);
            }}
          />
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg w-fit">
          {(
            [
              { id: 'all', label: `Semua (${destinations.length})` },
              { id: 'Aktif', label: `Aktif (${stats.active})` },
              { id: 'Menunggu Verifikasi', label: `Menunggu (${stats.pending})` },
              { id: 'Perlu Diperiksa', label: 'Perlu Diperiksa' },
              { id: 'Tutup Permanen', label: 'Tutup Permanen' },
              { id: 'Nonaktif', label: 'Nonaktif' },
            ] as const
          ).map((tab) => {
            const active = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0F2744] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F2744]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari destinasi, desa, atau kategori..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
        </div>
      </div>

      {/* Destinations List */}
      {filteredDestinations.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 text-center space-y-2">
          <p className="font-display text-lg font-bold text-[#0F2744]">
            Belum ada destinasi wisata pada filter ini
          </p>
          <p className="text-sm text-[#475569]">
            Tambahkan destinasi secara manual atau jalankan Sinkronisasi Data Google Maps untuk
            mendata potensi wisata dari seluruh 11 desa di Kecamatan Cisaga.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDestinations.map((item) => {
            const mapsUrl = buildTourismMapsUrl(item);
            return (
              <article
                key={item.id}
                data-testid={`admin-tourism-row-${item.id}`}
                className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`px-2 py-0.5 font-semibold border rounded ${getTourismStatusBadgeClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                    <span className="font-semibold text-[#C2410C]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#0F2744]">{item.village}</span>
                    <span className="text-[#64748B] text-[11px]">
                      ({item.source === 'google_places' ? 'Google Places' : 'Input Manual'})
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0F2744]">
                    {item.name}
                  </h3>

                  <p className="text-xs text-[#475569]">
                    {item.address || 'Alamat belum tersedia'}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#64748B]">
                    {typeof item.rating === 'number' && (
                      <span className="inline-flex items-center gap-1 font-mono text-[#0F2744]">
                        <Star
                          className="w-3 h-3 text-[#EA580C] fill-[#EA580C]"
                          aria-hidden="true"
                        />
                        {item.rating.toFixed(1)} ({item.userRatingCount ?? 0} ulasan)
                      </span>
                    )}
                    <span>Foto Resmi: {item.officialPhotos.length}</span>
                    <span>
                      Operasional: {getOperationalStatusLabel(item.operationalStatus)}
                    </span>
                    {item.needsReviewReason && (
                      <span className="text-[#92400E] font-medium">
                        Catatan: {item.needsReviewReason}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {item.status !== 'Aktif' ? (
                    <button
                      type="button"
                      onClick={() => void onChangeStatus(item.id, 'Aktif')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-md cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Setujui &amp; Tayangkan</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void onChangeStatus(item.id, 'Nonaktif')}
                      className="px-3 py-1.5 text-xs font-medium text-[#475569] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-md cursor-pointer"
                    >
                      Nonaktifkan
                    </button>
                  )}

                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F2744] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-md"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Maps</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0F2744] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-md cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  {confirmDeleteId === item.id ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          void onDeleteDestination(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#B91C1C] rounded cursor-pointer"
                      >
                        Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 text-xs text-[#475569] border border-[#E2E8F0] rounded cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Hapus ${item.name}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:text-[#B91C1C] bg-white border border-[#E2E8F0] rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Sync History Logs */}
      {syncLogs.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            Riwayat Sinkronisasi Google Maps Terbaru
          </h3>
          <div className="divide-y divide-[#E2E8F0]">
            {syncLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-[#0F2744]">{log.note}</span>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Dipindai: {log.scannedCount} · Kandidat Baru: {log.addedPendingCount} ·
                    Diperbarui: {log.updatedCount} · Ditandai Perlu Periksa: {log.flaggedCount}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#475569] shrink-0">
                  {log.syncedAt ? new Date(log.syncedAt).toLocaleString('id-ID') : '-'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
