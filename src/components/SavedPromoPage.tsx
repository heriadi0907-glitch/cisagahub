import { ArrowLeft, Bookmark, CheckCircle2, Eye, MessageCircle, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { InquiryReceipt, PromoInquiryFormData, SavedPromoItem } from '../types/umkm';
import {
  buildUmkmAutoChatMessage,
  buildWhatsAppUrl,
  formatUmkmPriceDisplay,
  generateInquiryCode,
  validatePromoInquiryForm,
} from '../utils/umkmLogic';
import { ProductImage } from './ProductImage';
import { ScrollRevealHeading } from './ScrollRevealHeading';

interface SavedPromoPageProps {
  items: SavedPromoItem[];
  onRemoveItem: (listingId: string, variantId: string) => void;
  onClearSaved: () => void;
  onOpenUmkmById: (listingId: string) => void;
  onBackToCatalog: () => void;
}

export function SavedPromoPage({
  items,
  onRemoveItem,
  onClearSaved,
  onOpenUmkmById,
  onBackToCatalog,
}: SavedPromoPageProps) {
  const [form, setForm] = useState<PromoInquiryFormData>({
    requesterName: '',
    whatsapp: '',
    organizationOrAddress: '',
    inquiryPurpose: 'Kemitraan Reseller / Toko',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof PromoInquiryFormData, string>>>({});
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validatePromoInquiryForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const newReceipt: InquiryReceipt = {
      inquiryCode: generateInquiryCode(),
      createdAt: new Date().toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      requesterName: form.requesterName.trim(),
      whatsapp: form.whatsapp.trim(),
      organizationOrAddress: form.organizationOrAddress.trim(),
      inquiryPurpose: form.inquiryPurpose,
      items: [...items],
    };

    setReceipt(newReceipt);
    setErrors({});
    onClearSaved();
  };

  return (
    <section
      data-testid="saved-promo-page"
      aria-labelledby="saved-page-title"
      className="py-5 sm:py-6 bg-[#F8FAFC]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div>
            <p className="text-xs font-semibold text-[#C2410C] mb-0.5">
              Koleksi Pilihan · CISAGA HUB
            </p>
            <ScrollRevealHeading
              as="h1"
              id="saved-page-title"
              text={receipt ? 'Permintaan Informasi Terkirim' : 'Daftar Minat UMKM Tersimpan'}
              start="top 98%"
              className="font-display text-2xl sm:text-3xl font-bold text-[#0F2744] tracking-tight leading-tight"
            />
          </div>

          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0F2744] bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Katalog UMKM</span>
          </button>
        </div>

        {receipt ? (
          <div
            data-testid="inquiry-receipt"
            className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 max-w-2xl mx-auto space-y-4"
          >
            <div className="p-4 bg-[#047857]/5 border border-[#047857]/30 rounded-xl flex items-start gap-3">
              <CheckCircle2
                className="w-5 h-5 text-[#047857] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[#0F2744]">
                  Permintaan #{receipt.inquiryCode} Dicatat
                </p>
                <p className="text-xs text-[#475569] mt-1">
                  Tim ekosistem CISAGA HUB Kecamatan Cisaga akan menghubungkan Anda dengan pelaku
                  usaha terkait melalui WhatsApp.
                </p>
              </div>
            </div>

            <div className="border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-3 text-sm">
              <div className="flex justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                <span className="text-[#475569]">Pemohon</span>
                <span className="font-medium text-[#0F2744]">{receipt.requesterName}</span>
              </div>
              <div className="flex justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                <span className="text-[#475569]">WhatsApp</span>
                <span className="font-mono tabular-nums text-[#0F2744]">{receipt.whatsapp}</span>
              </div>
              <div className="flex justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                <span className="text-[#475569]">Keperluan</span>
                <span className="font-medium text-[#0F2744]">{receipt.inquiryPurpose}</span>
              </div>

              <div className="pt-1 space-y-2">
                <p className="text-xs font-semibold text-[#0F2744]">Produk &amp; UMKM Diminati</p>
                {receipt.items.map((item) => (
                  <div
                    key={`${item.listingId}-${item.variantId}`}
                    className="flex justify-between gap-2 text-xs"
                  >
                    <span className="text-[#475569]">
                      {item.productName} — {item.businessName}
                    </span>
                    <span className="font-mono tabular-nums text-[#0F2744] shrink-0">
                      {formatUmkmPriceDisplay(item.estimatedPrice)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setReceipt(null);
                onBackToCatalog();
              }}
              className="w-full py-3 text-sm font-semibold text-white bg-[#0F2744] hover:bg-[#0B1E36] rounded-lg transition-colors cursor-pointer"
            >
              Kembali ke Katalog Etalase
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 max-w-xl mx-auto text-center">
            <Bookmark className="w-9 h-9 text-[#475569]/40 mx-auto mb-2.5" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#0F2744] leading-tight mb-1">
              Belum ada produk tersimpan
            </h2>
            <p className="text-sm text-[#475569] max-w-[38ch] mx-auto mb-4 leading-snug">
              Simpan produk atau UMKM dari etalase CISAGA HUB untuk menghubungi pemilik usaha
              atau mengajukan kerja sama secara kolektif.
            </p>
            <button
              type="button"
              onClick={onBackToCatalog}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2744] hover:bg-[#0B1E36] rounded-lg transition-colors cursor-pointer"
            >
              Jelajahi Katalog UMKM
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
              <div className="px-4 sm:px-5 py-3 flex items-center justify-between gap-2 bg-[#F8FAFC] rounded-t-xl">
                <span className="text-xs font-semibold text-[#0F2744]">
                  UMKM &amp; Produk Dipilih
                </span>
                <span className="font-mono tabular-nums text-xs font-semibold text-[#C2410C]">
                  {items.length} item tersimpan
                </span>
              </div>

              {items.map((item) => (
                <div
                  key={`${item.listingId}-${item.variantId}`}
                  className="p-3.5 sm:p-4 flex gap-3.5 items-start"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#F1F5F9] shrink-0">
                    <ProductImage
                      src={item.image}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm sm:text-base font-semibold text-[#0F2744] leading-snug">
                          {item.productName}
                        </p>
                        <p className="text-xs text-[#475569] mt-0.5">
                          {item.businessName} · {item.village}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.listingId, item.variantId)}
                        aria-label={`Hapus ${item.productName} dari daftar`}
                        className="text-[#475569] hover:text-[#B91C1C] p-1.5 rounded-lg hover:bg-[#F8FAFC] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                      <span className="font-mono tabular-nums text-sm font-semibold text-[#0F2744]">
                        {formatUmkmPriceDisplay(item.estimatedPrice)}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenUmkmById(item.listingId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F2744] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-md cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Halaman UMKM</span>
                        </button>
                        <a
                          href={buildWhatsAppUrl(
                            item.whatsapp,
                            buildUmkmAutoChatMessage(
                              {
                                businessName: item.businessName,
                                productName: item.productName,
                                village: item.village,
                                unitLabel: item.variantLabel,
                                whatsappAutoMessage: item.whatsappAutoMessage,
                              },
                              item.variantLabel
                            )
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-md"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Chat WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleInquirySubmit}
              noValidate
              className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-2.5"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F2744] leading-tight">
                  Ajukan Kemitraan / Tanya Kolektif
                </h2>
                <p className="text-xs text-[#475569] mt-0.5 leading-snug">
                  Kirim permintaan informasi produk terpilih ke tim koordinator CISAGA HUB.
                </p>
              </div>

              <div>
                <label
                  htmlFor="inquiry-name"
                  className="block text-xs font-medium text-[#0F2744] mb-1"
                >
                  Nama Lengkap
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  value={form.requesterName}
                  onChange={(e) => {
                    setForm({ ...form, requesterName: e.target.value });
                    if (errors.requesterName) setErrors({ ...errors, requesterName: undefined });
                  }}
                  placeholder="Nama Anda atau perwakilan instansi"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0F2744]"
                />
                {errors.requesterName && (
                  <p className="text-xs text-[#B91C1C] mt-1">{errors.requesterName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-wa"
                  className="block text-xs font-medium text-[#0F2744] mb-1"
                >
                  Nomor WhatsApp
                </label>
                <input
                  id="inquiry-wa"
                  type="tel"
                  value={form.whatsapp}
                  onChange={(e) => {
                    setForm({ ...form, whatsapp: e.target.value });
                    if (errors.whatsapp) setErrors({ ...errors, whatsapp: undefined });
                  }}
                  placeholder="081234567890"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0F2744]"
                />
                {errors.whatsapp && (
                  <p className="text-xs text-[#B91C1C] mt-1">{errors.whatsapp}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-org"
                  className="block text-xs font-medium text-[#0F2744] mb-1"
                >
                  Instansi / Toko / Domisili
                </label>
                <input
                  id="inquiry-org"
                  type="text"
                  value={form.organizationOrAddress}
                  onChange={(e) => {
                    setForm({ ...form, organizationOrAddress: e.target.value });
                    if (errors.organizationOrAddress) {
                      setErrors({ ...errors, organizationOrAddress: undefined });
                    }
                  }}
                  placeholder="Contoh: Toko Oleh-Oleh Ciamis / Umum"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0F2744]"
                />
                {errors.organizationOrAddress && (
                  <p className="text-xs text-[#B91C1C] mt-1">{errors.organizationOrAddress}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-purpose"
                  className="block text-xs font-medium text-[#0F2744] mb-1"
                >
                  Tujuan Kontak
                </label>
                <select
                  id="inquiry-purpose"
                  value={form.inquiryPurpose}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      inquiryPurpose: e.target.value as PromoInquiryFormData['inquiryPurpose'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0F2744]"
                >
                  <option value="Kemitraan Reseller / Toko">Kemitraan Reseller / Toko</option>
                  <option value="Pemesanan Kolektif / Oleh-Oleh">
                    Pemesanan Kolektif / Oleh-Oleh
                  </option>
                  <option value="Informasi Bazar & Pameran">Informasi Bazar &amp; Pameran</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
              >
                Kirim Permintaan Informasi
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
