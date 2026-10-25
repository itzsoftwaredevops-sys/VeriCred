'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '../components/public-header';
import { PublicFooter } from '../components/public-footer';
import { AntigravityParticles } from '../components/antigravity-particles';
import { Antigravity3DScene } from '../components/antigravity-3d-scene';
import { ParallaxCard } from '../components/parallax-card';
import { InteractiveCredentialDiploma } from '../components/interactive-credential-diploma';
import { HelixChronoMatrix } from '../components/ui/helix-chrono-matrix';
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
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-blue-600 selection:text-white overflow-x-hidden">
      <PublicHeader />

      <main className="flex-1">
        {/* ========================================================= */}
        {/* HERO SECTION — CLEAN FINTECH SAAS HERO                   */}
        {/* ========================================================= */}
        <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden border-b border-slate-200/80 bg-white fintech-grid-pattern">
          {/* Subtle Background Particles */}
          <AntigravityParticles
            particleCount={60}
            interactiveRadius={160}
            repulsionStrength={6}
          />

          {/* Central Radial Light Gradient */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-blue-100/60 via-teal-50/40 to-indigo-100/50 rounded-full blur-[100px] pointer-events-none -z-10" />

          <div className="container mx-auto px-4 lg:px-8 py-16 lg:py-24 relative z-10 max-w-7xl">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              
              {/* LEFT COLUMN: Headlines & Value Proposition */}
              <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
                {/* Protocol Badge */}
                <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                  <span className="tracking-wide uppercase font-mono text-[11px]">DECENTRALIZED CREDENTIAL PROTOCOL</span>
                  <span className="w-1 h-1 rounded-full bg-blue-300" />
                  <span className="text-slate-600 font-normal">Ethereum Sepolia + RFC 8785</span>
                </div>

                {/* Main Hero Title */}
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#102A43] leading-[1.12]">
                  Academic Trust,{' '}
                  <span className="text-blue-600">
                    Decoupled From Fraud.
                  </span>
                </h1>

                {/* Subtitle */}
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  VeriCred eliminates diploma forgery and verification bottlenecks through deterministic mathematical canonicalization and blockchain anchoring. Zero student PII touches the public ledger.
                </p>

                {/* Action CTAs */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                  <Link
                    href="/verify"
                    className="px-6 py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow transition transform hover:-translate-y-0.5 flex items-center space-x-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>Verify a Credential (Zero Auth)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href="#simulator"
                    className="px-5 py-3 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition shadow-sm"
                  >
                    Try Live Tamper Engine ↓
                  </a>
                </div>

                {/* Invariant Trust Metrics */}
                <div className="pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-900 flex items-center">
                      <Lock className="w-3.5 h-3.5 text-teal-600 mr-1.5" />
                      Zero-PII
                    </div>
                    <div className="text-[11px] text-slate-500">Strictly Off-Chain</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-900 flex items-center">
                      <Cpu className="w-3.5 h-3.5 text-indigo-600 mr-1.5" />
                      RFC 8785
                    </div>
                    <div className="text-[11px] text-slate-500">Canonical JSON</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-900 flex items-center">
                      <Zap className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
                      Zero Gas
                    </div>
                    <div className="text-[11px] text-slate-500">Registrar Relayer</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-900 flex items-center">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 mr-1.5" />
                      SHA-256
                    </div>
                    <div className="text-[11px] text-slate-500">32-Byte Digest</div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Interactive 3D Fintech Centerpiece */}
              <div className="lg:col-span-6 flex justify-center">
                <Antigravity3DScene />
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* THE CRYPTOGRAPHIC MATRIX — INTERACTIVE TOPOLOGY VISUALIZER*/}
        {/* ========================================================= */}
        <section className="py-16 lg:py-24 relative border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#07090E] transition-colors duration-200">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 text-xs font-semibold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 rounded-full border border-blue-200 dark:border-blue-800">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Living Cryptographic Substrate</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102A43] dark:text-white tracking-tight">
                The Chrono Matrix: On-Chain Topology
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                Interactive WebGL-grade canvas rendering stratified 3D fiber rings. Move your cursor to bend the cryptographic lattice or switch topologies between Double Helix, Neural Strata, and Quantum Ribbons.
              </p>
            </div>

            {/* Helix Chrono Matrix Canvas Wrapper */}
            <div className="h-[460px] sm:h-[540px] w-full rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl relative">
              <HelixChronoMatrix headline="VERICRED" />
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* INTERACTIVE 3D DIPLOMA & LIVE CRYPTOGRAPHIC SANDBOX       */}
        {/* ========================================================= */}
        <section id="simulator" className="py-16 lg:py-24 relative border-b border-slate-200/80 bg-slate-50">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-14 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block font-mono">
                INTERACTIVE CRYPTOGRAPHIC INTEGRITY
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102A43] tracking-tight">
                Inspect a Live Degree Diploma
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Move your cursor to inspect the certificate in 3D perspective. Test the interactive tampering sandbox below to witness RFC 8785 SHA-256 mutation in real time.
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Realistic Interactive Diploma with 3D Tilt */}
              <div className="lg:col-span-7 flex justify-center">
                <InteractiveCredentialDiploma
                  recipientName={recipient}
                  degree={`Bachelor of Science (${grade}) in ${degree}`}
                  institution="Federal University Dutse (FUD)"
                  credentialNumber="VC-2026-FUD-001042"
                  canonicalHash={mockHash}
                  graduationDate="October 15, 2026"
                  status={isOriginal ? 'ACTIVE' : 'REVOKED'}
                  isTampered={!isOriginal}
                />
              </div>

              {/* Right Column: Live Tampering Simulator Controls */}
              <div className="lg:col-span-5">
                <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-md space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center space-x-2">
                      <Sliders className="w-4 h-4 text-blue-600" />
                      <h3 className="text-sm font-bold text-slate-900">Live Data Tamper Sandbox</h3>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold ${
                        isOriginal
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200 animate-pulse'
                      }`}
                    >
                      {isOriginal ? '100% VALID' : 'TAMPER DETECTED'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Modify the recipient or award classification below. Watch how modifying a single character instantly alters the computed SHA-256 hash and invalidates the on-chain commitment.
                  </p>

                  {/* Form inputs */}
                  <div className="space-y-3.5 text-left">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Graduate Full Name:
                      </label>
                      <input
                        type="text"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Degree Classification:
                      </label>
                      <select
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:outline-none transition"
                      >
                        <option value="First Class Honours">First Class Honours (Original Award)</option>
                        <option value="Second Class Upper">Second Class Upper (Modified/Fraudulent)</option>
                        <option value="Distinction">Distinction (Modified/Fraudulent)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Discipline / Major:
                      </label>
                      <input
                        type="text"
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Computed Hash Result Box */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-500">RFC 8785 Computed Digest:</span>
                      <span className={isOriginal ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>
                        {isOriginal ? 'MATCHES ON-CHAIN' : 'MISMATCH'}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-slate-700 break-all p-2 rounded bg-white border border-slate-200">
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
                      className="w-full py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-bold transition flex items-center justify-center space-x-1.5"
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
        {/* THE 4 ARCHITECTURAL GUARANTEES (CLEAN SAAS CARDS)         */}
        {/* ========================================================= */}
        <section className="py-16 lg:py-24 relative border-b border-slate-200/80 bg-white">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-14 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block font-mono">
                THE 4-POINT PROTOCOL
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102A43] tracking-tight">
                Cryptographic Certainty Without Blind Faith
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Every query evaluates four strict mathematical checkpoints to guarantee absolute authenticity.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Point 1 */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-blue-600 uppercase tracking-wider block font-bold">
                    Checkpoint 01
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Institutional Registry Check</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Validates that the issuing university (e.g. FUD, UNILAG) is an accredited institution registered within the system boundary.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>Accreditation Valid</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
              </div>

              {/* Point 2 */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-indigo-600 uppercase tracking-wider block font-bold">
                    Checkpoint 02
                  </span>
                  <h3 className="text-base font-bold text-slate-900">RFC 8785 Canonical Recalculation</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Deterministically sorts JSON keys lexicographically and strips whitespace before recalculating the 32-byte SHA-256 fingerprint.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>Invariance 100%</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
              </div>

              {/* Point 3 */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-teal-600 uppercase tracking-wider block font-bold">
                    Checkpoint 03
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Ethereum Sepolia Proof Check</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Queries the VeriCredRegistry.sol smart contract to prove that the hash commitment was timestamped and signed by the registrar.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>Chain Proof Verified</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
              </div>

              {/* Point 4 */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <Lock className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-emerald-600 uppercase tracking-wider block font-bold">
                    Checkpoint 04
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Lifecycle State Verification</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Verifies in real time that the diploma is ACTIVE and has not been placed under disciplinary hold (SUSPENDED) or REVOKED.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>Lifecycle Active</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* ZERO-GAS REGISTRAR RELAYER EXPERIENCE                     */}
        {/* ========================================================= */}
        <section className="py-16 lg:py-24 relative border-b border-slate-200/80 bg-slate-50">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block font-mono">
                  RELAYER PATTERN
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102A43] tracking-tight leading-tight">
                  Zero-Gas UX for University Registrars
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Traditional Web3 applications require institutions to manage Ethereum wallets, buy cryptocurrency on exchanges, and approve MetaMask popups for every student diploma. VeriCred changes this completely.
                </p>

                <div className="space-y-3.5 pt-1">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">No Crypto Wallets or Gas Tokens Required</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        University officers sign in with standard institutional credentials. Our backend relayer handles the gas sponsorship.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Deterministic Off-Chain Hashing</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Student credentials are encrypted and stored in PostgreSQL. Only the 32-byte cryptographic root is submitted to Ethereum Sepolia.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">2-Second Global Verification</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Embassies, employers, and foreign universities scan the diploma QR code and receive an instant cryptographic verdict without logging in.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/docs"
                    className="inline-flex items-center space-x-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition"
                  >
                    <span>Read complete architectural specification</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Code / Relayer Console Card */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl bg-[#0B1D30] text-slate-300 p-5 shadow-xl font-mono text-xs border border-slate-700">
                  <div className="flex items-center justify-between border-b border-slate-700/80 pb-3 mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      <span className="text-[11px] text-slate-400 ml-2">relayer-service.ts</span>
                    </div>
                    <span className="text-[10px] text-teal-400 bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
                      ETH SEPOLIA 11155111
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px] leading-relaxed text-slate-300">
                    <p className="text-slate-500">// 1. Deterministic canonical representation</p>
                    <p>
                      <span className="text-blue-400">const</span> canonicalString ={' '}
                      <span className="text-teal-300">rfc8785Canonicalize</span>(credentialData);
                    </p>
                    <p>
                      <span className="text-blue-400">const</span> credentialHash ={' '}
                      <span className="text-teal-300">sha256</span>(canonicalString);
                    </p>
                    <p className="text-slate-500 pt-2">// 2. Zero-gas registrar relayer broadcast</p>
                    <p>
                      <span className="text-blue-400">const</span> tx ={' '}
                      <span className="text-blue-400">await</span> registryContract.
                      <span className="text-amber-300">registerCredential</span>(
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
        <section className="py-14 bg-white border-b border-slate-200/80">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                PILOT ACCREDITED INSTITUTIONS
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                Participating Academic Registrars
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center hover:border-blue-400 hover:bg-white transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  FUD
                </div>
                <div className="text-xs font-bold text-slate-900">Federal University Dutse</div>
                <div className="text-[10px] text-emerald-600 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mr-1 animate-pulse" />
                  Flagship Node Active
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center hover:border-blue-400 hover:bg-white transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  UNILAG
                </div>
                <div className="text-xs font-bold text-slate-900">University of Lagos</div>
                <div className="text-[10px] text-emerald-600 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mr-1 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center hover:border-blue-400 hover:bg-white transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  ABU
                </div>
                <div className="text-xs font-bold text-slate-900">Ahmadu Bello University</div>
                <div className="text-[10px] text-emerald-600 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mr-1 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center hover:border-blue-400 hover:bg-white transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  BUK
                </div>
                <div className="text-xs font-bold text-slate-900">Bayero University, Kano</div>
                <div className="text-[10px] text-emerald-600 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mr-1 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center hover:border-blue-400 hover:bg-white transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  FUD
                </div>
                <div className="text-xs font-bold text-slate-900">Federal University Dutse</div>
                <div className="text-[10px] text-emerald-600 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mr-1 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* FINAL CALL TO ACTION                                      */}
        {/* ========================================================= */}
        <section className="py-16 relative bg-[#102A43] text-white">
          <div className="container mx-auto px-4 max-w-4xl text-center space-y-5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Ready to verify or issue authentic academic credentials?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Experience the future of tamper-proof higher education credential verification with our live public engine.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/verify"
                className="px-6 py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition"
              >
                Open Public Verifier
              </Link>
              <Link
                href="/register"
                className="px-6 py-3 rounded-xl text-xs font-semibold text-slate-200 border border-slate-600 hover:bg-slate-800 transition"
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
