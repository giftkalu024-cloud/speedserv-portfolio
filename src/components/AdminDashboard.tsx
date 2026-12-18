import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  User,
  Video,
} from 'lucide-react';
import {
  FOUNDER_PROFILE,
  getSafeHref,
  getSafeImageSrc,
  type PortfolioSiteContent,
  type WorkProjectSlot,
} from '../data/siteContent';
import aboutCollaborationImg from '../assets/images/about_partner_collaboration_fast.webp';
import { BrandLogo } from './BrandLogo';
import { SmartImage } from './SmartImage';
import { detectSocialPlatform, SocialPlatformIcon } from './SocialPlatformIcon';

interface InquiryItem {
  id: string;
  name: string;
  email: string;
  business: string;
  service: string;
  message: string;
  submittedAt: string;
  status: 'new' | 'replied';
}

interface AdminAuthStatus {
  envConfigured: boolean;
  claimed: boolean;
  supabaseConfigured: boolean;
}

interface AdminDashboardProps {
  siteContent: PortfolioSiteContent;
  adminToken: string | null;
  onAuthToken: (token: string | null) => void;
  onContentSaved: (content: PortfolioSiteContent) => void;
  onBackToSite: () => void;
}

type AdminTab = 'inquiries' | 'profile' | 'services' | 'testimonials';

const MAX_UPLOAD_INPUT_BYTES = 12 * 1024 * 1024;

async function compressImageFileToDataUrl(file: File, maxDimension = 1200): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
  }
  if (file.size > MAX_UPLOAD_INPUT_BYTES) {
    throw new Error('Image is larger than 12 MB. Please choose a smaller photo.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser image processing is unavailable.');
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const webpUrl = canvas.toDataURL('image/webp', 0.78);
    if (webpUrl.startsWith('data:image/webp;base64,')) {
      return webpUrl;
    }
    return canvas.toDataURL('image/jpeg', 0.8);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function cloneSiteContent(content: PortfolioSiteContent): PortfolioSiteContent {
  return JSON.parse(JSON.stringify(content)) as PortfolioSiteContent;
}

export function AdminDashboard({
  siteContent,
  adminToken,
  onAuthToken,
  onContentSaved,
  onBackToSite,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState<boolean>(!adminToken);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [draft, setDraft] = useState<PortfolioSiteContent>(() => cloneSiteContent(siteContent));
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    siteContent.services[0]?.id ?? ''
  );

  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiriesSource, setInquiriesSource] = useState<'supabase' | 'local'>('local');
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiriesError, setInquiriesError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyInquiryId, setBusyInquiryId] = useState<string | null>(null);

  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [uploadBusyKey, setUploadBusyKey] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      setDraft(cloneSiteContent(siteContent));
    }
  }, [siteContent, hasUnsavedChanges]);

  useEffect(() => {
    if (adminToken) return;
    let active = true;
    setStatusLoading(true);
    fetch('/api/admin?action=status')
      .then((res) => res.json())
      .then((data: { ok?: boolean } & Partial<AdminAuthStatus>) => {
        if (!active) return;
        if (data.ok) {
          setAuthStatus({
            envConfigured: Boolean(data.envConfigured),
            claimed: Boolean(data.claimed),
            supabaseConfigured: Boolean(data.supabaseConfigured),
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ envConfigured: false, claimed: true, supabaseConfigured: false });
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adminToken]);

  const fetchInquiries = useCallback(async () => {
    if (!adminToken) return;
    setInquiriesLoading(true);
    setInquiriesError(null);
    try {
      const res = await fetch('/api/admin?action=inquiries', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        inquiries?: InquiryItem[];
        source?: 'supabase' | 'local';
      };

      if (res.status === 401) {
        onAuthToken(null);
        setAuthError(data.error || 'Session expired. Please sign in again.');
        return;
      }

      if (!res.ok || !data.ok) {
        setInquiriesError(data.error || 'Unable to load customer inquiries right now.');
        return;
      }

      setInquiries(Array.isArray(data.inquiries) ? data.inquiries : []);
      setInquiriesSource(data.source === 'supabase' ? 'supabase' : 'local');
    } catch {
      setInquiriesError('Unable to reach the server to load customer inquiries.');
    } finally {
      setInquiriesLoading(false);
    }
  }, [adminToken, onAuthToken]);

  useEffect(() => {
    if (adminToken) {
      fetchInquiries();
    }
  }, [adminToken, fetchInquiries]);

  const updateDraft = (updater: (prev: PortfolioSiteContent) => PortfolioSiteContent) => {
    setDraft((prev) => updater(prev));
    setHasUnsavedChanges(true);
    setSaveFeedback(null);
  };

  const handleAuthSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    const isSetupMode = Boolean(authStatus && !authStatus.envConfigured && !authStatus.claimed);

    if (isSetupMode) {
      if (passwordInput.trim().length < 8) {
        setAuthError('Please choose a password with at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Both password fields must match.');
        return;
      }
    } else if (!passwordInput.trim()) {
      setAuthError('Please enter your owner password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isSetupMode ? 'setup' : 'login',
          password: passwordInput.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.error || 'Sign-in failed. Please double-check your password.');
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      onAuthToken(data.token);
    } catch {
      setAuthError('Network error while connecting to the admin route.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveSection = async (
    payload: Partial<PortfolioSiteContent>,
    sectionLabel: string,
    busyKey: string
  ) => {
    if (!adminToken) return;
    setSavingKey(busyKey);
    setSaveFeedback(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          action: 'saveContent',
          content: payload,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
        content?: PortfolioSiteContent;
      };

      if (res.status === 401) {
        onAuthToken(null);
        setAuthError(data.error || 'Your session expired. Please sign in again.');
        return;
      }

      if (!res.ok || !data.ok) {
        setSaveFeedback({
          type: 'error',
          text: data.error || `Failed to save ${sectionLabel}. Please try again.`,
        });
        return;
      }

      const nextSaved: PortfolioSiteContent = {
        ...siteContent,
        ...payload,
        ...(data.content || {}),
      };
      onContentSaved(nextSaved);
      if (busyKey === 'all') {
        setHasUnsavedChanges(false);
      }
      setSaveFeedback({
        type: 'success',
        text: `${sectionLabel} saved and published live on your website.`,
      });
    } catch {
      setSaveFeedback({
        type: 'error',
        text: 'Could not reach the server to save changes.',
      });
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveAllContent = () => handleSaveSection(draft, 'All changes', 'all');

  const handleInquiryStatusToggle = async (inquiry: InquiryItem) => {
    if (!adminToken) return;
    const nextStatus: 'new' | 'replied' = inquiry.status === 'replied' ? 'new' : 'replied';
    setBusyInquiryId(inquiry.id);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          action: 'updateInquiryStatus',
          id: inquiry.id,
          status: nextStatus,
        }),
      });
      if (res.status === 401) {
        onAuthToken(null);
        return;
      }
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((item) => (item.id === inquiry.id ? { ...item, status: nextStatus } : item))
        );
      }
    } finally {
      setBusyInquiryId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!adminToken) return;
    setBusyInquiryId(id);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          action: 'deleteInquiry',
          id,
        }),
      });
      if (res.status === 401) {
        onAuthToken(null);
        return;
      }
      if (res.ok) {
        setInquiries((prev) => prev.filter((item) => item.id !== id));
        setConfirmDeleteId(null);
      }
    } finally {
      setBusyInquiryId(null);
    }
  };

  const handleHeadshotUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadBusyKey('headshot');
    setSaveFeedback(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 720);
      updateDraft((prev) => ({
        ...prev,
        founder: { ...prev.founder, headshotUrl: compressed },
      }));
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to process image upload.',
      });
    } finally {
      setUploadBusyKey(null);
    }
  };

  const handleAboutImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadBusyKey('aboutImage');
    setSaveFeedback(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 960);
      updateDraft((prev) => ({
        ...prev,
        founder: { ...prev.founder, aboutImageUrl: compressed },
      }));
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to process image upload.',
      });
    } finally {
      setUploadBusyKey(null);
    }
  };

  const handleWorkSlotImageUpload = async (
    serviceId: string,
    slotId: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadBusyKey(slotId);
    setSaveFeedback(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 960);
      updateDraft((prev) => ({
        ...prev,
        services: prev.services.map((service) =>
          service.id !== serviceId
            ? service
            : {
                ...service,
                workSlots: service.workSlots.map((slot) =>
                  slot.id !== slotId ? slot : { ...slot, imageUrl: compressed }
                ),
              }
        ),
      }));
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to process project picture.',
      });
    } finally {
      setUploadBusyKey(null);
    }
  };

  const handleSocialIconUpload = async (idx: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadBusyKey(`social-${idx}`);
    setSaveFeedback(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 160);
      updateDraft((prev) => ({
        ...prev,
        socialLinks: prev.socialLinks.map((s, sIdx) =>
          sIdx === idx ? { ...s, iconUrl: compressed } : s
        ),
      }));
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to process social icon photo.',
      });
    } finally {
      setUploadBusyKey(null);
    }
  };

  const activeService =
    draft.services.find((s) => s.id === selectedServiceId) ?? draft.services[0];

  const updateActiveWorkSlot = (
    serviceId: string,
    slotId: string,
    patch: Partial<WorkProjectSlot>
  ) => {
    updateDraft((prev) => ({
      ...prev,
      services: prev.services.map((service) =>
        service.id !== serviceId
          ? service
          : {
              ...service,
              workSlots: service.workSlots.map((slot) =>
                slot.id !== slotId ? slot : { ...slot, ...patch }
              ),
            }
      ),
    }));
  };

  const addWorkSlotToService = (serviceId: string) => {
    updateDraft((prev) => ({
      ...prev,
      services: prev.services.map((service) => {
        if (service.id !== serviceId) return service;
        const nextNum = String(service.workSlots.length + 1).padStart(2, '0');
        const newSlot: WorkProjectSlot = {
          id: `${serviceId}-work-${Date.now()}`,
          slotTitle: `${service.shortTabLabel} Project ${nextNum} · Picture + Link`,
          clientPlaceholder: 'New Client / Project Name',
          imageUrl: '',
          imagePlaceholderLabel: 'Project Picture',
          imageInstructions: 'Upload a project screenshot or cover photo.',
          projectUrl: '',
          projectLinkLabel: 'Click here to see live project',
          projectLinkPlaceholder: 'https://...',
          videoUrl: '',
          descriptionPlaceholder: 'Briefly explain what you built or improved for this client.',
          outcomePlaceholder: 'Share the verified result or client feedback.',
        };
        return { ...service, workSlots: [...service.workSlots, newSlot] };
      }),
    }));
  };

  const removeWorkSlotFromService = (serviceId: string, slotId: string) => {
    updateDraft((prev) => ({
      ...prev,
      services: prev.services.map((service) =>
        service.id !== serviceId
          ? service
          : { ...service, workSlots: service.workSlots.filter((slot) => slot.id !== slotId) }
      ),
    }));
  };

  const addTestimonial = () => {
    updateDraft((prev) => {
      const nextNum = String(prev.testimonials.length + 1).padStart(2, '0');
      return {
        ...prev,
        testimonials: [
          ...prev.testimonials,
          {
            id: `review-${Date.now()}`,
            slotLabel: `Client Review ${nextNum}`,
            quotePlaceholder: '“Add your verified client quote here.”',
            clientNamePlaceholder: 'Client Name',
            businessRolePlaceholder: 'Role & Business Name',
            serviceTagPlaceholder: 'Website design & development',
          },
        ],
      };
    });
  };

  // Sign-in / Initial Owner Password Claim screen
  if (!adminToken) {
    const isSetupMode = Boolean(authStatus && !authStatus.envConfigured && !authStatus.claimed);

    return (
      <div className="min-h-screen bg-[#F7F6F2] text-[#171815] flex flex-col">
        <header className="border-b border-[#DCD9CF] bg-[#F7F6F2]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-[70px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
              <BrandLogo size="sm" />
              <span>Owner Admin</span>
            </div>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DCD9CF] bg-white hover:bg-[#ECEAE3] text-sm font-semibold text-[#171815] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to portfolio</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-5 sm:p-8">
          <div className="w-full max-w-md rounded-2xl border border-[#DCD9CF] bg-white p-6 sm:p-8">
            {statusLoading ? (
              <div className="py-10 flex flex-col items-center justify-center gap-3 text-sm text-[#4D5048]">
                <Loader2 className="w-6 h-6 animate-spin text-[#3B5E0B]" />
                <span>Checking admin access...</span>
              </div>
            ) : (
              <>
                <div className="w-11 h-11 rounded-xl bg-[#ECEAE3] text-[#171815] flex items-center justify-center mb-5">
                  {isSetupMode ? (
                    <KeyRound className="w-5 h-5 text-[#3B5E0B]" aria-hidden="true" />
                  ) : (
                    <Lock className="w-5 h-5 text-[#3B5E0B]" aria-hidden="true" />
                  )}
                </div>

                <p className="text-xs font-semibold text-[#3B5E0B]">
                  {siteContent.founder.company}
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#171815]">
                  {isSetupMode ? 'Create your Owner Password' : 'Owner Admin Sign In'}
                </h1>
                <p className="mt-2 text-sm text-[#4D5048] leading-relaxed">
                  {isSetupMode
                    ? 'Set a private owner password so only you can upload your photo, edit videos and reviews, and view customer inquiries.'
                    : authStatus?.envConfigured
                      ? 'Enter the owner passcode configured in your server environment to manage your portfolio.'
                      : 'Sign in with your owner password to update photos, project videos, testimonials, and customer inquiries.'}
                </p>

                <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                  {authError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-700/40 bg-red-50 px-3.5 py-2.5 flex items-start gap-2 text-xs sm:text-sm text-red-800"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-sm font-semibold text-[#171815]"
                    >
                      {isSetupMode ? 'New owner password (min 8 characters)' : 'Owner password'}
                    </label>
                    <input
                      id="admin-password"
                      type="password"
                      autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter your private password"
                      className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-4 py-3 text-base bg-[#F7F6F2] text-[#171815]"
                    />
                  </div>

                  {isSetupMode && (
                    <div>
                      <label
                        htmlFor="admin-password-confirm"
                        className="block text-sm font-semibold text-[#171815]"
                      >
                        Confirm owner password
                      </label>
                      <input
                        id="admin-password-confirm"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        placeholder="Re-enter your password"
                        className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-4 py-3 text-base bg-[#F7F6F2] text-[#171815]"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#A3E635] hover:bg-[#93D826] disabled:opacity-60 text-sm sm:text-base font-semibold text-[#171815] transition-colors min-h-[46px]"
                  >
                    {authSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>{isSetupMode ? 'Creating password...' : 'Signing in...'}</span>
                      </>
                    ) : (
                      <span>{isSetupMode ? 'Save password & open admin' : 'Sign in'}</span>
                    )}
                  </button>
                </form>

                <p className="mt-5 text-xs text-[#6C7066] leading-relaxed">
                  {authStatus?.supabaseConfigured
                    ? 'Connected to Supabase storage. Changes you publish here go live across your site.'
                    : 'Running with local server persistence. Connect SUPABASE_URL and SUPABASE_SECRET_KEY in your host settings to persist across cloud deployments.'}
                </p>
              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  const unreadCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#171815] flex flex-col">
      {/* Top sticky Owner Admin Bar */}
      <header className="sticky top-0 z-40 border-b border-[#DCD9CF] bg-[#F7F6F2]/95 backdrop-blur-md">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <BrandLogo size="sm" />
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-lg font-bold tracking-tight truncate">
                Owner Admin
              </p>
              <p className="text-xs text-[#4D5048] truncate hidden sm:block">
                {hasUnsavedChanges
                  ? 'You have unpublished edits — click Save & Publish Changes when ready'
                  : 'Manage customer contacts, photos, videos, services, and reviews'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSaveAllContent}
              disabled={savingKey !== null}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg bg-[#A3E635] hover:bg-[#93D826] disabled:opacity-60 text-xs sm:text-sm font-semibold text-[#171815] transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              {savingKey === 'all' ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              <span className="sm:hidden">{savingKey === 'all' ? 'Saving...' : 'Save all'}</span>
              <span className="hidden sm:inline">
                {savingKey === 'all' ? 'Saving...' : 'Save & Publish All'}
              </span>
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-lg border border-[#DCD9CF] bg-white hover:bg-[#ECEAE3] text-xs sm:text-sm font-semibold text-[#171815] transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">View live site</span>
              <span className="sm:hidden">Site</span>
            </button>

            <button
              type="button"
              onClick={() => onAuthToken(null)}
              title="Sign out"
              aria-label="Sign out of Owner Admin"
              className="inline-flex items-center justify-center w-11 h-[42px] rounded-lg border border-[#DCD9CF] bg-white hover:bg-[#ECEAE3] text-[#171815] transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-8 py-5 sm:py-10">
        {/* Global Save / Upload feedback */}
        {saveFeedback && (
          <div
            role="status"
            className={`mb-6 rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-sm ${
              saveFeedback.type === 'success'
                ? 'border-[#3B5E0B]/40 bg-[#A3E635]/20 text-[#171815]'
                : 'border-red-700/40 bg-red-50 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {saveFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#3B5E0B] shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="font-medium">{saveFeedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setSaveFeedback(null)}
              className="text-xs font-semibold underline underline-offset-2 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Admin section tabs */}
        <div
          role="tablist"
          aria-label="Owner Admin sections"
          className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 border-b border-[#DCD9CF]"
        >
          {[
            {
              id: 'inquiries' as const,
              label: `Customer Inquiries (${inquiries.length})`,
              icon: Inbox,
            },
            { id: 'profile' as const, label: 'Profile & Settings', icon: User },
            { id: 'services' as const, label: 'Services, Work & Videos', icon: Briefcase },
            { id: 'testimonials' as const, label: 'Testimonials', icon: MessageSquareQuote },
          ].map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px] border ${
                  selected
                    ? 'bg-[#171815] text-white border-[#171815]'
                    : 'bg-white text-[#171815] border-[#DCD9CF] hover:bg-[#ECEAE3]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${selected ? 'text-[#A3E635]' : 'text-[#3B5E0B]'}`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: CUSTOMER INQUIRIES */}
        {activeTab === 'inquiries' && (
          <section className="mt-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#171815]">
                  Customer Contact Submissions
                </h2>
                <p className="mt-1 text-sm text-[#4D5048]">
                  {unreadCount} new {unreadCount === 1 ? 'inquiry' : 'inquiries'} · Loaded from{' '}
                  <strong>{inquiriesSource === 'supabase' ? 'Supabase' : 'local server'}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={fetchInquiries}
                disabled={inquiriesLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCD9CF] bg-white hover:bg-[#ECEAE3] text-sm font-semibold text-[#171815] transition-colors whitespace-nowrap self-start sm:self-auto min-h-[42px]"
              >
                <RefreshCw
                  className={`w-4 h-4 ${inquiriesLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh inbox</span>
              </button>
            </div>

            {inquiriesError && (
              <div
                role="alert"
                className="rounded-xl border border-red-700/40 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{inquiriesError}</span>
              </div>
            )}

            {inquiriesLoading && inquiries.length === 0 ? (
              <div className="rounded-2xl border border-[#DCD9CF] bg-white p-10 text-center text-sm text-[#4D5048]">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#3B5E0B]" />
                Loading customer messages...
              </div>
            ) : inquiries.length === 0 ? (
              <div className="rounded-2xl border border-[#DCD9CF] bg-white p-10 text-center">
                <Inbox className="w-8 h-8 mx-auto mb-2 text-[#3B5E0B]" aria-hidden="true" />
                <p className="font-display text-lg font-semibold text-[#171815]">
                  No customer messages yet
                </p>
                <p className="mt-1 text-sm text-[#4D5048] max-w-md mx-auto">
                  When visitors fill out the contact form on your portfolio, their name, email,
                  business, service choice, and message appear right here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inquiry) => {
                  const formattedDate = (() => {
                    const d = new Date(inquiry.submittedAt);
                    return Number.isNaN(d.getTime()) ? inquiry.submittedAt : d.toLocaleString();
                  })();
                  const mailtoHref = `mailto:${encodeURIComponent(inquiry.email)}?subject=${encodeURIComponent(
                    `Re: ${inquiry.service || 'Your SpeedServ inquiry'}`
                  )}`;

                  return (
                    <article
                      key={inquiry.id}
                      className="rounded-2xl border border-[#DCD9CF] bg-white p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-semibold text-[#171815]">
                              {inquiry.name}
                            </h3>
                            <span
                              className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${
                                inquiry.status === 'replied'
                                  ? 'bg-[#ECEAE3] text-[#4D5048] border-[#DCD9CF]'
                                  : 'bg-[#A3E635]/35 text-[#171815] border-[#3B5E0B]/30'
                              }`}
                            >
                              {inquiry.status === 'replied' ? 'Replied' : 'New'}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-[#4D5048]">
                            <a
                              href={mailtoHref}
                              className="font-medium text-[#171815] underline underline-offset-4 decoration-[#DCD9CF] hover:decoration-[#3B5E0B]"
                            >
                              {inquiry.email}
                            </a>
                            {inquiry.business ? ` · ${inquiry.business}` : ''}
                          </p>
                        </div>

                        <div className="text-xs text-[#6C7066] sm:text-right">
                          <p className="font-semibold text-[#3B5E0B]">{inquiry.service}</p>
                          <p className="mt-0.5">{formattedDate}</p>
                        </div>
                      </div>

                      <p className="rounded-xl border border-[#ECEAE3] bg-[#F7F6F2] p-4 text-sm text-[#171815] whitespace-pre-wrap leading-relaxed">
                        {inquiry.message}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <a
                            href={mailtoHref}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A3E635] hover:bg-[#93D826] text-xs sm:text-sm font-semibold text-[#171815] transition-colors min-h-[38px]"
                          >
                            <Mail className="w-4 h-4" aria-hidden="true" />
                            <span>Reply via email</span>
                          </a>

                          <button
                            type="button"
                            disabled={busyInquiryId === inquiry.id}
                            onClick={() => handleInquiryStatusToggle(inquiry)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCD9CF] bg-white hover:bg-[#ECEAE3] text-xs sm:text-sm font-semibold text-[#171815] transition-colors min-h-[38px]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#3B5E0B]" aria-hidden="true" />
                            <span>
                              {inquiry.status === 'replied' ? 'Mark as new' : 'Mark as replied'}
                            </span>
                          </button>
                        </div>

                        {confirmDeleteId === inquiry.id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busyInquiryId === inquiry.id}
                              onClick={() => handleDeleteInquiry(inquiry.id)}
                              className="px-3 py-1.5 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800 transition-colors"
                            >
                              Confirm delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-1.5 rounded-lg border border-[#DCD9CF] text-xs font-semibold text-[#4D5048] hover:text-[#171815]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(inquiry.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#6C7066] hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PROFILE & SETTINGS */}
        {activeTab === 'profile' && (
          <section className="mt-6 space-y-6">
            <div className="rounded-2xl border border-[#DCD9CF] bg-white p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#171815]">
                    Profile Picture &amp; Intro Video
                  </h2>
                  <p className="mt-1 text-sm text-[#4D5048]">
                    Upload your portrait photo directly from your phone or computer and add your
                    intro video or booking calendar link.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSection({ founder: draft.founder }, 'Profile & Intro Video', 'profile')
                  }
                  disabled={savingKey !== null}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] hover:bg-[#93D826] disabled:opacity-60 text-xs sm:text-sm font-semibold text-[#171815] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  {savingKey === 'profile' ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{savingKey === 'profile' ? 'Saving...' : 'Save Profile & Video'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Portrait preview + upload */}
                <div className="md:col-span-4 space-y-3">
                  <div className="aspect-[4/5] max-w-[240px] mx-auto md:mx-0 rounded-xl border border-dashed border-[#B6B2A4] bg-[#ECEAE3] overflow-hidden flex items-center justify-center">
                    {getSafeImageSrc(draft.founder.headshotUrl) ? (
                      <SmartImage
                        src={getSafeImageSrc(draft.founder.headshotUrl)}
                        alt={draft.founder.name}
                        variant="portrait"
                      />
                    ) : (
                      <div className="text-center p-4">
                        <User className="w-8 h-8 mx-auto text-[#3B5E0B] mb-1.5" />
                        <p className="text-xs font-semibold text-[#171815]">No profile photo yet</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171815] hover:bg-[#2B2D28] text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors">
                      {uploadBusyKey === 'headshot' ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#A3E635]" />
                      ) : (
                        <Upload className="w-4 h-4 text-[#A3E635]" />
                      )}
                      <span>Upload photo</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleHeadshotUpload}
                        className="sr-only"
                      />
                    </label>

                    {draft.founder.headshotUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            founder: { ...prev.founder, headshotUrl: '' },
                          }))
                        }
                        className="px-3 py-2.5 rounded-lg border border-[#DCD9CF] text-xs font-semibold text-[#4D5048] hover:text-red-700"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>

                {/* Founder text & links */}
                <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#171815]">Your name</label>
                    <input
                      type="text"
                      value={draft.founder.name}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          founder: { ...prev.founder, name: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#171815]">Role / Title</label>
                    <input
                      type="text"
                      value={draft.founder.role}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          founder: { ...prev.founder, role: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#171815]">
                      Business name
                    </label>
                    <input
                      type="text"
                      value={draft.founder.company}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          founder: { ...prev.founder, company: e.target.value },
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#171815]">
                      30s Intro Video URL (YouTube link or direct MP4 URL)
                    </label>
                    <input
                      type="url"
                      value={draft.founder.introVideoUrl}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          founder: { ...prev.founder, introVideoUrl: e.target.value },
                        }))
                      }
                      placeholder="https://www.youtube.com/watch?v=... or https://.../intro.mp4"
                      className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#171815]">
                      Booking calendar URL (Calendly / Cal.com)
                    </label>
                    <input
                      type="url"
                      value={draft.founder.bookingUrl}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          founder: { ...prev.founder, bookingUrl: e.target.value },
                        }))
                      }
                      placeholder="https://calendly.com/..."
                      className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#171815]">
                      LinkedIn profile URL
                    </label>
                    <input
                      type="url"
                      value={draft.founder.linkedinUrl}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          founder: { ...prev.founder, linkedinUrl: e.target.value },
                        }))
                      }
                      placeholder="https://linkedin.com/in/..."
                      className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#171815]">
                      Or paste an image URL for your profile photo
                    </label>
                    <input
                      type="url"
                      value={
                        draft.founder.headshotUrl.startsWith('data:')
                          ? ''
                          : draft.founder.headshotUrl
                      }
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          founder: { ...prev.founder, headshotUrl: e.target.value },
                        }))
                      }
                      placeholder={
                        draft.founder.headshotUrl.startsWith('data:')
                          ? 'Uploaded photo currently active (paste URL here to replace)'
                          : 'https://...'
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* About Section Picture ("Why business owners choose to work directly with me") */}
            <div className="rounded-2xl border border-[#DCD9CF] bg-white p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#171815]">
                    About Section Picture (“Why business owners choose to work directly with me”)
                  </h3>
                  <p className="mt-1 text-sm text-[#4D5048]">
                    Upload a photo or paste an image link to replace the collaboration photo shown in
                    your About section.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSection({ founder: draft.founder }, 'About Section Picture', 'aboutImage')
                  }
                  disabled={savingKey !== null}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] hover:bg-[#93D826] disabled:opacity-60 text-xs sm:text-sm font-semibold text-[#171815] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  {savingKey === 'aboutImage' ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{savingKey === 'aboutImage' ? 'Saving...' : 'Save About Picture'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-4">
                  <div className="aspect-[4/3] rounded-xl border border-[#DCD9CF] bg-[#ECEAE3] overflow-hidden flex items-center justify-center">
                    <SmartImage
                      src={
                        (() => {
                          const safe = getSafeImageSrc(draft.founder.aboutImageUrl);
                          if (
                            !safe ||
                            safe === '/src/assets/images/about_partner_collaboration_1797251677683.jpg' ||
                            safe === '/src/assets/images/about_partner_collaboration_fast.webp'
                          ) {
                            return aboutCollaborationImg;
                          }
                          return safe;
                        })()
                      }
                      alt="About section preview"
                      variant="editorial"
                    />
                  </div>
                </div>

                <div className="md:col-span-8 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171815] hover:bg-[#2B2D28] text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors">
                      {uploadBusyKey === 'aboutImage' ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#A3E635]" />
                      ) : (
                        <Upload className="w-4 h-4 text-[#A3E635]" />
                      )}
                      <span>Upload About picture</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleAboutImageUpload}
                        className="sr-only"
                      />
                    </label>

                    {draft.founder.aboutImageUrl !== FOUNDER_PROFILE.aboutImageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            founder: {
                              ...prev.founder,
                              aboutImageUrl: FOUNDER_PROFILE.aboutImageUrl,
                            },
                          }))
                        }
                        className="px-3.5 py-2.5 rounded-lg border border-[#DCD9CF] text-xs font-semibold text-[#4D5048] hover:text-[#171815]"
                      >
                        Reset to default photo
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#171815]">
                      Or paste an image URL for the About section picture
                    </label>
                    <input
                      type="url"
                      value={
                        draft.founder.aboutImageUrl?.startsWith('data:')
                          ? ''
                          : draft.founder.aboutImageUrl || ''
                      }
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          founder: { ...prev.founder, aboutImageUrl: e.target.value },
                        }))
                      }
                      placeholder={
                        draft.founder.aboutImageUrl?.startsWith('data:')
                          ? 'Uploaded photo currently active (paste URL here to replace)'
                          : 'https://...'
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Contact Info & Social Links */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#DCD9CF] bg-white p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-[#171815]">
                    Contact Section Details
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleSaveSection({ contact: draft.contact }, 'Contact Details', 'contact')
                    }
                    disabled={savingKey !== null}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A3E635] hover:bg-[#93D826] disabled:opacity-60 text-xs font-semibold text-[#171815] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    {savingKey === 'contact' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{savingKey === 'contact' ? 'Saving...' : 'Save Contact'}</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171815]">
                    Business email address
                  </label>
                  <input
                    type="email"
                    value={draft.contact.emailAddress}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, emailAddress: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171815]">
                    Email helper note
                  </label>
                  <input
                    type="text"
                    value={draft.contact.emailPlaceholderNotice}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, emailPlaceholderNotice: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171815]">
                    City / Service area
                  </label>
                  <input
                    type="text"
                    value={draft.contact.locationLabel}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, locationLabel: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171815]">
                    Reply time note
                  </label>
                  <input
                    type="text"
                    value={draft.contact.responseExpectation}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, responseExpectation: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[#DCD9CF] bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#171815]">
                      Social Channels &amp; Icons
                    </h3>
                    <p className="mt-1 text-xs text-[#6C7066]">
                      Type any social media name (LinkedIn, Instagram, TikTok, WhatsApp, YouTube, X,
                      Facebook, etc.) to set its icon automatically, or upload your own icon photo.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          socialLinks: [
                            ...prev.socialLinks,
                            {
                              platform: 'Instagram',
                              placeholderLabel: 'Follow on Instagram',
                              href: '',
                              iconUrl: '',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD9CF] bg-[#F7F6F2] hover:bg-[#ECEAE3] text-xs font-semibold min-h-[40px]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add channel</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSaveSection({ socialLinks: draft.socialLinks }, 'Social Channels', 'social')
                      }
                      disabled={savingKey !== null}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A3E635] hover:bg-[#93D826] disabled:opacity-60 text-xs font-semibold text-[#171815] transition-colors whitespace-nowrap min-h-[40px]"
                    >
                      {savingKey === 'social' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{savingKey === 'social' ? 'Saving...' : 'Save Channels'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {draft.socialLinks.map((social, idx) => {
                    const hasCustomIcon = Boolean(getSafeImageSrc(social.iconUrl));
                    const detected = detectSocialPlatform(social.platform, social.href);

                    return (
                      <div
                        key={`social-link-${idx}`}
                        className="rounded-xl border border-[#ECEAE3] bg-[#F7F6F2] p-4 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#ECEAE3]">
                          <div className="flex items-center gap-3">
                            <SocialPlatformIcon
                              platform={social.platform}
                              href={social.href}
                              iconUrl={social.iconUrl}
                              size="lg"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#171815]">
                                {social.platform.trim() || 'Social Platform'}
                              </p>
                              <p className="text-xs text-[#6C7066]">
                                {hasCustomIcon
                                  ? 'Using custom icon photo'
                                  : detected
                                    ? `Auto icon matched: ${detected.label}`
                                    : 'Default globe icon — type a platform name or upload a photo'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#171815] hover:bg-[#2B2D28] text-white text-xs font-semibold cursor-pointer transition-colors min-h-[38px]">
                              {uploadBusyKey === `social-${idx}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A3E635]" />
                              ) : (
                                <Upload className="w-3.5 h-3.5 text-[#A3E635]" />
                              )}
                              <span>{hasCustomIcon ? 'Change icon photo' : 'Upload icon photo'}</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                onChange={(e) => handleSocialIconUpload(idx, e)}
                                className="sr-only"
                              />
                            </label>

                            {social.iconUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    socialLinks: prev.socialLinks.map((s, sIdx) =>
                                      sIdx === idx ? { ...s, iconUrl: '' } : s
                                    ),
                                  }))
                                }
                                className="px-3 py-2 rounded-lg border border-[#DCD9CF] bg-white hover:bg-[#ECEAE3] text-xs font-semibold text-[#4D5048] hover:text-[#171815] min-h-[38px]"
                              >
                                Use auto icon
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#6C7066] mb-1">
                              Social media name (auto-selects icon)
                            </label>
                            <input
                              type="text"
                              value={social.platform}
                              placeholder="e.g. Instagram, TikTok, WhatsApp, LinkedIn"
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  socialLinks: prev.socialLinks.map((s, sIdx) =>
                                    sIdx === idx ? { ...s, platform: e.target.value } : s
                                  ),
                                }))
                              }
                              className="w-full rounded-lg border border-[#DCD9CF] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#6C7066] mb-1">
                              Display label
                            </label>
                            <input
                              type="text"
                              value={social.placeholderLabel}
                              placeholder="e.g. @speedservmedia"
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  socialLinks: prev.socialLinks.map((s, sIdx) =>
                                    sIdx === idx ? { ...s, placeholderLabel: e.target.value } : s
                                  ),
                                }))
                              }
                              className="w-full rounded-lg border border-[#DCD9CF] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#6C7066] mb-1">
                              Channel URL
                            </label>
                            <input
                              type="url"
                              value={social.href}
                              placeholder="https://..."
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  socialLinks: prev.socialLinks.map((s, sIdx) =>
                                    sIdx === idx ? { ...s, href: e.target.value } : s
                                  ),
                                }))
                              }
                              className="w-full rounded-lg border border-[#DCD9CF] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div className="flex items-end gap-2">
                            <div className="flex-1">
                              <label className="block text-[11px] font-semibold text-[#6C7066] mb-1">
                                Optional custom icon photo URL
                              </label>
                              <input
                                type="url"
                                value={
                                  social.iconUrl && social.iconUrl.startsWith('data:')
                                    ? ''
                                    : social.iconUrl || ''
                                }
                                placeholder={
                                  social.iconUrl && social.iconUrl.startsWith('data:')
                                    ? 'Uploaded custom photo active'
                                    : 'Leave empty for auto icon, or paste image URL'
                                }
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    socialLinks: prev.socialLinks.map((s, sIdx) =>
                                      sIdx === idx ? { ...s, iconUrl: e.target.value } : s
                                    ),
                                  }))
                                }
                                className="w-full rounded-lg border border-[#DCD9CF] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  socialLinks: prev.socialLinks.filter((_, sIdx) => sIdx !== idx),
                                }))
                              }
                              aria-label={`Remove ${social.platform}`}
                              className="p-2.5 rounded-lg border border-[#DCD9CF] bg-white text-[#6C7066] hover:text-red-700 hover:border-red-300 min-h-[38px]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: SERVICES, WORK PICTURES, & VIDEOS */}
        {activeTab === 'services' && activeService && (
          <section className="mt-6 space-y-6">
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1">
              {draft.services.map((service) => {
                const active = service.id === activeService.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setSelectedServiceId(service.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                      active
                        ? 'bg-[#171815] text-white border-[#171815]'
                        : 'bg-white text-[#171815] border-[#DCD9CF] hover:bg-[#ECEAE3]'
                    }`}
                  >
                    <span className={active ? 'text-[#A3E635]' : 'text-[#3B5E0B]'}>
                      {service.number}
                    </span>
                    <span>{service.shortTabLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl border border-[#DCD9CF] bg-white p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#171815]">Service title</label>
                  <input
                    type="text"
                    value={activeService.title}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        services: prev.services.map((s) =>
                          s.id === activeService.id ? { ...s, title: e.target.value } : s
                        ),
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171815]">
                    Short tab label
                  </label>
                  <input
                    type="text"
                    value={activeService.shortTabLabel}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        services: prev.services.map((s) =>
                          s.id === activeService.id ? { ...s, shortTabLabel: e.target.value } : s
                        ),
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171815]">
                  Plain-English summary
                </label>
                <textarea
                  rows={2}
                  value={activeService.plainSummary}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      services: prev.services.map((s) =>
                        s.id === activeService.id ? { ...s, plainSummary: e.target.value } : s
                      ),
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171815]">
                  How it helps line
                </label>
                <input
                  type="text"
                  value={activeService.howItHelps}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      services: prev.services.map((s) =>
                        s.id === activeService.id ? { ...s, howItHelps: e.target.value } : s
                      ),
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#DCD9CF] px-3.5 py-2.5 text-base sm:text-sm bg-[#F7F6F2]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-semibold text-[#171815]">
                Work Pictures, Websites &amp; Videos ({activeService.workSlots.length})
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => addWorkSlotToService(activeService.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171815] hover:bg-[#2B2D28] text-white text-xs sm:text-sm font-semibold transition-colors min-h-[44px]"
                >
                  <Plus className="w-4 h-4 text-[#A3E635]" />
                  <span>Add Work / Video Card</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSection({ services: draft.services }, 'Services & Work', 'services')
                  }
                  disabled={savingKey !== null}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] hover:bg-[#93D826] disabled:opacity-60 text-xs sm:text-sm font-semibold text-[#171815] transition-colors whitespace-nowrap min-h-[44px]"
                >
                  {savingKey === 'services' ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{savingKey === 'services' ? 'Saving...' : 'Save Services & Work'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {activeService.workSlots.map((slot) => {
                const safeImg = getSafeImageSrc(slot.imageUrl);
                const safeProjHref = getSafeHref(slot.projectUrl, '');

                return (
                  <div
                    key={slot.id}
                    className="rounded-2xl border border-[#DCD9CF] bg-white p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-[#3B5E0B]">Project Card</span>
                      <button
                        type="button"
                        onClick={() => removeWorkSlotFromService(activeService.id, slot.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C7066] hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove card</span>
                      </button>
                    </div>

                    {/* Cover picture preview & uploader */}
                    <div className="rounded-xl border border-dashed border-[#B6B2A4] bg-[#ECEAE3] aspect-[16/10] overflow-hidden flex items-center justify-center">
                      {safeImg ? (
                        <SmartImage
                          src={safeImg}
                          alt={slot.clientPlaceholder}
                          variant="showcase"
                        />
                      ) : (
                        <div className="text-center p-4">
                          <ImageIcon className="w-7 h-7 mx-auto text-[#3B5E0B] mb-1" />
                          <p className="text-xs font-medium text-[#4D5048]">
                            No project picture uploaded yet
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#171815] hover:bg-[#2B2D28] text-white text-xs font-semibold cursor-pointer">
                        {uploadBusyKey === slot.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A3E635]" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-[#A3E635]" />
                        )}
                        <span>Upload picture</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={(e) => handleWorkSlotImageUpload(activeService.id, slot.id, e)}
                          className="sr-only"
                        />
                      </label>

                      {slot.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveWorkSlot(activeService.id, slot.id, { imageUrl: '' })
                          }
                          className="px-3 py-2 rounded-lg border border-[#DCD9CF] text-xs font-semibold text-[#4D5048] hover:text-red-700"
                        >
                          Clear picture
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#171815]">
                          Card label
                        </label>
                        <input
                          type="text"
                          value={slot.slotTitle}
                          onChange={(e) =>
                            updateActiveWorkSlot(activeService.id, slot.id, {
                              slotTitle: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#171815]">
                          Client / Project title
                        </label>
                        <input
                          type="text"
                          value={slot.clientPlaceholder}
                          onChange={(e) =>
                            updateActiveWorkSlot(activeService.id, slot.id, {
                              clientPlaceholder: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#171815]">
                          Live website or YouTube link
                        </label>
                        <div className="mt-1 flex items-center gap-1.5">
                          <input
                            type="url"
                            value={slot.projectUrl || ''}
                            placeholder="https://clientwebsite.com or YouTube URL"
                            onChange={(e) =>
                              updateActiveWorkSlot(activeService.id, slot.id, {
                                projectUrl: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                          />
                          {safeProjHref && (
                            <a
                              href={safeProjHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Open project link"
                              className="p-2 rounded-lg border border-[#DCD9CF] hover:bg-[#ECEAE3]"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#171815]">
                          Button text
                        </label>
                        <input
                          type="text"
                          value={slot.projectLinkLabel}
                          onChange={(e) =>
                            updateActiveWorkSlot(activeService.id, slot.id, {
                              projectLinkLabel: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-[#171815]">
                        <Video className="w-3.5 h-3.5 text-[#3B5E0B]" aria-hidden="true" />
                        <span>Direct MP4 Video URL (optional — plays inside the card)</span>
                      </label>
                      <input
                        type="url"
                        value={slot.videoUrl || ''}
                        placeholder="https://.../demo-video.mp4"
                        onChange={(e) =>
                          updateActiveWorkSlot(activeService.id, slot.id, {
                            videoUrl: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#171815]">
                        What you built (summary)
                      </label>
                      <textarea
                        rows={2}
                        value={slot.descriptionPlaceholder}
                        onChange={(e) =>
                          updateActiveWorkSlot(activeService.id, slot.id, {
                            descriptionPlaceholder: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#171815]">
                        Verified outcome / feedback
                      </label>
                      <textarea
                        rows={2}
                        value={slot.outcomePlaceholder}
                        onChange={(e) =>
                          updateActiveWorkSlot(activeService.id, slot.id, {
                            outcomePlaceholder: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 4: TESTIMONIALS */}
        {activeTab === 'testimonials' && (
          <section className="mt-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#171815]">
                  Client Testimonials ({draft.testimonials.length})
                </h2>
                <p className="mt-1 text-sm text-[#4D5048]">
                  Add or edit real client reviews and click <strong>Save Testimonials</strong> to
                  publish them immediately.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={addTestimonial}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171815] hover:bg-[#2B2D28] text-white text-xs sm:text-sm font-semibold transition-colors min-h-[44px]"
                >
                  <Plus className="w-4 h-4 text-[#A3E635]" />
                  <span>Add Testimonial</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSection(
                      { testimonials: draft.testimonials },
                      'Testimonials',
                      'testimonials'
                    )
                  }
                  disabled={savingKey !== null}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] hover:bg-[#93D826] disabled:opacity-60 text-xs sm:text-sm font-semibold text-[#171815] transition-colors whitespace-nowrap min-h-[44px]"
                >
                  {savingKey === 'testimonials' ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {savingKey === 'testimonials' ? 'Saving...' : 'Save Testimonials'}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {draft.testimonials.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#DCD9CF] bg-white p-5 sm:p-6 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={item.slotLabel}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          testimonials: prev.testimonials.map((t) =>
                            t.id === item.id ? { ...t, slotLabel: e.target.value } : t
                          ),
                        }))
                      }
                      className="font-semibold text-xs text-[#3B5E0B] bg-[#F7F6F2] rounded-md border border-[#DCD9CF] px-2.5 py-1 flex-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          testimonials: prev.testimonials.filter((t) => t.id !== item.id),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C7066] hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#171815]">
                      Client quote
                    </label>
                    <textarea
                      rows={3}
                      value={item.quotePlaceholder}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          testimonials: prev.testimonials.map((t) =>
                            t.id === item.id ? { ...t, quotePlaceholder: e.target.value } : t
                          ),
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#171815]">
                        Client name
                      </label>
                      <input
                        type="text"
                        value={item.clientNamePlaceholder}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((t) =>
                              t.id === item.id
                                ? { ...t, clientNamePlaceholder: e.target.value }
                                : t
                            ),
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#171815]">
                        Role &amp; Business
                      </label>
                      <input
                        type="text"
                        value={item.businessRolePlaceholder}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((t) =>
                              t.id === item.id
                                ? { ...t, businessRolePlaceholder: e.target.value }
                                : t
                            ),
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#171815]">
                      Service provided
                    </label>
                    <input
                      type="text"
                      value={item.serviceTagPlaceholder}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          testimonials: prev.testimonials.map((t) =>
                            t.id === item.id ? { ...t, serviceTagPlaceholder: e.target.value } : t
                          ),
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#DCD9CF] px-3 py-2 text-base sm:text-sm bg-[#F7F6F2]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
