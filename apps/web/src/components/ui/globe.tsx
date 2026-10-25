'use client';

import React from 'react';

const Globe: React.FC = () => {
  return (
    <>
      <style>
        {`
          @keyframes logoFloat {
            0%, 100% {
              transform: translateY(0px) rotate(0deg) scale(1);
            }
            50% {
              transform: translateY(-14px) rotate(4deg) scale(1.04);
            }
          }
          @keyframes auraPulse {
            0%, 100% {
              opacity: 0.55;
              transform: scale(0.94);
            }
            50% {
              opacity: 0.95;
              transform: scale(1.1);
            }
          }
          @keyframes ringRotate {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes twinkling { 0%,100% { opacity:0.15; transform: scale(0.8); } 50% { opacity:1; transform: scale(1.2); } }
          @keyframes twinkling-slow { 0%,100% { opacity:0.2; } 50% { opacity:0.9; } }
          @keyframes twinkling-long { 0%,100% { opacity:0.1; } 50% { opacity:1; } }
          @keyframes twinkling-fast { 0%,100% { opacity:0.2; } 50% { opacity:1; } }
        `}
      </style>
      <div className="flex items-center justify-center h-screen pointer-events-none select-none">
        <div className="relative w-[280px] h-[280px] sm:w-[340px] sm:h-[340px] flex items-center justify-center">
          {/* Luminous Outer Energy Aura */}
          <div
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-600/35 via-cyan-500/30 to-indigo-600/40 blur-3xl pointer-events-none"
            style={{ animation: 'auraPulse 5s ease-in-out infinite' }}
          />

          {/* Cryptographic Gyroscope Orbital Ring 1 */}
          <div
            className="absolute inset-1 sm:inset-2 rounded-full border border-blue-500/35 border-dashed pointer-events-none"
            style={{ animation: 'ringRotate 24s linear infinite' }}
          />

          {/* Cryptographic Gyroscope Orbital Ring 2 */}
          <div
            className="absolute inset-6 sm:inset-7 rounded-full border border-cyan-400/30 border-dotted pointer-events-none"
            style={{ animation: 'ringRotate 34s linear infinite reverse' }}
          />

          {/* Central 3D VeriCred Logo Emblem */}
          <div
            className="relative w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] rounded-3xl p-3.5 bg-gradient-to-tr from-[#0B132B]/90 via-[#102A43]/90 to-[#1E3A8A]/90 shadow-[0_0_60px_rgba(37,99,235,0.4),0_0_25px_rgba(6,182,212,0.3)] border border-blue-400/40 flex items-center justify-center overflow-hidden backdrop-blur-2xl"
            style={{ animation: 'logoFloat 6s ease-in-out infinite' }}
          >
            {/* Gloss reflection overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/50 pointer-events-none" />

            {/* VeriCred Official 3D Brand Logo Asset */}
            <img
              src="/logo-icon.png"
              alt="VeriCred 3D Holographic Logo Emblem"
              className="w-full h-full object-contain relative z-10 drop-shadow-[0_12px_28px_rgba(0,0,0,0.7)]"
            />
          </div>

          {/* Celestial Cryptographic Node Stars */}
          <div
            className="absolute -left-6 top-8 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_8px_#22d3ee]"
            style={{ animation: 'twinkling 3s infinite' }}
          />
          <div
            className="absolute -right-8 top-12 w-2.5 h-2.5 bg-blue-400 rounded-full shadow-[0_0_10px_#60a5fa]"
            style={{ animation: 'twinkling-slow 2.5s infinite' }}
          />
          <div
            className="absolute left-1/2 -top-10 w-2 h-2 bg-indigo-300 rounded-full shadow-[0_0_8px_#a5b4fc]"
            style={{ animation: 'twinkling-long 4s infinite' }}
          />
          <div
            className="absolute left-4 -bottom-6 w-2 h-2 bg-teal-300 rounded-full shadow-[0_0_8px_#5eead4]"
            style={{ animation: 'twinkling 3.2s infinite' }}
          />
          <div
            className="absolute right-2 -bottom-8 w-2.5 h-2.5 bg-sky-400 rounded-full shadow-[0_0_10px_#38bdf8]"
            style={{ animation: 'twinkling-fast 1.8s infinite' }}
          />
        </div>
      </div>
    </>
  );
};

export default Globe;
