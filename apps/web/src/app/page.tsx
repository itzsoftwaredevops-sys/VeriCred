'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '../components/public-header';
import { PublicFooter } from '../components/public-footer';
import { InteractiveCredentialDiploma } from '../components/interactive-credential-diploma';
import { ScrollGlobe } from '../components/ui/landing-page';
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

const vericredSections = [
  {
    id: "hero",
    badge: "OFFICIAL ACADEMIC CREDENTIAL PROTOCOL",
    title: "VeriCred: Academic Trust,",
    subtitle: "Decoupled From Fraud.",
    description: "VeriCred is the official decentralized academic credential and degree verification platform. Trusted by embassies, multinational organisations, universities, and background check agencies worldwide with sub-second zero-auth verification.",
    align: "left" as const,
    actions: [
      {
        label: "Verify a Credential (Zero Auth)",
        variant: "primary" as const,
        onClick: () => { window.location.href = '/verify'; }
      },
      {
        label: "Try Live Tamper Engine ↓",
        variant: "secondary" as const,
        onClick: () => {
          document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth' });
        }
      },
    ]
  },
  {
    id: "infrastructure",
    badge: "Zero-Gas Relayer",
    title: "Registrar-Funded Infrastructure",
    subtitle: "Ethereum Sepolia Anchoring",
    description: "Universities sign and anchor academic records to Ethereum Sepolia without paying per-transaction gas fees. Federal University Dutse (FUD) anchors live credentials with automated gas subsidization.",
    align: "center" as const,
    actions: [
      {
        label: "View FUD Genesis Credential",
        variant: "primary" as const,
        onClick: () => { window.location.href = '/verify?id=VC-2026-FUD-001042'; }
      },
      {
        label: "Issue New Credential",
        variant: "secondary" as const,
        onClick: () => { window.location.href = '/credentials/new'; }
      }
    ]
  },
  {
    id: "checkpoints",
    badge: "Cryptographic Guarantees",
    title: "Deterministic 4-Point Invariant Engine",
    subtitle: "RFC 8785 Standard",
    description: "Every document is normalized through RFC 8785 Canonical JSON before SHA-256 hashing. Modifying a single character irreversibly shatters the 32-byte digest.",
    align: "left" as const,
    features: [
      {
        title: "RFC 8785 Canonical JSON",
        description: "Zero key permutation ambiguity across different runtime platforms and signature architectures."
      },
      {
        title: "Zero-Knowledge / Zero-PII",
        description: "Strictly off-chain student identity; only non-invertible cryptographic digests are anchored on-chain."
      },
      {
        title: "Instant Zero-Auth Verification",
        description: "Employers and embassies verify authenticity in sub-second latency with zero login requirements."
      }
    ]
  },
  {
    id: "coalition",
    badge: "Institutional Trust",
    title: "Federal University Dutse",
    subtitle: "Flagship Academic Node",
    description: "FUD pioneers transparent credential issuance across Nigeria and West Africa, eliminating paper transcript delays and safeguarding graduate reputations worldwide.",
    align: "center" as const,
    actions: [
      {
        label: "Open Public Verifier",
        variant: "primary" as const,
        onClick: () => { window.location.href = '/verify'; }
      },
      {
        label: "Inspect Live Degree Diploma ↓",
        variant: "secondary" as const,
        onClick: () => {
          document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth' });
        }
      }
    ]
  }
];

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
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white transition-colors duration-200 overflow-x-hidden">
      <PublicHeader />

      <main className="flex-1">
        {/* ========================================================= */}
        {/* INTERACTIVE SCROLL EXPERIENCE WITH 3D VERICRED EMBLEM     */}
        {/* ========================================================= */}
        <ScrollGlobe sections={vericredSections} />

        {/* ========================================================= */}
        {/* INTERACTIVE 3D DIPLOMA & LIVE CRYPTOGRAPHIC SANDBOX       */}
        {/* ========================================================= */}
        <section id="simulator" className="py-16 lg:py-24 relative border-b border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-[#080B10] transition-colors duration-200">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-14 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block font-mono">
                INTERACTIVE CRYPTOGRAPHIC INTEGRITY
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102A43] dark:text-white tracking-tight">
                Inspect a Live Degree Diploma
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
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
                <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-md space-y-5 transition-colors">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">Live Data Tamper Sandbox</h3>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold ${
                        isOriginal
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 animate-pulse'
                      }`}
                    >
                      {isOriginal ? '100% VALID' : 'TAMPER DETECTED'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Modify the recipient or award classification below. Watch how modifying a single character instantly alters the computed SHA-256 hash and invalidates the on-chain commitment.
                  </p>

                  {/* Form inputs */}
                  <div className="space-y-3.5 text-left">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Graduate Full Name:
                      </label>
                      <input
                        type="text"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Degree Classification:
                      </label>
                      <select
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none transition"
                      >
                        <option value="First Class Honours">First Class Honours (Original Award)</option>
                        <option value="Second Class Upper">Second Class Upper (Modified/Fraudulent)</option>
                        <option value="Distinction">Distinction (Modified/Fraudulent)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Discipline / Major:
                      </label>
                      <input
                        type="text"
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Computed Hash Result Box */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-500 dark:text-slate-400">RFC 8785 Computed Digest:</span>
                      <span className={isOriginal ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-red-600 dark:text-red-400 font-semibold'}>
                        {isOriginal ? 'MATCHES ON-CHAIN' : 'MISMATCH'}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-slate-700 dark:text-slate-300 break-all p-2 rounded bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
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
                      className="w-full py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold transition flex items-center justify-center space-x-1.5"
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
        <section className="py-16 lg:py-24 relative border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B0F17] transition-colors duration-200">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-14 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block font-mono">
                THE 4-POINT PROTOCOL
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102A43] dark:text-white tracking-tight">
                Cryptographic Certainty Without Blind Faith
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                Every query evaluates four strict mathematical checkpoints to guarantee absolute authenticity.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Point 1 */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between hover:border-blue-500/40">
                <div className="space-y-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 uppercase tracking-wider block font-bold">
                    Checkpoint 01
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Institutional Registry Check</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Validates that the issuing university (e.g. FUD, UNILAG) is an accredited institution registered within the system boundary.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>Accreditation Valid</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>

              {/* Point 2 */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between hover:border-indigo-500/40">
                <div className="space-y-3.5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block font-bold">
                    Checkpoint 02
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">RFC 8785 Canonical Recalculation</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Deterministically sorts JSON keys lexicographically and strips whitespace before recalculating the 32-byte SHA-256 fingerprint.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>Invariance 100%</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>

              {/* Point 3 */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between hover:border-teal-500/40">
                <div className="space-y-3.5">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-600 dark:text-teal-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-teal-600 dark:text-teal-400 uppercase tracking-wider block font-bold">
                    Checkpoint 03
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Ethereum Sepolia Proof Check</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Queries the VeriCredRegistry.sol smart contract to prove that the hash commitment was timestamped and signed by the registrar.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>Chain Proof Verified</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>

              {/* Point 4 */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between hover:border-emerald-500/40">
                <div className="space-y-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block font-bold">
                    Checkpoint 04
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Lifecycle State Verification</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Verifies in real time that the diploma is ACTIVE and has not been placed under disciplinary hold (SUSPENDED) or REVOKED.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>Lifecycle Active</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* ZERO-GAS REGISTRAR RELAYER EXPERIENCE                     */}
        {/* ========================================================= */}
        <section className="py-16 lg:py-24 relative border-b border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-[#080B10] transition-colors duration-200">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block font-mono">
                  RELAYER PATTERN
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102A43] dark:text-white tracking-tight leading-tight">
                  Zero-Gas UX for University Registrars
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Traditional Web3 applications require institutions to manage Ethereum wallets, buy cryptocurrency on exchanges, and approve MetaMask popups for every student diploma. VeriCred changes this completely.
                </p>

                <div className="space-y-3.5 pt-1">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">No Crypto Wallets or Gas Tokens Required</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        University officers sign in with standard institutional credentials. Our backend relayer handles the gas sponsorship.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">Deterministic Off-Chain Hashing</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        Student credentials are encrypted and stored in PostgreSQL. Only the 32-byte cryptographic root is submitted to Ethereum Sepolia.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">2-Second Global Verification</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        Embassies, employers, and foreign universities scan the diploma QR code and receive an instant cryptographic verdict without logging in.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/docs"
                    className="inline-flex items-center space-x-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition"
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
        {/* BUILT FOR EMBASSIES, ORGANISATIONS, UNIVERSITIES & EMPLOYERS */}
        {/* ========================================================= */}
        <section className="py-16 lg:py-24 bg-white dark:bg-[#070B12] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block font-mono">
                GLOBAL STAKEHOLDER ARCHITECTURE
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102A43] dark:text-white tracking-tight">
                Trusted by Embassies, Organisations & Academic Registrars
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                VeriCred establishes a shared cryptographic trust bridge across international diplomatic missions, corporate hiring teams, and higher education senates.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card 1: Embassies & Consular Missions */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-4 hover:border-blue-400 dark:hover:border-blue-500 transition shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Foreign Embassies & Consulates
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Instant, zero-auth verification for visa applicants and scholarship candidates. Validates Section 84 Evidence Act 2023 legal digital admissibility and UNESCO Global Convention compliance in under 800ms.
                </p>
                <div className="pt-1">
                  <Link href="/verify" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
                    <span>Audit Visa Degree</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Card 2: Multinational Organisations & Employers */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-4 hover:border-blue-400 dark:hover:border-blue-500 transition shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Enterprises & Background Screening
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Eliminates candidate diploma fraud and 30-day manual university email response delays. Inspect tamper-proof W3C Verifiable Credentials and cryptographic SHA-256 integrity proofs directly.
                </p>
                <div className="pt-1">
                  <Link href="/verify" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1">
                    <span>Scan Candidate QR</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Card 3: Academic Registrars & Universities */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-4 hover:border-blue-400 dark:hover:border-blue-500 transition shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Universities & Registrars
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Zero-gas relayer infrastructure subsidizes on-chain Ethereum Sepolia anchoring. Multi-Sig Senate convocation ceremonies and batch transcript issuance with automated fraud eradication.
                </p>
                <div className="pt-1">
                  <Link href="/institutions" className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1">
                    <span>Consortium Network</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Card 4: Students, Alumni & Scholars */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-4 hover:border-blue-400 dark:hover:border-blue-500 transition shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Graduates & Alumni
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Permanent digital diploma ownership with cryptographic SVG and PDF exports. Sovereign, portable academic proof that can never be seized, forged, or lost.
                </p>
                <div className="pt-1">
                  <Link href="/credentials/demo" className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1">
                    <span>Inspect Sample Diploma</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* UNIVERSITY COALITION SHOWCASE                             */}
        {/* ========================================================= */}
        <section className="py-14 bg-white dark:bg-[#0B0F17] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
                PILOT ACCREDITED INSTITUTIONS
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                Participating Academic Registrars
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-center hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-[#131D31] transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  FUTA
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Fed. Univ. of Technology Akure</div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 mr-1 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-center hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-[#131D31] transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  UNILAG
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">University of Lagos</div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 mr-1 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-center hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-[#131D31] transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  ABU
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Ahmadu Bello University</div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 mr-1 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-center hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-[#131D31] transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  BUK
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Bayero University, Kano</div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 mr-1 animate-pulse" />
                  Pilot Node Active
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-center hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-[#131D31] transition shadow-sm">
                <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold mx-auto mb-1.5 flex items-center justify-center text-xs">
                  FUD
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Federal University Dutse</div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center justify-center font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 mr-1 animate-pulse" />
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
