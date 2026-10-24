'use client';

import React from 'react';
import Link from 'next/link';

interface VeriCredLogoProps {
  className?: string;
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  asLink?: boolean;
  variant?: 'mark' | 'full' | 'auto';
  theme?: 'light' | 'dark' | 'auto';
}

export function VeriCredLogo({
  className = '',
  showSubtitle = true,
  size = 'md',
  asLink = true,
  theme = 'auto',
}: VeriCredLogoProps) {
  const sizeMap = {
    sm: {
      iconSize: 'w-7 h-7',
      imgPx: 28,
      textSize: 'text-base',
      subSize: 'text-[9px]',
    },
    md: {
      iconSize: 'w-9 h-9',
      imgPx: 36,
      textSize: 'text-xl',
      subSize: 'text-[10px]',
    },
    lg: {
      iconSize: 'w-11 h-11',
      imgPx: 44,
      textSize: 'text-2xl',
      subSize: 'text-[11px]',
    },
    xl: {
      iconSize: 'w-16 h-16',
      imgPx: 64,
      textSize: 'text-3xl',
      subSize: 'text-xs',
    },
  };

  const currentSize = sizeMap[size];
  const isExplicitDark = theme === 'dark';
  const isAuto = theme === 'auto';

  const content = (
    <div className={`flex items-center space-x-3 select-none ${className}`}>
      {/* 3D Hexagonal Logo Icon from User Brand Asset */}
      <div className={`relative ${currentSize.iconSize} flex-shrink-0 rounded-xl overflow-hidden p-[1px] bg-gradient-to-tr from-blue-600 via-teal-500 to-indigo-600 shadow-sm group`}>
        <div className="w-full h-full rounded-[11px] overflow-hidden bg-white relative flex items-center justify-center">
          <img
            src="/logo-icon.png"
            alt="VeriCred Icon"
            width={currentSize.imgPx}
            height={currentSize.imgPx}
            className="w-full h-full object-cover object-center transform transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col">
        <div className={`font-extrabold tracking-tight leading-none ${currentSize.textSize} flex items-center`}>
          <span className={isExplicitDark ? 'text-white' : isAuto ? 'text-[#102A43] dark:text-white' : 'text-[#102A43]'}>
            Veri
          </span>
          <span className={isExplicitDark ? 'text-blue-400' : isAuto ? 'text-blue-600 dark:text-blue-400' : 'text-blue-600'}>
            Cred
          </span>
        </div>
        {showSubtitle && (
          <span className={`${currentSize.subSize} tracking-wider font-medium mt-1 leading-none ${
            isExplicitDark ? 'text-slate-400' : isAuto ? 'text-slate-500 dark:text-slate-400' : 'text-slate-500'
          }`}>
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
