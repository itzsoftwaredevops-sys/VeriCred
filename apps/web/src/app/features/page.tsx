'use client';

import React from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import {
  ShieldCheck,
  Award,
  Lock,
  Search,
  FileCheck,
  CheckCircle2,
  Building,
  KeyRound,
  FileText,
  RotateCw,
  QrCode,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Database,
  Cpu,
  Fingerprint,
} from 'lucide-react';

export default function FeaturesPage() {
  const implementedFeatures = [
    {
      title: 'Deterministic RFC 8785 JSON Canonicalization',
      status: 'Implemented',
      category: 'Cryptographic Core',
      description:
        'Standardizes JSON key ordering lexicographically by UTF-16 code units and normalizes whitespace. Ensures that field reordering or formatting differences never generate false hash mismatches.',
      icon: Fingerprint,
      tags: ['RFC 8785', 'JSON-LD', 'Deterministic'],
    },
    {
      title: 'SHA-256 Integrity Fingerprinting',
      status: 'Implemented',
      category: 'Cryptographic Core',
      description:
        'Computes a 32-byte cryptographic digest over the canonical credential payload. Even a 1-character modification in recipient name, degree class, or GPA completely mutates the resulting hash.',
      icon: Lock,
      tags: ['SHA-256', '32-Byte Commitment', 'Collision Resistant'],
    },
    {
      title: 'Zero-PII On-Chain Anchoring (Ethereum Sepolia)',
      status: 'Implemented',
      category: 'Blockchain Ledger',
      description:
        'Smart contracts deployed on Ethereum Sepolia and local Hardhat record only the 32-byte hash commitment and issuing wallet. Student PII is strictly preserved off-chain in encrypted storage.',
      icon: Cpu,
      tags: ['Sepolia Testnet', 'VeriCredRegistry.sol', 'Zero PII'],
    },
    {
      title: 'Backend Relayer Pattern (Zero-Gas UX)',
      status: 'Implemented',
      category: 'User Experience',
      description:
        'University registrars can issue and anchor credentials with a single click without browser wallet extensions (MetaMask), personal gas funds, or private key management.',
      icon: RotateCw,
      tags: ['Ethers.js v6', 'Automated Nonces', 'Gas Sponsoring'],
    },
    {
      title: 'Independent 4-Point Public Verification',
      status: 'Implemented',
      category: 'Verification',
      description:
        'Public verifiers can independently verify credentials across 4 dimensions: University Existence, Data Integrity, Blockchain Proof, and Lifecycle Status without creating an account.',
      icon: ShieldCheck,
      tags: ['Zero-Auth', 'Real-Time Audit', 'Sub-2s Latency'],
    },
    {
      title: 'Real-Time Credential Lifecycle State Machine',
      status: 'Implemented',
      category: 'Governance',
      description:
        'Manages transition between DRAFT, ACTIVE, SUSPENDED, and permanently REVOKED states. Suspensions and revocations require mandatory administrative justification reasons and sync on-chain.',
      icon: Award,
      tags: ['State Machine', 'On-Chain Sync', 'Reason Tracking'],
    },
    {
      title: 'Zero-PII High-Resolution QR Code Engine',
      status: 'Implemented',
      category: 'Presentation',
      description:
        'Generates scannable PNG QR codes linking directly to public verification URLs. The QR contains zero embedded student PII, preventing eavesdropping from physical document scans.',
      icon: QrCode,
      tags: ['PNG Data URLs', 'Mobile Camera Ready', 'Privacy Safe'],
    },
    {
      title: 'Role-Based Access Control & Multi-Tenancy',
      status: 'Implemented',
      category: 'Security',
      description:
        'Hierarchical authorization for SUPER_ADMIN, INSTITUTION_ADMIN, ISSUER, and STUDENT. Server-side institution boundary guards enforce strict multi-tenant isolation.',
      icon: KeyRound,
      tags: ['RBAC', 'Tenant Isolation', 'Prisma Scoping'],
    },
    {
      title: 'Forensic Audit Logging & Token Rotation',
      status: 'Implemented',
      category: 'Compliance',
      description:
        'Immutable audit logs record authentication events, issuance, anchoring, and lifecycle updates with client IP and user agent. Single-use refresh token rotation with automated reuse detection.',
      icon: FileText,
      tags: ['Immutable Trail', 'Reuse Detection', 'STRIDE Hardened'],
    },
  ];

  const plannedResearchFeatures = [
    {
      title: 'W3C Verifiable Credentials Data Model v2.0',
      status: 'Planned FYP Research',
      category: 'Self-Sovereign Identity',
      description:
        'Migration from structured JSON payloads to the W3C VC 2.0 specification with cryptographic proof suites (Ed25519Signature2020) and JSON-LD contexts.',
      icon: Sparkles,
      tags: ['W3C VC v2.0', 'JSON-LD', 'Standards Compliant'],
    },
    {
      title: 'Decentralized Identifiers (DIDs)',
      status: 'Planned FYP Research',
      category: 'Self-Sovereign Identity',
      description:
        'Assigning students sovereign DIDs (e.g. did:key or did:ethr) allowing graduates to hold credentials in self-custodial mobile identity wallets.',
      icon: Fingerprint,
      tags: ['did:ethr', 'did:key', 'Self-Custody'],
    },
    {
      title: 'Zero-Knowledge Proofs for Selective Disclosure (Circom & zk-SNARKs)',
      status: 'Planned FYP Research',
      category: 'Advanced Cryptography',
      description:
        'Using Groth16 arithmetic circuits to allow graduates to prove conditions (e.g. GPA >= 3.50 or Degree Awarded) without revealing full transcript courses or birthdates.',
      icon: Lock,
      tags: ['Circom', 'zk-SNARKs', 'Selective Disclosure'],
    },
    {
      title: 'ERC-5192 Minimal Soulbound Tokens (SBTs)',
      status: 'Planned FYP Research',
      category: 'Web3 Standards',
      description:
        'Non-transferable on-chain tokens representing degrees tied indelibly to recipient sovereign wallets with hard-revert transfer guards.',
      icon: Award,
      tags: ['ERC-5192', 'Non-Transferable', 'Soulbound'],
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicHeader />

      <main className="flex-1 py-16 lg:py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2 block">
              Platform Architecture & Capabilities
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white mb-4">
              VeriCred Feature Specifications
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Transparent breakdown of fully operational SIWES MVP features versus planned Final Year Project (FYP) academic research extensions.
            </p>
          </div>

          {/* Section 1: Implemented Features */}
          <div className="mb-20">
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Operational Core Features (SIWES MVP)
                </h2>
                <p className="text-xs text-slate-500">
                  Fully implemented, covered by 100 passing automated unit/integration tests and verified in live demonstrations.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {implementedFeatures.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-blue-600">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                          {feat.status}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                        {feat.category}
                      </span>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                        {feat.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                        {feat.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap gap-1.5">
                      {feat.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Planned FYP Research Features */}
          <div className="mb-16">
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950 flex items-center justify-center text-purple-600">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Planned FYP Academic Extensions
                </h2>
                <p className="text-xs text-slate-500">
                  Targeted for thesis implementation, formal cryptographic proof verification, and academic publication.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {plannedResearchFeatures.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl border border-dashed border-purple-300 dark:border-purple-800 bg-purple-50/40 dark:bg-purple-950/20 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center text-purple-600">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                          {feat.status}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider block mb-1">
                        {feat.category}
                      </span>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                        {feat.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                        {feat.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-purple-200/60 dark:border-purple-900/50 flex flex-wrap gap-1.5">
                      {feat.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="p-8 rounded-2xl bg-blue-600 text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
            <div>
              <h3 className="text-xl font-bold mb-1">Ready to test the 4-Point Verification Protocol?</h3>
              <p className="text-xs text-blue-100 max-w-xl">
                Experience instant tamper detection and blockchain proof in our public verifier engine.
              </p>
            </div>
            <Link
              href="/verify"
              className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl text-sm hover:bg-blue-50 transition shadow-sm flex-shrink-0"
            >
              Open Public Verifier
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
