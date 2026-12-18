export interface WorkProjectSlot {
  id: string;
  slotTitle: string;
  clientPlaceholder: string;
  imageUrl?: string;
  imagePlaceholderLabel: string;
  imageInstructions: string;
  projectUrl?: string;
  projectLinkLabel: string;
  projectLinkPlaceholder: string;
  videoUrl?: string;
  descriptionPlaceholder: string;
  outcomePlaceholder: string;
}

export interface ServiceWithWork {
  id: string;
  number: string;
  shortTabLabel: string;
  title: string;
  selectValue: string;
  plainSummary: string;
  howItHelps: string;
  workSlots: WorkProjectSlot[];
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface TestimonialPlaceholder {
  id: string;
  slotLabel: string;
  quotePlaceholder: string;
  clientNamePlaceholder: string;
  businessRolePlaceholder: string;
  serviceTagPlaceholder: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SocialLinkPlaceholder {
  platform: string;
  placeholderLabel: string;
  href: string;
  iconUrl?: string;
}

export interface FounderProfile {
  name: string;
  role: string;
  company: string;
  headshotUrl: string;
  aboutImageUrl?: string;
  introVideoUrl: string;
  introVideoPlaceholderLabel: string;
  bookingUrl: string;
  bookingButtonLabel: string;
  bookingPlaceholderLabel: string;
  linkedinPlaceholderLabel: string;
  linkedinUrl: string;
}

export interface ContactDetails {
  emailAddress: string;
  emailPlaceholderNotice: string;
  locationLabel: string;
  responseExpectation: string;
}

export interface PortfolioSiteContent {
  founder: FounderProfile;
  contact: ContactDetails;
  socialLinks: SocialLinkPlaceholder[];
  services: ServiceWithWork[];
  testimonials: TestimonialPlaceholder[];
}

export function getSafeHref(url: string | undefined, fallback = '#contact'): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function getSafeImageSrc(src: string | undefined): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function getSafeEmailAddress(email: string | undefined): string {
  if (!email) return '';
  const cleaned = email.replace(/[\r\n\t\s]+/g, '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned) ? cleaned : '';
}

export function getYouTubeEmbedUrl(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0] ?? '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') ?? '';
      } else if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] ?? '';
      }
    }
    if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return `https://www.youtube.com/embed/${videoId}?rel=0`;
    }
  } catch {
    return null;
  }
  return null;
}

export const FOUNDER_PROFILE: FounderProfile = {
  name: 'Gift Kalu',
  role: 'Founder & Owner',
  company: 'SpeedServ Media & Marketing',
  headshotUrl: '',
  aboutImageUrl: '/src/assets/images/about_partner_collaboration_fast.webp',
  introVideoUrl: '',
  introVideoPlaceholderLabel: 'Add 30s founder intro video (YouTube or MP4)',
  bookingUrl: '',
  bookingButtonLabel: 'Book a 15-min call with me',
  bookingPlaceholderLabel: 'Calendar Link Placeholder [Add Calendly / Cal.com URL]',
  linkedinPlaceholderLabel: 'Connect with me on LinkedIn [Add URL]',
  linkedinUrl: '#contact',
};

export const CONTACT_PLACEHOLDERS: ContactDetails = {
  emailAddress: 'hello@yourdomain-placeholder.com',
  emailPlaceholderNotice: 'Editable email placeholder — update via Owner Admin or siteContent.ts',
  locationLabel: '[Your City / Service Area Placeholder]',
  responseExpectation: 'I usually reply within 1 business day (update to match your schedule)',
};

export const SOCIAL_LINK_PLACEHOLDERS: SocialLinkPlaceholder[] = [
  {
    platform: 'LinkedIn',
    placeholderLabel: 'LinkedIn [URL Placeholder]',
    href: '#contact',
  },
  {
    platform: 'Instagram',
    placeholderLabel: 'Instagram [URL Placeholder]',
    href: '#contact',
  },
  {
    platform: 'Facebook',
    placeholderLabel: 'Facebook [URL Placeholder]',
    href: '#contact',
  },
];

export const NAV_LINKS = [
  { label: 'Services & Work', href: '#services-work' },
  { label: 'Process', href: '#process' },
  { label: 'Reviews', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

export const SERVICES_WITH_WORK: ServiceWithWork[] = [
  {
    id: 'website-design',
    number: '01',
    shortTabLabel: 'Websites',
    title: 'Website design and development',
    selectValue: 'Website design and development',
    plainSummary:
      'If someone visits your website today and leaves confused, that customer goes to a competitor. I design fast, mobile-first websites that explain what you do in seconds and make it effortless to call, book, or message you.',
    howItHelps:
      'Your business looks established from the very first glance—easy for people on phones to trust, and simple for you to maintain.',
    workSlots: [
      {
        id: 'web-project-1',
        slotTitle: 'Website Project 01 · Picture + Live Link',
        clientPlaceholder: '[Client Name Placeholder — Website Project]',
        imagePlaceholderLabel: 'Project Picture Placeholder',
        imageInstructions: 'Upload a screenshot in Owner Admin or add an image URL.',
        projectLinkLabel: 'Click here to see live website',
        projectLinkPlaceholder: '[Website Link Placeholder — e.g. https://clientwebsite.com]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Explain what the client needed and the website pages you built.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Share real post-launch results or client feedback.]',
      },
      {
        id: 'web-project-2',
        slotTitle: 'Website Project 02 · Picture + Video/Demo Link',
        clientPlaceholder: '[Client Name Placeholder — Website or Walkthrough]',
        imagePlaceholderLabel: 'Project Picture / Thumbnail Placeholder',
        imageInstructions: 'Upload a screenshot or video cover picture in Owner Admin.',
        projectLinkLabel: 'Click here to see walkthrough',
        projectLinkPlaceholder: '[Video / YouTube / Live Link Placeholder — paste any URL]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Describe the project or walkthrough shown in the link.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Add verified results or client feedback.]',
      },
    ],
  },
  {
    id: 'sales-funnel',
    number: '02',
    shortTabLabel: 'Sales funnels',
    title: 'Sales pages and sales funnel building',
    selectValue: 'Sales pages and sales funnel building',
    plainSummary:
      'Sending ads or social media traffic to a crowded homepage wastes good attention. A sales funnel is simply a focused set of pages built around one offer—answering customer questions and guiding them to book or buy.',
    howItHelps:
      'Instead of letting prospects wander off, every section gives them the confidence to take the next step with you.',
    workSlots: [
      {
        id: 'funnel-project-1',
        slotTitle: 'Sales Funnel 01 · Picture + Live Link',
        clientPlaceholder: '[Client Name Placeholder — Sales Page / Funnel]',
        imagePlaceholderLabel: 'Funnel Picture Placeholder',
        imageInstructions: 'Upload a screenshot of the sales page in Owner Admin.',
        projectLinkLabel: 'Click here to see sales funnel',
        projectLinkPlaceholder: '[Funnel Link Placeholder — e.g. https://offerpage.com]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Describe the offer page, lead capture, or booking flow you built.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Share real verified booking or inquiry notes.]',
      },
      {
        id: 'funnel-project-2',
        slotTitle: 'Sales Funnel 02 · Picture + YouTube / Video Link',
        clientPlaceholder: '[Client Name Placeholder — Funnel Walkthrough]',
        imagePlaceholderLabel: 'Funnel Thumbnail Picture Placeholder',
        imageInstructions: 'Upload a cover picture or preview screenshot in Owner Admin.',
        projectLinkLabel: 'Click here to see demo video',
        projectLinkPlaceholder: '[YouTube or Video Link Placeholder — paste any URL]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Explain the customer journey highlighted in this video or link.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Add real client feedback or verified results.]',
      },
    ],
  },
  {
    id: 'google-business-profile',
    number: '03',
    shortTabLabel: 'Google Profile',
    title: 'Google Business Profile setup and optimization',
    selectValue: 'Google Business Profile setup and optimization',
    plainSummary:
      'Before customers ever click a website, they look at Google Search and Google Maps. I set up and clean up your Google Business Profile—your categories, services, hours, and photos—so local buyers find accurate info and call you first.',
    howItHelps:
      'Puts your business clearly in front of nearby customers right when they are actively looking for help.',
    workSlots: [
      {
        id: 'gbp-project-1',
        slotTitle: 'Google Profile 01 · Picture + Listing Link',
        clientPlaceholder: '[Client Name Placeholder — Google Business Profile]',
        imagePlaceholderLabel: 'Profile Screenshot Placeholder',
        imageInstructions: 'Upload an approved listing screenshot in Owner Admin.',
        projectLinkLabel: 'Click here to see Google listing',
        projectLinkPlaceholder: '[Google Maps / Profile Link Placeholder — paste listing URL]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Describe the profile setup, categories, photos, and service list improvements.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Add real verified local visibility notes or client feedback.]',
      },
      {
        id: 'gbp-project-2',
        slotTitle: 'Google Profile 02 · Picture + Walkthrough Link',
        clientPlaceholder: '[Client Name Placeholder — Local Search Setup]',
        imagePlaceholderLabel: 'Listing Picture / Thumbnail Placeholder',
        imageInstructions: 'Upload a before/after snapshot in Owner Admin.',
        projectLinkLabel: 'Click here to see walkthrough',
        projectLinkPlaceholder: '[YouTube / Case Study Link Placeholder — paste any URL]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Explain the local search improvements shown in this project.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Share verified client feedback here.]',
      },
    ],
  },
  {
    id: 'ecommerce',
    number: '04',
    shortTabLabel: 'Ecommerce',
    title: 'Ecommerce website building',
    selectValue: 'Ecommerce website building',
    plainSummary:
      'A clunky shopping cart costs you orders every single day. I build clean ecommerce stores where shoppers can browse your products on their phone, pick options without guesswork, and pay smoothly in a few taps.',
    howItHelps:
      'Gives you an online storefront you are proud to share, built for smooth browsing from product page to checkout.',
    workSlots: [
      {
        id: 'ecom-project-1',
        slotTitle: 'Ecommerce Store 01 · Picture + Store Link',
        clientPlaceholder: '[Client Name Placeholder — Online Storefront]',
        imagePlaceholderLabel: 'Storefront Picture Placeholder',
        imageInstructions: 'Upload a screenshot of the ecommerce store in Owner Admin.',
        projectLinkLabel: 'Click here to see online store',
        projectLinkPlaceholder: '[Store Link Placeholder — e.g. https://clientstore.com]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Describe the product catalog, collections, and mobile checkout you built.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Add real post-launch store details or client feedback.]',
      },
      {
        id: 'ecom-project-2',
        slotTitle: 'Ecommerce Store 02 · Picture + Video Demo Link',
        clientPlaceholder: '[Client Name Placeholder — Store Walkthrough]',
        imagePlaceholderLabel: 'Store Demo Picture Placeholder',
        imageInstructions: 'Upload a cover image of the checkout flow in Owner Admin.',
        projectLinkLabel: 'Click here to see store demo',
        projectLinkPlaceholder: '[YouTube or Video Link Placeholder — paste any URL]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Note what shoppers experience in this store walkthrough.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Share verified client feedback here.]',
      },
    ],
  },
  {
    id: 'digital-marketing',
    number: '05',
    shortTabLabel: 'Marketing',
    title: 'Digital marketing',
    selectValue: 'Digital marketing',
    plainSummary:
      'Even the best website needs steady traffic. I run practical digital marketing campaigns across search and social channels with clear, honest messaging that speaks directly to the customers you want to attract.',
    howItHelps:
      'Brings qualified visitors to your website, sales funnel, or online store without burning money on guesswork.',
    workSlots: [
      {
        id: 'mkt-project-1',
        slotTitle: 'Marketing Campaign 01 · Picture + Campaign Link',
        clientPlaceholder: '[Client Name Placeholder — Digital Campaign]',
        imagePlaceholderLabel: 'Campaign Picture Placeholder',
        imageInstructions: 'Upload a campaign creative or ad visual in Owner Admin.',
        projectLinkLabel: 'Click here to see campaign',
        projectLinkPlaceholder: '[Campaign / Post / Landing Link Placeholder — paste any URL]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Describe the campaign audience, channels used, and messaging.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Add verified campaign observations or client feedback.]',
      },
      {
        id: 'mkt-project-2',
        slotTitle: 'Marketing Campaign 02 · Picture + Video Ad Link',
        clientPlaceholder: '[Client Name Placeholder — Video Ad / Reel]',
        imagePlaceholderLabel: 'Video Ad Picture / Thumbnail Placeholder',
        imageInstructions: 'Upload a cover picture from the campaign video in Owner Admin.',
        projectLinkLabel: 'Click here to see video',
        projectLinkPlaceholder: '[YouTube or Video Link Placeholder — paste any URL]',
        descriptionPlaceholder:
          '[Project Summary Placeholder: Summarize the promo video or campaign breakdown linked here.]',
        outcomePlaceholder:
          '[Verified Outcome Placeholder: Add real client feedback or verified notes here.]',
      },
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Learn about your business',
    description:
      'Before touching any design, I listen. We talk about what you sell, who your best customers are, and what is currently stopping people from reaching out.',
  },
  {
    number: '02',
    title: 'Plan the right solution',
    description:
      'I tell you honestly what you need—and what you can skip. Whether your fastest win is fixing your Google Business Profile, launching a sales funnel, or rebuilding your website, we agree on a clear plan first.',
  },
  {
    number: '03',
    title: 'Design and build',
    description:
      'I write clear copy that sounds like your business, design mobile-ready pages, and handle the entire build so you never have to chase freelancers or decode tech jargon.',
  },
  {
    number: '04',
    title: 'Launch and support',
    description:
      'We test every link, form, and screen on phones and laptops before going live. Afterward, I stick around to walk you through everything and support your next stage of growth.',
  },
];

export const TESTIMONIAL_PLACEHOLDERS: TestimonialPlaceholder[] = [
  {
    id: 'review-slot-1',
    slotLabel: 'Client Review Slot 01 · Replace with real quote',
    quotePlaceholder:
      '“[Client Quote Placeholder: Add a real quote describing what it was like working with Gift Kalu at SpeedServ Media & Marketing and what improved after launch.]”',
    clientNamePlaceholder: '[Client Full Name Placeholder]',
    businessRolePlaceholder: '[Role & Business Name Placeholder]',
    serviceTagPlaceholder: 'Website design and development',
  },
  {
    id: 'review-slot-2',
    slotLabel: 'Client Review Slot 02 · Replace with real quote',
    quotePlaceholder:
      '“[Client Quote Placeholder: Share real feedback from a client whose sales funnel, Google Business Profile, or ecommerce store you built or improved.]”',
    clientNamePlaceholder: '[Client Full Name Placeholder]',
    businessRolePlaceholder: '[Role & Business Name Placeholder]',
    serviceTagPlaceholder: 'Sales funnel · Google Business Profile',
  },
  {
    id: 'review-slot-3',
    slotLabel: 'Client Review Slot 03 · Replace with real quote',
    quotePlaceholder:
      '“[Client Quote Placeholder: Add a third verified client comment once available—avoid inventing reviews or numbers.]”',
    clientNamePlaceholder: '[Client Full Name Placeholder]',
    businessRolePlaceholder: '[Role & Business Name Placeholder]',
    serviceTagPlaceholder: 'Ecommerce · Digital marketing',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-timeline',
    question: 'How long does it take to build a website or sales funnel?',
    answer:
      'Most focused websites, sales funnels, and Google Business Profile setups take one to three weeks once we agree on the plan and have your business details. Larger ecommerce stores with big product catalogs are given a clear timeline upfront so nothing catches you off guard.',
  },
  {
    id: 'faq-sales-funnel',
    question: 'What is a sales funnel in plain English—and do I really need one?',
    answer:
      'A sales funnel is just a focused set of pages built to walk a visitor toward one decision—like booking a call, requesting a quote, or buying an offer. You do not always need one if a straightforward website fits better, so I only recommend it when it makes sense for your business.',
  },
  {
    id: 'faq-existing-site',
    question: 'Can you fix my existing website or Google Business Profile instead of starting from scratch?',
    answer:
      'Yes. If you already have a website, ecommerce store, or Google Business Profile that feels slow or hard to navigate, I will look at what is already working and fix or refresh only what needs work.',
  },
  {
    id: 'faq-prepare',
    question: 'What do I need to prepare before we start working together?',
    answer:
      'Nothing technical. A short conversation about what you sell, who your customers are, any photos or videos you already have, and a couple of businesses whose style you like is plenty to get moving.',
  },
  {
    id: 'faq-support',
    question: 'What happens once my site or campaign goes live?',
    answer:
      'You get full access to everything we build, plus a straightforward walkthrough so you feel comfortable using it. I also remain available at SpeedServ Media & Marketing whenever you want updates, fresh campaigns, or ongoing support.',
  },
];

export const DEFAULT_SITE_CONTENT: PortfolioSiteContent = {
  founder: FOUNDER_PROFILE,
  contact: CONTACT_PLACEHOLDERS,
  socialLinks: SOCIAL_LINK_PLACEHOLDERS,
  services: SERVICES_WITH_WORK,
  testimonials: TESTIMONIAL_PLACEHOLDERS,
};

export function mergeSiteContent(
  overrides: Partial<PortfolioSiteContent> | null | undefined
): PortfolioSiteContent {
  if (!overrides || typeof overrides !== 'object') {
    return DEFAULT_SITE_CONTENT;
  }

  return {
    founder: { ...FOUNDER_PROFILE, ...(overrides.founder || {}) },
    contact: { ...CONTACT_PLACEHOLDERS, ...(overrides.contact || {}) },
    socialLinks:
      Array.isArray(overrides.socialLinks) && overrides.socialLinks.length > 0
        ? overrides.socialLinks
        : SOCIAL_LINK_PLACEHOLDERS,
    services:
      Array.isArray(overrides.services) && overrides.services.length > 0
        ? overrides.services
        : SERVICES_WITH_WORK,
    testimonials:
      Array.isArray(overrides.testimonials) && overrides.testimonials.length > 0
        ? overrides.testimonials
        : TESTIMONIAL_PLACEHOLDERS,
  };
}
