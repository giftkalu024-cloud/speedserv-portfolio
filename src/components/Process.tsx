import { motion } from 'motion/react';
import { PROCESS_STEPS } from '../data/siteContent';

export function Process() {
  return (
    <section id="process" className="py-12 sm:py-24 bg-[#171815] text-[#F7F6F2]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 pb-8 sm:pb-12 border-b border-white/15"
        >
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#A3E635] tracking-[0.01em]">
              How We Work Together
            </p>
            <h2 className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Simple from the first call to the day you launch
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#D1D0C8] max-w-md leading-relaxed tracking-[0.01em]">
            You already have a business to run. My job is to take the digital heavy lifting off
            your plate and keep every step clear.
          </p>
        </motion.div>

        <div className="mt-8 sm:mt-12 relative">
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ originX: 0 }}
            className="hidden lg:block h-[1px] w-full bg-gradient-to-r from-[#A3E635] via-[#A3E635]/40 to-white/10 mb-8"
          />

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8 lg:gap-6">
            {PROCESS_STEPS.map((step, index) => (
              <motion.li
                key={step.number}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.38,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex items-start gap-4 sm:block rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-0 sm:bg-transparent sm:border-0 sm:pr-4"
              >
                <span className="inline-block font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#A3E635] shrink-0">
                  {step.number}
                </span>
                <div>
                  <h3 className="sm:mt-4 font-display text-lg sm:text-xl font-semibold text-white tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 sm:mt-3 text-sm sm:text-base text-[#D1D0C8] leading-relaxed tracking-[0.01em]">
                    {step.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
