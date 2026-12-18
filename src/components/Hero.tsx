import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Calendar, Play, User, Video, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  type FounderProfile,
  getSafeHref,
  getSafeImageSrc,
  getYouTubeEmbedUrl,
} from '../data/siteContent';
import { SmartImage, type ImageDimensions } from './SmartImage';

interface HeroProps {
  founder: FounderProfile;
}

const MARQUEE_ITEMS = [
  'Website design and development',
  'Sales pages and sales funnels',
  'Google Business Profile optimization',
  'Ecommerce website building',
  'Digital marketing',
];

const HERO_OUTCOME_PHRASES = [
  'Clear messaging that earns customer trust in seconds',
  'Mobile-ready pages engineered to turn clicks into calls',
  'Direct founder execution from strategy chat to launch',
];

export function Hero({ founder }: HeroProps) {
  const [introModalOpen, setIntroModalOpen] = useState(false);
  const [outcomeIndex, setOutcomeIndex] = useState(0);
  const [headshotOrientation, setHeadshotOrientation] =
    useState<ImageDimensions['orientation']>('portrait');

  useEffect(() => {
    const id = window.setInterval(() => {
      setOutcomeIndex((prev) => (prev + 1) % HERO_OUTCOME_PHRASES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  const safeHeadshot = getSafeImageSrc(founder.headshotUrl);
  const safeBookingHref = getSafeHref(founder.bookingUrl, '');
  const hasBookingUrl = safeBookingHref.startsWith('http') || safeBookingHref.startsWith('/');
  const hasIntroVideo = Boolean(founder.introVideoUrl.trim());
  const introYouTubeEmbed = getYouTubeEmbedUrl(founder.introVideoUrl);

  useEffect(() => {
    if (!introModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIntroModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [introModalOpen]);

  return (
    <section id="top" className="pt-5 sm:pt-12 border-b border-[#DCD9CF] overflow-hidden">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 pb-8 sm:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-stretch">
          {/* Left column: Staggered founder-led editorial statement */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold text-[#3B5E0B] tracking-tight">
              {founder.name} · {founder.role}, {founder.company}
            </p>

            <h1 className="mt-2.5 sm:mt-3 font-display text-[clamp(1.85rem,7vw,3.65rem)] font-semibold leading-[1.08] tracking-tight text-[#171815] text-balance max-w-2xl">
              When customers search for what you sell, make sure yours is the business they{' '}
              <span className="relative inline-block">
                <span className="relative z-10">trust and call</span>
                <span
                  aria-hidden="true"
                  className="animate-underline-pulse absolute left-0 right-0 bottom-0.5 sm:bottom-1 h-2 sm:h-2.5 bg-[#A3E635]/75 -z-0 rounded-xs"
                />
              </span>
              .
            </h1>

            <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-lg leading-relaxed text-[#4D5048] max-w-[58ch]">
              I’m {founder.name}, founder of {founder.company}. I help business owners replace
              outdated pages and confusing marketing with clear websites, sales funnels, ecommerce
              stores, and Google Business Profiles built to bring in real inquiries.
            </p>

            {/* Rotating kinetic outcome ticker line */}
            <div className="mt-3.5 h-6 overflow-hidden flex items-center" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={outcomeIndex}
                  initial={{ y: 14 }}
                  animate={{ y: 0 }}
                  exit={{ y: -14 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="text-xs sm:text-sm font-semibold text-[#3B5E0B] truncate"
                >
                  &rarr; {HERO_OUTCOME_PHRASES[outcomeIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="mt-4 sm:mt-5 pb-1 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3.5 sm:gap-4">
              <a
                href={hasBookingUrl ? safeBookingHref : '#contact'}
                target={hasBookingUrl ? '_blank' : undefined}
                rel={hasBookingUrl ? 'noopener noreferrer' : undefined}
                className="btn-3d-lime btn-3d-float w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 sm:py-3 text-sm sm:text-base font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] rounded-xl sm:rounded-lg whitespace-nowrap min-h-[48px]"
              >
                <span
                  aria-hidden="true"
                  className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                />
                {hasBookingUrl ? (
                  <>
                    <Calendar className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="relative z-10">{founder.bookingButtonLabel}</span>
                  </>
                ) : (
                  <>
                    <span className="relative z-10">Start your project</span>
                    <ArrowRight className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
                  </>
                )}
              </a>

              <a
                href="#services-work"
                className="btn-3d-surface w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl sm:rounded-lg bg-white hover:bg-[#ECEAE3] text-sm sm:text-base font-semibold text-[#171815] whitespace-nowrap"
              >
                <span>See what I build</span>
                <ArrowDown className="w-4 h-4 shrink-0 text-[#3B5E0B]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right column: Founder Identity, Portrait & 30s Intro Video card */}
          <div className="lg:col-span-5">
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="lg:animate-float-gentle h-full rounded-2xl border border-[#DCD9CF] bg-white p-4 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div
                className={`flex flex-row items-center gap-4 sm:gap-5 ${
                  headshotOrientation === 'landscape'
                    ? 'lg:flex-col lg:items-stretch'
                    : 'lg:flex-row lg:items-center'
                }`}
              >
                {/* Adaptive portrait/landscape slot for phone & laptop */}
                <div
                  className={`relative shrink-0 rounded-xl overflow-hidden border border-dashed border-[#B6B2A4] bg-[#ECEAE3] flex items-center justify-center ${
                    headshotOrientation === 'landscape'
                      ? 'w-20 h-20 sm:w-28 sm:h-28 lg:w-full lg:aspect-[16/10]'
                      : 'w-20 h-20 sm:w-28 sm:h-28 lg:w-44 lg:h-52'
                  }`}
                >
                  {safeHeadshot ? (
                    <SmartImage
                      src={safeHeadshot}
                      alt={`${founder.name}, ${founder.role} of ${founder.company}`}
                      variant="portrait"
                      loading="eager"
                      onDimensionsDetected={(dims) => setHeadshotOrientation(dims.orientation)}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center p-2.5 sm:p-3">
                      <User className="w-6 h-6 sm:w-7 sm:h-7 text-[#3B5E0B] mb-1" aria-hidden="true" />
                      <span className="text-[10px] sm:text-xs font-semibold text-[#171815] leading-tight">
                        Your Photo
                      </span>
                      <span className="hidden lg:inline mt-1 text-xs text-[#4D5048] max-w-[20ch]">
                        Upload your photo from Owner Admin
                      </span>
                    </div>
                  )}
                </div>

                {/* Founder identity text */}
                <div className="flex-1 min-w-0">
                  <p className="font-display text-lg sm:text-xl font-semibold text-[#171815] leading-snug">
                    {founder.name}
                  </p>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#4D5048]">
                    {founder.role} · {founder.company}
                  </p>
                  <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#6C7066] leading-relaxed">
                    Direct work with me from first chat to launch day—no middlemen, no tech runaround.
                  </p>
                </div>
              </div>

              {/* Action row: 30s Intro Video + LinkedIn profile */}
              <div className="pt-3 border-t border-[#ECEAE3] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIntroModalOpen(true)}
                  className="btn-3d-surface w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 px-3.5 py-2.5 rounded-xl sm:rounded-lg bg-[#ECEAE3] hover:bg-[#E2DFD5] text-xs sm:text-sm font-semibold text-[#171815] min-h-[44px] whitespace-nowrap"
                >
                  <span className="w-6 h-6 rounded-full bg-[#171815] text-[#A3E635] inline-flex items-center justify-center shrink-0">
                    <Play className="w-3 h-3 ml-0.5" aria-hidden="true" />
                  </span>
                  <span>{hasIntroVideo ? 'Watch 30s intro' : '30s intro video slot'}</span>
                </button>

                <a
                  href={getSafeHref(founder.linkedinUrl, '#contact')}
                  target={founder.linkedinUrl.startsWith('http') ? '_blank' : undefined}
                  rel={founder.linkedinUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center justify-center sm:justify-start min-h-[44px] text-center sm:text-left text-xs sm:text-sm font-semibold text-[#3B5E0B] hover:text-[#171815] underline underline-offset-4 transition-colors min-w-0 max-w-full break-words [overflow-wrap:anywhere]"
                >
                  {founder.linkedinPlaceholderLabel}
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Subtle continuous editorial capabilities ribbon (pauses on hover) */}
      <div
        aria-hidden="true"
        className="border-t border-[#DCD9CF] bg-[#ECEAE3]/65 py-2.5 sm:py-3 overflow-hidden select-none"
      >
        <div className="flex w-max animate-marquee hover-pause">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center shrink-0">
              <span className="text-xs sm:text-sm font-medium text-[#4D5048] px-4 sm:px-5 whitespace-nowrap">
                {item}
              </span>
              <span className="text-[#3B5E0B] font-semibold">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* 30-second Founder Intro Video Modal (Bottom sheet on phones, centered modal on desktop) */}
      <AnimatePresence>
        {introModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="founder-intro-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#171815]/65 backdrop-blur-xs"
            onClick={() => setIntroModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xl rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCD9CF] p-5 sm:p-8 shadow-xl max-h-[90dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                aria-hidden="true"
                className="sm:hidden w-10 h-1 rounded-full bg-[#DCD9CF] mx-auto mb-4"
              />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#3B5E0B]">{founder.company}</p>
                  <h2
                    id="founder-intro-title"
                    className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#171815]"
                  >
                    Meet {founder.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIntroModalOpen(false)}
                  aria-label="Close founder introduction"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#DCD9CF] text-[#171815] hover:bg-[#ECEAE3] transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 aspect-[16/9] rounded-xl border border-dashed border-[#B6B2A4] bg-[#F7F6F2] flex flex-col items-center justify-center p-5 text-center overflow-hidden">
                {introYouTubeEmbed ? (
                  <iframe
                    src={introYouTubeEmbed}
                    title={`Introduction from ${founder.name}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full rounded-lg border-0"
                  />
                ) : hasIntroVideo ? (
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full rounded-lg bg-[#171815]"
                  >
                    <source src={getSafeHref(founder.introVideoUrl, '')} />
                  </video>
                ) : (
                  <>
                    <Video className="w-8 h-8 text-[#3B5E0B] mb-2.5" aria-hidden="true" />
                    <p className="text-sm font-semibold text-[#171815]">
                      {founder.introVideoPlaceholderLabel}
                    </p>
                    <p className="mt-1.5 text-xs text-[#4D5048] max-w-sm leading-relaxed">
                      Add your 30–45 second greeting video (YouTube link or MP4 URL) inside the{' '}
                      <strong>Owner Admin</strong> panel under Profile &amp; Settings.
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
