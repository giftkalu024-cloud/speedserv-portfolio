interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const dimensions = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${dimensions} shrink-0`}
    >
      <rect width="36" height="36" rx="9" fill="#171815" />
      <path
        d="M11 13.25C11 11.4551 12.4551 10 14.25 10H24.5L21.5 14.5H15.25C14.8358 14.5 14.5 14.8358 14.5 15.25C14.5 15.6642 14.8358 16 15.25 16H21.75C23.5449 16 25 17.4551 25 19.25V22.75C25 24.5449 23.5449 26 21.75 26H11.5L14.5 21.5H20.75C21.1642 21.5 21.5 21.1642 21.5 20.75C21.5 20.3358 21.1642 20 20.75 20H14.25C12.4551 20 11 18.5449 11 16.75V13.25Z"
        fill="#A3E635"
      />
    </svg>
  );
}
