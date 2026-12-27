import React, { useState } from 'react';
import { GREEN_TURBAN_IMG } from '../lib/assets';

/** Delicate Islamic geometric corner ornaments in luxury gold (#C9A34A). */
export const CornerOrnaments: React.FC<{ className?: string; size?: 'sm' | 'md' }> = ({
  className = '',
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';
  const strokeColor = '#C9A34A';

  const cornerSvg = (
    <svg viewBox="0 0 36 36" fill="none" className={dim} aria-hidden="true">
      <path d="M2 34V6C2 3.8 3.8 2 6 2H34" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.65" />
      <path d="M7 22V10C7 8.3 8.3 7 10 7H22" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.45" />
      <path d="M7 7L12 12L7 17L2 12L7 7Z" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.45" fill="#C9A34A" fillOpacity="0.14" />
    </svg>
  );

  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      <div className="absolute top-1.5 right-1.5 -scale-x-100">{cornerSvg}</div>
      <div className="absolute top-1.5 left-1.5">{cornerSvg}</div>
      <div className="absolute bottom-1.5 right-1.5 -scale-x-100 -scale-y-100">{cornerSvg}</div>
      <div className="absolute bottom-1.5 left-1.5 -scale-y-100">{cornerSvg}</div>
    </div>
  );
};

/** Centered thin golden ornamental divider with subtle Islamic diamond motif. */
export const GoldDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <div className="h-px flex-1 max-w-[120px] bg-gradient-to-l from-[#C9A34A]/55 to-transparent" />
    <svg viewBox="0 0 16 16" className="w-3 h-3 text-[#C9A34A]/70 shrink-0" fill="currentColor">
      <path d="M8 1L15 8L8 15L1 8L8 1Z" />
    </svg>
    <div className="h-px flex-1 max-w-[120px] bg-gradient-to-r from-[#C9A34A]/55 to-transparent" />
  </div>
);

/** Reusable Green Turban emblem with subtle fallback SVG if the image ever fails to load. */
export const GreenTurbanEmblem: React.FC<{
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showHalo?: boolean;
  className?: string;
}> = ({ size = 'md', showHalo = true, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const sizeMap: Record<string, string> = {
    xs: 'w-9 h-9',
    sm: 'w-14 h-14',
    md: 'w-24 h-24',
    lg: 'w-36 h-36 sm:w-44 sm:h-44',
    xl: 'w-44 h-44 sm:w-56 sm:h-56',
  };

  return (
    <div className={`relative inline-flex items-center justify-center ${sizeMap[size]} ${className}`}>
      {showHalo && (
        <div
          className="absolute inset-0 rounded-full animate-gentle-glow pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(201,163,74,0.28) 0%, rgba(139,16,24,0.12) 48%, transparent 74%)',
            filter: 'blur(12px)',
          }}
          aria-hidden="true"
        />
      )}
      {!imgError ? (
        <img
          src={GREEN_TURBAN_IMG}
          alt="رمز العمامة الخضراء لتطبيق بصيرتي"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="relative z-10 w-full h-full object-contain rounded-full turban-blend select-none"
          draggable={false}
        />
      ) : (
        <svg viewBox="0 0 120 120" className="relative z-10 w-4/5 h-4/5" aria-label="رمز العمامة الخضراء">
          <circle cx="60" cy="60" r="52" fill="#0B3020" stroke="#C9A34A" strokeWidth="1.5" strokeOpacity="0.5" />
          <path
            d="M28 68 C26 42 44 28 60 28 C76 28 94 42 92 68 C90 80 76 86 60 86 C44 86 30 80 28 68 Z"
            fill="#12563A"
            stroke="#C9A34A"
            strokeWidth="1.8"
          />
          <path d="M31 63 Q58 46 89 58" fill="none" stroke="#C9A34A" strokeWidth="1.4" strokeOpacity="0.8" />
          <path d="M35 72 Q62 54 87 70" fill="none" stroke="#C9A34A" strokeWidth="1.1" strokeOpacity="0.6" />
        </svg>
      )}
    </div>
  );
};

/**
 * Low-opacity centered green turban & phrase watermark inside all rooms,
 * strictly non-blocking so Arabic text stays crisp and easy to read.
 */
export const RoomWatermark: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className="fixed inset-0 z-0 flex flex-col items-center justify-center pointer-events-none select-none overflow-hidden px-6"
      aria-hidden="true"
    >
      <div className="relative flex flex-col items-center justify-center -translate-y-4">
        {!imgError ? (
          <img
            src={GREEN_TURBAN_IMG}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-[260px] h-[260px] sm:w-[340px] sm:h-[340px] md:w-[400px] md:h-[400px] object-contain turban-blend opacity-[0.085]"
            draggable={false}
          />
        ) : null}
        <p className="font-display text-2xl sm:text-3xl md:text-4xl text-[#C9A34A] opacity-[0.085] tracking-normal text-center -mt-4 whitespace-nowrap">
          بصيرتي | الإمام الحسين
        </p>
      </div>
    </div>
  );
};
