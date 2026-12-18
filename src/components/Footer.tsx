import { Lock } from 'lucide-react';
import {
  type ContactDetails,
  type FounderProfile,
  getSafeEmailAddress,
  NAV_LINKS,
} from '../data/siteContent';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  founder: FounderProfile;
  contact: ContactDetails;
  onOpenAdmin: () => void;
  onNavigateSection?: (href: string) => void;
}

export function Footer({
  founder,
  contact,
  onOpenAdmin,
  onNavigateSection,
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
    }
  };

  return (
    <footer className="border-t border-white/15 bg-[#171815] text-[#F7F6F2] py-10 sm:py-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 md:gap-10 pb-8 sm:pb-10 border-b border-white/15">
          <div className="col-span-1 md:col-span-7 min-w-0">
            <a
              href="#top"
              onClick={(e) => handleNav(e, '#top')}
              className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-white"
            >
              <span className="inline-flex rounded-[9px] ring-1 ring-white/20">
                <BrandLogo size="sm" />
              </span>
              <span>{founder.company}</span>
            </a>
            <p className="mt-1.5 text-sm font-medium text-[#A3E635]">
              Founded &amp; led by {founder.name}
            </p>
            <p className="mt-3 text-sm text-[#D1D0C8] leading-relaxed max-w-md">
              Practical websites, sales funnels, Google Business Profile optimization, ecommerce
              stores, and digital marketing for growing businesses.
            </p>
            <p className="mt-4 text-sm text-white">
              <a
                href={
                  getSafeEmailAddress(contact.emailAddress)
                    ? `mailto:${getSafeEmailAddress(contact.emailAddress)}`
                    : '#contact'
                }
                className="inline-flex items-center min-h-[40px] font-medium text-[#F7F6F2] underline underline-offset-4 decoration-white/30 hover:decoration-[#A3E635] hover:text-[#A3E635] transition-colors break-all"
              >
                {contact.emailAddress}
              </a>
            </p>
          </div>

          <div className="col-span-1 md:col-span-5 min-w-0">
            <p className="text-xs font-semibold text-[#A3E635]">Explore</p>
            <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNav(e, link.href)}
                    className="inline-flex items-center min-h-[40px] text-sm text-[#D1D0C8] hover:text-[#A3E635] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[#D1D0C8]/85 leading-relaxed hidden sm:block">
              Update profile photos, project work, testimonials, and social channels inside{' '}
              <button
                type="button"
                onClick={onOpenAdmin}
                className="font-semibold text-white underline underline-offset-4 decoration-white/30 hover:text-[#A3E635] hover:decoration-[#A3E635] transition-colors"
              >
                Owner Admin
              </button>
              .
            </p>
          </div>
        </div>

        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#D1D0C8]">
          <p>
            &copy; {currentYear} {founder.company} · {founder.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>{contact.locationLabel}</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-medium text-[#D1D0C8] hover:text-[#A3E635] underline underline-offset-4 decoration-white/25 hover:decoration-[#A3E635] transition-colors"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Owner Admin</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
