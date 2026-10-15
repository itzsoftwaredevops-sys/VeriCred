'use client';

import React from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import {
  ShieldCheck,
  Check,
  Building,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Info,
  Mail,
  HelpCircle,
  Lock,
} from 'lucide-react';

export default function PricingPage() {
  const plans = [
    {
      name: 'Public Verifier & Student',
      tagline: 'Permanent, free verification for graduates, employers, and public verifiers.',
      pricingModel: 'Always Free (Non-Commercial)',
      type: 'Community',
      features: [
        'Public 4-Point Credential Verification (Zero Auth)',
        'Unlimited Diploma QR Code Scanning',
        'Official Digital Certificate Presentation View',
        'Direct Sepolia Etherscan Blockchain Inspector',
        'Tamper Detection & Fraud Warnings',
        'Student Credential Ownership & Sharing',
      ],
      ctaText: 'Start Verifying Now',
      ctaHref: '/verify',
      highlighted: false,
    },
    {
      name: 'Academic Institution Pilot',
      tagline: 'Full university issuance platform for academic departments and registries.',
      pricingModel: 'Institutional Pilot (Research License)',
      type: 'Pilot / Educational',
      badge: 'Recommended for SIWES & FYP Evaluation',
      features: [
        'Multi-Role Portal: Admins, Issuers & Students',
        'RFC 8785 Canonicalization & SHA-256 Commitments',
        'Backend Relayer: Zero-Gas Issuance for Registrars',
        'Ethereum Sepolia & Hardhat Blockchain Anchoring',
        'Credential Lifecycle State Machine (Suspend / Revoke)',
        'Forensic Tamper-Evident Audit Logging',
        'High-Resolution Zero-PII QR Code Generation',
        'Interactive SIWES Defense CLI Demonstration Script',
      ],
      ctaText: 'Access Institution Portal',
      ctaHref: '/login',
      highlighted: true,
    },
    {
      name: 'Consortium Federation',
      tagline: 'Proposed multi-university governance model for national accreditation bodies.',
      pricingModel: 'Planned FYP Research Model',
      type: 'Research Concept',
      features: [
        'Consortium Multi-Signature Smart Contract Governance',
        'W3C Verifiable Credentials Data Model v2.0',
        'Decentralized Identifiers (DIDs: did:ethr / did:key)',
        'Zero-Knowledge Proofs for Selective Attribute Disclosure',
        'ERC-5192 Minimal Soulbound Tokens (Non-Transferable)',
        'Dedicated L2 Rollup Subnet Integration (Arbitrum/Polygon)',
      ],
      ctaText: 'Read FYP Research Spec',
      ctaHref: '/docs#fyp',
      highlighted: false,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicHeader />

      <main className="flex-1 py-16 lg:py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 text-xs font-semibold">
              <Info className="w-3.5 h-3.5" />
              <span>Academic Pilot &amp; Research Access</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white mb-4">
              Institutional Access &amp; Pilot Plans
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
              VeriCred operates under a non-commercial academic research framework. All public verification capabilities are permanently open and free. Below tiers reflect our pilot implementation and future consortium roadmap.
            </p>
          </div>

          {/* Non-commercial disclaimer banner */}
          <div className="mb-12 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 flex items-start space-x-3 max-w-3xl mx-auto">
            <Info className="w-4 h-4 flex-shrink-0 text-amber-600 mt-0.5" />
            <div className="leading-relaxed">
              <strong>Illustrative Model Notice:</strong> VeriCred does not process commercial subscriptions or payments. Pricing terms and plan tiers are presented for conceptual SaaS evaluation and academic pilot testing during the SIWES Industrial Defense.
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {plans.map((plan, idx) => (
              <div
                key={idx}
                className={`rounded-3xl p-8 flex flex-col justify-between transition ${
                  plan.highlighted
                    ? 'bg-white dark:bg-slate-900 border-2 border-blue-600 shadow-xl relative'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-600 text-white text-[11px] font-bold rounded-full uppercase tracking-wider shadow-sm">
                    {plan.badge}
                  </span>
                )}

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {plan.type}
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                    {plan.tagline}
                  </p>

                  <div className="mb-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                    <span className="text-xs text-slate-500 block">Access Tier</span>
                    <span className="text-base font-bold text-slate-900 dark:text-white">
                      {plan.pricingModel}
                    </span>
                  </div>

                  <div className="space-y-3 mb-8">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white block">
                      Included Capabilities:
                    </span>
                    <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                      {plan.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start space-x-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link
                  href={plan.ctaHref}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-semibold text-center transition flex items-center justify-center space-x-1.5 ${
                    plan.highlighted
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span>{plan.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>

          {/* FAQ / Institutional Inquiries */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center space-x-2">
              <HelpCircle className="w-5 h-5 text-blue-600" />
              <span>Frequently Asked Questions</span>
            </h3>

            <div className="grid md:grid-cols-2 gap-6 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1">
                  How does an academic institution join the VeriCred network?
                </strong>
                Institutions can onboard during the SIWES demonstration using pre-seeded test credentials (e.g. FUTA, UNILAG) or register student/faculty accounts through the portal.
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1">
                  Who pays for the Ethereum blockchain gas fees?
                </strong>
                Our backend relayer sponsors all Sepolia testnet transaction fees automatically. Registrars and students never need cryptocurrency or gas tokens.
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1">
                  Can verifiers be charged for verifying credentials?
                </strong>
                No. Public verification is mathematically sovereign and permanently free to protect students from unnecessary background check fees.
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1">
                  How does VeriCred comply with data protection regulations?
                </strong>
                By enforcing a strict zero-PII on-chain commitment. Personal identifiers remain in encrypted off-chain storage; only a 32-byte SHA-256 fingerprint is recorded on-chain.
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
