import { Users } from 'lucide-react';
import aboutCollaborationImg from '../assets/images/about_partner_collaboration_fast.webp';
import { type FounderProfile, getSafeImageSrc } from '../data/siteContent';

const LEGACY_ABOUT_IMAGE = '/src/assets/images/about_partner_collaboration_1797251677683.jpg';
const FAST_ABOUT_PATH = '/src/assets/images/about_partner_collaboration_fast.webp';

interface AboutProps {
  founder: FounderProfile;
}

export function About({ founder }: AboutProps) {
  const rawSafe = getSafeImageSrc(founder.aboutImageUrl);
  const aboutImgSrc =
    !rawSafe || rawSafe === LEGACY_ABOUT_IMAGE || rawSafe === FAST_ABOUT_PATH
      ? aboutCollaborationImg
      : rawSafe;

  return (
    <section
      id="about"
      className="py-14 sm:py-24 bg-[#1E2715] text-[#F7F6F2] border-y-2 border-[#3B5E0B]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
          {/* Left column: Sharp-edged collaboration visual with hard lime offset edge */}
          <div className="lg:col-span-5 order-2 lg:order-1 pb-2 pr-2">
            <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[380px] rounded-md overflow-hidden border-2 border-[#A3E635]/85 bg-[#151C0E] shadow-[8px_8px_0px_0px_#A3E635]">
              <div
                aria-hidden="true"
                className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#243019] to-[#151C0E] text-[#D3D8CB]"
              >
                <Users className="w-8 h-8 mb-2 text-[#A3E635]" />
                <span className="text-sm font-medium">Collaborative strategy &amp; design</span>
              </div>
              <img
                src={aboutImgSrc}
                alt={`${founder.name} collaborating with a business owner on their digital strategy`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="relative z-10 w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right column: Edgy founder statement with lime accent rail & crisp sharp-edged proof cards */}
          <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col justify-center">
            <div className="border-l-4 border-[#A3E635] pl-4 sm:pl-6">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.06em] text-[#A3E635]">
                About {founder.name} &amp; {founder.company}
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                Why business owners choose to work{' '}
                <span className="text-[#A3E635]">directly with me</span>
              </h2>
            </div>

            <div className="mt-5 sm:mt-6 space-y-3.5 sm:space-y-4 text-[15px] sm:text-base text-[#E2E5DC] leading-relaxed max-w-[62ch]">
              <p>
                I’m <strong className="text-white">{founder.name}</strong>, founder and owner of{' '}
                <strong className="text-white">{founder.company}</strong>. Too many great
                businesses lose good customers online simply because their website looks dated,
                their Google Business Profile is half-finished, or visitors cannot figure out how
                to reach them.
              </p>
              <p>
                When you reach out through this page, you speak directly with the person planning
                and building your project. My goal is simple: clear words, clean pages, and
                practical marketing that gives customers every reason to choose you.
              </p>
            </div>

            <dl className="mt-7 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div className="rounded-r-md border border-white/15 border-l-4 border-l-[#A3E635] bg-[#151C0E] p-4 sm:p-5">
                <dt className="text-sm font-semibold text-white">
                  No hand-offs to strangers
                </dt>
                <dd className="mt-1.5 text-sm text-[#D3D8CB] leading-relaxed">
                  You work straight with me from discovery to launch, so nothing gets lost in
                  translation.
                </dd>
              </div>
              <div className="rounded-r-md border border-white/15 border-l-4 border-l-[#A3E635] bg-[#151C0E] p-4 sm:p-5">
                <dt className="text-sm font-semibold text-white">
                  Plain answers, honest scope
                </dt>
                <dd className="mt-1.5 text-sm text-[#D3D8CB] leading-relaxed">
                  I recommend only what fits your current goal—no inflated claims, hidden extras, or
                  pushy sales talk.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
