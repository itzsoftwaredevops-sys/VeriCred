'use client';

import React from 'react';
import Link from 'next/link';
import { PublicHeader } from '../components/public-header';
import { PublicFooter } from '../components/public-footer';
import {
  ShieldCheck,
  Search,
  Lock,
  Award,
  FileCheck,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Building,
  GraduationCap,
  Briefcase,
  Eye,
  Server,
  Fingerprint,
  RefreshCw,
  QrCode,
  Sparkles,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicHeader />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden py-20 lg:py-28 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-blue-50/70 via-white to-slate-50 dark:from-slate-900/60 dark:via-slate-950 dark:to-slate-950">
          <div className="container mx-auto px-4 max-w-5xl text-center">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-8 text-xs font-semibold text-blue-700 bg-blue-100/80 rounded-full dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
              <Lock className="w-3.5 h-3.5 text-blue-600" />
              <span>Zero-PII On-Chain Cryptographic Proof</span>
              <span className="w-1 h-1 rounded-full bg-blue-500"></span>
              <span>Ethereum Sepolia Testnet</span>
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 leading-tight">
              Decentralized Academic Credential Issuance & Instant Verification
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-3xl mx-auto leading-relaxed">
              VeriCred resolves diploma fraud and manual transcript verification delays. By pairing <strong>RFC 8785 deterministic JSON canonicalization</strong> with <strong>SHA-256 fingerprinting</strong> and <strong>smart contracts</strong>, academic credentials become mathematically verifiable while sensitive student data remains strictly off-chain.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/verify"
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition"
              >
                <Search className="w-5 h-5 mr-2" />
                Verify a Credential (Zero Auth)
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 text-base font-semibold text-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl shadow-sm transition"
              >
                <Building className="w-5 h-5 mr-2 text-slate-500" />
                Institution Portal
                <ArrowRight className="w-4 h-4 ml-2 text-slate-400" />
              </Link>
            </div>

            {/* Key Trust Invariants */}
            <div className="mt-12 pt-8 border-t border-slate-200/60 dark:border-slate-800/60 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
              <div className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Zero Student PII On-Chain</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>RFC 8785 Canonical Invariance</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Zero-Gas Registrar Relayer</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Tamper-Evident SHA-256</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4-POINT PROTOCOL SECTION */}
        <section className="py-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2 block">
                Verification Architecture
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">
                The 4-Point Independent Verification Protocol
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Public verifiers inspect credentials across four cryptographic and lifecycle checkpoints without accounts, browser extensions, or administrative permissions.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Point 1 */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 relative flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 mb-4 font-bold text-lg">
                    1
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                    Institution Existence
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Confirms the issuing university exists in the registry, holds accredited status, and maps to the authorized on-chain EVM issuer wallet.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-700/60 text-[11px] font-mono text-blue-700 dark:text-blue-400">
                  Accredited University Match
                </div>
              </div>

              {/* Point 2 */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 relative flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 mb-4 font-bold text-lg">
                    2
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                    Data Integrity (RFC 8785)
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Re-orders canonical JSON keys lexicographically and recomputes the SHA-256 fingerprint. Modifying even 1 character in grades or names triggers an integrity failure.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-700/60 text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                  SHA-256 Fingerprint Match
                </div>
              </div>

              {/* Point 3 */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 relative flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center text-purple-600 mb-4 font-bold text-lg">
                    3
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                    Blockchain Anchoring Proof
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Queries the deployed <code className="text-xs">VeriCredRegistry.sol</code> smart contract on Ethereum Sepolia to prove the cryptographic hash exists at an immutable block height.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-700/60 text-[11px] font-mono text-purple-700 dark:text-purple-400">
                  On-Chain State Provenance
                </div>
              </div>

              {/* Point 4 */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 relative flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 mb-4 font-bold text-lg">
                    4
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                    Lifecycle Status
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Validates the active operational status of the credential. Detects whether the award is currently <strong className="text-emerald-600">ACTIVE</strong>, <strong className="text-amber-600">SUSPENDED</strong>, or permanently <strong className="text-red-600">REVOKED</strong>.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-700/60 text-[11px] font-mono text-amber-700 dark:text-amber-400">
                  Revocation / Suspension Sync
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="py-20 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2 block">
                Workflow & Stakeholders
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">
                How VeriCred Works
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Designed for seamless coordination among universities, graduates, employers, and professional regulatory bodies.
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-8">
              {/* Stakeholder 1: Institutions */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                  <Building className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
                  1. Universities & Issuers
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                  Authorized academic officers draft credentials via intuitive forms or batch APIs. The backend relayer anchors only the 32-byte cryptographic fingerprint to Ethereum.
                </p>
                <div className="text-[11px] font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950/40 p-2 rounded-lg">
                  Benefit: Zero gas fees for staff; instant issuance.
                </div>
              </div>

              {/* Stakeholder 2: Graduates */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
                  2. Graduates & Students
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                  Holders log into their student dashboard to access tamper-evident digital certificates, embedded QR codes, and blockchain provenance links for job applications.
                </p>
                <div className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 p-2 rounded-lg">
                  Benefit: Permanent digital ownership; 1-click sharing.
                </div>
              </div>

              {/* Stakeholder 3: Employers */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                  <Briefcase className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
                  3. Employers & Embassies
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                  Verifiers scan the diploma QR code or enter the certificate number on the public portal. In under 2 seconds, the 4-point protocol delivers an authoritative audit verdict.
                </p>
                <div className="text-[11px] font-semibold text-purple-600 bg-purple-50 dark:bg-purple-950/40 p-2 rounded-lg">
                  Benefit: Zero account creation; eliminates delays.
                </div>
              </div>

              {/* Stakeholder 4: Regulators */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                  <Eye className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">
                  4. Academic Regulators
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                  Super administrators monitor accreditation, inspect immutable forensic audit logs, and coordinate lifecycle status updates across institutions with full audit trails.
                </p>
                <div className="text-[11px] font-semibold text-amber-600 bg-amber-50 dark:bg-amber-950/40 p-2 rounded-lg">
                  Benefit: Full compliance auditability; fraud prevention.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRIVACY & ZERO-PII ARCHITECTURE CALLOUT */}
        <section className="py-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-blue-900 to-slate-900 text-white shadow-xl relative overflow-hidden">
              <div className="relative z-10 max-w-3xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 rounded-full bg-blue-500/20 border border-blue-400/30 text-xs font-semibold text-blue-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Privacy-by-Design Compliance (GDPR & NDPR)
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold mb-4">
                  Why Sensitive Student PII Never Touches the Blockchain
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  Public blockchains are permanently immutable. Placing student names, matriculation numbers, or academic transcripts on-chain violates fundamental data privacy regulations, including the <em>Right to be Forgotten</em>. VeriCred anchors exclusively a <strong>32-byte RFC 8785 SHA-256 fingerprint</strong>, maintaining absolute privacy while preserving mathematical integrity.
                </p>
                <div className="grid sm:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-emerald-400 block font-bold mb-1">On-Chain State:</span>
                    <code>bytes32 fingerprint: 0xa4c6883e...</code>
                    <span className="text-[10px] text-slate-400 block mt-1">Zero identity exposure</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-blue-400 block font-bold mb-1">Off-Chain State:</span>
                    <code>PostgreSQL + Prisma ORM</code>
                    <span className="text-[10px] text-slate-400 block mt-1">Encrypted relational persistence</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE DEMONSTRATION SECTION WITH SYNTHETIC SAMPLE DATA */}
        <section className="py-20 bg-slate-50 dark:bg-slate-950">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2 block">
                Demonstration & Evaluation
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
                Sample Credential & Verification Demo
              </h2>
              <div className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50 mt-2">
                Explicit Notice: Below data is purely synthetic sample data for defense demonstration
              </div>
            </div>

            {/* Sample Certificate Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
                <div>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    Synthetic Sample Certificate
                  </span>
                  <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Bachelor of Technology in Computer Science
                  </h4>
                  <p className="text-xs text-slate-500">
                    Issued by Federal University of Technology, Akure (Demonstration Mock University)
                  </p>
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Status: ACTIVE (Anchored)</span>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-6 py-6 border-b border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Graduate Name (Synthetic):</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-sm">Chinedu Adeleke</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Matriculation Number:</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-sm font-mono">CSC/2021/1042</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Certificate Identifier:</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-sm font-mono">VC-2026-FUTA-001042</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Degree Classification:</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-sm">First Class Honours (4.85 / 5.00)</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">EVM Blockchain Target:</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-sm">Ethereum Sepolia (11155111)</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Cryptographic Fingerprint:</span>
                  <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 truncate block">
                    0xd6622b90a3c4ea4b446eb747bab...
                  </span>
                </div>
              </div>

              {/* Sample Actions */}
              <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-500">
                  Ready to test? Try entering <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-slate-700 dark:text-slate-300">VC-2026-FUTA-001042</code> into the public verification engine.
                </div>
                <Link
                  href="/verify/VC-2026-FUTA-001042"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition"
                >
                  <Search className="w-3.5 h-3.5 mr-1.5" />
                  Run Live 4-Point Audit
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
