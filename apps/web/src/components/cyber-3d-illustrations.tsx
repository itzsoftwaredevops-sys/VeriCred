'use client';

import React from 'react';

/**
 * 3D Isometric Credential Pedestal with Blockchain Cubes
 * Featured in Register Page (Image 1) and Features Hero (Image 5)
 */
export function Credential3DPedestal({ className = '' }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Background Radial Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 via-blue-600/25 to-purple-600/25 blur-3xl rounded-full -z-10" />

      <svg
        viewBox="0 0 500 400"
        className="w-full max-w-[480px] drop-shadow-[0_15px_35px_rgba(0,180,255,0.35)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="baseGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f2fe" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#4facfe" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.8" />
          </linearGradient>
          <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#2563eb" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="cubeGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="cubeGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#4338ca" />
          </linearGradient>
          <linearGradient id="cubeGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#6d28d9" />
          </linearGradient>
          <filter id="neonBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient Ring Wave */}
        <ellipse
          cx="240"
          cy="280"
          rx="180"
          ry="65"
          stroke="url(#baseGlowGrad)"
          strokeWidth="2"
          strokeDasharray="8 8"
          opacity="0.6"
        />

        {/* Isometric Pedestal Bottom Base */}
        <path
          d="M 120 280 L 240 330 L 360 280 L 240 230 Z"
          fill="#0a1236"
          stroke="#38bdf8"
          strokeWidth="3"
          filter="url(#neonBlur)"
        />
        {/* Pedestal Extrusion Depth */}
        <path
          d="M 120 280 L 120 300 L 240 350 L 360 300 L 360 280 L 240 330 Z"
          fill="#060b24"
          stroke="#1d4ed8"
          strokeWidth="2"
        />

        {/* Isometric Pedestal Upper Tier */}
        <path
          d="M 145 270 L 240 310 L 335 270 L 240 230 Z"
          fill="#131e50"
          stroke="#00f2fe"
          strokeWidth="2"
        />

        {/* Connected Circuit Network Lines */}
        <path
          d="M 240 310 L 380 290 L 390 220"
          stroke="#00f2fe"
          strokeWidth="2"
          strokeDasharray="4 4"
          opacity="0.8"
        />
        <path
          d="M 240 310 L 340 340 L 350 310"
          stroke="#a855f7"
          strokeWidth="2"
          opacity="0.7"
        />
        <path
          d="M 170 280 L 130 310 L 90 280"
          stroke="#38bdf8"
          strokeWidth="2"
          opacity="0.6"
        />

        {/* Blockchain Cube 1 (Right Upper) */}
        <g transform="translate(360, 180)">
          {/* Top */}
          <path d="M 30 0 L 60 15 L 30 30 L 0 15 Z" fill="url(#cubeGrad1)" stroke="#38bdf8" strokeWidth="1.5" />
          {/* Left */}
          <path d="M 0 15 L 30 30 L 30 65 L 0 50 Z" fill="#0369a1" stroke="#0284c7" strokeWidth="1.5" />
          {/* Right */}
          <path d="M 30 30 L 60 15 L 60 50 L 30 65 Z" fill="#075985" stroke="#0369a1" strokeWidth="1.5" />
        </g>

        {/* Blockchain Cube 2 (Right Mid) */}
        <g transform="translate(380, 240)">
          {/* Top */}
          <path d="M 25 0 L 50 12 L 25 25 L 0 12 Z" fill="url(#cubeGrad3)" stroke="#c084fc" strokeWidth="1.5" />
          {/* Left */}
          <path d="M 0 12 L 25 25 L 25 50 L 0 37 Z" fill="#6b21a8" stroke="#7e22ce" strokeWidth="1.5" />
          {/* Right */}
          <path d="M 25 25 L 50 12 L 50 37 L 25 50 Z" fill="#581c87" stroke="#6b21a8" strokeWidth="1.5" />
        </g>

        {/* Blockchain Cube 3 (Right Lower Foreground) */}
        <g transform="translate(325, 290)">
          {/* Top */}
          <path d="M 20 0 L 40 10 L 20 20 L 0 10 Z" fill="url(#cubeGrad2)" stroke="#818cf8" strokeWidth="1.5" />
          {/* Left */}
          <path d="M 0 10 L 20 20 L 20 40 L 0 30 Z" fill="#3730a3" stroke="#4338ca" strokeWidth="1.5" />
          {/* Right */}
          <path d="M 20 20 L 40 10 L 40 30 L 20 40 Z" fill="#312e81" stroke="#3730a3" strokeWidth="1.5" />
        </g>

        {/* Floating Glowing 3D Credential Diploma Card */}
        <g transform="translate(100, 110)">
          {/* Card Outer Shadow/Glow */}
          <rect
            x="30"
            y="20"
            width="220"
            height="140"
            rx="16"
            transform="skewY(-10) rotate(5)"
            fill="none"
            stroke="#00f2fe"
            strokeWidth="3"
            filter="url(#neonBlur)"
          />
          {/* Card Body */}
          <rect
            x="30"
            y="20"
            width="220"
            height="140"
            rx="16"
            transform="skewY(-10) rotate(5)"
            fill="url(#cardGrad)"
            stroke="url(#baseGlowGrad)"
            strokeWidth="2.5"
          />

          {/* Graduation Cap Icon on Card */}
          <g transform="translate(60, 45) skewY(-10) rotate(5)">
            <path
              d="M 30 10 L 55 22 L 30 34 L 5 22 Z"
              fill="#00f2fe"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <path
              d="M 12 26 L 12 38 C 12 44 48 44 48 38 L 48 26"
              fill="none"
              stroke="#00f2fe"
              strokeWidth="2.5"
            />
            <path d="M 52 24 L 56 36 L 50 36 Z" fill="#ffffff" />
          </g>

          {/* Degree Text Mock Lines */}
          <g transform="translate(130, 48) skewY(-10) rotate(5)">
            <rect x="0" y="0" width="85" height="6" rx="3" fill="#ffffff" opacity="0.9" />
            <rect x="0" y="14" width="65" height="5" rx="2.5" fill="#38bdf8" opacity="0.8" />
            <rect x="0" y="26" width="50" height="4" rx="2" fill="#c084fc" opacity="0.8" />
          </g>

          {/* Verification Badge with Checkmark */}
          <g transform="translate(190, 95) skewY(-10) rotate(5)">
            <circle cx="20" cy="20" r="18" fill="#00f2fe" filter="url(#neonBlur)" opacity="0.7" />
            <circle cx="20" cy="20" r="16" fill="#0284c7" stroke="#ffffff" strokeWidth="2" />
            <path
              d="M 13 20 L 18 25 L 27 15"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Floating Sparks & Glowing Particles */}
        <circle cx="100" cy="90" r="3" fill="#00f2fe" className="animate-ping" />
        <circle cx="340" cy="120" r="2.5" fill="#c084fc" />
        <circle cx="430" cy="280" r="3" fill="#38bdf8" />
        <circle cx="80" cy="240" r="2" fill="#a855f7" />
      </svg>
    </div>
  );
}

/**
 * 3D Floating Diploma with Verified Ribbon
 * Featured in Dashboard Header (Image 3 & 4) and Documentation Hero (Image 2)
 */
export function Diploma3DRibbon({ className = '' }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Ambient Glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 via-indigo-600/20 to-purple-600/30 blur-2xl rounded-full -z-10" />

      <svg
        viewBox="0 0 360 220"
        className="w-full max-w-[340px] drop-shadow-[0_10px_25px_rgba(59,130,246,0.5)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="diplomaBorder" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f2fe" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id="diplomaFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0b173d" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00f2fe" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <filter id="diplomaGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Orbit Ring */}
        <ellipse
          cx="180"
          cy="120"
          rx="150"
          ry="55"
          stroke="url(#diplomaBorder)"
          strokeWidth="2"
          strokeDasharray="6 6"
          opacity="0.5"
        />

        {/* Floating Mini Cubes */}
        <g transform="translate(30, 80)">
          <path d="M 15 0 L 30 7 L 15 14 L 0 7 Z" fill="#00f2fe" opacity="0.9" />
          <path d="M 0 7 L 15 14 L 15 28 L 0 21 Z" fill="#0284c7" />
          <path d="M 15 14 L 30 7 L 30 21 L 15 28 Z" fill="#0369a1" />
        </g>
        <g transform="translate(300, 110)">
          <path d="M 15 0 L 30 7 L 15 14 L 0 7 Z" fill="#c084fc" opacity="0.9" />
          <path d="M 0 7 L 15 14 L 15 28 L 0 21 Z" fill="#7e22ce" />
          <path d="M 15 14 L 30 7 L 30 21 L 15 28 Z" fill="#6b21a8" />
        </g>

        {/* Main Certificate Body */}
        <rect
          x="70"
          y="30"
          width="220"
          height="140"
          rx="14"
          fill="url(#diplomaFill)"
          stroke="url(#diplomaBorder)"
          strokeWidth="2.5"
          filter="url(#diplomaGlow)"
        />

        {/* Certificate Border Line */}
        <rect
          x="80"
          y="40"
          width="200"
          height="120"
          rx="10"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="1"
          strokeDasharray="4 4"
          opacity="0.6"
        />

        {/* Certificate Text Lines */}
        <line x1="105" y1="65" x2="215" y2="65" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        <line x1="105" y1="80" x2="195" y2="80" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <line x1="105" y1="95" x2="175" y2="95" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" />

        {/* Glowing Medallion & Ribbon */}
        <g transform="translate(230, 120)">
          {/* Ribbon Tails */}
          <path d="M -8 10 L -14 36 L -2 30 L 4 36 L -2 10" fill="url(#ribbonGrad)" />
          <path d="M 8 10 L 14 36 L 2 30 L -4 36 L 2 10" fill="url(#ribbonGrad)" />
          {/* Medallion Circle */}
          <circle cx="0" cy="0" r="20" fill="#00f2fe" filter="url(#diplomaGlow)" opacity="0.6" />
          <circle cx="0" cy="0" r="17" fill="#1e3a8a" stroke="#00f2fe" strokeWidth="2.5" />
          {/* Shield/Check */}
          <path
            d="M -6 -1 L -1 4 L 7 -4"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * 3D Isometric Cyber Laptop with Security Shield & Blockchain Cubes
 * Featured in Features Page Bottom Banner (Image 5)
 */
export function Laptop3DIllustration({ className = '' }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/25 via-blue-600/30 to-purple-600/25 blur-3xl rounded-full -z-10" />

      <svg
        viewBox="0 0 420 300"
        className="w-full max-w-[380px] drop-shadow-[0_15px_30px_rgba(0,180,255,0.4)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="laptopScreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0b1b4f" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
          <linearGradient id="neonCyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f2fe" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>

        {/* Laptop Screen (Isometric) */}
        <g transform="translate(120, 40)">
          {/* Back Lid */}
          <polygon
            points="0,30 180,0 180,130 0,160"
            fill="#080f2d"
            stroke="#00f2fe"
            strokeWidth="2.5"
          />
          {/* Inner Display */}
          <polygon
            points="10,36 170,8 170,122 10,150"
            fill="url(#laptopScreen)"
            stroke="#1d4ed8"
            strokeWidth="1.5"
          />

          {/* Certificate on Screen */}
          <rect
            x="30"
            y="45"
            width="80"
            height="50"
            rx="4"
            transform="skewY(-10)"
            fill="#1e3a8a"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <circle cx="90" cy="55" r="8" fill="#00f2fe" opacity="0.8" />
        </g>

        {/* Laptop Keyboard Base */}
        <polygon
          points="80,180 260,150 330,220 140,255"
          fill="#060b24"
          stroke="#00f2fe"
          strokeWidth="2.5"
        />
        {/* Trackpad */}
        <polygon
          points="180,215 250,205 270,230 200,242"
          fill="#0b173d"
          stroke="#38bdf8"
          strokeWidth="1"
        />

        {/* Floating Verified Shield Hovering Left */}
        <g transform="translate(50, 110)">
          <path
            d="M 25 5 L 45 15 C 45 35 25 50 25 50 C 25 50 5 35 5 15 Z"
            fill="#0284c7"
            stroke="#00f2fe"
            strokeWidth="2"
          />
          <path
            d="M 17 25 L 23 31 L 34 19"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Blockchain Cube Beside Laptop */}
        <g transform="translate(320, 190)">
          <path d="M 20 0 L 40 10 L 20 20 L 0 10 Z" fill="#818cf8" stroke="#00f2fe" strokeWidth="1.5" />
          <path d="M 0 10 L 20 20 L 20 40 L 0 30 Z" fill="#4338ca" />
          <path d="M 20 20 L 40 10 L 40 30 L 20 40 Z" fill="#3730a3" />
        </g>
      </svg>
    </div>
  );
}

/**
 * 3D Security Shield Badge with Circuit Lock
 * Featured in Dashboard Security Card (Image 3) & AppShell Sidebar
 */
export function SecurityShieldGlow({ className = '' }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <div className="absolute inset-0 bg-blue-500/25 blur-xl rounded-full -z-10" />

      <svg
        viewBox="0 0 160 160"
        className="w-full max-w-[140px] drop-shadow-[0_0_20px_rgba(6,182,212,0.6)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f2fe" />
            <stop offset="50%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>

        {/* Orbit Ring */}
        <ellipse
          cx="80"
          cy="90"
          rx="65"
          ry="25"
          stroke="url(#shieldGrad)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          opacity="0.6"
        />

        {/* Outer Shield */}
        <path
          d="M 80 20 L 130 40 C 130 85 80 120 80 120 C 80 120 30 85 30 40 Z"
          fill="#081030"
          stroke="url(#shieldGrad)"
          strokeWidth="3.5"
        />

        {/* Inner Shield */}
        <path
          d="M 80 32 L 118 48 C 118 80 80 108 80 108 C 80 108 42 80 42 48 Z"
          fill="#0f225e"
          opacity="0.7"
        />

        {/* Lock Icon Inside Shield */}
        <g transform="translate(64, 52)">
          {/* Shackle */}
          <path
            d="M 8 16 L 8 10 C 8 4 24 4 24 10 L 24 16"
            fill="none"
            stroke="#00f2fe"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Lock Body */}
          <rect x="0" y="16" width="32" height="24" rx="6" fill="#00f2fe" />
          {/* Keyhole */}
          <circle cx="16" cy="26" r="3" fill="#081030" />
          <path d="M 16 26 L 16 33" stroke="#081030" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
