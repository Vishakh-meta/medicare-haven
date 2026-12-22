import React from 'react';

export function LogoMark({ size = 44, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="MediCare Haven logo"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M8 34c4 12 13 20 24 20s20-8 24-20"
        fill="none"
        stroke="#0e9594"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M14 22c-2 5-1 10 2 13M50 22c2 5 1 10-2 13"
        fill="none"
        stroke="#1d6fb8"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="17" r="6.5" fill="#1d6fb8" />
      <path d="M32 25c-5 0-8 3.4-8 8v3h16v-3c0-4.6-3-8-8-8z" fill="#1d6fb8" />
      <path
        d="M32 42.5l-4.6-4.4a3.4 3.4 0 0 1 4.6-5 3.4 3.4 0 0 1 4.6 5z"
        fill="#2e9e62"
      />
      <path d="M32 31v7M28.5 34.5h7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function BrandLogo({ size = 40, dark = false, showTagline = true }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div
        className={`rounded-xl flex items-center justify-center ${
          dark ? 'bg-white p-1.5 shadow-md' : 'bg-[#e6f5f4] p-1'
        }`}
      >
        <LogoMark size={size} />
      </div>
      <div className="min-w-0">
        <div
          className={`font-display font-extrabold tracking-tight leading-tight ${
            dark ? 'text-white text-xl' : 'text-[#17323b] text-lg'
          }`}
        >
          MediCare{' '}
          <span className={dark ? 'text-[#9fe8d8]' : 'text-[#0e9594]'}>Haven</span>
        </div>
        {showTagline && (
          <div
            className={`text-[11px] font-medium truncate ${
              dark ? 'text-teal-100/90' : 'text-[#526c76]'
            }`}
          >
            Smart Medication Management
          </div>
        )}
      </div>
    </div>
  );
}
