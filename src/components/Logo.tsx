import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  light?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showTagline = false, light = false }) => {
  const iconSize = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSize} rounded-2xl bg-forest flex items-center justify-center shadow-sm border border-forest-light/30 shrink-0`}
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="22" y="10" width="20" height="30" rx="10" fill="#F7F8F3" />
          <path
            d="M15 30C15 39.3888 22.6112 47 32 47C41.3888 47 49 39.3888 49 30"
            stroke="#F2C94C"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M32 47V55" stroke="#F2C94C" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M23 55H41" stroke="#F2C94C" strokeWidth="4.5" strokeLinecap="round" />
          <text
            x="32"
            y="31"
            textAnchor="middle"
            fill="#145C42"
            fontFamily="sans-serif"
            fontWeight="800"
            fontSize="16"
          >
            ₹
          </text>
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`font-extrabold tracking-tight ${textSize} ${light ? 'text-white' : 'text-forest'}`}>
          Awaaz<span className={light ? 'text-turmeric' : 'text-emerald'}>Pay</span>
        </div>
        {showTagline && (
          <div className={`text-xs font-medium mt-0.5 ${light ? 'text-white/80' : 'text-charcoal-muted'}`}>
            Your Voice. Your Money. Your Trust.
          </div>
        )}
      </div>
    </div>
  );
};
