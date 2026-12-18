import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { getSafeImageSrc } from '../data/siteContent';

export type SocialBrandId =
  | 'linkedin'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'x'
  | 'tiktok'
  | 'whatsapp'
  | 'threads'
  | 'pinterest'
  | 'snapchat'
  | 'telegram'
  | 'github'
  | 'dribbble'
  | 'behance'
  | 'google';

interface BrandMatchRule {
  id: SocialBrandId;
  label: string;
  namePatterns: RegExp[];
  hostPatterns: RegExp[];
}

const BRAND_RULES: BrandMatchRule[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    namePatterns: [/\blinkedin\b/i, /\blinked\s*in\b/i],
    hostPatterns: [/linkedin\.com$/i, /lnkd\.in$/i],
  },
  {
    id: 'instagram',
    label: 'Instagram',
    namePatterns: [/\binstagram\b/i, /\binsta\b/i, /^ig$/i],
    hostPatterns: [/instagram\.com$/i, /instagr\.am$/i],
  },
  {
    id: 'facebook',
    label: 'Facebook',
    namePatterns: [/\bfacebook\b/i, /^fb$/i],
    hostPatterns: [/facebook\.com$/i, /fb\.com$/i, /fb\.me$/i],
  },
  {
    id: 'youtube',
    label: 'YouTube',
    namePatterns: [/\byoutube\b/i, /^yt$/i],
    hostPatterns: [/youtube\.com$/i, /youtu\.be$/i],
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    namePatterns: [/\bwhatsapp\b/i, /\bwhats\s*app\b/i],
    hostPatterns: [/wa\.me$/i, /whatsapp\.com$/i],
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    namePatterns: [/\btiktok\b/i, /\btik\s*tok\b/i],
    hostPatterns: [/tiktok\.com$/i],
  },
  {
    id: 'x',
    label: 'X (Twitter)',
    namePatterns: [/\btwitter\b/i, /^x$/i, /\bx\s*\(twitter\)/i, /\bx\s*\/\s*twitter\b/i],
    hostPatterns: [/x\.com$/i, /twitter\.com$/i, /t\.co$/i],
  },
  {
    id: 'threads',
    label: 'Threads',
    namePatterns: [/\bthreads\b/i],
    hostPatterns: [/threads\.net$/i, /threads\.com$/i],
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    namePatterns: [/\bpinterest\b/i],
    hostPatterns: [/pinterest\.com$/i, /pin\.it$/i],
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    namePatterns: [/\bsnapchat\b/i, /\bsnap\b/i],
    hostPatterns: [/snapchat\.com$/i],
  },
  {
    id: 'telegram',
    label: 'Telegram',
    namePatterns: [/\btelegram\b/i],
    hostPatterns: [/t\.me$/i, /telegram\.me$/i, /telegram\.org$/i],
  },
  {
    id: 'github',
    label: 'GitHub',
    namePatterns: [/\bgithub\b/i],
    hostPatterns: [/github\.com$/i],
  },
  {
    id: 'dribbble',
    label: 'Dribbble',
    namePatterns: [/\bdribbble\b/i],
    hostPatterns: [/dribbble\.com$/i],
  },
  {
    id: 'behance',
    label: 'Behance',
    namePatterns: [/\bbehance\b/i],
    hostPatterns: [/behance\.net$/i],
  },
  {
    id: 'google',
    label: 'Google Business',
    namePatterns: [/\bgoogle\b/i, /\bgbp\b/i, /\bgoogle\s*maps\b/i],
    hostPatterns: [/google\.com$/i, /g\.page$/i, /maps\.app\.goo\.gl$/i],
  },
];

export function detectSocialPlatform(
  platform: string,
  href?: string
): { id: SocialBrandId; label: string; matchedFrom: 'name' | 'url' } | null {
  const cleanName = (platform || '').trim();
  if (cleanName) {
    for (const rule of BRAND_RULES) {
      if (rule.namePatterns.some((pattern) => pattern.test(cleanName))) {
        return { id: rule.id, label: rule.label, matchedFrom: 'name' };
      }
    }
  }

  const cleanHref = (href || '').trim();
  if (cleanHref.startsWith('http://') || cleanHref.startsWith('https://')) {
    try {
      const host = new URL(cleanHref).hostname.replace(/^www\./i, '').toLowerCase();
      for (const rule of BRAND_RULES) {
        if (rule.hostPatterns.some((pattern) => pattern.test(host))) {
          return { id: rule.id, label: rule.label, matchedFrom: 'url' };
        }
      }
    } catch {
      // Ignore malformed URLs while typing
    }
  }

  return null;
}

function BrandSvg({ id, className }: { id: SocialBrandId; className: string }) {
  switch (id) {
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M14.2 20.5V12.8H16.8L17.2 9.8H14.2V7.9C14.2 7.03 14.44 6.44 15.69 6.44H17.3V3.75C17.02 3.71 16.07 3.63 14.96 3.63C12.64 3.63 11.06 5.04 11.06 7.64V9.8H8.45V12.8H11.06V20.5H14.2Z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M21.58 7.19C21.35 6.33 20.67 5.65 19.81 5.42C18.25 5 12 5 12 5C12 5 5.75 5 4.19 5.42C3.33 5.65 2.65 6.33 2.42 7.19C2 8.75 2 12 2 12C2 12 2 15.25 2.42 16.81C2.65 17.67 3.33 18.35 4.19 18.58C5.75 19 12 19 12 19C12 19 18.25 19 19.81 18.58C20.67 18.35 21.35 17.67 21.58 16.81C22 15.25 22 12 22 12C22 12 22 8.75 21.58 7.19ZM10 15V9L15.2 12L10 15Z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M18.244 3H21.298L14.626 10.625L22.475 21H16.33L11.517 14.708L6.01 21H2.954L10.09 12.843L2.562 3H8.863L13.214 8.752L18.244 3ZM17.172 19.173H18.864L7.943 4.731H6.128L17.172 19.173Z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M19.59 6.69A4.83 4.83 0 0 1 15.82 3H12.56V15.4A2.9 2.9 0 1 1 10.56 12.64V9.34A6.15 6.15 0 1 0 15.82 15.4V9.09A8.16 8.16 0 0 0 20.5 10.57V7.31C20.18 7.15 19.88 6.94 19.59 6.69Z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM17.6 15.93C17.36 16.61 16.21 17.22 15.67 17.3C15.17 17.37 14.54 17.4 13.85 17.18C13.43 17.05 12.89 16.87 12.2 16.57C9.3 15.32 7.41 12.4 7.26 12.21C7.12 12.02 6.08 10.64 6.08 9.22C6.08 7.8 6.82 7.1 7.09 6.81C7.36 6.52 7.68 6.45 7.88 6.45C8.08 6.45 8.27 6.45 8.44 6.46C8.62 6.47 8.86 6.39 9.1 6.97C9.34 7.55 9.93 9 10 9.15C10.07 9.3 10.12 9.48 10.02 9.67C9.92 9.86 9.87 9.98 9.73 10.15C9.58 10.32 9.42 10.53 9.29 10.66C9.14 10.81 8.99 10.97 9.16 11.27C9.33 11.56 9.93 12.54 10.81 13.32C11.95 14.34 12.91 14.65 13.21 14.8C13.5 14.95 13.68 14.92 13.85 14.73C14.02 14.53 14.59 13.87 14.79 13.57C14.99 13.27 15.18 13.32 15.45 13.42C15.72 13.52 17.16 14.23 17.46 14.38C17.75 14.53 17.95 14.6 18.02 14.72C18.09 14.84 18.09 15.42 17.6 15.93Z" />
        </svg>
      );
    case 'threads':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M19 12a7 7 0 1 0-2.5 5.36" />
          <path d="M15.5 12c0-2-1.2-3.5-3.3-3.5-1.9 0-3.2 1.3-3.2 3.3 0 2.1 1.4 3.4 3.4 3.4 1.9 0 3.1-1.1 3.1-3.2Zm0 0v1.5c0 1.3.7 2 1.8 2 1.1 0 1.7-.9 1.7-2.6" />
        </svg>
      );
    case 'pinterest':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12.2 3C7.03 3 4.2 6.46 4.2 10.22C4.2 11.98 5.14 14.15 6.64 14.84C6.87 14.95 7 14.9 7.05 14.68C7.1 14.52 7.29 13.71 7.38 13.34C7.41 13.21 7.4 13.1 7.3 12.98C6.8 12.37 6.45 11.27 6.45 10.23C6.45 7.57 8.46 5 11.9 5C14.87 5 16.94 7.02 16.94 9.91C16.94 13.17 15.29 15.43 13.15 15.43C11.97 15.43 11.09 14.46 11.37 13.26C11.71 11.84 12.37 10.31 12.37 9.28C12.37 8.36 11.88 7.59 10.86 7.59C9.66 7.59 8.7 8.83 8.7 10.49C8.7 11.55 9.06 12.27 9.06 12.27L7.63 18.32C7.25 19.93 7.69 21.84 7.73 22C7.75 22.09 7.86 22.12 7.91 22.04C8 21.92 9.09 20.32 9.43 19.04L10.27 15.83C10.72 16.69 12.04 17.42 13.45 17.42C17.64 17.42 20 13.64 20 9.6C20 5.93 16.84 3 12.2 3Z" />
        </svg>
      );
    case 'snapchat':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M12 3.5c-3.1 0-5.1 2.2-4.8 5.6.05.6-.3 1.2-.9 1.3-.4.1-.8.1-1 .4-.2.3 0 .8.5 1 1 .4 1.6 1 1.4 1.9-.3 1.2-1.8 2.4-3.7 3 .4.7 1.3 1.1 2.4 1.2.4.1.6.4.8.9.2.6.8.7 1.5.5 1.1-.3 2-.4 3.8-.4s2.7.1 3.8.4c.7.2 1.3.1 1.5-.5.2-.5.4-.8.8-.9 1.1-.1 2-.5 2.4-1.2-1.9-.6-3.4-1.8-3.7-3-.2-.9.4-1.5 1.4-1.9.5-.2.7-.7.5-1-.2-.3-.6-.3-1-.4-.6-.1-.95-.7-.9-1.3.3-3.4-1.7-5.6-4.8-5.6Z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M20.66 4.62L3.59 11.21C2.43 11.67 2.44 12.32 3.38 12.61L7.76 13.98L17.9 7.58C18.38 7.29 18.82 7.45 18.46 7.77L10.25 15.18H10.24L10.25 15.19L9.95 19.68C10.39 19.68 10.59 19.48 10.83 19.24L12.95 17.18L17.36 20.44C18.17 20.89 18.76 20.66 18.96 19.69L21.86 6.03C22.16 4.84 21.41 4.3 20.66 4.62Z" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2.5C6.75 2.5 2.5 6.75 2.5 12C2.5 16.2 5.22 19.76 8.99 21.02C9.46 21.11 9.64 20.82 9.64 20.57C9.64 20.35 9.63 19.61 9.63 18.82C7.25 19.26 6.63 18.24 6.44 17.7C6.33 17.42 5.87 16.57 5.47 16.35C5.14 16.17 4.67 15.73 5.46 15.72C6.2 15.71 6.73 16.4 6.91 16.68C7.76 18.11 9.12 17.71 9.67 17.46C9.75 16.85 10 16.43 10.27 16.2C8.16 15.96 5.95 15.15 5.95 11.51C5.95 10.48 6.32 9.63 6.93 8.97C6.83 8.73 6.5 7.75 7.02 6.43C7.02 6.43 7.82 6.18 9.63 7.4C10.39 7.19 11.2 7.08 12 7.08C12.8 7.08 13.61 7.19 14.37 7.4C16.18 6.17 16.98 6.43 16.98 6.43C17.5 7.75 17.17 8.73 17.07 8.97C17.68 9.63 18.05 10.47 18.05 11.51C18.05 15.16 15.83 15.96 13.72 16.2C14.06 16.49 14.36 17.06 14.36 17.94C14.36 19.2 14.35 20.21 14.35 20.57C14.35 20.82 14.53 21.12 15.01 21.02C18.78 19.76 21.5 16.19 21.5 12C21.5 6.75 17.25 2.5 12 2.5Z" />
        </svg>
      );
    case 'dribbble':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M8.6 3.7c3.5 4.4 5.7 9 6.8 16.5" />
          <path d="M18.9 6.2c-3.7 3.7-8.7 5.2-15.6 5" />
          <path d="M20.9 13.3c-5.4-1.2-10.3.3-14.2 4.6" />
        </svg>
      );
    case 'behance':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M9.6 11.4C10.5 10.9 11 10.1 11 9.1C11 7.1 9.5 6 7.1 6H2V18H7.3C9.9 18 11.5 16.7 11.5 14.4C11.5 13 10.8 11.9 9.6 11.4ZM4.5 8H6.9C8 8 8.6 8.5 8.6 9.3C8.6 10.2 8 10.6 6.9 10.6H4.5V8ZM7 16H4.5V12.5H7.1C8.3 12.5 9 13.1 9 14.2C9 15.4 8.3 16 7 16ZM20.2 8.2H15.2V6.7H20.2V8.2ZM17.8 9.6C14.9 9.6 13.1 11.6 13.1 14.3C13.1 17 14.9 18.8 17.8 18.8C19.8 18.8 21.3 17.8 21.9 16.1H19.7C19.4 16.7 18.7 17.1 17.9 17.1C16.5 17.1 15.7 16.2 15.6 14.9H22.1C22.2 11.6 20.6 9.6 17.8 9.6ZM15.6 13.3C15.8 12.1 16.6 11.3 17.8 11.3C18.9 11.3 19.7 12.1 19.8 13.3H15.6Z" />
        </svg>
      );
    case 'google':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M21.35 11.1H12.17V14.87H17.61C17.37 16.12 16.63 17.19 15.53 17.9V20.38H18.82C20.75 18.6 21.86 15.98 21.86 12.88C21.86 12.26 21.81 11.67 21.71 11.1H21.35ZM12.17 22C14.93 22 17.24 21.09 18.82 19.53L15.53 17.05C14.63 17.66 13.49 18.02 12.17 18.02C9.57 18.02 7.36 16.27 6.57 13.91H3.18V16.47C4.82 19.74 8.23 22 12.17 22ZM6.57 13.91C6.37 13.3 6.26 12.66 6.26 12C6.26 11.34 6.37 10.7 6.57 10.09V7.53H3.18C2.46 8.97 2.05 10.44 2.05 12C2.05 13.56 2.46 15.03 3.18 16.47L6.57 13.91ZM12.17 5.98C13.67 5.98 15.02 6.5 16.08 7.5L18.92 4.66C17.24 3.09 14.93 2 12.17 2C8.23 2 4.82 4.26 3.18 7.53L6.57 10.09C7.36 7.73 9.57 5.98 12.17 5.98Z" />
        </svg>
      );
  }
}

interface SocialPlatformIconProps {
  platform: string;
  href?: string;
  iconUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: { box: 'w-7 h-7 rounded-md', icon: 'w-3.5 h-3.5' },
  md: { box: 'w-9 h-9 rounded-lg', icon: 'w-4 h-4' },
  lg: { box: 'w-12 h-12 rounded-xl', icon: 'w-5 h-5' },
};

export function SocialPlatformIcon({
  platform,
  href,
  iconUrl,
  size = 'sm',
}: SocialPlatformIconProps) {
  const [imgError, setImgError] = useState(false);
  const safeIconSrc = getSafeImageSrc(iconUrl);
  const detected = detectSocialPlatform(platform, href);
  const dims = SIZE_MAP[size];

  useEffect(() => {
    setImgError(false);
  }, [iconUrl]);

  if (safeIconSrc && !imgError) {
    return (
      <span
        className={`${dims.box} shrink-0 overflow-hidden border border-[#DCD9CF] bg-white inline-flex items-center justify-center`}
      >
        <img
          src={safeIconSrc}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      className={`${dims.box} shrink-0 border border-[#DCD9CF] bg-white text-[#171815] inline-flex items-center justify-center`}
      aria-hidden="true"
    >
      {detected ? (
        <BrandSvg id={detected.id} className={dims.icon} />
      ) : (
        <Globe className={dims.icon} aria-hidden="true" />
      )}
    </span>
  );
}
