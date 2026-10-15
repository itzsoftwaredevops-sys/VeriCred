'use client';

import React from 'react';
import Link from 'next/link';

interface VeriCredLogoProps {
  className?: string;
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  asLink?: boolean;
}

export function VeriCredLogo({
  className = '',
  showSubtitle = true,
  size = 'md',
  asLink = true,
}: VeriCredLogoProps) {
  const sizeMap = {
    sm: {
      iconSize: 'w-7 h-7',
      svgSize: 28,
      textSize: 'text-base',
      subSize: 'text-[9px]',
    },
    md: {
      iconSize: 'w-9 h-9',
      svgSize: 36,
      textSize: 'text-xl',
      subSize: 'text-[10px]',
    },
    lg: {
      iconSize: 'w-11 h-11',
      svgSize: 44,
      textSize: 'text-2xl',
      subSize: 'text-[11px]',
    },
    xl: {
      iconSize: 'w-14 h-14',
      svgSize: 56,
      textSize: 'text-3xl',
      subSize: 'text-xs',
    },
  };

  const currentSize = sizeMap[size];

  const content = (
    <div className={`flex items-center space-x-3 select-none ${className}`}>
      {/* Glowing Hexagonal Logo Icon */}
      <div className={`relative ${currentSize.iconSize} flex-shrink-0 flex items-center justify-center`}>
        {/* Ambient Glow */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-cyan-500/40 via-blue-600/30 to-fuchsia-500/40 blur-md -z-10 animate-pulse" />
        
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-[0_0_12px_rgba(6,182,212,0.6)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="vcHexBorder" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00f2fe" />
              <stop offset="50%" stopColor="#4facfe" />
              <stop offset="100%" stopColor="#d946ef" />
            </linearGradient>
            <linearGradient id="vcHexFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#081030" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#140f35" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="vcDocGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
            <linearGradient id="vcCheckGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>

          {/* Outer Hexagon */}
          <polygon
            points="50,4 90,27 90,73 50,96 10,73 10,27"
            fill="url(#vcHexFill)"
            stroke="url(#vcHexBorder)"
            strokeWidth="5"
            strokeLinejoin="round"
          />

          {/* Document Sheet Inside */}
          <rect
            x="32"
            y="26"
            width="36"
            height="48"
            rx="5"
            fill="url(#vcDocGrad)"
            fillOpacity="0.18"
            stroke="url(#vcDocGrad)"
            strokeWidth="3"
          />

          {/* Document Content Lines */}
          <line x1="40" y1="38" x2="60" y2="38" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="48" x2="55" y2="48" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" />

          {/* Stylized 'V' & Verification Checkmark Overlay */}
          <path
            d="M 33 55 L 47 69 L 68 37"
            stroke="url(#vcCheckGrad)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Brand Text & Subtitle */}
      <div className="flex flex-col">
        <div className={`font-extrabold tracking-tight leading-none ${currentSize.textSize} text-white`}>
          <span>Veri</span>
          <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-fuchsia-400 bg-clip-text text-transparent">
            Cred
          </span>
        </div>
        {showSubtitle && (
          <span className={`${currentSize.subSize} tracking-wide text-slate-400 font-medium mt-1 leading-none`}>
            Verified Credentials. Trusted Futures.
          </span>
        )}
      </div>
    </div>
  );

  if (asLink) {
    return (
      <Link href="/" className="inline-flex hover:opacity-95 transition-opacity">
        {content}
      </Link>
    );
  }

  return content;
}
