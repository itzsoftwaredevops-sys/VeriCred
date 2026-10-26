'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { UniversityRoiCalculator } from '../../components/university-roi-calculator';
import { soundFx } from '../../lib/sound-fx';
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
  ChevronDown,
  ChevronUp,
  Zap,
  Clock,
  Send,
  X,
  Award,
  CheckCircle2,
  Globe2,
  BadgePercent,
  CheckCircle,
} from 'lucide-react';

interface PilotModalData {
  institutionName: string;
  officialEmail: string;
  contactName: string;
  role: string;
  studentScale: string;
  plan: string;
}

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');
  const [currency, setCurrency] = useState<'USD' | 'NGN'>('USD');
  const [showComparison, setShowComparison] = useState(false);
  const [pilotModalOpen, setPilotModalOpen] = useState(false);
  const [pilotModalData, setPilotModalData] = useState<PilotModalData>({
    institutionName: '',
    officialEmail: '',
    contactName: '',
    role: 'Registrar',
    studentScale: '10,000 - 25,000 Students',
    plan: 'Academic Campus',
  });
  const [pilotSubmitted, setPilotSubmitted] = useState(false);

  const handleToggleBilling = (cycle: 'annual' | 'monthly') => {
    soundFx.playClick();
    setBillingCycle(cycle);
  };

  const handleToggleCurrency = (curr: 'USD' | 'NGN') => {
    soundFx.playClick();
    setCurrency(curr);
  };

  const openPilotModal = (planName: string) => {
    soundFx.playClick();
    setPilotModalData((prev) => ({ ...prev, plan: planName }));
    setPilotSubmitted(false);
    setPilotModalOpen(true);
  };

  const handlePilotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundFx.playSuccess();
    setPilotSubmitted(true);
  };

  // Pricing definitions
  const plans = [
    {
      name: 'Community & Graduate',
      tagline: 'Permanent, free verification for graduates, employers, embassies, and public evaluators globally.',
      badge: 'Free Forever',
      badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
      priceUSD: { monthly: 0, annual: 0 },
      priceNGN: { monthly: 0, annual: 0 },
      billingNote: 'No credit card required. Zero fees forever.',
      type: 'Students & Public Evaluators',
      features: [
        'Public 4-Point Credential Verification Engine',
        'Unlimited Diploma & QR Code Camera Scanning',
        'High-Trust Digital Certificate Presentation View',
        'Direct Sepolia Etherscan Blockchain Inspector',
        'Real-Time Tamper Detection & Fraud Warnings',
        'Student Credential Ownership & Cryptographic PDF Sharing',
        'W3C Verifiable Credentials JSON-LD Export',
      ],
      ctaText: 'Start Verifying Free',
      ctaHref: '/verify',
      highlighted: false,
      isPilotAction: false,
    },
    {
      name: 'Academic Campus',
      tagline: 'Complete digital credential registry for universities, faculties, and autonomous degree-awarding institutions.',
      badge: 'Most Popular · 30-Day Free Pilot',
      badgeColor: 'bg-blue-600 text-white',
      priceUSD: { monthly: 149, annual: 119 },
      priceNGN: { monthly: 180000, annual: 144000 },
      billingNote: billingCycle === 'annual' ? 'Billed annually ($1,428/yr) · Save 20%' : 'Billed monthly · Cancel anytime',
      billingNoteNgn: billingCycle === 'annual' ? 'Billed annually (₦1,728,000/yr) · Save 20%' : 'Billed monthly · Cancel anytime',
      type: 'University Departments & Colleges',
      features: [
        'Up to 2,500 Active Issued Credentials / Year',
        'Multi-Role Portal: Admins, Issuers, Registrars & Students',
        'ERC-2771 Sponsored Relayer: Zero Gas Fees for University Staff',
        'RFC 8785 Canonicalization & SHA-256 Tamper-Proof Cryptography',
        '1-Click Batch Convocation CSV Registry Issuance',
        'Credential Lifecycle State Machine (Issue, Suspend, Revoke)',
        'Custom Institutional Crest & Verified Issuer Branding',
        'Integration with Student Information Systems (SIS / ERP)',
        'Forensic Append-Only Audit Logging with IP Telemetry',
      ],
      ctaText: 'Start 30-Day Free Pilot',
      ctaHref: '#',
      highlighted: true,
      isPilotAction: true,
    },
    {
      name: 'Consortium & National',
      tagline: 'Proposed multi-university governance framework for national accreditation councils, states, and university networks.',
      badge: 'Accreditation Scale',
      badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300',
      priceUSD: { monthly: 499, annual: 399 },
      priceNGN: { monthly: 590000, annual: 470000 },
      billingNote: billingCycle === 'annual' ? 'Billed annually ($4,788/yr) · Save 20%' : 'Billed monthly · Bespoke terms',
      billingNoteNgn: billingCycle === 'annual' ? 'Billed annually (₦5,640,000/yr) · Save 20%' : 'Billed monthly · Bespoke terms',
      type: 'National Councils & Multi-Campus Systems',
      features: [
        'Unlimited Credentials & Uncapped Registry Archiving',
        'Consortium Multi-Sig Smart Contract Governance',
        'Dedicated L2 Rollup Subnet or Private Ledger Anchoring',
        'Decentralized Identifiers (DIDs: did:ethr / did:key)',
        'Senate Convocation Multi-Signature Simulator & Approval',
        'Direct Canvas, Moodle, Banner & Custom ERP Webhooks',
        '24/7 Dedicated Technical Architect & 99.99% Uptime SLA',
        'Tailored Data Residency & National Regulatory Compliance',
      ],
      ctaText: 'Schedule Consortium Demo',
      ctaHref: '#',
      highlighted: false,
      isPilotAction: true,
    },
  ];

  const comparisonRows = [
    { feature: 'Public 4-Point Verification', free: 'Unlimited', campus: 'Unlimited', consortium: 'Unlimited' },
    { feature: 'Diploma QR Code Scanning', free: 'Unlimited', campus: 'Unlimited', consortium: 'Unlimited' },
    { feature: 'Annual Credentials Issued', free: '0 (Receive only)', campus: 'Up to 2,500 / yr', consortium: 'Unlimited' },
    { feature: 'Registrar & Staff Seats', free: '1 (Graduate)', campus: '5 Registrar Seats', consortium: 'Unlimited Staff' },
    { feature: 'Zero-Gas Relayer (ERC-2771)', free: '—', campus: 'Fully Sponsored', consortium: 'Dedicated Relayer' },
    { feature: 'Batch CSV Issuance', free: '—', campus: 'Included', consortium: 'Automated API Pipelines' },
    { feature: 'Cryptographic PDF Dossier', free: 'Included', campus: 'Branded with Crest', consortium: 'Custom Embassy Layouts' },
    { feature: 'Audit Trail & Telemetry', free: 'Public TX only', campus: 'Append-Only Forensics', consortium: 'Full Multi-Sig Governance' },
    { feature: 'SIS / ERP Webhooks & API', free: '—', campus: 'REST & CSV Upload', consortium: 'Direct Canvas/Moodle/Banner' },
    { feature: 'Technical Support & SLA', free: 'Community', campus: 'Priority Email & Discord', consortium: '24/7 Dedicated Account Lead' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <PublicHeader />

      <main className="flex-1 py-14 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Transparent &amp; Approachable Pricing</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Invest in Trust, Not Paperwork
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
              Free public verification for students, embassies, and employers worldwide. Approachable, predictable subscriptions for universities ready to eliminate credential fraud and courier delays.
            </p>
          </div>

          {/* Controls: Billing Cycle + Currency Switcher */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            {/* Billing Toggle */}
            <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
              <button
                type="button"
                onClick={() => handleToggleBilling('annual')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  billingCycle === 'annual'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Annual Billing</span>
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-500 text-white">
                  Save 20%
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleBilling('monthly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  billingCycle === 'monthly'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Monthly Billing
              </button>
            </div>

            {/* Currency Switcher */}
            <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
              <button
                type="button"
                onClick={() => handleToggleCurrency('USD')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                  currency === 'USD'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>USD ($)</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleCurrency('NGN')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                  currency === 'NGN'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>NGN (₦)</span>
              </button>
            </div>
          </div>

          {/* Pricing Guarantee Banner */}
          <div className="max-w-4xl mx-auto mb-10 p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex flex-wrap items-center justify-center gap-6 text-xs text-blue-900 dark:text-blue-300 font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>30-Day Zero-Risk Trial</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>No Credit Card Required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>Permanent Public Verification</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>Zero Ethereum Gas Fees for Staff</span>
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16 items-stretch">
            {plans.map((plan, idx) => {
              const currentPrice =
                currency === 'USD'
                  ? billingCycle === 'annual'
                    ? plan.priceUSD.annual
                    : plan.priceUSD.monthly
                  : billingCycle === 'annual'
                  ? plan.priceNGN.annual
                  : plan.priceNGN.monthly;

              return (
                <div
                  key={idx}
                  className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between h-full transition relative ${
                    plan.highlighted
                      ? 'bg-white dark:bg-[#0F172A] border-2 border-blue-600 dark:border-blue-500 shadow-xl'
                      : 'bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm'
                  }`}
                >
                  {plan.badge && (
                    <span
                      className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider shadow-sm whitespace-nowrap ${plan.badgeColor}`}
                    >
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
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed min-h-[36px]">
                      {plan.tagline}
                    </p>

                    {/* Price Block */}
                    <div className="mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                          {currency === 'USD' ? '$' : '₦'}
                          {currentPrice.toLocaleString()}
                        </span>
                        {currentPrice > 0 ? (
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                            / month
                          </span>
                        ) : (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                            / lifetime
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                        {currency === 'USD' ? plan.billingNote : plan.billingNoteNgn || plan.billingNote}
                      </p>
                    </div>

                    {/* Features list */}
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

                  {/* CTA Button */}
                  {plan.isPilotAction ? (
                    <button
                      type="button"
                      onClick={() => openPilotModal(plan.name)}
                      className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-center transition active:scale-[0.98] flex items-center justify-center gap-1.5 shadow-sm hover:shadow ${
                        plan.highlighted
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <span>{plan.ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <Link
                      href={plan.ctaHref}
                      className="w-full py-3 px-4 rounded-xl text-xs font-bold text-center transition active:scale-[0.98] flex items-center justify-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 shadow-sm"
                    >
                      <span>{plan.ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>

          {/* Interactive Feature Comparison Table Toggle */}
          <div className="mb-14">
            <div className="text-center mb-6">
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setShowComparison(!showComparison);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition"
              >
                <span>{showComparison ? 'Hide Detailed Feature Matrix' : 'Compare All Features Across Plans'}</span>
                {showComparison ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {showComparison && (
              <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm overflow-x-auto animate-fadeIn">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4">Feature / Capability</th>
                      <th className="py-3 px-4">Community &amp; Graduate</th>
                      <th className="py-3 px-4 text-blue-600 dark:text-blue-400 font-bold">Academic Campus</th>
                      <th className="py-3 px-4">Consortium &amp; National</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {comparisonRows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition">
                        <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">{row.feature}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{row.free}</td>
                        <td className="py-3 px-4 font-medium text-slate-900 dark:text-white bg-blue-50/30 dark:bg-blue-950/20">{row.campus}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{row.consortium}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* INSTITUTIONAL ROI & SAVINGS CALCULATOR */}
          <div className="mb-14">
            <UniversityRoiCalculator />
          </div>

          {/* APPROACHABLE FAQ SECTION */}
          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-sm">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2 mb-2">
                <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Frequently Asked Questions</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clear answers for university administrators, ICT directors, registrars, and graduates.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1 text-sm font-semibold">
                  Can our university start a pilot without paying upfront?
                </strong>
                Yes. We offer a 30-day zero-risk trial for universities and polytechnics. You receive access to a dedicated sandbox environment, registrar portal, and sponsored gas relayer to issue real test batches before any commitment.
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1 text-sm font-semibold">
                  Is verification truly free for everyone?
                </strong>
                Yes. Any employer, embassy, academic institution, or student can verify a certificate at zero cost without creating an account, paying fees, or connecting a crypto wallet.
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1 text-sm font-semibold">
                  How do Ethereum gas fees work for registrars?
                </strong>
                University staff do not need to purchase cryptocurrency or handle gas. VeriCred implements an ERC-2771 meta-transaction relayer that automatically sponsors all blockchain anchor fees behind the scenes.
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1 text-sm font-semibold">
                  Can we integrate with our existing Student Information System (SIS)?
                </strong>
                Yes. You can import graduands using standard CSV exports from your portal (e.g. FUD EduPortal, UNILAG portal, Canvas, Moodle, or Banner), or connect directly via our REST and webhook APIs.
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1 text-sm font-semibold">
                  What happens to issued credentials if our subscription ends?
                </strong>
                All credentials previously anchored on the Ethereum blockchain remain verifiable forever. VeriCred cannot alter or delete an on-chain cryptographic commitment, ensuring permanent validity for your graduates.
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block mb-1 text-sm font-semibold">
                  Is student privacy protected under national data laws?
                </strong>
                Yes. VeriCred generates zero-PII cryptographic SHA-256 hashes for on-chain anchoring. No private student personal identification data is exposed on the public blockchain, strictly satisfying UNESCO, NDPR, and GDPR standards.
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* REQUEST 30-DAY PILOT MODAL */}
      {pilotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 text-slate-900 dark:text-slate-100 overflow-hidden">
            <button
              onClick={() => setPilotModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {!pilotSubmitted ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      Request 30-Day University Pilot
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tier: <span className="font-semibold text-blue-600 dark:text-blue-400">{pilotModalData.plan}</span>
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 mb-5 leading-relaxed">
                  Join institutions evaluating VeriCred for tamper-proof credential issuance. Receive your staging credentials, registrar sandbox, and API keys within 24 hours.
                </p>

                <form onSubmit={handlePilotSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      University or Institution Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Federal University Dutse"
                      value={pilotModalData.institutionName}
                      onChange={(e) =>
                        setPilotModalData({ ...pilotModalData, institutionName: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Contact Person Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Aminu Garba"
                        value={pilotModalData.contactName}
                        onChange={(e) =>
                          setPilotModalData({ ...pilotModalData, contactName: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Role / Designation
                      </label>
                      <select
                        value={pilotModalData.role}
                        onChange={(e) =>
                          setPilotModalData({ ...pilotModalData, role: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                      >
                        <option value="Registrar">Registrar / Exams Officer</option>
                        <option value="Vice Chancellor">Vice Chancellor / Rector</option>
                        <option value="IT Director">ICT Director / CIO</option>
                        <option value="Dean">Dean / Faculty Head</option>
                        <option value="Other">Other Institutional Representative</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Official Institutional Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. registrar@fud.edu.ng"
                      value={pilotModalData.officialEmail}
                      onChange={(e) =>
                        setPilotModalData({ ...pilotModalData, officialEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Estimated Annual Graduating Class
                    </label>
                    <select
                      value={pilotModalData.studentScale}
                      onChange={(e) =>
                        setPilotModalData({ ...pilotModalData, studentScale: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Under 2,500">Under 2,500 Students</option>
                      <option value="2,500 - 10,000">2,500 - 10,000 Students</option>
                      <option value="10,000 - 25,000">10,000 - 25,000 Students</option>
                      <option value="25,000+">25,000+ Students (State or Federal Consortium)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm mt-3"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Pilot Activation Request</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-300 dark:border-emerald-700">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Pilot Activation Initiated!
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Thank you, <strong className="text-slate-900 dark:text-white">{pilotModalData.contactName}</strong>. Our institutional onboarding engineering team has provisioned your 30-day sandbox for <strong className="text-slate-900 dark:text-white">{pilotModalData.institutionName || 'your university'}</strong>.
                </p>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300 max-w-xs mx-auto text-left space-y-1">
                  <div>Status: <span className="text-emerald-600 font-bold">READY_FOR_STAGING</span></div>
                  <div>Assigned Relayer: <span className="text-blue-600">Sepolia ERC-2771</span></div>
                  <div>Target Email: {pilotModalData.officialEmail}</div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/login"
                    onClick={() => setPilotModalOpen(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition shadow-sm"
                  >
                    <span>Proceed to Institutional Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
}
