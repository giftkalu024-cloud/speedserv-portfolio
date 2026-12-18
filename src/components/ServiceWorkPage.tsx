import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Link2,
  Maximize2,
  MousePointerClick,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  getSafeHref,
  getSafeImageSrc,
  getYouTubeEmbedUrl,
  type ServiceWithWork,
  type WorkProjectSlot,
} from '../data/siteContent';

import serviceWebsiteDesignImg from '../assets/images/service_website_design_fast.webp';
import serviceSalesFunnelImg from '../assets/images/service_sales_funnel_fast.webp';
import serviceGoogleProfileImg from '../assets/images/service_google_profile_fast.webp';
import serviceEcommerceStoreImg from '../assets/images/service_ecommerce_store_fast.webp';
import serviceDigitalMarketingImg from '../assets/images/service_digital_marketing_fast.webp';

const SERVICE_VISUALS: Record<string, { src: string; alt: string }> = {
  'website-design': {
    src: serviceWebsiteDesignImg,
    alt: 'Laptop and smartphone side by side displaying a clean modern business website homepage',
  },
  'sales-funnel': {
    src: serviceSalesFunnelImg,
    alt: 'Focused single-offer booking and lead capture sales page displayed on a laptop',
  },
  'google-business-profile': {
    src: serviceGoogleProfileImg,
    alt: 'Customer holding a phone outdoors looking at a local business map pin, five-star reviews, and call button',
  },
  ecommerce: {
    src: serviceEcommerceStoreImg,
    alt: 'Tablet and smartphone displaying an online store product catalog and secure checkout next to packed orders',
  },
  'digital-marketing': {
    src: serviceDigitalMarketingImg,
    alt: 'Bright workstation displaying social campaign visuals and growing customer inquiry charts',
  },
};

interface ServiceWorkPageProps {
  service: ServiceWithWork;
  allServices: ServiceWithWork[];
  onSelectOtherService: (serviceId: string) => void;
  onBackToServices: () => void;
  onInquireService: (serviceValue: string) => void;
}

function formatClickHereLabel(label: string | undefined): string {
  const trimmed = (label ?? '').trim();
  if (!trimmed) return 'Click here to see project';
  if (/^click here\b/i.test(trimmed)) return trimmed;
  const cleaned = trimmed.replace(/^(visit|view|watch|open|see|check out)\s+/i, '').trim();
  if (!cleaned) return 'Click here to see project';
  return `Click here to see ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
}

export function ServiceWorkPage({
  service,
  allServices,
  onSelectOtherService,
  onBackToServices,
  onInquireService,
}: ServiceWorkPageProps) {
  const [previewSlot, setPreviewSlot] = useState<WorkProjectSlot | null>(null);
  const visual = SERVICE_VISUALS[service.id];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setPreviewSlot(null);
  }, [service.id]);

  useEffect(() => {
    if (!previewSlot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewSlot(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewSlot]);

  return (
    <div className="flex-1 bg-[#F7F6F2]">
      {/* Top breadcrumb + quick service switcher */}
      <div className="bg-[#EFF4E5] border-b border-[#D8E2C7]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-6 pb-8 sm:pt-8 sm:pb-12">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#D8E2C7]">
            <button
              type="button"
              onClick={onBackToServices}
              className="btn-3d-surface inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-[#FAFBF8] text-xs sm:text-sm font-semibold text-[#171815] min-h-[42px]"
            >
              <ArrowLeft className="w-4 h-4 text-[#3B5E0B]" aria-hidden="true" />
              <span>Back to all services</span>
            </button>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full py-1">
              {allServices.map((item) => {
                const active = item.id === service.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectOtherService(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] border ${
                      active
                        ? 'bg-[#171815] text-[#A3E635] border-[#171815]'
                        : 'bg-white text-[#171815] border-[#DCD9CF] hover:bg-[#ECEAE3]'
                    }`}
                  >
                    {item.number} · {item.shortTabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dedicated Service Overview Hero */}
          <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center">
            <motion.div
              key={service.id}
              initial={{ y: 8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <p className="text-xs sm:text-sm font-semibold text-[#3B5E0B] tabular-nums">
                Service {service.number} of 0{allServices.length} · Actual Work &amp; Details
              </p>
              <h1 className="mt-2 font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#171815] text-balance leading-[1.12]">
                {service.title}
              </h1>
              <p className="mt-3.5 text-[15px] sm:text-lg text-[#171815] leading-relaxed">
                {service.plainSummary}
              </p>
              <p className="mt-2.5 text-sm sm:text-base text-[#4D5048] leading-relaxed">
                {service.howItHelps}
              </p>

              <div className="mt-6 pb-1 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onInquireService(service.selectValue)}
                  className="btn-3d-lime btn-3d-float w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] rounded-xl sm:rounded-lg whitespace-nowrap min-h-[48px]"
                >
                  <span
                    aria-hidden="true"
                    className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                  />
                  <span className="relative z-10">
                    Inquire about {service.shortTabLabel.toLowerCase()}
                  </span>
                  <ArrowUpRight className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </motion.div>

            {visual && (
              <div className="lg:col-span-5">
                <div className="aspect-[16/10] rounded-2xl overflow-hidden border-2 border-[#171815] bg-[#ECEAE3] shadow-[6px_6px_0px_0px_#A3E635]">
                  <img
                    src={visual.src}
                    alt={visual.alt}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover animate-kenburns"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Work Showcase Section */}
      <section aria-labelledby="actual-work-heading" className="py-10 sm:py-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DCD9CF]">
            <div>
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.05em] text-[#3B5E0B]">
                Portfolio Work · {service.shortTabLabel}
              </p>
              <h2
                id="actual-work-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#171815]"
              >
                Actual work done for {service.shortTabLabel.toLowerCase()}
              </h2>
              <p className="mt-2 text-sm text-[#4D5048] inline-flex items-start sm:items-center gap-2">
                <MousePointerClick className="w-4 h-4 text-[#3B5E0B] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <span>
                  Use <strong className="text-[#171815]">Click here to see...</strong> on any card
                  below to open the live project or inspect the full preview.
                </span>
              </p>
            </div>
            <span className="inline-flex items-center self-start sm:self-auto gap-1.5 text-xs sm:text-sm font-semibold text-[#171815] bg-[#EFF4E5] border border-[#D8E2C7] px-3.5 py-1.5 rounded-lg tabular-nums shrink-0">
              <CheckCircle2 className="w-4 h-4 text-[#3B5E0B]" aria-hidden="true" />
              <span>
                {service.workSlots.length}{' '}
                {service.workSlots.length === 1 ? 'featured project' : 'featured projects'}
              </span>
            </span>
          </div>

          <div className="mt-7 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {service.workSlots.map((slot, index) => {
              const safeProjectUrl = getSafeHref(slot.projectUrl, '');
              const safeImage = getSafeImageSrc(slot.imageUrl);
              const hasLiveLink =
                safeProjectUrl.startsWith('http') || safeProjectUrl.startsWith('/');

              return (
                <motion.article
                  key={slot.id}
                  initial={{ y: 8 }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.18,
                    delay: index * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -3 }}
                  className="flex flex-col justify-between rounded-2xl border border-[#DCD9CF] bg-white overflow-hidden shadow-xs"
                >
                  <div>
                    <div className="aspect-[16/10] bg-[#ECEAE3] border-b border-[#DCD9CF] relative flex items-center justify-center p-3 sm:p-4 overflow-hidden">
                      {safeImage ? (
                        hasLiveLink ? (
                          <a
                            href={safeProjectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${slot.projectLinkLabel} — ${slot.clientPlaceholder}`}
                            className="block w-full h-full rounded-xl overflow-hidden group"
                          >
                            <img
                              src={safeImage}
                              alt={`${slot.slotTitle} for ${service.title}`}
                              loading="eager"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </a>
                        ) : (
                          <img
                            src={safeImage}
                            alt={`${slot.slotTitle} for ${service.title}`}
                            loading="eager"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover rounded-xl"
                          />
                        )
                      ) : slot.videoUrl ? (
                        <video
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover rounded-xl bg-[#171815]"
                        >
                          <source src={getSafeHref(slot.videoUrl, '')} />
                          Your browser does not support video playback.
                        </video>
                      ) : (
                        <div className="w-full h-full rounded-xl border border-dashed border-[#B6B2A4] bg-[#F7F6F2] flex flex-col items-center justify-center p-5 text-center">
                          <ImageIcon className="w-8 h-8 text-[#3B5E0B] mb-2" aria-hidden="true" />
                          <p className="text-sm font-semibold text-[#171815]">
                            {slot.imagePlaceholderLabel}
                          </p>
                          <p className="mt-1 text-xs text-[#4D5048] max-w-[32ch]">
                            {slot.imageInstructions}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="p-5 sm:p-6">
                      <p className="text-xs font-semibold text-[#3B5E0B]">{slot.slotTitle}</p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[#171815]">
                        {slot.clientPlaceholder}
                      </h3>
                      <p className="mt-2.5 text-sm sm:text-base text-[#4D5048] leading-relaxed">
                        {slot.descriptionPlaceholder}
                      </p>

                      <div className="mt-4 rounded-xl border border-[#DCD9CF] bg-[#F7F6F2] px-4 py-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#6C7066]">
                          <Link2 className="w-3.5 h-3.5 text-[#3B5E0B]" aria-hidden="true" />
                          <span>See this project</span>
                        </div>
                        {hasLiveLink ? (
                          <a
                            href={safeProjectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#171815] hover:text-[#3B5E0B] underline underline-offset-4 decoration-[#A3E635] decoration-2 break-all transition-colors min-h-[36px]"
                          >
                            <span>{formatClickHereLabel(slot.projectLinkLabel)}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPreviewSlot(slot)}
                            className="mt-1.5 inline-flex items-center gap-1.5 text-left text-sm font-semibold text-[#171815] hover:text-[#3B5E0B] underline underline-offset-4 decoration-[#A3E635] decoration-2 transition-colors min-h-[36px]"
                          >
                            <span>Click here to see full project</span>
                            <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-[#ECEAE3]">
                        <p className="text-xs font-semibold text-[#171815]">Outcome</p>
                        <p className="mt-1 text-sm text-[#4D5048] leading-relaxed">
                          {slot.outcomePlaceholder}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
                    {hasLiveLink ? (
                      <>
                        <a
                          href={safeProjectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-3d-lime btn-3d-float flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] rounded-xl sm:rounded-lg min-h-[46px] text-center"
                        >
                          <span
                            aria-hidden="true"
                            className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                          />
                          <span className="relative z-10">
                            {formatClickHereLabel(slot.projectLinkLabel)}
                          </span>
                          <ExternalLink className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
                        </a>

                        <button
                          type="button"
                          onClick={() => setPreviewSlot(slot)}
                          className="btn-3d-surface inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl sm:rounded-lg bg-[#F7F6F2] hover:bg-[#ECEAE3] min-h-[46px] text-xs sm:text-sm font-semibold text-[#171815] whitespace-nowrap"
                        >
                          <Maximize2 className="w-4 h-4 shrink-0 text-[#3B5E0B]" aria-hidden="true" />
                          <span>Preview card</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPreviewSlot(slot)}
                        className="btn-3d-lime btn-3d-float w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] rounded-xl sm:rounded-lg min-h-[46px] whitespace-nowrap"
                      >
                        <span
                          aria-hidden="true"
                          className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                        />
                        <Eye className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="relative z-10">Click here to see project</span>
                      </button>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA banner */}
      <section className="py-10 sm:py-14 bg-[#1E2715] text-[#F7F6F2] border-t-2 border-[#3B5E0B]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="border-l-4 border-[#A3E635] pl-4 sm:pl-5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#A3E635]">
              Ready for your business?
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-3xl font-bold text-white text-balance">
              Want {service.shortTabLabel.toLowerCase()} built to bring in inquiries like this?
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onInquireService(service.selectValue)}
              className="btn-3d-lime btn-3d-float inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] rounded-xl sm:rounded-lg whitespace-nowrap min-h-[48px]"
            >
              <span
                aria-hidden="true"
                className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/50 to-transparent"
              />
              <span className="relative z-10">
                Start {service.shortTabLabel.toLowerCase()} project
              </span>
              <ArrowUpRight className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onBackToServices}
              className="btn-3d-surface inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#171815] bg-white hover:bg-[#ECEAE3] rounded-xl sm:rounded-lg whitespace-nowrap min-h-[48px]"
            >
              <ArrowLeft className="w-4 h-4 text-[#3B5E0B]" aria-hidden="true" />
              <span>All services</span>
            </button>
          </div>
        </div>
      </section>

      {/* Lightbox / Modal Preview */}
      <AnimatePresence>
        {previewSlot && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-work-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#171815]/65 backdrop-blur-xs"
            onClick={() => setPreviewSlot(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCD9CF] p-5 sm:p-8 shadow-xl max-h-[90dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                aria-hidden="true"
                className="sm:hidden w-10 h-1 rounded-full bg-[#DCD9CF] mx-auto mb-4"
              />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#3B5E0B]">{previewSlot.slotTitle}</p>
                  <h3
                    id="service-work-modal-title"
                    className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#171815]"
                  >
                    {previewSlot.clientPlaceholder}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewSlot(null)}
                  aria-label="Close project preview"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#DCD9CF] text-[#171815] hover:bg-[#ECEAE3] transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 aspect-[16/9] rounded-xl border border-dashed border-[#B6B2A4] bg-[#F7F6F2] flex flex-col items-center justify-center p-4 sm:p-6 text-center overflow-hidden">
                {getYouTubeEmbedUrl(previewSlot.projectUrl) ? (
                  <iframe
                    src={getYouTubeEmbedUrl(previewSlot.projectUrl) ?? undefined}
                    title={previewSlot.slotTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full rounded-lg border-0"
                  />
                ) : getSafeImageSrc(previewSlot.imageUrl) ? (
                  <img
                    src={getSafeImageSrc(previewSlot.imageUrl)}
                    alt={previewSlot.slotTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : previewSlot.videoUrl ? (
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full rounded-lg bg-[#171815]"
                  >
                    <source src={getSafeHref(previewSlot.videoUrl, '')} />
                  </video>
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-[#3B5E0B] mb-2" aria-hidden="true" />
                    <p className="text-sm font-semibold text-[#171815]">
                      {previewSlot.imagePlaceholderLabel}
                    </p>
                    <p className="mt-1 text-xs text-[#4D5048] max-w-sm">
                      {previewSlot.imageInstructions}
                    </p>
                  </>
                )}
              </div>

              <div className="mt-5 space-y-4 text-sm text-[#4D5048]">
                <p className="leading-relaxed">{previewSlot.descriptionPlaceholder}</p>

                <div className="rounded-lg border border-[#DCD9CF] bg-[#F7F6F2] p-4">
                  <p className="text-xs font-semibold text-[#6C7066]">
                    Paired Project / YouTube / Live Website Link
                  </p>
                  {getSafeHref(previewSlot.projectUrl, '') ? (
                    <a
                      href={getSafeHref(previewSlot.projectUrl, '#contact')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-3d-lime mt-2.5 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] hover:bg-[#93D826] text-xs sm:text-sm font-semibold text-[#171815]"
                    >
                      <span
                        aria-hidden="true"
                        className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                      />
                      <span className="relative z-10">
                        {formatClickHereLabel(previewSlot.projectLinkLabel)}
                      </span>
                      <ExternalLink className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="mt-1 font-medium text-[#171815]">
                      {previewSlot.projectLinkPlaceholder}
                    </p>
                  )}
                </div>

                <p className="leading-relaxed font-medium text-[#171815]">
                  {previewSlot.outcomePlaceholder}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
