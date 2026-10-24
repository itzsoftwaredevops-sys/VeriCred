'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ShieldCheck, Cpu, Lock, Building2 } from 'lucide-react';

export function Antigravity3DScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [smoothCoords, setSmoothCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Global window cursor coordinate listener for 3D tracking
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Normalized coordinates relative to the 3D scene center (-1 to 1)
      const x = Math.max(-1, Math.min(1, (e.clientX - centerX) / (window.innerWidth / 2)));
      const y = Math.max(-1, Math.min(1, (e.clientY - centerY) / (window.innerHeight / 2)));

      setCoords({ x, y });
    };

    window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
  }, []);

  // Inertial smooth lerping for floaty feel (0.08 damping factor)
  useEffect(() => {
    let animationFrame: number;
    const animate = () => {
      setSmoothCoords((prev) => ({
        x: prev.x + (coords.x - prev.x) * 0.08,
        y: prev.y + (coords.y - prev.y) * 0.08,
      }));
      animationFrame = requestAnimationFrame(animate);
    };
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [coords]);

  const rotateY = (smoothCoords.x * 24).toFixed(2);
  const rotateX = (-smoothCoords.y * 24).toFixed(2);
  const translateZ = isHovered ? 40 : 15;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full max-w-xl mx-auto h-[460px] sm:h-[500px] flex items-center justify-center select-none"
      style={{ perspective: '1200px' }}
    >
      {/* Dynamic Ambient Glow Field following cursor */}
      <div
        className="absolute w-72 h-72 rounded-full blur-3xl opacity-30 pointer-events-none transition-all duration-300"
        style={{
          background: 'radial-gradient(circle, rgba(37,99,235,0.25) 0%, rgba(20,184,166,0.15) 50%, transparent 75%)',
          transform: `translate(${smoothCoords.x * 60}px, ${smoothCoords.y * 60}px)`,
        }}
      />

      {/* 3D Root Transform Matrix */}
      <div
        className="relative w-full h-full flex items-center justify-center will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transition: isHovered ? 'none' : 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
      >
        {/* Orbital Ring 1: Subtle blue outer ellipse */}
        <div
          className="absolute w-[360px] h-[360px] sm:w-[420px] sm:h-[420px] rounded-full border border-blue-400/20 pointer-events-none"
          style={{
            transform: `translateZ(-25px) rotateX(65deg) rotateZ(${smoothCoords.x * 30}deg)`,
          }}
        />

        {/* Orbital Ring 2: Subtle teal inner tilted circle */}
        <div
          className="absolute w-[290px] h-[290px] sm:w-[330px] sm:h-[330px] rounded-full border border-dashed border-teal-500/25 pointer-events-none"
          style={{
            transform: `translateZ(15px) rotateY(55deg) rotateZ(${-smoothCoords.y * 30}deg)`,
          }}
        />

        {/* CENTRAL HERO 3D ASSET: Floating VeriCred 3D Hexagon Emblem */}
        <div
          className="relative z-20 flex flex-col items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translateZ(${translateZ}px)`,
          }}
        >
          {/* Main 3D Floating Hexagon Glass Artifact */}
          <div className="relative group p-3 rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_20px_40px_rgba(16,42,67,0.1),0_1px_3px_rgba(0,0,0,0.05)] transition-all duration-300">
            {/* The User's Official 3D Icon */}
            <div className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-white flex items-center justify-center p-3 border border-slate-100">
              <img
                src="/logo-icon.png"
                alt="VeriCred 3D Emblem"
                className="w-full h-full object-contain rounded-xl drop-shadow-md transform transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            {/* Status Ribbon */}
            <div className="mt-3 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-700">
              <span className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-slate-800">CANONICAL PROTOCOL</span>
              </span>
              <span className="text-[10px] text-slate-500 font-medium">READY</span>
            </div>
          </div>
        </div>

        {/* FLOATING SPATIAL SATELLITE NODE 1: RFC 8785 (Upper Left) */}
        <div
          className="absolute -top-3 -left-4 sm:top-2 sm:left-4 z-30 p-3 rounded-2xl bg-white border border-slate-200 shadow-md flex items-center space-x-2.5 text-xs text-slate-800 pointer-events-none"
          style={{
            transform: `translateZ(65px) translate(${-smoothCoords.x * 20}px, ${-smoothCoords.y * 20}px)`,
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 flex-shrink-0">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-blue-600 font-bold font-mono">RFC 8785 Invariant</div>
            <div className="text-xs font-semibold text-slate-900">Deterministic Hashing</div>
          </div>
        </div>

        {/* FLOATING SPATIAL SATELLITE NODE 2: Sepolia Blockchain (Upper Right) */}
        <div
          className="absolute -top-1 -right-3 sm:top-6 sm:right-2 z-30 p-3 rounded-2xl bg-white border border-slate-200 shadow-md flex items-center space-x-2.5 text-xs text-slate-800 pointer-events-none"
          style={{
            transform: `translateZ(55px) translate(${smoothCoords.x * 18}px, ${-smoothCoords.y * 18}px)`,
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 flex-shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-indigo-600 font-bold font-mono">Sepolia Anchored</div>
            <div className="text-xs font-semibold text-slate-900">VeriCredRegistry.sol</div>
          </div>
        </div>

        {/* FLOATING SPATIAL SATELLITE NODE 3: Zero-PII Guarantee (Bottom Left) */}
        <div
          className="absolute -bottom-5 -left-3 sm:bottom-4 sm:left-6 z-30 p-3 rounded-2xl bg-white border border-slate-200 shadow-md flex items-center space-x-2.5 text-xs text-slate-800 pointer-events-none"
          style={{
            transform: `translateZ(75px) translate(${-smoothCoords.x * 24}px, ${smoothCoords.y * 24}px)`,
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 flex-shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-teal-600 font-bold font-mono">Zero Student PII</div>
            <div className="text-xs font-semibold text-slate-900">Strictly Off-Chain Privacy</div>
          </div>
        </div>

        {/* FLOATING SPATIAL SATELLITE NODE 4: FUD / Flagship Active (Bottom Right) */}
        <div
          className="absolute -bottom-3 -right-4 sm:bottom-6 sm:right-4 z-30 p-3 rounded-2xl bg-white border border-slate-200 shadow-md flex items-center space-x-2.5 text-xs text-slate-800 pointer-events-none"
          style={{
            transform: `translateZ(45px) translate(${smoothCoords.x * 15}px, ${smoothCoords.y * 15}px)`,
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 flex-shrink-0 font-bold text-xs font-mono">
            FUD
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Accredited Node</div>
            <div className="text-xs font-semibold text-slate-900 flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
              Flagship Active
            </div>
          </div>
        </div>
      </div>

      {/* 3D Matrix Coordinates HUD */}
      <div className="absolute bottom-1 sm:bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/90 border border-slate-200 shadow-sm backdrop-blur-md flex items-center space-x-3 text-[10px] font-mono text-slate-500 pointer-events-none z-40">
        <span>ROT_X: <span className="text-blue-600 font-semibold">{rotateX}°</span></span>
        <span>ROT_Y: <span className="text-teal-600 font-semibold">{rotateY}°</span></span>
        <span className="hidden sm:inline">PERSPECTIVE: <span className="text-slate-700">1200px</span></span>
      </div>
    </div>
  );
}
