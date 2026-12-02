import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import {
  buildHeriadiConsultationMessage,
  buildHeriadiPackageOrderMessage,
  getHeriadiWhatsAppHref,
  HERIADI_CREATIVE_IDENTITY,
  HERIADI_ORDER_STEPS,
  HERIADI_ORDER_TERMS,
  HERIADI_SERVICE_TYPES,
  HERIADI_WEBSITE_PACKAGES,
  type WebsitePackagePlan,
} from '../data/heriadiCreativeData';
import { formatRupiah } from '../utils/umkmLogic';
import { ScrollRevealHeading } from './ScrollRevealHeading';

interface HeriadiCreativeSectionProps {
  onPrefillContact: (subject: string, message: string) => void;
}

export function HeriadiCreativeSection({ onPrefillContact }: HeriadiCreativeSectionProps) {
  const consultationMessage = buildHeriadiConsultationMessage();
  const consultationWaHref = getHeriadiWhatsAppHref(consultationMessage);

  const renderWhatsAppOrContactAction = ({
    label,
    waHref,
    fallbackSubject,
    fallbackMessage,
    className,
    testId,
  }: {
    label: string;
    waHref: string | null;
    fallbackSubject: string;
    fallbackMessage: string;
    className: string;
    testId: string;
  }) => {
    if (waHref) {
      return (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={testId}
          className={className}
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </a>
      );
    }

    return (
      <button
        type="button"
        data-testid={testId}
        onClick={() => onPrefillContact(fallbackSubject, fallbackMessage)}
        className={className}
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <section
      id="layanan-website"
      data-testid="heriadi-creative-section"
      className="scroll-mt-14 py-5 sm:py-6 bg-white border-t border-[#E2E8F0]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6 sm:space-y-7">
        {/* Bagian Layanan & Ajakan Promosi Heriadi Digital Creative */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start pb-5 border-b border-[#E2E8F0]">
          <div className="lg:col-span-6 space-y-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#475569] mb-1">
                <span className="text-[#111827] font-bold">
                  {HERIADI_CREATIVE_IDENTITY.brandName}
                </span>{' '}
                <span aria-hidden="true" className="text-[#94A3B8]">
                  ·
                </span>{' '}
                <span className="italic">&ldquo;{HERIADI_CREATIVE_IDENTITY.tagline}&rdquo;</span>
              </p>
              <ScrollRevealHeading
                as="h2"
                text={HERIADI_CREATIVE_IDENTITY.sectionTitle}
                className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight leading-tight"
                style={{ textWrap: 'balance' }}
              />
            </div>

            <div className="space-y-2 text-sm text-[#475569] leading-snug max-w-[60ch]">
              <p className="font-medium text-[#111827]">
                {HERIADI_CREATIVE_IDENTITY.sectionIntro}
              </p>
              <p>{HERIADI_CREATIVE_IDENTITY.sectionDescription}</p>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#C2410C]">
                Ajakan Go Digital untuk Pelaku UMKM &amp; Pengunjung
              </p>
              <p className="text-xs sm:text-sm text-[#475569] leading-snug">
                {HERIADI_CREATIVE_IDENTITY.promoInvitation}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              {renderWhatsAppOrContactAction({
                label: 'KONSULTASI SEKARANG',
                waHref: consultationWaHref,
                fallbackSubject: 'Konsultasi Pembuatan Website — Heriadi Digital Creative',
                fallbackMessage: consultationMessage,
                testId: 'heriadi-consult-cta',
                className:
                  'inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#111827] hover:bg-[#0F2744] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111827]',
              })}
              <a
                href="#paket-website"
                className="inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-[#111827] hover:text-[#C2410C] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Lihat 4 Paket Harga</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* 7 Jenis Layanan Website */}
          <div className="lg:col-span-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E2E8F0]">
              <h3 className="font-display text-base sm:text-lg font-bold text-[#111827]">
                Jenis Layanan Pembuatan Website
              </h3>
              <span className="font-mono tabular-nums text-xs font-medium text-[#64748B]">
                01–07
              </span>
            </div>

            <ul className="divide-y divide-[#E2E8F0]">
              {HERIADI_SERVICE_TYPES.map((serviceName, index) => (
                <li
                  key={serviceName}
                  className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#64748B] shrink-0">
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    <span className="text-sm font-medium text-[#111827] leading-snug">{serviceName}</span>
                  </div>
                  <Check className="w-4 h-4 text-[#0F2744] shrink-0" aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4 Paket Harga Pembuatan Website */}
        <div id="paket-website" className="scroll-mt-16 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
            <div className="max-w-[64ch]">
              <p className="text-xs font-semibold tracking-wide text-[#C2410C] mb-1">
                Heriadi Digital Creative · Daftar Paket Resmi
              </p>
              <ScrollRevealHeading
                as="h3"
                text={HERIADI_CREATIVE_IDENTITY.packagesTitle}
                className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight leading-tight"
                style={{ textWrap: 'balance' }}
              />
              <p className="text-sm text-[#475569] mt-1 leading-snug">
                {HERIADI_CREATIVE_IDENTITY.packagesSubtitle}
              </p>
            </div>
            <p className="text-xs font-medium text-[#475569] shrink-0">
              Promo Khusus UMKM Terdaftar di Cisaga Hub
            </p>
          </div>

          <div
            data-testid="website-pricing-grid"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
          >
            {HERIADI_WEBSITE_PACKAGES.map((pkg: WebsitePackagePlan) => {
              const orderMessage = buildHeriadiPackageOrderMessage(pkg);
              const packageWaHref = getHeriadiWhatsAppHref(orderMessage);
              const isHighlighted = pkg.isPopular;

              return (
                <article
                  key={pkg.id}
                  data-testid={`pricing-card-${pkg.id}`}
                  className={`rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 ${
                    isHighlighted
                      ? 'bg-[#0F172A] text-white border border-[#0F172A] shadow-lg'
                      : 'bg-white text-[#111827] border border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex-1 flex flex-col">
                    {isHighlighted && (
                      <div
                        data-testid="popular-package-label"
                        className="bg-[#EA580C] text-white px-5 sm:px-6 py-2 text-[11px] font-bold tracking-wider uppercase whitespace-nowrap"
                      >
                        PALING POPULER
                      </div>
                    )}

                    <div className="p-4 sm:p-5 flex-1 flex flex-col">
                      {/* Card Header */}
                      <div
                        className={`pb-2.5 border-b ${
                          isHighlighted ? 'border-white/15' : 'border-[#E2E8F0]'
                        }`}
                      >
                        <span
                          className={`font-mono text-xs font-semibold tracking-wide whitespace-nowrap ${
                            isHighlighted ? 'text-[#FDBA74]' : 'text-[#475569]'
                          }`}
                        >
                          {pkg.code}
                        </span>
                      </div>

                      {/* Package Name & Description */}
                      <div className="pt-3">
                        <h4
                          className={`font-display text-lg font-bold tracking-tight leading-tight ${
                            isHighlighted ? 'text-white' : 'text-[#111827]'
                          }`}
                        >
                          Paket {pkg.name}
                        </h4>
                        <p
                          className={`text-xs leading-snug mt-1 ${
                            isHighlighted ? 'text-white/80' : 'text-[#475569]'
                          }`}
                        >
                          {pkg.description}
                        </p>
                      </div>

                      {/* Pricing Display */}
                      <div
                        className={`mt-3 pt-3 border-t ${
                          isHighlighted ? 'border-white/15' : 'border-[#E2E8F0]'
                        }`}
                      >
                        <p
                          className={`font-mono tabular-nums text-sm line-through ${
                            isHighlighted ? 'text-white/55' : 'text-[#64748B]'
                          }`}
                        >
                          {formatRupiah(pkg.normalPrice)}
                        </p>
                        <p
                          className={`font-mono tabular-nums text-2xl sm:text-3xl font-bold tracking-tight leading-none mt-0.5 ${
                            isHighlighted ? 'text-white' : 'text-[#111827]'
                          }`}
                        >
                          {formatRupiah(pkg.promoPrice)}
                        </p>
                        <p
                          className={`text-xs font-medium mt-1 ${
                            isHighlighted ? 'text-[#FDBA74]' : 'text-[#C2410C]'
                          }`}
                        >
                          {pkg.promoLabel}
                        </p>
                      </div>

                      {/* Features List */}
                      <ul
                        className={`mt-3.5 pt-3 border-t space-y-2 flex-1 ${
                          isHighlighted ? 'border-white/15' : 'border-[#E2E8F0]'
                        }`}
                      >
                        {pkg.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2 text-xs sm:text-sm leading-snug">
                            <Check
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                isHighlighted ? 'text-[#FDBA74]' : 'text-[#047857]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className={isHighlighted ? 'text-white/90' : 'text-[#334155]'}>
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Card Footer Action */}
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1">
                    {renderWhatsAppOrContactAction({
                      label: 'PESAN SEKARANG',
                      waHref: packageWaHref,
                      fallbackSubject: `Pemesanan Website — Paket ${pkg.name} (${formatRupiah(pkg.promoPrice)})`,
                      fallbackMessage: orderMessage,
                      testId: `order-package-${pkg.id}`,
                      className: isHighlighted
                        ? 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EA580C]'
                        : 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#111827] hover:bg-[#0F2744] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111827]',
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Alur Pemesanan (Timeline 7 Langkah) + Ketentuan Pemesanan */}
        <div
          id="cara-memesan"
          data-testid="order-flow-section"
          className="scroll-mt-16 pt-5 border-t border-[#E2E8F0] grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start"
        >
          <div className="lg:col-span-7 space-y-3.5">
            <div className="max-w-[60ch]">
              <p className="text-xs font-semibold tracking-wide text-[#C2410C] mb-1">
                Alur Pemesanan · 7 Tahap Mudah
              </p>
              <ScrollRevealHeading
                as="h3"
                text={HERIADI_CREATIVE_IDENTITY.orderFlowTitle}
                className="font-display text-xl sm:text-2xl font-bold text-[#111827] tracking-tight leading-tight"
              />
            </div>

            <ol className="relative pl-8 space-y-2.5">
              <span
                aria-hidden="true"
                className="absolute left-[13px] top-3 bottom-3 w-px bg-[#CBD5E1]"
              />
              {HERIADI_ORDER_STEPS.map((step) => (
                <li key={step.stepNumber} className="relative flex items-center gap-3 min-h-[1.75rem]">
                  <span
                    className="absolute -left-8 w-7 h-7 rounded-lg bg-[#111827] text-white font-mono tabular-nums text-xs font-semibold inline-flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    {step.stepNumber}
                  </span>
                  <p className="text-sm font-medium text-[#111827] leading-snug">{step.title}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Ketentuan Pemesanan */}
          <div
            data-testid="order-terms-section"
            className="lg:col-span-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-3"
          >
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#475569] mb-1">
                Transparansi Layanan · Heriadi Digital Creative
              </p>
              <h4 className="font-display text-lg font-bold text-[#111827] leading-tight">
                Ketentuan Pemesanan
              </h4>
            </div>

            <ul className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
              {HERIADI_ORDER_TERMS.map((term) => (
                <li
                  key={term}
                  className="py-2 flex items-start gap-2.5 text-xs sm:text-sm text-[#475569]"
                >
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs font-bold text-[#C2410C] mt-0.5 shrink-0"
                  >
                    ·
                  </span>
                  <span className="leading-snug">{term}</span>
                </li>
              ))}
            </ul>

            <div className="pt-1">
              {renderWhatsAppOrContactAction({
                label: 'KONSULTASI SEKARANG',
                waHref: consultationWaHref,
                fallbackSubject: 'Konsultasi Pembuatan Website — Heriadi Digital Creative',
                fallbackMessage: consultationMessage,
                testId: 'heriadi-terms-consult-cta',
                className:
                  'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#111827] hover:bg-[#0F2744] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111827]',
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
