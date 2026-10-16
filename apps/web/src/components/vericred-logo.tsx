'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface VeriCredLogoProps {
  className?: string;
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  asLink?: boolean;
  variant?: 'mark' | 'full' | 'auto';
}

export function VeriCredLogo({
  className = '',
  showSubtitle = true,
  size = 'md',
  asLink = true,
  variant = 'auto',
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

  const content = (
    <div className={`flex items-center space-x-3 select-none ${className}`}>
      {/* 3D Glowing Hexagonal Logo Icon from User Brand Asset */}
      <div className={`relative ${currentSize.iconSize} flex-shrink-0 rounded-xl overflow-hidden p-[1px] bg-gradient-to-tr from-cyan-400 via-blue-500 to-fuchsia-500 shadow-[0_0_15px_rgba(6,182,212,0.45)] group`}>
        <div className="w-full h-full rounded-[11px] overflow-hidden bg-transparent relative flex items-center justify-center">
          <img
            src="/logo-icon.png"
            alt="VeriCred Icon"
            width={currentSize.imgPx}
            height={currentSize.imgPx}
            className="w-full h-full object-cover object-center transform transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        {/* Specular Glare overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none" />
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col">
        <div className={`font-extrabold tracking-tight leading-none ${currentSize.textSize} text-white flex items-center`}>
          <span>Veri</span>
          <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-fuchsia-400 bg-clip-text text-transparent">
            Cred
          </span>
        </div>
        {showSubtitle && (
          <span className={`${currentSize.subSize} tracking-wider text-slate-400 font-medium mt-1 leading-none`}>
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
