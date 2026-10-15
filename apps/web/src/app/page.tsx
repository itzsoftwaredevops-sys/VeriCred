'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '../components/public-header';
import { PublicFooter } from '../components/public-footer';
import { ParallaxCard, MouseParallaxHero } from '../components/parallax-card';
import { InteractiveCredentialDiploma } from '../components/interactive-credential-diploma';
import {
  ShieldCheck,
  Search,
  Lock,
  Award,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Building2,
  GraduationCap,
  Briefcase,
  Eye,
  Server,
  Fingerprint,
  RefreshCw,
  QrCode,
  Sparkles,
  Zap,
  Cpu,
  Layers,
  Terminal,
} from 'lucide-react';

export default function HomePage() {
  // Tamper Simulation State for the live interactive demo
  const [isSimulatedTamper, setIsSimulatedTamper] = useState(false);

  const genuineHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
  const forgedHash = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';

  const protocols = [
    {
      num: '01',
      title: 'Institutional Registry Check',
      desc: 'Validates that the issuing university (e.g. FUTA, UNILAG) is an accredited institution registered within the system boundary.',
      icon: Building2,
      badge: 'Level 1: Existence',
    },
    {
      num: '02',
      title: 'RFC 8785 Canonical Recalculation',
      desc: 'Deterministically sorts JSON keys lexicographically and strips whitespace before recalculating the 32-byte SHA-256 fingerprint.',
      icon: Fingerprint,
      badge: 'Level 2: Data Integrity',
    },
    {
      num: '03',
      title: 'Ethereum Sepolia Proof Check',
      desc: 'Queries the VeriCredRegistry.sol smart contract to prove that the hash commitment was timestamped and signed by the registrar.',
      icon: Cpu,
      badge: 'Level 3: Blockchain Truth',
    },
    {
      num: '04',
      title: 'Lifecycle State Verification',
      desc: 'Verifies in real time that the diploma is ACTIVE and has not been placed under disciplinary hold (SUSPENDED) or REVOKED.',
      icon: Award,
      badge: 'Level 4: Lifecycle State',
    },
  ];

  const partners = [
    { code: 'FUTA', name: 'Federal Univ. of Technology, Akure', state: 'Pilot Partner' },
    { code: 'UNILAG', name: 'University of Lagos', state: 'Pilot Partner' },
    { code: 'ABU', name: 'Ahmadu Bello University', state: 'Pilot Partner' },
    { code: 'BUK', name: 'Bayero University, Kano', state: 'Pilot Partner' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#05081b] text-slate-100 cyber-bg-radial">
      <PublicHeader />

      <main className="flex-1">
        
        {/* HERO SECTION WITH MOUSE-RESPONSIVE PARALLAX */}
        <MouseParallaxHero className="py-12 lg:py-20 border-b border-slate-800/80 overflow-hidden">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              
              {/* Left Column: Headline & Action CTAs */}
              <div className="lg:col-span-6 space-y-6 text-left">
                
                {/* Protocol Pill */}
                <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>RFC 8785 &bull; ETHEREUM SEPOLIA ANCHORED</span>
                </div>

                {/* Main Hero Headline */}
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12]">
                  The Trust Infrastructure for{' '}
                  <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-fuchsia-400 bg-clip-text text-transparent">
                    Academic Credentials
                  </span>
                </h1>

                {/* Subtitle */}
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  VeriCred eliminates diploma forgery and manual transcript delays. By coupling <strong>deterministic RFC 8785 JSON canonicalization</strong> with <strong>on-chain smart contract commitments</strong>, academic achievements become instantaneously verifiable while student PII remains strictly off-chain.
                </p>

                {/* CTA Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/verify"
                    className="inline-flex items-center justify-center px-6 py-3.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:opacity-95 shadow-xl shadow-blue-500/25 transition space-x-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>Verify a Credential (Zero Auth)</span>
                  </Link>

                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center px-6 py-3.5 rounded-2xl text-xs font-semibold text-slate-200 bg-[#0c143d]/80 border border-slate-700/80 hover:border-slate-500 hover:text-white transition space-x-2"
                  >
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <span>Institution Portal</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1 text-slate-400" />
                  </Link>
                </div>

                {/* Key Invariants Row */}
                <div className="pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span>Zero PII On-Chain</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span>Sub-2s Instant Audit</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span>Zero-Gas Registrar UX</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span>100 Passing Tests</span>
                  </div>
                </div>

              </div>

              {/* Right Column: 3D Mouse-Responsive Parallax Credential Diploma */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center">
                <InteractiveCredentialDiploma
                  recipientName={isSimulatedTamper ? 'Chinedu Adeleke (TAMPERED)' : 'Chinedu Adeleke'}
                  degree={
                    isSimulatedTamper
                      ? 'Bachelor of Science (Third Class) in Software Engineering'
                      : 'Bachelor of Science (First Class Honours) in Software Engineering'
                  }
                  canonicalHash={isSimulatedTamper ? forgedHash : genuineHash}
                  isTampered={isSimulatedTamper}
                />

                {/* Interactive Tamper Toggle Bar directly under card */}
                <div className="mt-4 p-2.5 rounded-2xl bg-[#090f2d]/80 border border-slate-800/80 flex items-center space-x-3 text-xs">
                  <span className="text-[11px] text-slate-400 font-mono">Live Interactive Demo:</span>
                  <button
                    onClick={() => setIsSimulatedTamper(false)}
                    className={`px-3 py-1 rounded-xl font-semibold transition ${
                      !isSimulatedTamper
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Authentic Degree
                  </button>
                  <button
                    onClick={() => setIsSimulatedTamper(true)}
                    className={`px-3 py-1 rounded-xl font-semibold transition ${
                      isSimulatedTamper
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Simulate Tamper
                  </button>
                </div>
              </div>

            </div>
          </div>
        </MouseParallaxHero>

        {/* UNIVERSITY COALITION TICKER */}
        <section className="py-8 bg-[#040618]/90 border-b border-slate-800/80">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6">
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-500 flex-shrink-0">
              ACCREDITED INSTITUTIONAL NETWORK:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 w-full max-w-3xl">
              {partners.map((uni, idx) => (
                <div key={idx} className="flex items-center space-x-2 text-xs">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span className="font-bold text-white font-mono">{uni.code}</span>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">&mdash; {uni.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4-POINT CRYPTOGRAPHIC VERIFICATION PROTOCOL (WITH 3D TILT CARDS) */}
        <section className="py-20 container mx-auto px-4 lg:px-8 max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block mb-2">
              INDEPENDENT 4-POINT AUDIT
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Cryptographic Certainty Without Blind Faith
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
              Every query evaluates four strict mathematical checkpoints to guarantee absolute authenticity.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {protocols.map((proto, idx) => {
              const Icon = proto.icon;
              return (
                <ParallaxCard
                  key={idx}
                  maxTilt={12}
                  scale={1.02}
                  className="rounded-3xl"
                >
                  <div className="p-6 rounded-3xl bg-[#090f2d]/85 border border-slate-800/80 hover:border-cyan-500/40 h-full flex flex-col justify-between shadow-xl transition">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-600">
                          {proto.num}
                        </span>
                      </div>

                      <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block mb-1">
                        {proto.badge}
                      </span>
                      <h3 className="text-base font-bold text-white mb-2">
                        {proto.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {proto.desc}
                      </p>
                    </div>

                    <div className="pt-4 mt-6 border-t border-slate-800/80 flex items-center text-[11px] text-cyan-400 font-semibold space-x-1">
                      <span>Audit Protocol</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </ParallaxCard>
              );
            })}
          </div>
        </section>

        {/* REAL-TIME ARCHITECTURE & ZERO-GAS RELAYER */}
        <section className="py-20 bg-[#040618]/90 border-y border-slate-800/80">
          <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              
              <div className="lg:col-span-6 space-y-6">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">
                  TRANSACTION RELAYER PATTERN
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  Zero-Gas UX for University Registrars
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Traditional Web3 applications require institutions to manage Ethereum wallets, buy cryptocurrency on exchanges, and approve MetaMask popups for every student diploma. VeriCred changes this completely.
                </p>

                <div className="space-y-3.5 text-xs text-slate-300">
                  <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-[#090f2d] border border-slate-800">
                    <CheckCircle2 className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block">1-Click Issuance:</strong>
                      <span>Registrars draft student records in familiar web interfaces. The relayer handles nonces, gas fees, and transaction broadcasting automatically.</span>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3.5 rounded-2xl bg-[#090f2d] border border-slate-800">
                    <CheckCircle2 className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block">Zero On-Chain PII:</strong>
                      <span>Only the 32-byte hash commitment is broadcast to Ethereum Sepolia. Student name, courses, and marks remain strictly confidential.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Architecture Terminal Box */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl bg-[#080d26] border border-slate-800 overflow-hidden font-mono text-xs shadow-2xl">
                  <div className="flex items-center justify-between px-4 py-3 bg-[#0b1338] border-b border-slate-800 text-slate-400 text-[11px]">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-red-500/80" />
                      <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                      <span className="w-3 h-3 rounded-full bg-green-500/80" />
                      <span className="ml-2 font-bold text-white">Relayer Engine Pipeline</span>
                    </div>
                    <span className="text-emerald-400">Sepolia Active</span>
                  </div>

                  <div className="p-5 space-y-2 text-slate-300 text-[11px] leading-relaxed">
                    <div className="text-slate-500">// 1. Raw Institutional Credential Input</div>
                    <div>{`{"student": "Chinedu Adeleke", "degree": "B.Sc. Software Engineering", "matric": "CSC/2021/1042"}`}</div>

                    <div className="text-slate-500 pt-2">// 2. Deterministic RFC 8785 Canonicalization & SHA-256</div>
                    <div className="text-cyan-300">Canonical SHA-256 Digest: 0xe3b0c44298fc1c149afbf4c8...b855</div>

                    <div className="text-slate-500 pt-2">// 3. Relayer Contract Broadcast (Zero-Gas UX)</div>
                    <div className="text-purple-300">VeriCredRegistry.sol &larr; registerCredential(0xe3b0c44..., FUTA_ISSUER)</div>
                    <div className="text-emerald-400 font-bold">&gt;&gt; Tx Mined in Block #6,894,210 | Status: CONFIRMED</div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* FINAL CTA SECTION */}
        <section className="py-20 container mx-auto px-4 lg:px-8 max-w-5xl text-center">
          <div className="p-10 sm:p-14 rounded-3xl bg-gradient-to-r from-[#091238] via-[#0d1645] to-[#1a124a] border border-cyan-500/30 shadow-2xl space-y-6 relative overflow-hidden">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Ready to verify or issue authentic academic credentials?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              Experience the future of tamper-proof higher education credential verification with our live public engine.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/verify"
                className="px-6 py-3.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:opacity-95 shadow-xl shadow-blue-500/25 transition"
              >
                Open Public Verifier
              </Link>
              <Link
                href="/register"
                className="px-6 py-3.5 rounded-2xl text-xs font-semibold text-slate-200 bg-[#090f2d] border border-slate-700/80 hover:text-white transition"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>

      </main>

      <PublicFooter />
    </div>
  );
}
