import { Link } from 'react-router-dom';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  linkTo?: string;
  inverted?: boolean; // true = white text (for dark backgrounds)
}

export default function Logo({ size = 'md', linkTo = '/', inverted = false }: LogoProps) {
  const sizes = {
    sm: { mark: 28, text: 'text-base', gap: 'gap-2' },
    md: { mark: 36, text: 'text-xl', gap: 'gap-2.5' },
    lg: { mark: 48, text: 'text-2xl', gap: 'gap-3' },
  };
  const s = sizes[size];

  const mark = (
    <svg width={s.mark} height={s.mark} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer rounded square */}
      <rect width="40" height="40" rx="10" fill="#F59E0B" />
      {/* Bold C letterform with a lightning cut */}
      <path
        d="M27 12H18C14.686 12 12 14.686 12 18V22C12 25.314 14.686 28 18 28H27"
        stroke="white"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Lightning bolt slash through the C */}
      <path
        d="M22 13L18 20H23L19 27"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  const wordmark = (
    <div className={`flex flex-col leading-none`}>
      <span className={`font-heading font-black ${s.text} tracking-tight ${inverted ? 'text-white' : 'text-foreground'}`}>
        consequence
      </span>
      <span className={`font-heading font-black ${s.text} tracking-tight text-primary`}>
        club
      </span>
    </div>
  );

  const inner = (
    <div className={`inline-flex items-center ${s.gap}`}>
      {mark}
      {wordmark}
    </div>
  );

  if (!linkTo) return inner;

  return (
    <Link to={linkTo} className="inline-flex items-center hover:opacity-90 transition-opacity">
      {inner}
    </Link>
  );
}
