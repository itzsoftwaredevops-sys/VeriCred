'use client';

import React from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { CryptographicLabSandbox } from '../../components/cryptographic-lab-sandbox';
import {
  ShieldCheck,
  Zap,
  Users,
  Lock,
  FileText,
  Building2,
  Boxes,
  Database,
  Code2,
  CheckCircle2,
  Shield,
  Layers,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export default function FeaturesPage() {
  const featureCards = [
    {
      id: 'auth',
      title: 'Secure Authentication & RBAC',
      icon: Lock,
      iconColor: 'bg-blue-50 text-blue-600 border-blue-200',
      description:
        'JWT-based authentication with refresh tokens, multi-tenant boundaries, and argon2/bcrypt password encryption.',
      checkpoints: [
        'JWT & Refresh Token Rotation',
        'Role-Based Institutional Boundary',
        'Google Workspace SSO Option',
      ],
    },
    {
      id: 'cred-mgmt',
      title: 'Academic Lifecycle Engine',
      icon: FileText,
      iconColor: 'bg-purple-50 text-purple-600 border-purple-200',
      description:
        'Issue, manage, and track degrees and diplomas through immutable draft, active, suspended, and revoked states.',
      checkpoints: [
        'Senate-Approved Credential Issuance',
        'Real-Time Status Transitions',
        'Forensic Append-Only Audit Trail',
      ],
    },
    {
      id: 'crypto',
      title: 'RFC 8785 Canonical Integrity',
      icon: ShieldCheck,
      iconColor: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      description:
        'Deterministic JSON canonicalization (JCS) paired with SHA-256 guarantees zero hash collision or spacing ambiguity.',
      checkpoints: [
        'RFC 8785 Canonical JSON Formatting',
        'SHA-256 One-Way Fingerprinting',
        'Client-Side Tamper Detection',
      ],
    },
    {
      id: 'institution',
      title: 'Consortium University Multi-Tenancy',
      icon: Building2,
      iconColor: 'bg-teal-50 text-teal-600 border-teal-200',
      description:
        'Manage universities, registrars, and authorized faculties with complete cryptographic data isolation.',
      checkpoints: [
        'University Smart Contract Binding',
        'Strict Registrar Scoping',
        'Consortium Node Onboarding',
      ],
    },
    {
      id: 'user-mgmt',
      title: 'Decentralized User Management',
      icon: Users,
      iconColor: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      description:
        'Four discrete access tiers: Super Admin, Institution Admin, Faculty Issuer, and Student Credential Holder.',
      checkpoints: [
        'Strict Multi-Tier Permissions',
        'Matriculation Number Validation',
        'Audited Session Tracking',
      ],
    },
    {
      id: 'blockchain',
      title: 'Ethereum Smart Contract Anchoring',
      icon: Boxes,
      iconColor: 'bg-blue-50 text-blue-600 border-blue-200',
      description:
        'Production Ethereum Sepolia contract stores immutable 32-byte root hashes with gas-sponsored relayers.',
      checkpoints: [
        'Ethereum Sepolia Live Network',
        'Ethers.js Relayer Engine',
        'Zero Student Gas Fees',
      ],
    },
    {
      id: 'database',
      title: 'Reliable Cloud Data Architecture',
      icon: Database,
      iconColor: 'bg-amber-50 text-amber-600 border-amber-200',
      description:
        'PostgreSQL with Prisma ORM for relational integrity, coupled with offline client persistence fallbacks.',
      checkpoints: [
        'High-Availability PostgreSQL',
        'Prisma Type-Safe ORM',
        'Zero-PII Storage Compliance',
      ],
    },
    {
      id: 'modern-web',
      title: 'High-Trust Verification UX',
      icon: Code2,
      iconColor: 'bg-rose-50 text-rose-600 border-rose-200',
      description:
        'Responsive, accessible, and fast interface built for university registrars, employers, and graduates.',
      checkpoints: [
        'Sub-Second Verification Speed',
        'High-Contrast Accessibility',
        'Mobile Camera QR Code Scanner',
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <PublicHeader />

      <main className="flex-1 py-12 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* HERO SECTION */}
          <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-20 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider">
              <span>Platform Capabilities</span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
              <span>Enterprise Grade</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
              Everything required for{' '}
              <span className="text-blue-600 dark:text-blue-400">
                flawless credential verification
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              VeriCred combines blockchain technology, deterministic cryptography, and modern software engineering to provide an immutable, transparent academic verification infrastructure.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/verify"
                className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition shadow-subtle"
              >
                <span>Try Demo Verification</span>
              </Link>
            </div>
          </div>

          {/* 3 CORE VALUE PROP PILLS */}
          <div className="grid sm:grid-cols-3 gap-5 mb-16 max-w-4xl mx-auto">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 border border-blue-100 dark:border-blue-900/60">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">100% Tamper-Proof</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Cryptographically immutable records on Ethereum smart contracts.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center flex-shrink-0 border border-teal-100 dark:border-teal-900/60">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Instant Verification</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Verify certificates in under 2 seconds across 4 independent dimensions.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 border border-purple-100 dark:border-purple-900/60">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Zero Student Fees</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  ERC-2771 meta-transaction relayers sponsor all gas costs.
                </p>
              </div>
            </div>
          </div>

          {/* 8 FEATURE CARDS GRID */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {featureCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle hover:shadow-elevated transition flex flex-col justify-between"
                >
                  <div>
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-5 ${card.iconColor}`}>
                      <Icon className="w-5 h-5" />
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                      {card.title}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                      {card.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    {card.checkpoints.map((pt, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                        <span className="text-[11px] font-medium">{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* INTERACTIVE CRYPTOGRAPHIC LAB & TAMPER PLAYGROUND */}
          <div className="mb-20">
            <CryptographicLabSandbox />
          </div>

          {/* BOTTOM BANNER: WHY VERICRED */}
          <div className="rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-slate-900 text-white p-8 sm:p-12 shadow-elevated border border-slate-800 relative overflow-hidden">
            <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-400/20 text-teal-300 flex items-center justify-center border border-teal-400/30">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-teal-300 block">
                      Why VeriCred
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      More than just verification
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  VeriCred establishes a permanent standard for academic provenance. By combining smart contract consensus, RFC 8785 determinism, and zero student gas fees, we protect the value of legitimate qualifications and eliminate certificate fraud across universities and employers globally.
                </p>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-extrabold text-teal-300">100%</div>
                  <div className="text-xs text-slate-300 mt-0.5">Cryptographic Integrity</div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-extrabold text-white">&lt; 2s</div>
                  <div className="text-xs text-slate-300 mt-0.5">Verification Latency</div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-extrabold text-white">Zero PII</div>
                  <div className="text-xs text-slate-300 mt-0.5">On-Chain Privacy</div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-extrabold text-teal-300">Sepolia</div>
                  <div className="text-xs text-slate-300 mt-0.5">Live Smart Contract</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
