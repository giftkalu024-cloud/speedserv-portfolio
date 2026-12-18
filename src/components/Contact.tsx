import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Copy,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  type ContactDetails,
  type FounderProfile,
  getSafeEmailAddress,
  getSafeHref,
  type ServiceWithWork,
  type SocialLinkPlaceholder,
} from '../data/siteContent';
import { SocialPlatformIcon } from './SocialPlatformIcon';

interface ContactProps {
  founder: FounderProfile;
  contact: ContactDetails;
  services: ServiceWithWork[];
  socialLinks: SocialLinkPlaceholder[];
  preselectedService: string;
}

interface FormValues {
  name: string;
  email: string;
  business: string;
  service: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  service?: string;
  message?: string;
}

interface SubmissionResult {
  values: FormValues;
  mode: 'email' | 'supabase' | 'saved_locally' | 'client_fallback';
  statusMessage: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Contact({
  founder,
  contact,
  services,
  socialLinks,
  preselectedService,
}: ContactProps) {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    business: '',
    service: preselectedService || '',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submission, setSubmission] = useState<SubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const safeBookingHref = getSafeHref(founder.bookingUrl, '');
  const hasBookingLink = safeBookingHref.startsWith('http') || safeBookingHref.startsWith('/');
  const safeContactEmail = getSafeEmailAddress(contact.emailAddress);

  useEffect(() => {
    if (preselectedService) {
      setValues((prev) => ({ ...prev, service: preselectedService }));
      setSubmission(null);
    }
  }, [preselectedService]);

  const validate = (form: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address (for example, you@company.com).';
    }
    if (!form.service.trim()) {
      nextErrors.service = 'Please select the service you are interested in.';
    }
    if (!form.message.trim()) {
      nextErrors.message = 'Please share a brief note about what you need help with.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const cleanedValues: FormValues = {
      name: values.name.trim(),
      email: values.email.trim(),
      business: values.business.trim(),
      service: values.service,
      message: values.message.trim(),
    };

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanedValues),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: 'email' | 'supabase' | 'saved_locally';
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setSubmitError(
          data.error || 'Could not submit right now. Please try again or use direct email.'
        );
        return;
      }

      setSubmission({
        values: cleanedValues,
        mode: data.mode || 'saved_locally',
        statusMessage:
          data.message ||
          'Your inquiry has been received. You can also send a direct copy via your email app below.',
      });
      setCopied(false);
    } catch {
      setSubmission({
        values: cleanedValues,
        mode: 'client_fallback',
        statusMessage:
          'Unable to reach the form server right now. Use the button below to send your inquiry directly with your email app.',
      });
      setCopied(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildMailtoHref = (data: FormValues) => {
    const subject = encodeURIComponent(
      `SpeedServ Inquiry: ${data.service}${data.business ? ` — ${data.business}` : ''}`
    );
    const body = encodeURIComponent(
      [
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Business: ${data.business || 'Not provided'}`,
        `Service of interest: ${data.service}`,
        '',
        'Message:',
        data.message,
      ].join('\n')
    );
    return safeContactEmail
      ? `mailto:${safeContactEmail}?subject=${subject}&body=${body}`
      : '#contact';
  };

  const handleCopySummary = async () => {
    if (!submission) return;
    const text = [
      `To: ${safeContactEmail || contact.emailAddress}`,
      `Name: ${submission.values.name}`,
      `Email: ${submission.values.email}`,
      `Business: ${submission.values.business || 'Not provided'}`,
      `Service of interest: ${submission.values.service}`,
      `Message: ${submission.values.message}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="py-12 sm:py-24 bg-[#EFF4E5]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        {/* Strategic Social channels bar at the top of the Contact hub */}
        {socialLinks.length > 0 && (
          <div className="mb-8 sm:mb-10 rounded-2xl border border-[#D8E2C7] bg-white p-5 sm:p-7">
            <div className="pb-4 border-b border-[#ECEAE3]">
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#171815]">
                Social channels
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#4D5048]">
                Connect or message directly on your preferred platform.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {socialLinks.map((social, idx) => {
                const safeHref = getSafeHref(social.href, '#contact');
                const isExternal = safeHref.startsWith('http');
                return (
                  <a
                    key={`${social.platform}-${idx}`}
                    href={safeHref}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="btn-3d-surface group flex items-center justify-between gap-3 rounded-xl bg-[#F7F6F2] hover:bg-[#FAFBF8] px-4 py-3 text-[#171815] min-h-[58px] min-w-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SocialPlatformIcon
                        platform={social.platform}
                        href={social.href}
                        iconUrl={social.iconUrl}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#3B5E0B] leading-tight">
                          {social.platform}
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-[#171815] break-words [overflow-wrap:anywhere] leading-snug">
                          {social.placeholderLabel || social.platform}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 shrink-0 text-[#4D5048] group-hover:text-[#171815] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left column: Invitation, Discovery Call booking, & editable email */}
          <div className="lg:col-span-5 min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#3B5E0B]">Contact</p>
            <h2 className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#171815] text-balance">
              Ready to get started? Tell me what you’re{' '}
              <span className="relative inline-block">
                <span className="relative z-10">working on</span>
                <span
                  aria-hidden="true"
                  className="animate-underline-pulse absolute left-0 right-0 bottom-0.5 h-2 bg-[#A3E635]/70 -z-0 rounded-xs"
                />
              </span>
              .
            </h2>
            <p className="mt-3 sm:mt-4 text-[15px] sm:text-base text-[#4D5048] leading-relaxed">
              Send me a quick note about your business—even if you are not completely sure which
              service fits best yet. I’ll reply with practical ideas for your next step and zero
              pressure.
            </p>

            <div className="mt-6 sm:mt-8 rounded-2xl border border-[#D8E2C7] bg-white p-5 sm:p-6 space-y-4 sm:space-y-5">
              {/* Direct Discovery Call Calendar Booking */}
              <div>
                <p className="text-xs font-semibold text-[#6C7066]">
                  15-minute discovery call
                </p>
                {hasBookingLink ? (
                  <a
                    href={safeBookingHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-3d-dark mt-2.5 mb-1 w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-3 rounded-xl sm:rounded-lg bg-[#171815] hover:bg-[#2B2D28] text-white text-sm font-semibold min-h-[46px]"
                  >
                    <Calendar className="w-4 h-4 text-[#A3E635] shrink-0" aria-hidden="true" />
                    <span>{founder.bookingButtonLabel}</span>
                  </a>
                ) : (
                  <div className="mt-1.5 flex items-start gap-2.5 text-sm text-[#4D5048]">
                    <Calendar className="w-4 h-4 text-[#3B5E0B] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{founder.bookingPlaceholderLabel}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#ECEAE3]">
                <p className="text-xs font-semibold text-[#6C7066]">Direct email</p>
                <a
                  href={safeContactEmail ? `mailto:${safeContactEmail}` : '#contact'}
                  className="mt-1.5 inline-flex items-center gap-2 text-base font-semibold text-[#171815] hover:text-[#3B5E0B] underline underline-offset-4 decoration-[#DCD9CF] hover:decoration-[#3B5E0B] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 shrink-0 text-[#3B5E0B]" aria-hidden="true" />
                  <span>{contact.emailAddress}</span>
                </a>
                <p className="mt-1.5 text-xs text-[#6C7066]">
                  {contact.emailPlaceholderNotice}
                </p>
              </div>

              <div className="pt-4 border-t border-[#ECEAE3]">
                <p className="text-xs font-semibold text-[#6C7066]">Service area</p>
                <p className="mt-1 text-sm text-[#171815]">{contact.locationLabel}</p>
              </div>

              <div className="pt-4 border-t border-[#ECEAE3]">
                <p className="text-xs font-semibold text-[#6C7066]">Response time</p>
                <p className="mt-1 text-sm text-[#4D5048]">
                  {contact.responseExpectation}
                </p>
              </div>
            </div>
          </div>

          {/* Right column: Validated contact form connected to /api/contact */}
          <div className="lg:col-span-7 min-w-0">
            <div className="rounded-2xl border border-[#D8E2C7] bg-white p-5 sm:p-8 overflow-hidden">
              <AnimatePresence mode="wait">
                {submission ? (
                  <motion.div
                    key="contact-submitted"
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div className="flex items-start gap-3.5">
                      <svg
                        viewBox="0 0 28 28"
                        fill="none"
                        aria-hidden="true"
                        className="w-7 h-7 shrink-0 mt-0.5"
                      >
                        <motion.circle
                          cx="14"
                          cy="14"
                          r="12"
                          fill="#ECF8D3"
                          stroke="#3B5E0B"
                          strokeWidth="2"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        />
                        <motion.path
                          d="M8.5 14.5L12.2 18L19.5 10.5"
                          stroke="#3B5E0B"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.35, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </svg>
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-[#171815]">
                          {submission.mode === 'email'
                            ? 'Message sent'
                            : submission.mode === 'supabase'
                              ? 'Message received'
                              : 'Inquiry saved'}
                        </h3>
                        <p className="mt-2 text-sm sm:text-base text-[#4D5048] leading-relaxed">
                          {submission.statusMessage}
                        </p>
                      </div>
                    </div>

                    <dl className="rounded-xl border border-[#DCD9CF] bg-[#F7F6F2] p-5 space-y-3 text-sm">
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="font-medium text-[#6C7066]">Name</dt>
                        <dd className="font-semibold text-[#171815]">{submission.values.name}</dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="font-medium text-[#6C7066]">Email</dt>
                        <dd className="font-semibold text-[#171815]">{submission.values.email}</dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="font-medium text-[#6C7066]">Business</dt>
                        <dd className="font-semibold text-[#171815]">
                          {submission.values.business || 'Not provided'}
                        </dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="font-medium text-[#6C7066]">Service of interest</dt>
                        <dd className="font-semibold text-[#171815]">
                          {submission.values.service}
                        </dd>
                      </div>
                      <div className="pt-2 border-t border-[#DCD9CF]">
                        <dt className="font-medium text-[#6C7066]">Message</dt>
                        <dd className="mt-1 text-[#171815] whitespace-pre-wrap leading-relaxed">
                          {submission.values.message}
                        </dd>
                      </div>
                    </dl>

                    <div className="pb-1 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3.5">
                      <a
                        href={buildMailtoHref(submission.values)}
                        className="btn-3d-lime w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] rounded-xl sm:rounded-lg min-h-[46px]"
                      >
                        <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Open in email app</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="btn-3d-surface w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#171815] bg-[#ECEAE3] hover:bg-[#E2DFD5] rounded-xl sm:rounded-lg min-h-[46px]"
                      >
                        <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{copied ? 'Copied details' : 'Copy message details'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubmission(null)}
                        className="w-full sm:w-auto inline-flex items-center justify-center px-3 py-3 text-sm font-medium text-[#4D5048] hover:text-[#171815] underline underline-offset-4 min-h-[44px]"
                      >
                        Send another note
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-lg border border-red-700/40 bg-red-50 px-4 py-3 flex items-start gap-2.5 text-sm text-red-800"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* Name */}
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-semibold text-[#171815]"
                        >
                          Name <span className="text-[#3B5E0B]">*</span>
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          required
                          value={values.name}
                          onChange={(e) => {
                            setValues((prev) => ({ ...prev, name: e.target.value }));
                            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                          }}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'contact-name-error' : undefined}
                          placeholder="Your full name"
                          className={`mt-2 w-full rounded-lg border px-4 py-3 text-base text-[#171815] bg-[#F7F6F2] placeholder:text-[#6C7066] transition-colors ${
                            errors.name ? 'border-red-700' : 'border-[#DCD9CF] focus:border-[#171815]'
                          }`}
                        />
                        {errors.name && (
                          <p
                            id="contact-name-error"
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-semibold text-[#171815]"
                        >
                          Email <span className="text-[#3B5E0B]">*</span>
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={values.email}
                          onChange={(e) => {
                            setValues((prev) => ({ ...prev, email: e.target.value }));
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'contact-email-error' : undefined}
                          placeholder="you@yourbusiness.com"
                          className={`mt-2 w-full rounded-lg border px-4 py-3 text-base text-[#171815] bg-[#F7F6F2] placeholder:text-[#6C7066] transition-colors ${
                            errors.email ? 'border-red-700' : 'border-[#DCD9CF] focus:border-[#171815]'
                          }`}
                        />
                        {errors.email && (
                          <p
                            id="contact-email-error"
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* Business */}
                      <div>
                        <label
                          htmlFor="contact-business"
                          className="block text-sm font-semibold text-[#171815]"
                        >
                          Business name{' '}
                          <span className="text-xs font-normal text-[#6C7066]">(Optional)</span>
                        </label>
                        <input
                          id="contact-business"
                          name="business"
                          type="text"
                          autoComplete="organization"
                          value={values.business}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, business: e.target.value }))
                          }
                          placeholder="Your company or store name"
                          className="mt-2 w-full rounded-lg border border-[#DCD9CF] focus:border-[#171815] px-4 py-3 text-base text-[#171815] bg-[#F7F6F2] placeholder:text-[#6C7066] transition-colors"
                        />
                      </div>

                      {/* Service of interest */}
                      <div>
                        <label
                          htmlFor="contact-service"
                          className="block text-sm font-semibold text-[#171815]"
                        >
                          Service of interest <span className="text-[#3B5E0B]">*</span>
                        </label>
                        <select
                          id="contact-service"
                          name="service"
                          required
                          value={values.service}
                          onChange={(e) => {
                            setValues((prev) => ({ ...prev, service: e.target.value }));
                            if (errors.service) {
                              setErrors((prev) => ({ ...prev, service: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(errors.service)}
                          aria-describedby={errors.service ? 'contact-service-error' : undefined}
                          className={`mt-2 w-full rounded-lg border px-4 py-3 text-base text-[#171815] bg-[#F7F6F2] transition-colors ${
                            errors.service
                              ? 'border-red-700'
                              : 'border-[#DCD9CF] focus:border-[#171815]'
                          }`}
                        >
                          <option value="">Choose a service</option>
                          {services.map((service) => (
                            <option key={service.id} value={service.selectValue}>
                              {service.title}
                            </option>
                          ))}
                          <option value="Not sure yet — help me choose">
                            Not sure yet — help me choose
                          </option>
                        </select>
                        {errors.service && (
                          <p
                            id="contact-service-error"
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.service}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Message */}
                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-semibold text-[#171815]"
                      >
                        Message <span className="text-[#3B5E0B]">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        required
                        value={values.message}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, message: e.target.value }));
                          if (errors.message) {
                            setErrors((prev) => ({ ...prev, message: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? 'contact-message-error' : undefined}
                        placeholder="Briefly describe what your business does and what you would like to build or improve."
                        className={`mt-2 w-full rounded-lg border px-4 py-3 text-base text-[#171815] bg-[#F7F6F2] placeholder:text-[#6C7066] transition-colors ${
                          errors.message
                            ? 'border-red-700'
                            : 'border-[#DCD9CF] focus:border-[#171815]'
                        }`}
                      />
                      {errors.message && (
                        <p
                          id="contact-message-error"
                          className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    <div className="pt-2 pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-3d-lime btn-3d-float w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-[#171815] bg-[#A3E635] hover:bg-[#93D826] disabled:opacity-60 rounded-xl sm:rounded-lg min-h-[50px] whitespace-nowrap"
                      >
                        {!isSubmitting && (
                          <span
                            aria-hidden="true"
                            className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                          />
                        )}
                        {isSubmitting ? (
                          <>
                            <Loader2 className="relative z-10 w-4 h-4 animate-spin" aria-hidden="true" />
                            <span className="relative z-10">Sending...</span>
                          </>
                        ) : (
                          <>
                            <Send className="relative z-10 w-4 h-4" aria-hidden="true" />
                            <span className="relative z-10">Send message</span>
                          </>
                        )}
                      </button>

                      <p className="text-xs text-[#6C7066] leading-relaxed max-w-xs">
                        Validated inquiries are delivered straight to {founder.name}’s Owner Admin
                        inbox.
                      </p>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
