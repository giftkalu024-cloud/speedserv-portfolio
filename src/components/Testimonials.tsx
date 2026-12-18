import { motion } from 'motion/react';
import { type TestimonialPlaceholder } from '../data/siteContent';

interface TestimonialsProps {
  testimonials: TestimonialPlaceholder[];
}

export function Testimonials({ testimonials }: TestimonialsProps) {
  return (
    <section id="testimonials" className="py-12 sm:py-20 bg-[#F7F6F2] border-b border-[#DCD9CF]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#3B5E0B]">Client Feedback</p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#171815] text-balance">
              Space reserved for verified client reviews
            </h2>
          </div>
          <p className="text-sm text-[#4D5048] max-w-md leading-relaxed">
            Manage real client quotes, names, and businesses directly inside the Owner Admin
            dashboard.
          </p>
        </div>

        {testimonials.length > 1 && (
          <p className="mt-5 md:hidden text-xs font-medium text-[#6C7066]">
            Read verified client reviews below
          </p>
        )}

        <div className="mt-3 md:mt-10 -mx-4 px-4 md:mx-0 md:px-0 flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-4 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible pb-2 md:pb-0">
          {testimonials.map((item) => (
            <motion.figure
              key={item.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="w-[85%] sm:w-[70%] md:w-auto shrink-0 snap-center flex flex-col justify-between rounded-2xl border border-[#DCD9CF] bg-white p-5 sm:p-7"
            >
              <div>
                <p className="text-xs font-semibold text-[#3B5E0B]">{item.slotLabel}</p>
                <blockquote className="mt-3.5 sm:mt-4 text-sm sm:text-base text-[#171815] leading-relaxed">
                  {item.quotePlaceholder}
                </blockquote>
              </div>

              <figcaption className="mt-5 sm:mt-6 pt-4 border-t border-[#ECEAE3]">
                <p className="font-display text-base font-semibold text-[#171815]">
                  {item.clientNamePlaceholder}
                </p>
                <p className="mt-0.5 text-xs sm:text-sm text-[#4D5048]">
                  {item.businessRolePlaceholder}
                </p>
                <p className="mt-2 text-xs font-medium text-[#6C7066]">
                  {item.serviceTagPlaceholder}
                </p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
