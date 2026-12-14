import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { About } from './components/About';
import { AdminDashboard } from './components/AdminDashboard';
import { Contact } from './components/Contact';
import { Faq } from './components/Faq';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Process } from './components/Process';
import { ServicesAndWork } from './components/ServicesAndWork';
import { Testimonials } from './components/Testimonials';
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type PortfolioSiteContent,
} from './data/siteContent';

function checkAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return window.location.hash === '#admin' || params.get('admin') === '1';
}

export default function App() {
  const [selectedService, setSelectedService] = useState<string>('');
  const [siteContent, setSiteContent] = useState<PortfolioSiteContent>(DEFAULT_SITE_CONTENT);
  const [isAdminView, setIsAdminView] = useState<boolean>(() => checkAdminRoute());
  // Owner session token stays strictly in React memory (never persisted in localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; content?: Partial<PortfolioSiteContent> | null } | null) => {
        if (!active || !data?.ok || !data.content) return;
        setSiteContent(mergeSiteContent(data.content));
      })
      .catch(() => {
        // Default editorial placeholders remain active if /api/content is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminView(checkAdminRoute());
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const openAdmin = useCallback(() => {
    setIsAdminView(true);
    if (window.location.hash !== '#admin') {
      window.history.pushState(null, '', '#admin');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeAdmin = useCallback(() => {
    setIsAdminView(false);
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.hash = '#top';
    window.history.replaceState(null, '', `${url.pathname}${url.search}#top`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {isAdminView ? (
        <AdminDashboard
          siteContent={siteContent}
          adminToken={adminToken}
          onAuthToken={(token) => setAdminToken(token)}
          onContentSaved={(nextContent) => setSiteContent(mergeSiteContent(nextContent))}
          onBackToSite={closeAdmin}
        />
      ) : (
        <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#171815]">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#171815] focus:text-white focus:text-sm focus:font-semibold"
          >
            Skip to main content
          </a>

          <Header />

          <main id="main-content" className="flex-1">
            <Hero founder={siteContent.founder} />
            <ServicesAndWork
              services={siteContent.services}
              onSelectService={(service) => setSelectedService(service)}
            />
            <Process />
            <Testimonials testimonials={siteContent.testimonials} />
            <About founder={siteContent.founder} />
            <Faq />
            <Contact
              founder={siteContent.founder}
              contact={siteContent.contact}
              services={siteContent.services}
              preselectedService={selectedService}
            />
          </main>

          <Footer
            founder={siteContent.founder}
            contact={siteContent.contact}
            socialLinks={siteContent.socialLinks}
            onOpenAdmin={openAdmin}
          />
        </div>
      )}
    </MotionConfig>
  );
}
