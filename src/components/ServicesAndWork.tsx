import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  ChevronRight,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Link2,
  MapPin,
  Maximize2,
  Megaphone,
  MousePointerClick,
  ShoppingBag,
  Target,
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

const SERVICE_VISUAL_ENTRIES = Object.entries(SERVICE_VISUALS);

const SERVICE_BUTTON_META: Record<
  string,
  { hook: string; Icon: typeof Globe }
> = {
  'website-design': {
    hook: 'Turn visitors into callers',
    Icon: Globe,
  },
  'sales-funnel': {
    hook: 'Convert clicks into leads',
    Icon: Target,
  },
  'google-business-profile': {
    hook: 'Get found & called locally',
    Icon: MapPin,
  },
  ecommerce: {
    hook: 'Make phone buying easy',
    Icon: ShoppingBag,
  },
  'digital-marketing': {
    hook: 'Bring ready buyers to you',
    Icon: Megaphone,
  },
};

interface ServicesAndWorkProps {
  services: ServiceWithWork[];
  onSelectService: (serviceValue: string) => void;
}

export function ServicesAndWork({ services, onSelectService }: ServicesAndWorkProps) {
  const [activeServiceId, setActiveServiceId] = useState<string>(services[0]?.id ?? '');
  const [previewSlot, setPreviewSlot] = useState<WorkProjectSlot | null>(null);
  const workShowcaseRef = useRef<HTMLDivElement | null>(null);

  const activeService =
    services.find((service) => service.id === activeServiceId) ?? services[0];

  const handleSelectServiceCard = (serviceId: string) => {
    setActiveServiceId(serviceId);
    window.requestAnimationFrame(() => {
      workShowcaseRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  // Preload secondary service visuals after initial paint/idle so first load stays fast while tab switches stay instant
  useEffect(() => {
    const startPreload = () => {
      const urls = new Set<string>(SERVICE_VISUAL_ENTRIES.map(([, visual]) => visual.src));
      for (const service of services) {
        for (const slot of service.workSlots) {
          const safe = getSafeImageSrc(slot.imageUrl);
          if (safe) urls.add(safe);
        }
      }

      urls.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(startPreload, { timeout: 1200 });
      return () => win.cancelIdleCallback?.(idleId);
    }

    const timer = window.setTimeout(startPreload, 350);
    return () => window.clearTimeout(timer);
  }, [services]);

  useEffect(() => {
    if (!previewSlot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewSlot(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewSlot]);

  if (!activeService) return null;

  return (
    <section
      id="services-work"
      aria-labelledby="services-work-heading"
      className="py-10 sm:py-16 bg-[#EFF4E5] border-y border-[#D8E2C7]"
    >
      <span id="services" className="sr-only" aria-hidden="true" />
      <span id="work" className="sr-only" aria-hidden="true" />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#3B5E0B]">How I Help Your Business</p>
            <h2
              id="services-work-heading"
              className="mt-1.5 font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#171815] text-balance"
            >
              Pick what you need—and see the work behind it
            </h2>
          </div>
          <p className="text-sm text-[#4D5048] max-w-md leading-relaxed">
            Tap any of the five services below to see how it helps your business win customers,
            along with project pictures and direct links you can inspect.
          </p>
        </div>

        {/* Direct action-driving prompt + tactile 3D service selector cards */}
        <div className="mt-5 sm:mt-7 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm sm:text-base font-semibold text-[#171815] inline-flex items-center gap-2">
            <MousePointerClick className="w-4 h-4 text-[#3B5E0B] shrink-0" aria-hidden="true" />
            <span>
              Select a service to see how it grows your sales &amp; inspect live work:
            </span>
          </p>
          <span className="text-xs font-semibold text-[#3B5E0B] tabular-nums">
            {activeService.number} / 0{services.length} selected
          </span>
        </div>

        <div
          role="tablist"
          aria-label="SpeedServ services and work samples"
          className="mt-3 sm:mt-4 grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3"
        >
          {services.map((service, index) => {
            const isSelected = service.id === activeService.id;
            const meta = SERVICE_BUTTON_META[service.id] ?? {
              hook: 'See project work',
              Icon: Globe,
            };
            const ServiceIcon = meta.Icon;
            const isLastOddMobile =
              index === services.length - 1 && services.length % 2 === 1;

            return (
              <button
                key={service.id}
                role="tab"
                type="button"
                id={`tab-${service.id}`}
                aria-selected={isSelected}
                aria-controls={`panel-${service.id}`}
                onClick={() => handleSelectServiceCard(service.id)}
                className={`group relative overflow-hidden text-left rounded-xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 min-h-[124px] sm:min-h-[136px] cursor-pointer ${
                  isLastOddMobile ? 'col-span-2 lg:col-span-1' : ''
                } ${
                  isSelected
                    ? 'btn-3d-selected bg-[#171815] text-white'
                    : 'btn-3d-surface bg-white hover:bg-[#FAFBF8] text-[#171815]'
                }`}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                  />
                )}

                <div className="relative z-10 flex items-center justify-between gap-2 w-full">
                  <span
                    className={`w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#A3E635] text-[#171815]'
                        : 'bg-[#EFF4E5] text-[#3B5E0B] group-hover:bg-[#A3E635] group-hover:text-[#171815]'
                    }`}
                  >
                    <ServiceIcon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span
                    className={`tabular-nums text-xs font-bold ${
                      isSelected ? 'text-[#A3E635]' : 'text-[#6C7066]'
                    }`}
                  >
                    {service.number}
                  </span>
                </div>

                <div className="relative z-10 min-w-0">
                  <p className="font-display text-base sm:text-[17px] font-semibold leading-snug">
                    {service.shortTabLabel}
                  </p>
                  <p
                    className={`mt-1 text-xs leading-snug ${
                      isSelected ? 'text-[#D1D0C8]' : 'text-[#4D5048]'
                    }`}
                  >
                    {meta.hook}
                  </p>
                </div>

                <div
                  className={`relative z-10 flex items-center justify-between text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-[#A3E635] text-[#171815]'
                      : 'bg-[#EFF4E5] text-[#171815] group-hover:bg-[#A3E635]'
                  }`}
                >
                  <span>{isSelected ? 'Viewing service' : 'Explore service'}</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                      isSelected ? 'translate-x-0.5' : 'group-hover:translate-x-0.5'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Instant-switch active service panel (images remain pre-mounted in DOM for zero delay) */}
        <div
          role="tabpanel"
          id={`panel-${activeService.id}`}
          aria-labelledby={`tab-${activeService.id}`}
          className="mt-4 sm:mt-5 rounded-2xl border border-[#DCD9CF] bg-white p-4 sm:p-8"
        >
          {/* Service explanation + persistent pre-mounted visual showcase + direct inquiry CTA */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center pb-6 border-b border-[#ECEAE3]">
            <motion.div
              key={activeService.id}
              initial={{ y: 8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <p className="text-xs font-semibold text-[#3B5E0B] tabular-nums">
                Service {activeService.number} of 0{services.length}
              </p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#171815] text-balance">
                {activeService.title}
              </h3>
              <p className="mt-2.5 text-sm sm:text-base text-[#171815] leading-relaxed">
                {activeService.plainSummary}
              </p>
              <p className="mt-1.5 text-sm text-[#4D5048] leading-relaxed">
                {activeService.howItHelps}
              </p>

              <div className="mt-5 pb-1 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <a
                  href="#contact"
                  onClick={() => onSelectService(activeService.selectValue)}
                  className="btn-3d-lime btn-3d-float w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] rounded-xl sm:rounded-lg whitespace-nowrap min-h-[48px]"
                >
                  <span
                    aria-hidden="true"
                    className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                  />
                  <span className="relative z-10">
                    Inquire about {activeService.shortTabLabel.toLowerCase()}
                  </span>
                  <ArrowUpRight className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() =>
                    workShowcaseRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    })
                  }
                  className="btn-3d-surface w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#171815] bg-[#F7F6F2] hover:bg-[#ECEAE3] rounded-xl sm:rounded-lg whitespace-nowrap min-h-[48px]"
                >
                  <span>Jump to works done</span>
                  <ArrowDown className="w-4 h-4 shrink-0 text-[#3B5E0B]" aria-hidden="true" />
                </button>
              </div>
            </motion.div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-[#DCD9CF] bg-[#ECEAE3]">
                {SERVICE_VISUAL_ENTRIES.map(([serviceId, visual], idx) => {
                  const isCurrent = serviceId === activeService.id;
                  return (
                    <img
                      key={serviceId}
                      src={visual.src}
                      alt={visual.alt}
                      aria-hidden={!isCurrent}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      fetchPriority={idx === 0 ? 'high' : 'low'}
                      referrerPolicy="no-referrer"
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
                        isCurrent
                          ? 'opacity-100 z-10 animate-kenburns'
                          : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Paired Picture + Project Link cards (scroll target when any service button is clicked) */}
          <div
            ref={workShowcaseRef}
            className="pt-6 scroll-mt-20 sm:scroll-mt-24"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ECEAE3]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[#3B5E0B]">
                  Works Done · {activeService.shortTabLabel}
                </p>
                <h4 className="mt-0.5 font-display text-lg sm:text-xl font-semibold text-[#171815]">
                  Featured projects &amp; results for {activeService.shortTabLabel.toLowerCase()}
                </h4>
              </div>
              <span className="text-xs font-semibold text-[#171815] bg-[#EFF4E5] border border-[#D8E2C7] px-3 py-1 rounded-md tabular-nums">
                {activeService.workSlots.length} {activeService.workSlots.length === 1 ? 'project' : 'projects'}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {activeService.workSlots.map((slot, index) => {
              const safeProjectUrl = getSafeHref(slot.projectUrl, '');
              const safeImage = getSafeImageSrc(slot.imageUrl);
              const hasLiveLink = safeProjectUrl.startsWith('http') || safeProjectUrl.startsWith('/');

              return (
                <motion.article
                  key={slot.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.16,
                    delay: index * 0.03,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -3 }}
                  className="flex flex-col justify-between rounded-xl border border-[#DCD9CF] bg-[#F7F6F2] overflow-hidden"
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
                              className="block w-full h-full rounded-lg overflow-hidden group"
                            >
                              <img
                                src={safeImage}
                                alt={`${slot.slotTitle} for ${activeService.title}`}
                                loading="eager"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </a>
                          ) : (
                            <img
                              src={safeImage}
                              alt={`${slot.slotTitle} for ${activeService.title}`}
                              loading="eager"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover rounded-lg"
                            />
                          )
                        ) : slot.videoUrl ? (
                          <video
                            controls
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover rounded-lg bg-[#171815]"
                          >
                            <source src={getSafeHref(slot.videoUrl, '')} />
                            Your browser does not support video playback.
                          </video>
                        ) : (
                          <div className="w-full h-full rounded-lg border border-dashed border-[#B6B2A4] bg-white/85 flex flex-col items-center justify-center p-4 text-center">
                            <ImageIcon className="w-7 h-7 text-[#3B5E0B] mb-2" aria-hidden="true" />
                            <p className="text-sm font-semibold text-[#171815]">
                              {slot.imagePlaceholderLabel}
                            </p>
                            <p className="mt-1 text-xs text-[#4D5048] max-w-[30ch]">
                              {slot.imageInstructions}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="p-4 sm:p-5">
                        <p className="text-xs font-medium text-[#3B5E0B]">{slot.slotTitle}</p>

                        <h4 className="mt-1.5 font-display text-lg font-semibold text-[#171815]">
                          {slot.clientPlaceholder}
                        </h4>

                        <p className="mt-2 text-sm text-[#4D5048] leading-relaxed">
                          {slot.descriptionPlaceholder}
                        </p>

                        <div className="mt-4 rounded-lg border border-[#DCD9CF] bg-white px-3.5 sm:px-4 py-3">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#6C7066]">
                            <Link2 className="w-3.5 h-3.5 text-[#3B5E0B]" aria-hidden="true" />
                            <span>Project / Video Link</span>
                          </div>
                          {hasLiveLink ? (
                            <a
                              href={safeProjectUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#171815] hover:text-[#3B5E0B] underline underline-offset-4 decoration-[#A3E635] decoration-2 break-all transition-colors min-h-[36px]"
                            >
                              <span>{slot.projectLinkLabel}</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            </a>
                          ) : (
                            <p className="mt-1 text-xs sm:text-sm font-medium text-[#4D5048] break-words">
                              {slot.projectLinkPlaceholder}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#DCD9CF]">
                          <p className="text-xs font-semibold text-[#171815]">Outcome</p>
                          <p className="mt-1 text-sm text-[#4D5048] leading-relaxed">
                            {slot.outcomePlaceholder}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 sm:px-5 pb-5 sm:pb-6 flex flex-wrap items-center justify-between gap-3">
                      {hasLiveLink ? (
                        <a
                          href={safeProjectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-3d-lime flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] rounded-lg min-h-[44px] whitespace-nowrap"
                        >
                          <span
                            aria-hidden="true"
                            className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                          />
                          <span className="relative z-10">{slot.projectLinkLabel}</span>
                          <ExternalLink className="relative z-10 w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-xs text-[#6C7066]">
                          Update inside Owner Admin
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => setPreviewSlot(slot)}
                        className="btn-3d-surface inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white hover:bg-[#ECEAE3] min-h-[44px] text-xs sm:text-sm font-semibold text-[#171815] whitespace-nowrap"
                      >
                        <Maximize2 className="w-4 h-4 shrink-0 text-[#3B5E0B]" aria-hidden="true" />
                        <span>Preview card</span>
                      </button>
                    </div>
                </motion.article>
              );
            })}
            </div>
          </div>
        </div>
      </div>

      {/* Animated Modal / Mobile Bottom-Sheet preview */}
      <AnimatePresence>
        {previewSlot && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="media-modal-title"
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
                    id="media-modal-title"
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
                      <span className="relative z-10">{previewSlot.projectLinkLabel}</span>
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
    </section>
  );
}
