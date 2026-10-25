'use client';

import React from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { UniversityRoiCalculator } from '../../components/university-roi-calculator';
import {
  ShieldCheck,
  Check,
  Building2,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Info,
  HelpCircle,
  Lock,
} from 'lucide-react';

export default function PricingPage() {
  const plans = [
    {
      name: 'Public Verifier & Student',
      tagline: 'Permanent, free verification for graduates, employers, and evaluators globally.',
      pricingModel: 'Always Free (Zero Auth Required)',
      type: 'Community & Public',
      features: [
        'Public 4-Point Credential Verification Engine',
        'Unlimited Diploma QR Code Camera Scanning',
        'High-Trust Digital Certificate Presentation View',
        'Direct Sepolia Etherscan Blockchain Inspector',
        'Real-Time Tamper Detection & Fraud Warnings',
        'Student Credential Ownership & PDF Sharing',
      ],
      ctaText: 'Start Verifying Now',
      ctaHref: '/verify',
      highlighted: false,
    },
    {
      name: 'Academic Institution Pilot',
      tagline: 'Complete university registry and issuance platform for university departments.',
      pricingModel: 'Institutional Pilot (Research License)',
      type: 'University Pilot',
      badge: 'Recommended for Evaluation',
      features: [
        'Multi-Role Portal: Super Admins, Issuers & Students',
        'RFC 8785 Canonicalization & SHA-256 Commitments',
        'ERC-2771 Relayer: Zero-Gas Issuance for Registrars',
        'Ethereum Sepolia & Local Hardhat Ledger Anchoring',
        'Credential Lifecycle State Machine (Suspend / Revoke)',
        'Forensic Append-Only Audit Logging & IP Telemetry',
        'High-Resolution Zero-PII QR Code Generation',
        'Integration with Student Information Systems (SIS)',
      ],
      ctaText: 'Access Institution Portal',
      ctaHref: '/login',
      highlighted: true,
    },
    {
      name: 'Consortium Federation',
      tagline: 'Proposed multi-university governance framework for national accreditation bodies.',
      pricingModel: 'National Accreditation Model',
      type: 'Consortium Model',
      features: [
        'Consortium Multi-Sig Smart Contract Governance',
        'W3C Verifiable Credentials Data Model v2.0',
        'Decentralized Identifiers (DIDs: did:ethr / did:key)',
        'Zero-Knowledge Proofs for Selective Attribute Disclosure',
        'ERC-5192 Minimal Soulbound Tokens (Non-Transferable)',
        'Dedicated L2 Rollup Subnet Integration',
      ],
      ctaText: 'Inspect Architectural Specs',
      ctaHref: '/docs',
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <PublicHeader />

      <main className="flex-1 py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider">
              <Info className="w-3.5 h-3.5" />
              <span>Academic Pilot &amp; Research Access</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Institutional Access &amp; Pilot Plans
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
              VeriCred operates under an open academic research framework. All public verification capabilities are permanently free. The tiers below reflect our university pilot implementation and future consortium roadmap.
            </p>
          </div>

          {/* Academic notice banner */}
          <div className="mb-12 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-3.5 max-w-3xl mx-auto shadow-subtle">
            <Info className="w-4 h-4 flex-shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-slate-900 dark:text-white font-semibold">Non-Commercial Model Notice: </strong>
              VeriCred does not process commercial subscriptions or payments. Plan tiers are structured for academic evaluation and multi-tenant demonstration during university technical defense.
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16 items-stretch">
            {plans.map((plan, idx) => (
              <div
                key={idx}
                className={`rounded-3xl p-8 flex flex-col justify-between h-full transition relative ${
                  plan.highlighted
                    ? 'bg-white dark:bg-[#0F172A] border-2 border-blue-600 dark:border-blue-500 shadow-elevated-lg'
                    : 'bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-full uppercase tracking-wider shadow-sm whitespace-nowrap">
                    {plan.badge}
                  </span>
                )}

                <div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-1">
                    {plan.type}
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                    {plan.tagline}
                  </p>

                  <div className="mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Access Tier</span>
                    <span className="text-base font-bold text-slate-900 dark:text-white">
                      {plan.pricingModel}
                    </span>
                  </div>

                  <div className="space-y-3 mb-8">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 block">
                      Included Capabilities:
                    </span>
                    <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                      {plan.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link
                  href={plan.ctaHref}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-center transition active:scale-[0.98] flex items-center justify-center gap-1.5 ${
                    plan.highlighted
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span>{plan.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>

          {/* INSTITUTIONAL ROI & SAVINGS CALCULATOR */}
          <div className="mb-14">
            <UniversityRoiCalculator />
          </div>

          {/* FAQ SECTION */}
          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-subtle">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Frequently Asked Questions</span>
            </h3>

            <div className="grid md:grid-cols-2 gap-8 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1 text-sm">
                  Is verification truly free for everyone?
                </strong>
                Yes. Any employer, embassy, academic institution, or student can verify a certificate at zero cost without creating an account or connecting a crypto wallet.
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1 text-sm">
                  How does the zero-gas relayer work?
                </strong>
                When an authorized university registrar issues a credential, the transaction is signed with an EIP-712 typed signature and submitted through our backend relayer, which sponsors the Ethereum gas fees automatically.
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
