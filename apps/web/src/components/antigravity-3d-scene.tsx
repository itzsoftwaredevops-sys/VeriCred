'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ShieldCheck, Cpu, Lock } from 'lucide-react';

export function Antigravity3DScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [smoothCoords, setSmoothCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Global window cursor coordinate listener for weightless 3D tracking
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

  // Inertial smooth lerping for floaty antigravity feel (0.08 damping factor)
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

  const rotateY = (smoothCoords.x * 32).toFixed(2);
  const rotateX = (-smoothCoords.y * 32).toFixed(2);
  const translateZ = isHovered ? 45 : 20;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full max-w-xl mx-auto h-[480px] sm:h-[540px] flex items-center justify-center select-none"
      style={{ perspective: '1200px' }}
    >
      {/* Dynamic Ambient Glow Field following cursor */}
      <div
        className="absolute w-80 h-80 rounded-full blur-3xl opacity-40 pointer-events-none transition-all duration-300"
        style={{
          background: 'radial-gradient(circle, rgba(6,182,212,0.6) 0%, rgba(217,70,239,0.3) 50%, transparent 75%)',
          transform: `translate(${smoothCoords.x * 80}px, ${smoothCoords.y * 80}px)`,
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
        {/* Orbital Ring 1: Cyan outer ellipse */}
        <div
          className="absolute w-[360px] h-[360px] sm:w-[420px] sm:h-[420px] rounded-full border border-cyan-400/25 pointer-events-none"
          style={{
            transform: `translateZ(-30px) rotateX(65deg) rotateZ(${smoothCoords.x * 40}deg)`,
            boxShadow: '0 0 25px rgba(6,182,212,0.15)',
          }}
        />

        {/* Orbital Ring 2: Fuchsia inner tilted circle with dashed boundary */}
        <div
          className="absolute w-[290px] h-[290px] sm:w-[340px] sm:h-[340px] rounded-full border border-dashed border-fuchsia-500/30 pointer-events-none"
          style={{
            transform: `translateZ(20px) rotateY(55deg) rotateZ(${-smoothCoords.y * 40}deg)`,
            boxShadow: '0 0 25px rgba(217,70,239,0.15)',
          }}
        />

        {/* Orbital Ring 3: Deep blue equatorial halo */}
        <div
          className="absolute w-[220px] h-[220px] sm:w-[260px] sm:h-[260px] rounded-full border-[1.5px] border-blue-500/35 pointer-events-none animate-spin"
          style={{
            animationDuration: '24s',
            transform: 'translateZ(10px) rotateX(30deg)',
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
          <div className="relative group p-2 rounded-3xl bg-gradient-to-tr from-cyan-500/25 via-blue-600/20 to-fuchsia-600/25 backdrop-blur-2xl border border-cyan-400/40 shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_40px_rgba(6,182,212,0.35)] transition-all duration-300">
            {/* The User's Official 3D Icon */}
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden bg-transparent flex items-center justify-center p-2">
              <img
                src="/logo-icon.png"
                alt="VeriCred 3D Hologram"
                className="w-full h-full object-contain rounded-xl drop-shadow-[0_10px_25px_rgba(6,182,212,0.5)] transform transition-transform duration-300 group-hover:scale-105"
              />
              {/* Dynamic Specular Sheen sweep */}
              <div
                className="absolute inset-0 pointer-events-none mix-blend-screen opacity-50"
                style={{
                  background: `radial-gradient(circle at ${(smoothCoords.x + 0.5) * 100}% ${(smoothCoords.y + 0.5) * 100}%, rgba(255,255,255,0.7) 0%, transparent 60%)`,
                }}
              />
            </div>

            {/* Glowing Status Ribbon */}
            <div className="mt-3 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-cyan-500/30 flex items-center justify-between text-[11px] font-mono text-slate-300">
              <span className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-cyan-300 font-semibold">CANONICAL PROTOCOL 3D</span>
              </span>
              <span className="text-slate-400">TRACKING ON</span>
            </div>
          </div>
        </div>

        {/* FLOATING SPATIAL SATELLITE NODE 1: RFC 8785 (Upper Left) */}
        <div
          className="absolute -top-4 -left-6 sm:top-2 sm:left-4 z-30 p-3.5 rounded-2xl bg-[#090f2d]/90 backdrop-blur-xl border border-cyan-500/40 shadow-xl shadow-cyan-950/50 flex items-center space-x-2.5 text-xs text-white pointer-events-none"
          style={{
            transform: `translateZ(75px) translate(${-smoothCoords.x * 25}px, ${-smoothCoords.y * 25}px)`,
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400 flex-shrink-0">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold font-mono">RFC 8785 Invariant</div>
            <div className="text-xs font-semibold text-slate-200">Deterministic JSON Hashing</div>
          </div>
        </div>

        {/* FLOATING SPATIAL SATELLITE NODE 2: Sepolia Blockchain (Upper Right) */}
        <div
          className="absolute -top-2 -right-4 sm:top-6 sm:right-2 z-30 p-3.5 rounded-2xl bg-[#090f2d]/90 backdrop-blur-xl border border-purple-500/40 shadow-xl shadow-purple-950/50 flex items-center space-x-2.5 text-xs text-white pointer-events-none"
          style={{
            transform: `translateZ(65px) translate(${smoothCoords.x * 20}px, ${-smoothCoords.y * 20}px)`,
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/40 flex items-center justify-center text-purple-400 flex-shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-purple-400 font-bold font-mono">Sepolia Anchored</div>
            <div className="text-xs font-semibold text-slate-200">VeriCredRegistry.sol</div>
          </div>
        </div>

        {/* FLOATING SPATIAL SATELLITE NODE 3: Zero-PII Guarantee (Bottom Left) */}
        <div
          className="absolute -bottom-6 -left-4 sm:bottom-4 sm:left-6 z-30 p-3.5 rounded-2xl bg-[#090f2d]/90 backdrop-blur-xl border border-emerald-500/40 shadow-xl shadow-emerald-950/50 flex items-center space-x-2.5 text-xs text-white pointer-events-none"
          style={{
            transform: `translateZ(85px) translate(${-smoothCoords.x * 30}px, ${smoothCoords.y * 30}px)`,
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 flex-shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold font-mono">Zero Student PII</div>
            <div className="text-xs font-semibold text-slate-200">Strictly Off-Chain Privacy</div>
          </div>
        </div>

        {/* FLOATING SPATIAL SATELLITE NODE 4: FUTA / Pilot Active (Bottom Right) */}
        <div
          className="absolute -bottom-4 -right-6 sm:bottom-6 sm:right-4 z-30 p-3 rounded-2xl bg-[#090f2d]/90 backdrop-blur-xl border border-sky-500/40 shadow-xl shadow-sky-950/50 flex items-center space-x-2.5 text-xs text-white pointer-events-none"
          style={{
            transform: `translateZ(55px) translate(${smoothCoords.x * 18}px, ${smoothCoords.y * 18}px)`,
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/40 flex items-center justify-center text-sky-400 flex-shrink-0 font-bold text-xs font-mono">
            FUTA
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-sky-400 font-bold font-mono">Accredited Node</div>
            <div className="text-xs font-semibold text-slate-200 flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
              Pilot Active
            </div>
          </div>
        </div>
      </div>

      {/* Real-time 3D Matrix Coordinates HUD on Bottom */}
      <div className="absolute bottom-1 sm:bottom-2 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-slate-950/70 border border-slate-800/80 backdrop-blur-md flex items-center space-x-4 text-[10px] font-mono text-slate-400 pointer-events-none z-40">
        <span>ROT_X: <span className="text-cyan-400">{rotateX}°</span></span>
        <span>ROT_Y: <span className="text-fuchsia-400">{rotateY}°</span></span>
        <span className="hidden sm:inline">DEPTH: <span className="text-emerald-400">+{translateZ}px</span></span>
      </div>
    </div>
  );
}
