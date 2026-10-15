'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import {
  ShieldCheck,
  Search,
  QrCode,
  ArrowRight,
  Lock,
  Award,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Building,
  Fingerprint,
} from 'lucide-react';

export default function VerifyLandingPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = identifier.trim();
    if (clean) {
      router.push(`/verify/${encodeURIComponent(clean)}`);
    }
  };

  const handleSampleFill = (sampleId: string) => {
    setIdentifier(sampleId);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicHeader />

      <main className="flex-1 py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 text-xs font-semibold text-emerald-700 bg-emerald-100/80 rounded-full dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Public Independent Verification (Zero Auth)</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-3">
              Verify an Academic Credential
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Real-time cryptographic audit checking university accreditation, RFC 8785 canonical data integrity, and Ethereum Sepolia on-chain smart contract proof.
            </p>
          </div>

          {/* Search Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 sm:p-10 mb-8">
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Enter Credential UUID, Certificate Number, or SHA-256 Fingerprint
                </label>
                <div className="relative">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. VC-2026-FUTA-001042 or 0xd662... or UUID"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs sm:text-sm transition shadow-sm"
              >
                <ShieldCheck className="w-4 h-4 mr-2" />
                <span>Execute 4-Point Cryptographic Audit</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </form>

            {/* Quick Fill Samples */}
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Try Synthetic Demo Inputs:</span>
              <button
                type="button"
                onClick={() => handleSampleFill('VC-2026-FUTA-001042')}
                className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50 hover:bg-blue-100 font-mono text-[11px]"
              >
                VC-2026-FUTA-001042
              </button>
              <button
                type="button"
                onClick={() => handleSampleFill('0xd6622b90a3c4ea4b446eb747bab076a9f6db3b1f45e71be0343aae98152a366f')}
                className="px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900/50 hover:bg-purple-100 font-mono text-[11px]"
              >
                0xd6622b90... (SHA-256)
              </button>
            </div>

            {/* QR Scanner notice */}
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2 text-xs text-slate-500">
              <QrCode className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>Have a physical diploma with a QR code? Point your smartphone camera to open the instant audit report directly.</span>
            </div>
          </div>

          {/* 4 Protocol Dimensions */}
          <div className="grid sm:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="text-blue-600 font-bold block mb-1">1. Existence</span>
              <span className="text-slate-500">Confirms accredited university issuance record in database.</span>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="text-emerald-600 font-bold block mb-1">2. Data Integrity</span>
              <span className="text-slate-500">Recalculates RFC 8785 SHA-256 fingerprint to detect any modification.</span>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="text-purple-600 font-bold block mb-1">3. Blockchain Proof</span>
              <span className="text-slate-500">Live query against Ethereum Sepolia smart contract registry.</span>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="text-amber-600 font-bold block mb-1">4. Lifecycle Status</span>
              <span className="text-slate-500">Validates status is ACTIVE and not suspended or revoked.</span>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
