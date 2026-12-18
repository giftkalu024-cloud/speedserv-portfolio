import {
  ArrowRight,
  Globe,
  MapPin,
  Megaphone,
  MousePointerClick,
  ShoppingBag,
  Target,
} from 'lucide-react';
import { type ServiceWithWork } from '../data/siteContent';

const SERVICE_CARD_META: Record<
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
  onOpenService: (serviceId: string) => void;
}

export function ServicesAndWork({ services, onOpenService }: ServicesAndWorkProps) {
  if (!services.length) return null;

  return (
    <section
      id="services-work"
      aria-labelledby="services-work-heading"
      className="py-12 sm:py-20 bg-[#EFF4E5] border-y border-[#D8E2C7]"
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
              Pick what you need—and inspect the actual work behind it
            </h2>
          </div>
          <p className="text-sm text-[#4D5048] max-w-md leading-relaxed">
            Every service opens its own dedicated showcase page with real project pictures, demo
            walkthroughs, outcomes, and live websites you can verify.
          </p>
        </div>

        {/* Direct click-driving prompt */}
        <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm sm:text-base font-semibold text-[#171815] inline-flex items-center gap-2">
            <MousePointerClick className="w-4 h-4 text-[#3B5E0B] shrink-0" aria-hidden="true" />
            <span>
              Click any service below to open its page and see the actual work done:
            </span>
          </p>
          <span className="text-xs font-semibold text-[#3B5E0B] tabular-nums">
            0{services.length} core services
          </span>
        </div>

        {/* Tactile 3D persuasive service navigation cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {services.map((service, index) => {
            const meta = SERVICE_CARD_META[service.id] ?? {
              hook: 'See completed projects',
              Icon: Globe,
            };
            const ServiceIcon = meta.Icon;
            const isLastOddTablet =
              index === services.length - 1 && services.length % 2 === 1;
            const workCount = service.workSlots.length;

            return (
              <a
                key={service.id}
                href={`/services/${service.id}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  onOpenService(service.id);
                }}
                className={`btn-3d-surface group relative overflow-hidden text-left rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 min-h-[168px] sm:min-h-[196px] bg-white hover:bg-[#FAFBF8] text-[#171815] ${
                  isLastOddTablet ? 'sm:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 bg-[#EFF4E5] text-[#3B5E0B] group-hover:bg-[#A3E635] group-hover:text-[#171815] transition-colors">
                    <ServiceIcon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="tabular-nums text-xs font-bold text-[#6C7066]">
                    {service.number}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold leading-snug text-[#171815]">
                    {service.shortTabLabel}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#4D5048] leading-snug">
                    {meta.hook}
                  </p>
                  <p className="mt-2 text-[11px] font-semibold text-[#3B5E0B] tabular-nums">
                    {workCount} {workCount === 1 ? 'work inside' : 'works inside'}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold px-3 py-2 rounded-lg bg-[#171815] text-white group-hover:bg-[#A3E635] group-hover:text-[#171815] transition-colors">
                  <span>View actual work</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
