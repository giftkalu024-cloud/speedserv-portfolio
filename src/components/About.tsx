import { Users } from 'lucide-react';
import { motion } from 'motion/react';
import { type FounderProfile, getSafeImageSrc } from '../data/siteContent';

const DEFAULT_ABOUT_IMAGE = '/src/assets/images/about_partner_collaboration_1797251677683.jpg';

interface AboutProps {
  founder: FounderProfile;
}

export function About({ founder }: AboutProps) {
  const aboutImgSrc = getSafeImageSrc(founder.aboutImageUrl) || DEFAULT_ABOUT_IMAGE;

  return (
    <section id="about" className="py-12 sm:py-20 border-b border-[#DCD9CF]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
          {/* Left column: Documentary collaboration visual */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 order-2 lg:order-1"
          >
            <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[360px] rounded-2xl overflow-hidden border border-[#DCD9CF] bg-[#ECEAE3]">
              <div
                aria-hidden="true"
                className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#ECEAE3] to-[#E2E0D6] text-[#4D5048]"
              >
                <Users className="w-8 h-8 mb-2 text-[#3B5E0B]" />
                <span className="text-sm font-medium">Collaborative strategy &amp; design</span>
              </div>
              <img
                src={aboutImgSrc}
                alt={`${founder.name} collaborating with a business owner on their digital strategy`}
                referrerPolicy="no-referrer"
                className="relative z-10 w-full h-full object-cover"
              />
            </div>
          </motion.div>

          {/* Right column: About Gift Kalu & SpeedServ Media & Marketing */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.42, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 order-1 lg:order-2 flex flex-col justify-center"
          >
            <p className="text-xs sm:text-sm font-semibold text-[#3B5E0B]">
              About {founder.name} &amp; {founder.company}
            </p>
            <h2 className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#171815] text-balance">
              Why business owners choose to work directly with me
            </h2>

            <div className="mt-4 sm:mt-5 space-y-3.5 sm:space-y-4 text-[15px] sm:text-base text-[#4D5048] leading-relaxed max-w-[62ch]">
              <p>
                I’m <strong>{founder.name}</strong>, founder and owner of{' '}
                <strong>{founder.company}</strong>. Too many great businesses lose good
                customers online simply because their website looks dated, their Google Business
                Profile is half-finished, or visitors cannot figure out how to reach them.
              </p>
              <p>
                When you message me from LinkedIn or through this page, you speak directly with the
                person planning and building your project. My goal is simple: clear words, clean
                pages, and practical marketing that gives customers every reason to choose you.
              </p>
            </div>

            <dl className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-[#DCD9CF] grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <dt className="text-sm font-semibold text-[#171815]">
                  No hand-offs to strangers
                </dt>
                <dd className="mt-1.5 text-sm text-[#4D5048] leading-relaxed">
                  You work straight with me from discovery to launch, so nothing gets lost in
                  translation.
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-[#171815]">
                  Plain answers, honest scope
                </dt>
                <dd className="mt-1.5 text-sm text-[#4D5048] leading-relaxed">
                  I recommend only what fits your current goal—no inflated claims, hidden extras, or
                  pushy sales talk.
                </dd>
              </div>
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
