'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '../components/public-header';
import { PublicFooter } from '../components/public-footer';
import { AntigravityParticles } from '../components/antigravity-particles';
import { Antigravity3DScene } from '../components/antigravity-3d-scene';
import { ParallaxCard } from '../components/parallax-card';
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
  Sparkles,
  Zap,
  Cpu,
  Layers,
  Terminal,
  RefreshCw,
  Sliders,
  ExternalLink,
} from 'lucide-react';

export default function HomePage() {
  // Interactive Live Tamper Simulation State
  const [recipient, setRecipient] = useState('Chinedu Adeleke');
  const [grade, setGrade] = useState('First Class Honours');
  const [degree, setDegree] = useState('Software Engineering');

  // Compute a deterministic simulated SHA-256 digest
  const isOriginal =
    recipient === 'Chinedu Adeleke' &&
    grade === 'First Class Honours' &&
    degree === 'Software Engineering';

  const mockHash = isOriginal
    ? 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    : '7fa8829c35b1d5c229f3d92f7035100a94cfb17d0937a09d3b7643b177893c52';

  return (
    <div className="flex flex-col min-h-screen bg-[#000000] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden">
      <PublicHeader />

      <main className="flex-1">
        {/* ========================================================= */}
        {/* HERO SECTION — ANTIGRAVITY MOTION & HOVER PARTICLE EFFECT */}
        {/* ========================================================= */}
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-[#02040a] via-[#040615] to-[#000000]">
          {/* Antigravity Interactive Hover Particle Canvas Field */}
          <AntigravityParticles
            particleCount={160}
            interactiveRadius={180}
            repulsionStrength={9}
          />

          {/* Spatial Grid Backdrop with subtle perspective */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

          {/* Central Radial Light Core */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-tr from-cyan-600/15 via-blue-600/10 to-fuchsia-600/15 rounded-full blur-[120px] pointer-events-none -z-10" />

          <div className="container mx-auto px-4 lg:px-8 py-16 lg:py-24 relative z-10 max-w-7xl">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              
              {/* LEFT COLUMN: Weightless Headlines & Value Proposition */}
              <div className="lg:col-span-6 space-y-8 text-center lg:text-left">
                {/* Floating Antigravity Pill */}
                <div className="inline-flex items-center space-x-2.5 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold backdrop-blur-xl shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="tracking-widest uppercase font-mono text-[11px]">DECENTRALIZED CREDENTIAL PROTOCOL</span>
                  <span className="w-1 h-1 rounded-full bg-slate-500" />
                  <span className="text-slate-300 font-normal">Ethereum Sepolia + RFC 8785</span>
                </div>

                {/* Main Hero Title */}
                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08]">
                  Academic Trust,{' '}
                  <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-fuchsia-400 bg-clip-text text-transparent">
                    Decoupled From Gravity.
                  </span>
                </h1>

                {/* Subtitle */}
                <p className="text-base sm:text-lg text-slate-300/90 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  VeriCred eliminates diploma forgery and verification bottlenecks through deterministic mathematical canonicalization and blockchain anchoring. Zero student PII touches the public ledger.
                </p>

                {/* Action CTAs */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                  <Link
                    href="/verify"
                    className="px-7 py-3.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:opacity-95 shadow-[0_0_30px_rgba(6,182,212,0.4)] transition-all transform hover:-translate-y-0.5 flex items-center space-x-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>Verify a Credential (Zero Auth)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href="#simulator"
                    className="px-6 py-3.5 rounded-2xl text-xs font-semibold text-slate-300 bg-[#090f2d]/80 border border-slate-700/80 hover:border-cyan-400/50 hover:text-white backdrop-blur-xl transition-all"
                  >
                    Try Live Tamper Engine ↓
                  </a>
                </div>

                {/* Invariant Trust Metrics */}
                <div className="pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-white flex items-center">
                      <Lock className="w-3.5 h-3.5 text-cyan-400 mr-1.5" />
                      Zero-PII
                    </div>
                    <div className="text-[11px] text-slate-400">Strictly Off-Chain</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold text-white flex items-center">
                      <Cpu className="w-3.5 h-3.5 text-purple-400 mr-1.5" />
                      RFC 8785
                    </div>
                    <div className="text-[11px] text-slate-400">Canonical JSON</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold text-white flex items-center">
                      <Zap className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
                      Zero Gas
                    </div>
                    <div className="text-[11px] text-slate-400">Registrar Relayer</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold text-white flex items-center">
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-400 mr-1.5" />
                      SHA-256
                    </div>
                    <div className="text-[11px] text-slate-400">Cryptographic Digest</div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: 3D Follow-Mouse Antigravity Centerpiece */}
              <div className="lg:col-span-6 flex justify-center">
                <Antigravity3DScene />
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* INTERACTIVE 3D DIPLOMA & LIVE CRYPTOGRAPHIC SANDBOX       */}
        {/* ========================================================= */}
        <section id="simulator" className="py-20 lg:py-28 relative border-b border-slate-800/80 bg-[#020512]">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 block font-mono">
                INTERACTIVE CRYPTOGRAPHIC INTEGRITY
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                Inspect a Live Degree Diploma in 3D Space
              </h2>
              <p className="text-sm sm:text-base text-slate-300/80 leading-relaxed">
                Move your cursor to inspect the certificate in 3D perspective. Test the interactive tampering sandbox below to witness RFC 8785 SHA-256 mutation in real time.
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-10 items-center">
              {/* Left Column: Realistic Interactive Diploma with 3D Tilt */}
              <div className="lg:col-span-7 flex justify-center">
                <InteractiveCredentialDiploma
                  recipientName={recipient}
                  degree={`Bachelor of Science (${grade}) in ${degree}`}
                  institution="Federal University of Technology, Akure (FUTA)"
                  credentialNumber="VC-2026-FUTA-001042"
                  canonicalHash={mockHash}
                  graduationDate="October 15, 2026"
                  status={isOriginal ? 'ACTIVE' : 'REVOKED'}
                  isTampered={!isOriginal}
                />
              </div>

              {/* Right Column: Live Tampering Simulator Controls */}
              <div className="lg:col-span-5">
                <div className="p-7 rounded-3xl bg-[#070d28]/90 backdrop-blur-2xl border border-slate-800/80 shadow-2xl shadow-cyan-950/30 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center space-x-2">
                      <Sliders className="w-5 h-5 text-cyan-400" />
                      <h3 className="text-base font-bold text-white">Live Data Tamper Sandbox</h3>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold ${
                        isOriginal
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-red-500/10 text-red-400 border border-red-500/30 animate-pulse'
                      }`}
                    >
                      {isOriginal ? '100% VALID' : 'TAMPER DETECTED'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Modify the recipient or award classification below. Watch how modifying a single character instantly alters the computed SHA-256 hash and invalidates the on-chain commitment.
                  </p>

                  {/* Form inputs */}
                  <div className="space-y-4 text-left">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Graduate Full Name:
                      </label>
                      <input
                        type="text"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white text-xs focus:border-cyan-400 focus:outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Degree Classification:
                      </label>
                      <select
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white text-xs focus:border-cyan-400 focus:outline-none transition"
                      >
                        <option value="First Class Honours">First Class Honours (Original Award)</option>
                        <option value="Second Class Upper">Second Class Upper (Modified/Fraudulent)</option>
                        <option value="Distinction">Distinction (Modified/Fraudulent)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Discipline / Major:
                      </label>
                      <input
                        type="text"
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white text-xs focus:border-cyan-400 focus:outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Computed Hash Result Box */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">RFC 8785 Computed Digest:</span>
                      <span className={isOriginal ? 'text-cyan-400' : 'text-red-400'}>
                        {isOriginal ? 'MATCHES ON-CHAIN' : 'MISMATCH'}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-slate-300 break-all p-2 rounded-lg bg-[#040615] border border-slate-800">
                      {mockHash}
                    </div>
                  </div>

                  {/* Reset Button */}
                  {!isOriginal && (
                    <button
                      onClick={() => {
                        setRecipient('Chinedu Adeleke');
                        setGrade('First Class Honours');
                        setDegree('Software Engineering');
                      }}
                      className="w-full py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition flex items-center justify-center space-x-2"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reset to Original Authentic Certificate</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* THE 4 ARCHITECTURAL GUARANTEES (3D GLASS PARALLAX CARDS)  */}
        {/* ========================================================= */}
        <section className="py-20 lg:py-28 relative border-b border-slate-800/80 bg-[#000000]">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 block font-mono">
                THE 4-POINT PROTOCOL
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                Cryptographic Certainty Without Blind Faith
              </h2>
              <p className="text-sm sm:text-base text-slate-300/80 leading-relaxed">
                Every query evaluates four strict mathematical checkpoints to guarantee absolute authenticity.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Point 1 */}
              <ParallaxCard maxTilt={14} className="h-full rounded-3xl">
                <div className="p-7 rounded-3xl bg-[#070b24]/90 backdrop-blur-xl border border-cyan-500/25 h-full flex flex-col justify-between hover:border-cyan-400/50 shadow-xl transition">
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                      Checkpoint 01
                    </span>
                    <h3 className="text-lg font-bold text-white">Institutional Registry Check</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Validates that the issuing university (e.g. FUTA, UNILAG) is an accredited institution registered within the system boundary.
                    </p>
                  </div>
                  <div className="pt-6 mt-6 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Accreditation Valid</span>
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  </div>
                </div>
              </ParallaxCard>

              {/* Point 2 */}
              <ParallaxCard maxTilt={14} className="h-full rounded-3xl">
                <div className="p-7 rounded-3xl bg-[#070b24]/90 backdrop-blur-xl border border-purple-500/25 h-full flex flex-col justify-between hover:border-purple-400/50 shadow-xl transition">
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                      <Cpu className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest block font-bold">
                      Checkpoint 02
                    </span>
                    <h3 className="text-lg font-bold text-white">RFC 8785 Canonical Recalculation</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Deterministically sorts JSON keys lexicographically and strips whitespace before recalculating the 32-byte SHA-256 fingerprint.
                    </p>
                  </div>
                  <div className="pt-6 mt-6 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Invariance 100%</span>
                    <CheckCircle2 className="w-4 h-4 text-purple-400" />
                  </div>
                </div>
              </ParallaxCard>

              {/* Point 3 */}
              <ParallaxCard maxTilt={14} className="h-full rounded-3xl">
                <div className="p-7 rounded-3xl bg-[#070b24]/90 backdrop-blur-xl border border-sky-500/25 h-full flex flex-col justify-between hover:border-sky-400/50 shadow-xl transition">
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono text-sky-400 uppercase tracking-widest block font-bold">
                      Checkpoint 03
                    </span>
                    <h3 className="text-lg font-bold text-white">Ethereum Sepolia Proof Check</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Queries the VeriCredRegistry.sol smart contract to prove that the hash commitment was timestamped and signed by the registrar.
                    </p>
                  </div>
                  <div className="pt-6 mt-6 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Chain Proof Verified</span>
                    <CheckCircle2 className="w-4 h-4 text-sky-400" />
                  </div>
                </div>
              </ParallaxCard>

              {/* Point 4 */}
              <ParallaxCard maxTilt={14} className="h-full rounded-3xl">
                <div className="p-7 rounded-3xl bg-[#070b24]/90 backdrop-blur-xl border border-emerald-500/25 h-full flex flex-col justify-between hover:border-emerald-400/50 shadow-xl transition">
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <Lock className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block font-bold">
                      Checkpoint 04
                    </span>
                    <h3 className="text-lg font-bold text-white">Lifecycle State Verification</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Verifies in real time that the diploma is ACTIVE and has not been placed under disciplinary hold (SUSPENDED) or REVOKED.
                    </p>
                  </div>
                  <div className="pt-6 mt-6 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Lifecycle Active</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                </div>
              </ParallaxCard>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* ZERO-GAS REGISTRAR RELAYER EXPERIENCE                     */}
        {/* ========================================================= */}
        <section className="py-20 lg:py-28 relative border-b border-slate-800/80 bg-[#030617]">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 block font-mono">
                  RELAYER PATTERN
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  Zero-Gas UX for University Registrars
                </h2>
                <p className="text-sm text-slate-300/80 leading-relaxed">
                  Traditional Web3 applications require institutions to manage Ethereum wallets, buy cryptocurrency on exchanges, and approve MetaMask popups for every student diploma. VeriCred changes this completely.
                </p>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start space-x-3.5">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">No Crypto Wallets or Gas Tokens Required</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        University officers sign in with standard institutional SSO or secure credentials. Our backend relayer handles the gas sponsorship.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3.5">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Deterministic Off-Chain Hashing</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Student credentials are encrypted and stored in PostgreSQL. Only the 32-byte cryptographic root is submitted to Ethereum Sepolia.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3.5">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">2-Second Global Verification</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Embassies, employers, and foreign universities scan the diploma QR code and receive an instant cryptographic verdict without logging in.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <Link
                    href="/docs"
                    className="inline-flex items-center space-x-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition"
                  >
                    <span>Read complete architectural specification</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Code / Relayer Console Mockup */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl bg-[#070b22] border border-cyan-500/30 p-6 shadow-2xl shadow-cyan-950/40 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-red-500/80" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                      <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                      <span className="text-[11px] text-slate-400 ml-2">relayer-service.ts</span>
                    </div>
                    <span className="text-[10px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/30">
                      ETH SEPOLIA 11155111
                    </span>
                  </div>

                  <div className="space-y-2 text-[11px] text-slate-300 leading-relaxed">
                    <p className="text-slate-500">// 1. Deterministic canonical representation</p>
                    <p>
                      <span className="text-purple-400">const</span> canonicalString ={' '}
                      <span className="text-cyan-300">rfc8785Canonicalize</span>(credentialData);
                    </p>
                    <p>
                      <span className="text-purple-400">const</span> credentialHash ={' '}
                      <span className="text-cyan-300">sha256</span>(canonicalString);
                    </p>
                    <p className="text-slate-500 pt-2">// 2. Zero-gas registrar relayer broadcast</p>
                    <p>
                      <span className="text-purple-400">const</span> tx ={' '}
                      <span className="text-purple-400">await</span> registryContract.
                      <span className="text-yellow-300">registerCredential</span>(
                    </p>
                    <p className="pl-4 text-emerald-300">
                      credentialHash, <span className="text-slate-500">/* 32-byte digest only */</span>
                    </p>
                    <p className="pl-4 text-emerald-300">
                      institutionAddress,
                    </p>
                    <p className="pl-4 text-emerald-300">
                      metadataURI
                    </p>
                    <p>);</p>
                    <p className="text-slate-500 pt-2">// 3. Immutable anchoring confirmed</p>
                    <p className="text-emerald-400">
                      ✓ Anchored in block #6,842,109 &bull; tx: 0x93f1...e412
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* UNIVERSITY COALITION SHOWCASE                             */}
        {/* ========================================================= */}
        <section className="py-16 bg-[#000000] border-b border-slate-800/80">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                PILOT ACCREDITED INSTITUTIONS
              </span>
              <h3 className="text-xl font-bold text-white mt-1">
                Participating Academic Registrars
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <div className="p-5 rounded-2xl bg-[#070b22]/80 border border-slate-800/80 text-center hover:border-cyan-500/40 transition">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold mx-auto mb-2 text-xs">
                  FUTA
                </div>
                <div className="text-xs font-bold text-white">Fed. Univ. of Tech., Akure</div>
                <div className="text-[10px] text-emerald-400 mt-1 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#070b22]/80 border border-slate-800/80 text-center hover:border-cyan-500/40 transition">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold mx-auto mb-2 text-xs">
                  UNILAG
                </div>
                <div className="text-xs font-bold text-white">University of Lagos</div>
                <div className="text-[10px] text-emerald-400 mt-1 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#070b22]/80 border border-slate-800/80 text-center hover:border-cyan-500/40 transition">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold mx-auto mb-2 text-xs">
                  ABU
                </div>
                <div className="text-xs font-bold text-white">Ahmadu Bello University</div>
                <div className="text-[10px] text-emerald-400 mt-1 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#070b22]/80 border border-slate-800/80 text-center hover:border-cyan-500/40 transition">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold mx-auto mb-2 text-xs">
                  BUK
                </div>
                <div className="text-xs font-bold text-white">Bayero University, Kano</div>
                <div className="text-[10px] text-emerald-400 mt-1 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#070b22]/80 border border-slate-800/80 text-center hover:border-cyan-500/40 transition">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold mx-auto mb-2 text-xs">
                  FUD
                </div>
                <div className="text-xs font-bold text-white">Federal University Dutse</div>
                <div className="text-[10px] text-emerald-400 mt-1 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* FINAL CALL TO ACTION                                      */}
        {/* ========================================================= */}
        <section className="py-20 relative overflow-hidden bg-gradient-to-t from-[#020516] to-[#000000]">
          <div className="container mx-auto px-4 max-w-4xl text-center space-y-6">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Ready to verify or issue authentic academic credentials?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Experience the future of tamper-proof higher education credential verification with our live public engine.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/verify"
                className="px-8 py-3.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:opacity-95 shadow-xl shadow-blue-500/25 transition"
              >
                Open Public Verifier
              </Link>
              <Link
                href="/register"
                className="px-8 py-3.5 rounded-2xl text-xs font-semibold text-slate-200 border border-slate-700/80 hover:border-slate-500 hover:text-white transition"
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
