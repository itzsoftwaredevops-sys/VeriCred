'use client';

import React from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { ParallaxCard, MouseParallaxHero } from '../../components/parallax-card';
import {
  ShieldCheck,
  Award,
  Lock,
  Building2,
  Cpu,
  GraduationCap,
  Users,
  CheckCircle2,
  ArrowRight,
  Terminal,
  FileText,
  Boxes,
  Zap,
  Globe,
  Share2,
} from 'lucide-react';

export default function AboutPage() {
  const pillars = [
    {
      title: 'Deterministic RFC 8785 Canonicalization',
      subtitle: 'Mathematical Invariance',
      desc: 'Eliminates hash mismatches caused by key reordering, spacing, or JSON formatting differences. Guarantees that two systems evaluating the same credential data compute the exact identical commitment.',
      icon: Cpu,
      color: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-400',
    },
    {
      title: 'Zero-PII On-Chain Anchoring',
      subtitle: 'Privacy By Design',
      desc: 'No student name, date of birth, matriculation number, or course grades ever touch the blockchain. Only a one-way 32-byte cryptographic digest is anchored, complying with global privacy laws.',
      icon: Lock,
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
    },
    {
      title: 'Zero-Gas Registrar Relayer Pattern',
      subtitle: 'Frictionless University UX',
      desc: 'University registrars and examination officers can issue, anchor, and manage credentials with a single click without managing browser extension wallets, private keys, or gas balances.',
      icon: Zap,
      color: 'from-purple-500/20 to-indigo-500/10 border-purple-500/30 text-purple-400',
    },
    {
      title: 'Independent 4-Point Public Audit',
      subtitle: 'Zero-Auth Verification',
      desc: 'Employers and credential evaluators can verify credentials instantly across 4 independent dimensions: Institutional Registry Existence, RFC 8785 Integrity, Blockchain Proof, and Lifecycle State.',
      icon: ShieldCheck,
      color: 'from-fuchsia-500/20 to-pink-500/10 border-fuchsia-500/30 text-fuchsia-400',
    },
  ];

  const partners = [
    { name: 'Federal University of Technology, Akure', code: 'FUTA', state: 'Ondo, Nigeria', active: true },
    { name: 'University of Lagos', code: 'UNILAG', state: 'Lagos, Nigeria', active: true },
    { name: 'Ahmadu Bello University', code: 'ABU', state: 'Zaria, Nigeria', active: true },
    { name: 'Bayero University, Kano', code: 'BUK', state: 'Kano, Nigeria', active: true },
    { name: 'Federal University Dutse', code: 'FUD', state: 'Jigawa, Nigeria', active: true },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-black text-slate-100 cyber-bg-radial">
      <PublicHeader />

      <main className="flex-1">
        {/* HERO SECTION WITH MOUSE PARALLAX */}
        <MouseParallaxHero className="py-16 lg:py-24 border-b border-slate-800/80">
          <div className="container mx-auto px-4 lg:px-8 max-w-6xl text-center space-y-6">
            
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-widest">
              <span>ABOUT VERICRED</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>ACADEMIC INTEGRITY ON-CHAIN</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto">
              Re-engineering Trust in Higher Education Through{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-fuchsia-400 bg-clip-text text-transparent">
                Verifiable Cryptography
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
              VeriCred was engineered to solve the persistent crises of certificate forgery, slow manual transcript verification, and employer credential fraud. By fusing deterministic RFC 8785 canonicalization with Ethereum smart contracts, we give academic credentials permanent, tamper-evident truth while fiercely protecting student privacy.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/verify"
                className="px-6 py-3 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:opacity-95 shadow-lg shadow-blue-500/25 transition"
              >
                Test Verification Protocol
              </Link>
              <Link
                href="/docs"
                className="px-6 py-3 rounded-2xl text-xs font-semibold text-slate-300 bg-[#0a1136]/80 border border-slate-700/80 hover:text-white hover:border-slate-500 transition"
              >
                Read Architectural Specs
              </Link>
            </div>

          </div>
        </MouseParallaxHero>

        {/* 4 CORE ARCHITECTURAL PILLARS (WITH 3D TILT PARALLAX) */}
        <section className="py-20 container mx-auto px-4 lg:px-8 max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block mb-2">
              ENGINEERING FOUNDATIONS
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              The 4 Architectural Guarantees
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              How VeriCred achieves mathematically tamper-proof verification with zero user friction.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <ParallaxCard
                  key={idx}
                  maxTilt={10}
                  scale={1.01}
                  className="rounded-3xl"
                >
                  <div className={`p-8 rounded-3xl bg-[#090f2d]/85 border ${pillar.color} h-full flex flex-col justify-between shadow-xl`}>
                    <div>
                      <div className="w-12 h-12 rounded-2xl bg-[#0e1742] border border-slate-700/80 flex items-center justify-center mb-6 shadow-md">
                        <Icon className="w-6 h-6 text-cyan-300" />
                      </div>
                      <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider font-semibold mb-1">
                        {pillar.subtitle}
                      </div>
                      <h3 className="text-lg font-bold text-white mb-3">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>

                    <div className="pt-6 mt-6 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Guarantee #{idx + 1}</span>
                      <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    </div>
                  </div>
                </ParallaxCard>
              );
            })}
          </div>
        </section>

        {/* INSTITUTIONAL NETWORK & COALITION */}
        <section className="py-16 bg-[#040618]/90 border-y border-slate-800/80">
          <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block mb-2">
                ACADEMIC ECOSYSTEM
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Accredited University Network
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-2">
                Designed to integrate seamlessly into existing university student information systems (SIS).
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {partners.map((uni, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[#080d28]/90 border border-slate-800/80 hover:border-cyan-500/40 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-3 font-bold text-xs">
                      {uni.code}
                    </div>
                    <h3 className="text-xs font-bold text-white leading-tight">
                      {uni.name}
                    </h3>
                    <div className="text-[10px] text-slate-500 mt-1">{uni.state}</div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[10px]">
                    <span className="text-emerald-400 font-semibold flex items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                      Pilot Node Active
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TEAM & ACADEMIC DEFENSE PEDIGREE */}
        <section className="py-20 container mx-auto px-4 lg:px-8 max-w-5xl text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-cyan-500 to-purple-600 p-[1.5px] mx-auto shadow-xl shadow-cyan-500/20">
            <div className="w-full h-full rounded-[22px] bg-[#070b22] flex items-center justify-center text-white">
              <GraduationCap className="w-8 h-8 text-cyan-300" />
            </div>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Software Engineering Research &amp; Industrial Architecture
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            VeriCred was designed and developed by <strong>Abdulganiyyu Mustapha Muhammad</strong> as an advanced SIWES Technical Defense MVP and Final Year Project (FYP) architecture under the Department of Software Engineering. Tested across 100 passing automated unit/integration tests and verified live on the Ethereum Sepolia testnet.
          </p>

          <div className="pt-4 flex items-center justify-center space-x-6 text-xs text-slate-400">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              <span>100 Automated Tests Passed</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              <span>Ethereum Sepolia Anchored</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              <span>Open Source MIT License</span>
            </div>
          </div>
        </section>

      </main>

      <PublicFooter />
    </div>
  );
}
