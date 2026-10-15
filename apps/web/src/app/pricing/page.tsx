'use client';

import React from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { ParallaxCard } from '../../components/parallax-card';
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
      badge: 'Recommended for Evaluation',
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
      ctaText: 'Read Architectural Specs',
      ctaHref: '/docs',
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#05081b] text-slate-100 cyber-bg-radial">
      <PublicHeader />

      <main className="flex-1 py-16 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
          
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
              <Info className="w-3.5 h-3.5" />
              <span>Academic Pilot &amp; Research Access</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              Institutional Access &amp; Pilot Plans
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto">
              VeriCred operates under a non-commercial academic research framework. All public verification capabilities are permanently open and free. Below tiers reflect our pilot implementation and future consortium roadmap.
            </p>
          </div>

          {/* Non-commercial disclaimer banner */}
          <div className="mb-12 p-4 rounded-2xl bg-[#090f2d]/90 border border-slate-800 text-xs text-slate-300 flex items-start space-x-3 max-w-3xl mx-auto">
            <Info className="w-4 h-4 flex-shrink-0 text-cyan-400 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-white">Illustrative Model Notice:</strong> VeriCred does not process commercial subscriptions or payments. Pricing terms and plan tiers are presented for conceptual SaaS evaluation and academic pilot testing during the SIWES Industrial Defense.
            </div>
          </div>

          {/* Plans Grid with 3D Tilt Parallax */}
          <div className="grid md:grid-cols-3 gap-8 mb-16 items-stretch">
            {plans.map((plan, idx) => (
              <ParallaxCard
                key={idx}
                maxTilt={8}
                scale={1.02}
                className="rounded-3xl"
              >
                <div
                  className={`rounded-3xl p-8 flex flex-col justify-between h-full transition relative ${
                    plan.highlighted
                      ? 'bg-gradient-to-b from-[#0e194a] to-[#0a1033] border-2 border-cyan-400/80 shadow-2xl shadow-cyan-500/20'
                      : 'bg-[#080d28]/90 border border-slate-800/80 shadow-md'
                  }`}
                >
                  {plan.badge && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-cyan-500 to-fuchsia-600 text-white text-[10px] font-bold rounded-full uppercase tracking-wider shadow-md whitespace-nowrap">
                      {plan.badge}
                    </span>
                  )}

                  <div>
                    <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400 mb-1">
                      {plan.type}
                    </div>
                    <h3 className="text-xl font-extrabold text-white mb-2">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                      {plan.tagline}
                    </p>

                    <div className="mb-6 p-4 rounded-2xl bg-[#070b22] border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Access Tier</span>
                      <span className="text-base font-bold text-white">
                        {plan.pricingModel}
                      </span>
                    </div>

                    <div className="space-y-3 mb-8">
                      <span className="text-xs font-bold uppercase tracking-wider text-white block">
                        Included Capabilities:
                      </span>
                      <ul className="space-y-2.5 text-xs text-slate-300">
                        {plan.features.map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start space-x-2">
                            <Check className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <Link
                    href={plan.ctaHref}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-center transition flex items-center justify-center space-x-1.5 ${
                      plan.highlighted
                        ? 'bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 text-white shadow-lg shadow-blue-500/25 hover:opacity-95'
                        : 'bg-[#0b1338] hover:bg-[#111e56] text-slate-200 border border-slate-700/80'
                    }`}
                  >
                    <span>{plan.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </ParallaxCard>
            ))}
          </div>

          {/* FAQ / Institutional Inquiries */}
          <div className="bg-[#080d28]/90 border border-slate-800/80 rounded-3xl p-8 sm:p-10 shadow-lg">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
              <HelpCircle className="w-5 h-5 text-cyan-400" />
              <span>Frequently Asked Questions</span>
            </h3>

            <div className="grid md:grid-cols-2 gap-6 text-xs leading-relaxed text-slate-400">
              <div>
                <strong className="text-white block mb-1">
                  Is verification really completely free?
                </strong>
                Yes. Anyone (an employer, embassy, or graduate) can verify a certificate at zero cost without signing up or connecting a wallet.
              </div>
              <div>
                <strong className="text-white block mb-1">
                  How does the zero-gas relayer work?
                </strong>
                The university registrar drafts credentials on the portal. The backend relayer handles the cryptographic nonces, signs transactions with authorized master credentials, and pays gas fees automatically.
              </div>
            </div>
          </div>

        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
