import { Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import { type FormEvent, useRef, useState } from 'react';
import {
  TOURISM_CATEGORIES,
  TOURISM_STATUSES,
  type TourismCategory,
  type TourismDestinationFormData,
  type TourismOperationalStatus,
  type TourismStatus,
} from '../types/tourism';
import { CISAGA_VILLAGE_NAMES } from '../utils/tourismLogic';

interface AdminTourismFormProps {
  form: TourismDestinationFormData;
  editingId: string | null;
  errors: Partial<Record<keyof TourismDestinationFormData, string>>;
  submitError: string | null;
  isSaving: boolean;
  onUpdateForm: (updater: (prev: TourismDestinationFormData) => TourismDestinationFormData) => void;
  onClearError: (field: keyof TourismDestinationFormData) => void;
  onUploadImage: (file: File) => Promise<string>;
  onSubmit: (e: FormEvent) => void;
  onCancel: () => void;
}

export function AdminTourismForm({
  form,
  editingId,
  errors,
  submitError,
  isSaving,
  onUpdateForm,
  onClearError,
  onUploadImage,
  onSubmit,
  onCancel,
}: AdminTourismFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handlePhotoUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);
    setUploadingPhoto(true);
    try {
      const remainingSlots = Math.max(0, 6 - form.officialPhotos.length);
      const selectedFiles = Array.from(fileList).slice(0, remainingSlots);
      const uploadedUrls: string[] = [];
      for (const file of selectedFiles) {
        const url = await onUploadImage(file);
        uploadedUrls.push(url);
      }
      if (uploadedUrls.length > 0) {
        onUpdateForm((prev) => ({
          ...prev,
          officialPhotos: [...prev.officialPhotos, ...uploadedUrls].slice(0, 6),
        }));
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal mengunggah foto destinasi.');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      data-testid="admin-tourism-form"
      className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div>
          <p className="text-xs font-semibold text-[#C2410C]">
            {editingId ? 'Perbarui Data Destinasi Wisata' : 'Tambah Destinasi Wisata Baru'}
          </p>
          <h3 className="font-display text-lg font-bold text-[#0F2744]">
            {editingId ? form.name || 'Edit Destinasi' : 'Input Manual Jelajah Cisaga'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Tutup formulir destinasi wisata"
          className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F2744] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {submitError && (
        <div
          role="alert"
          className="p-3 text-xs sm:text-sm text-[#991B1B] bg-[#FEE2E2] border border-[#FCA5A5] rounded-lg"
        >
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="tour-name" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Nama Tempat Wisata <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="tour-name"
            type="text"
            value={form.name}
            onChange={(e) => {
              onClearError('name');
              onUpdateForm((prev) => ({ ...prev, name: e.target.value }));
            }}
            placeholder="Contoh: Curug Cisaga Indah"
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.name && <p className="text-xs text-[#B91C1C] mt-1">{errors.name}</p>}
        </div>

        <div>
          <label
            htmlFor="tour-category"
            className="block text-xs font-semibold text-[#0F2744] mb-1"
          >
            Kategori Wisata <span className="text-[#B91C1C]">*</span>
          </label>
          <select
            id="tour-category"
            value={form.category}
            onChange={(e) => {
              onClearError('category');
              onUpdateForm((prev) => ({
                ...prev,
                category: e.target.value as TourismCategory,
              }));
            }}
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744] cursor-pointer"
          >
            {TOURISM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <p className="text-xs text-[#B91C1C] mt-1">{errors.category}</p>}
        </div>

        <div>
          <label htmlFor="tour-village" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Desa di Kecamatan Cisaga <span className="text-[#B91C1C]">*</span>
          </label>
          <select
            id="tour-village"
            value={form.village}
            onChange={(e) => {
              onClearError('village');
              onUpdateForm((prev) => ({ ...prev, village: e.target.value }));
            }}
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744] cursor-pointer"
          >
            <option value="">-- Pilih Desa --</option>
            {CISAGA_VILLAGE_NAMES.map((village) => (
              <option key={village} value={village}>
                {village}
              </option>
            ))}
          </select>
          {errors.village && <p className="text-xs text-[#B91C1C] mt-1">{errors.village}</p>}
        </div>

        <div>
          <label htmlFor="tour-status" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Status Publikasi
          </label>
          <select
            id="tour-status"
            value={form.status}
            onChange={(e) => {
              onClearError('status');
              onUpdateForm((prev) => ({
                ...prev,
                status: e.target.value as TourismStatus,
              }));
            }}
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744] cursor-pointer"
          >
            {TOURISM_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="tour-description"
            className="block text-xs font-semibold text-[#0F2744] mb-1"
          >
            Deskripsi Destinasi
          </label>
          <textarea
            id="tour-description"
            rows={3}
            value={form.description}
            onChange={(e) => {
              onClearError('description');
              onUpdateForm((prev) => ({ ...prev, description: e.target.value }));
            }}
            placeholder="Jelaskan daya tarik alam/budaya, akses jalan, dan pengalaman pengunjung..."
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.description && (
            <p className="text-xs text-[#B91C1C] mt-1">{errors.description}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="tour-address" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Alamat Lengkap
          </label>
          <input
            id="tour-address"
            type="text"
            value={form.address}
            onChange={(e) => {
              onClearError('address');
              onUpdateForm((prev) => ({ ...prev, address: e.target.value }));
            }}
            placeholder="Dusun, RT/RW, Desa, Kec. Cisaga, Kab. Ciamis"
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.address && <p className="text-xs text-[#B91C1C] mt-1">{errors.address}</p>}
        </div>

        <div>
          <label htmlFor="tour-lat" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Latitude (Opsional)
          </label>
          <input
            id="tour-lat"
            type="text"
            value={form.latitude}
            onChange={(e) => {
              onClearError('latitude');
              onUpdateForm((prev) => ({ ...prev, latitude: e.target.value }));
            }}
            placeholder="-7.3342"
            className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.latitude && <p className="text-xs text-[#B91C1C] mt-1">{errors.latitude}</p>}
        </div>

        <div>
          <label htmlFor="tour-lng" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Longitude (Opsional)
          </label>
          <input
            id="tour-lng"
            type="text"
            value={form.longitude}
            onChange={(e) => {
              onClearError('longitude');
              onUpdateForm((prev) => ({ ...prev, longitude: e.target.value }));
            }}
            placeholder="108.5008"
            className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.longitude && <p className="text-xs text-[#B91C1C] mt-1">{errors.longitude}</p>}
        </div>

        <div>
          <label htmlFor="tour-ticket" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Harga Tiket (Hanya dari sumber resmi)
          </label>
          <input
            id="tour-ticket"
            type="text"
            value={form.ticketPrice}
            onChange={(e) => {
              onClearError('ticketPrice');
              onUpdateForm((prev) => ({ ...prev, ticketPrice: e.target.value }));
            }}
            placeholder="Contoh: Gratis atau Rp 5.000 / orang"
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.ticketPrice && (
            <p className="text-xs text-[#B91C1C] mt-1">{errors.ticketPrice}</p>
          )}
        </div>

        <div>
          <label htmlFor="tour-phone" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Nomor Telepon / WhatsApp Pengelola
          </label>
          <input
            id="tour-phone"
            type="text"
            value={form.phone}
            onChange={(e) => {
              onClearError('phone');
              onUpdateForm((prev) => ({ ...prev, phone: e.target.value }));
            }}
            placeholder="08xxxxxxxxxx"
            className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.phone && <p className="text-xs text-[#B91C1C] mt-1">{errors.phone}</p>}
        </div>

        <div>
          <label
            htmlFor="tour-website"
            className="block text-xs font-semibold text-[#0F2744] mb-1"
          >
            Website Resmi (Opsional)
          </label>
          <input
            id="tour-website"
            type="url"
            value={form.website}
            onChange={(e) => {
              onClearError('website');
              onUpdateForm((prev) => ({ ...prev, website: e.target.value }));
            }}
            placeholder="https://..."
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.website && <p className="text-xs text-[#B91C1C] mt-1">{errors.website}</p>}
        </div>

        <div>
          <label htmlFor="tour-maps" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Link Google Maps (Opsional)
          </label>
          <input
            id="tour-maps"
            type="url"
            value={form.googleMapsUri}
            onChange={(e) => {
              onClearError('googleMapsUri');
              onUpdateForm((prev) => ({ ...prev, googleMapsUri: e.target.value }));
            }}
            placeholder="https://maps.google.com/..."
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.googleMapsUri && (
            <p className="text-xs text-[#B91C1C] mt-1">{errors.googleMapsUri}</p>
          )}
        </div>

        <div>
          <label htmlFor="tour-hours" className="block text-xs font-semibold text-[#0F2744] mb-1">
            Jam Operasional (satu baris per hari)
          </label>
          <textarea
            id="tour-hours"
            rows={3}
            value={form.openingHoursText}
            onChange={(e) =>
              onUpdateForm((prev) => ({ ...prev, openingHoursText: e.target.value }))
            }
            placeholder={'Senin – Jumat: 08.00 – 17.00\nSabtu – Minggu: 07.00 – 18.00'}
            className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
        </div>

        <div>
          <label
            htmlFor="tour-facilities"
            className="block text-xs font-semibold text-[#0F2744] mb-1"
          >
            Fasilitas Tersedia (pisahkan dengan koma atau baris baru)
          </label>
          <textarea
            id="tour-facilities"
            rows={3}
            value={form.facilitiesText}
            onChange={(e) =>
              onUpdateForm((prev) => ({ ...prev, facilitiesText: e.target.value }))
            }
            placeholder="Area Parkir, Mushola, Toilet Umum, Gazebo"
            className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
        </div>

        <div>
          <label
            htmlFor="tour-place-id"
            className="block text-xs font-semibold text-[#0F2744] mb-1"
          >
            Google Place ID (Opsional, terisi otomatis saat sinkronisasi)
          </label>
          <input
            id="tour-place-id"
            type="text"
            value={form.placeId}
            onChange={(e) => {
              onClearError('placeId');
              onUpdateForm((prev) => ({ ...prev, placeId: e.target.value }));
            }}
            placeholder="ChIJ..."
            className="w-full px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744]"
          />
          {errors.placeId && <p className="text-xs text-[#B91C1C] mt-1">{errors.placeId}</p>}
        </div>

        <div>
          <label
            htmlFor="tour-op-status"
            className="block text-xs font-semibold text-[#0F2744] mb-1"
          >
            Status Operasional Lapangan
          </label>
          <select
            id="tour-op-status"
            value={form.operationalStatus}
            onChange={(e) =>
              onUpdateForm((prev) => ({
                ...prev,
                operationalStatus: e.target.value as TourismOperationalStatus,
              }))
            }
            className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F2744] focus:outline-none focus:border-[#0F2744] cursor-pointer"
          >
            <option value="">Belum ditetapkan</option>
            <option value="OPERATIONAL">Beroperasi Normal</option>
            <option value="CLOSED_TEMPORARILY">Tutup Sementara</option>
            <option value="CLOSED_PERMANENTLY">Tutup Permanen</option>
            <option value="FUTURE_OPENING">Segera Dibuka</option>
          </select>
        </div>

        {/* Official Photos Uploader */}
        <div className="md:col-span-2 space-y-2.5 pt-2 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#0F2744]">
                Foto Resmi Destinasi ({form.officialPhotos.length}/6)
              </p>
              <p className="text-[11px] text-[#64748B]">
                Prioritas utama tampilan wisata. Unggah foto asli lokasi dari pengelola/admin.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => void handlePhotoUpload(e.target.files)}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingPhoto || form.officialPhotos.length >= 6}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F2744] bg-[#F8FAFC] hover:bg-[#F1F5F9] disabled:opacity-50 border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                {uploadingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{uploadingPhoto ? 'Mengunggah...' : 'Unggah Foto Resmi'}</span>
              </button>
            </div>
          </div>

          {uploadError && <p className="text-xs text-[#B91C1C]">{uploadError}</p>}

          {form.officialPhotos.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {form.officialPhotos.map((photoUrl, idx) => (
                <div
                  key={`${photoUrl.slice(0, 32)}-${idx}`}
                  className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#F1F5F9]"
                >
                  <img
                    src={photoUrl}
                    alt={`Foto resmi ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Hapus foto ${idx + 1}`}
                    onClick={() =>
                      onUpdateForm((prev) => ({
                        ...prev,
                        officialPhotos: prev.officialPhotos.filter((_, i) => i !== idx),
                      }))
                    }
                    className="absolute top-1 right-1 w-6 h-6 inline-flex items-center justify-center rounded-md bg-[#0F2744]/85 text-white hover:bg-[#B91C1C] cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs sm:text-sm font-medium text-[#475569] bg-white border border-[#E2E8F0] rounded-lg hover:text-[#0F2744] cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSaving || uploadingPhoto}
          className="inline-flex items-center gap-1.5 px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 rounded-lg cursor-pointer"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{editingId ? 'Simpan Perubahan' : 'Simpan Destinasi'}</span>
        </button>
      </div>
    </form>
  );
}
