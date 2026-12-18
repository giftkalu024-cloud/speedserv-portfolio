import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { MotionConfig } from 'motion/react';
import { About } from './components/About';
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

const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const PUBLIC_CONTENT_CACHE_KEY = 'speedserv_public_content_v1';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio render recovery:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F6F2] text-[#171815] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#DCD9CF] bg-white p-6 text-center space-y-4">
            <h1 className="font-display text-2xl font-semibold">
              SpeedServ Media &amp; Marketing
            </h1>
            <p className="text-sm text-[#4D5048] leading-relaxed">
              Something interrupted loading on this browser. Please tap below to reload the page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-[#A3E635] hover:bg-[#93D826] text-sm font-semibold text-[#171815]"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function readCachedPublicContent(): PortfolioSiteContent {
  if (typeof window === 'undefined') return DEFAULT_SITE_CONTENT;
  try {
    const raw = window.localStorage.getItem(PUBLIC_CONTENT_CACHE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    const parsed = JSON.parse(raw) as Partial<PortfolioSiteContent>;
    return mergeSiteContent(parsed);
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

function writeCachedPublicContent(content: Partial<PortfolioSiteContent> | null | undefined) {
  if (typeof window === 'undefined' || !content) return;
  try {
    window.localStorage.setItem(PUBLIC_CONTENT_CACHE_KEY, JSON.stringify(content));
  } catch {
    // Ignore quota or private-browsing storage errors
  }
}

function checkAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    return window.location.hash === '#admin' || params.get('admin') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [selectedService, setSelectedService] = useState<string>('');
  const [siteContent, setSiteContent] = useState<PortfolioSiteContent>(() =>
    readCachedPublicContent()
  );
  const [isAdminView, setIsAdminView] = useState<boolean>(() => checkAdminRoute());
  // Owner session token stays strictly in React memory (never persisted in localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller
      ? window.setTimeout(() => controller.abort(), 8000)
      : null;

    fetch('/api/content', controller ? { signal: controller.signal } : undefined)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; content?: Partial<PortfolioSiteContent> | null } | null) => {
        if (!active || !data?.ok || !data.content) return;
        setSiteContent(mergeSiteContent(data.content));
        writeCachedPublicContent(data.content);
      })
      .catch(() => {
        // Default editorial placeholders or cached content remain active on slow/offline networks
      })
      .finally(() => {
        if (timeoutId !== null) window.clearTimeout(timeoutId);
      });

    return () => {
      active = false;
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      controller?.abort();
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
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        {isAdminView ? (
          <Suspense
            fallback={
              <div className="min-h-screen bg-[#F7F6F2] text-[#171815] flex items-center justify-center p-6 text-sm font-medium">
                Loading Owner Admin...
              </div>
            }
          >
            <AdminDashboard
              siteContent={siteContent}
              adminToken={adminToken}
              onAuthToken={(token) => setAdminToken(token)}
              onContentSaved={(nextContent) => {
                const merged = mergeSiteContent(nextContent);
                setSiteContent(merged);
                writeCachedPublicContent(merged);
              }}
              onBackToSite={closeAdmin}
            />
          </Suspense>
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
                socialLinks={siteContent.socialLinks}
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
    </AppErrorBoundary>
  );
}
