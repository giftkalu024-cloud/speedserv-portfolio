import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { NAV_LINKS } from '../data/siteContent';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  onNavigateSection?: (href: string) => void;
}

export function Header({ onNavigateSection }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileMenuOpen(false);
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F6F2]/95 backdrop-blur-md border-b border-[#DCD9CF]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 h-14 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Clean logo mark + single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, '#top')}
          className="inline-flex items-center gap-2 font-display text-lg sm:text-[22px] font-semibold tracking-tight text-[#171815] whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <BrandLogo size="md" />
          <span>SpeedServ</span>
        </a>

        {/* Zone 2: Clean text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4D5048]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="hover:text-[#171815] underline-offset-4 hover:underline decoration-[#3B5E0B] decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile menu toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, '#contact')}
            className="btn-3d-lime inline-flex items-center justify-center px-4 sm:px-4.5 py-2 text-xs sm:text-sm font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] rounded-lg whitespace-nowrap shrink-0 min-h-[40px] sm:min-h-[42px]"
          >
            <span
              aria-hidden="true"
              className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
            />
            <span className="relative z-10">Let’s talk</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#DCD9CF] bg-white text-[#171815] hover:bg-[#ECEAE3] active:scale-95 transition-all duration-150"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Scroll reading progress bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-[#A3E635]"
      />

      {/* Animated mobile navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-[#DCD9CF] bg-[#F7F6F2] px-4 py-4 shadow-lg"
          >
            <ul className="flex flex-col gap-1.5">
              {NAV_LINKS.map((link, index) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.035, duration: 0.16 }}
                >
                  <a
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className="flex items-center justify-between min-h-[48px] px-4 rounded-xl bg-white border border-[#DCD9CF]/80 text-base font-medium text-[#171815] active:bg-[#ECEAE3] transition-colors duration-150"
                  >
                    <span>{link.label}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
