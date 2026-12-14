import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_ITEMS } from '../data/siteContent';

export function Faq() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="py-12 sm:py-20 border-b border-[#DCD9CF]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-14 items-start">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs sm:text-sm font-semibold text-[#3B5E0B]">Common Questions</p>
            <h2 className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#171815] text-balance">
              Straight answers before you reach out
            </h2>
            <p className="mt-3 sm:mt-4 text-[15px] sm:text-base text-[#4D5048] leading-relaxed">
              Working with a digital partner should feel clear from day one. Here are the questions
              business owners ask most often.
            </p>
          </motion.div>

          <div className="lg:col-span-7 divide-y divide-[#DCD9CF] border-y border-[#DCD9CF]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    id={`faq-trigger-${item.id}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => toggleItem(item.id)}
                    className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left min-h-[56px] group"
                  >
                    <span className="font-display text-base sm:text-lg font-semibold text-[#171815] group-hover:text-[#3B5E0B] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#4D5048] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#3B5E0B]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${item.id}`}
                        role="region"
                        aria-labelledby={`faq-trigger-${item.id}`}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="pb-5 pr-2 sm:pr-8 text-sm sm:text-base text-[#4D5048] leading-relaxed"
                      >
                        {item.answer}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
