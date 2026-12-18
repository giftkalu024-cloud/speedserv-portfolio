import { useEffect, useState } from 'react';
import { PROCESS_STEPS } from '../data/siteContent';

export function Process() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROCESS_STEPS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  return (
    <section id="process" className="py-12 sm:py-24 bg-[#171815] text-[#F7F6F2]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 pb-8 sm:pb-12 border-b border-white/15">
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
        </div>

        <div
          className="mt-8 sm:mt-12 relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Flowing animated progress beam across the 4 steps */}
          <div
            aria-hidden="true"
            className="hidden lg:block relative h-[2px] w-full bg-white/10 overflow-hidden mb-8 rounded-full"
          >
            <div className="animate-beam absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#A3E635] to-transparent" />
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8 lg:gap-6">
            {PROCESS_STEPS.map((step, index) => {
              const isHighlighted = index === activeIndex;
              return (
                <li
                  key={step.number}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => {
                    setActiveIndex(index);
                    setIsPaused(true);
                  }}
                  className={`flex items-start gap-4 sm:block rounded-xl border p-4 sm:p-5 transition-all duration-300 cursor-pointer ${
                    isHighlighted
                      ? 'border-[#A3E635]/60 bg-white/[0.06] sm:-translate-y-1'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                  }`}
                >
                  <span
                    className={`inline-block font-display text-2xl sm:text-3xl font-bold tabular-nums shrink-0 transition-transform duration-300 ${
                      isHighlighted ? 'text-[#A3E635] scale-105' : 'text-[#A3E635]/80'
                    }`}
                  >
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
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
