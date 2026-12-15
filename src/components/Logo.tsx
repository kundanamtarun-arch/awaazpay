import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  light?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showTagline = false, light = false }) => {
  const markSize = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${markSize} rounded-lg flex items-center justify-center shrink-0 ${
          light ? 'bg-lime text-forest' : 'bg-forest text-lime'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 28 28" className="w-4/5 h-4/5" fill="none">
          <rect x="4" y="10" width="2.5" height="8" rx="1.25" fill="currentColor" />
          <rect x="8.5" y="6" width="2.5" height="16" rx="1.25" fill="currentColor" />
          <rect x="13" y="3.5" width="2.5" height="21" rx="1.25" fill="currentColor" />
          <rect x="17.5" y="7" width="2.5" height="14" rx="1.25" fill="currentColor" />
          <rect x="22" y="11" width="2.5" height="6" rx="1.25" fill="currentColor" />
        </svg>
      </div>
      <div className="leading-none">
        <div
          className={`font-extrabold tracking-[-0.03em] ${textSize} ${
            light ? 'text-white' : 'text-forest'
          }`}
        >
          Awaaz<span className={light ? 'text-lime' : 'text-emerald'}>Pay</span>
        </div>
        {showTagline && (
          <div
            className={`text-[10px] font-medium tracking-wide mt-1 ${
              light ? 'text-white/70' : 'text-charcoal-muted'
            }`}
          >
            Your Voice. Your Money. Your Trust.
          </div>
        )}
      </div>
    </div>
  );
};
