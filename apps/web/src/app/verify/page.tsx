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
  Building2,
  Cpu,
  CheckCircle2,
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
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-blue-600 selection:text-white">
      <PublicHeader />

      <main className="flex-1 py-14 lg:py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-3 text-xs font-semibold text-blue-700 bg-blue-50 rounded-full border border-blue-200">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Public Independent Verification &bull; Zero Auth</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#102A43] mb-2.5">
              Verify an Academic Credential
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Real-time cryptographic audit checking university accreditation, RFC 8785 canonical data integrity, and Ethereum Sepolia on-chain smart contract proof.
            </p>
          </div>

          {/* Search Card */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-md p-6 sm:p-9 mb-8">
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Enter Credential UUID, Certificate Number, or SHA-256 Fingerprint
                </label>
                <div className="relative">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. VC-2026-FUD-001042 or 0xd662... or UUID"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition shadow-inner"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center py-3.5 px-6 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white rounded-xl font-semibold text-xs sm:text-sm transition shadow-sm hover:shadow transform hover:-translate-y-0.5"
              >
                <ShieldCheck className="w-4 h-4 mr-2" />
                <span>Execute 4-Point Cryptographic Audit</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </form>

            {/* Quick Fill Samples */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Try Synthetic Demo Inputs:</span>
              <button
                type="button"
                onClick={() => handleSampleFill('VC-2026-FUD-001042')}
                className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 font-mono text-[11px] font-semibold transition active:scale-95"
              >
                VC-2026-FUD-001042 (FUD Flagship)
              </button>
              <button
                type="button"
                onClick={() => handleSampleFill('VC-2025-001')}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-mono text-[11px] font-semibold transition"
              >
                VC-2025-001 (FUD)
              </button>
              <button
                type="button"
                onClick={() => handleSampleFill('0xd6622b90a3c4ea4b446eb747bab076a9f6db3b1f45e71be0343aae98152a366f')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 font-mono text-[11px] font-medium transition"
              >
                0xd6622b90... (SHA-256)
              </button>
            </div>

            {/* QR Scanner notice */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center space-x-2 text-xs text-slate-500">
              <QrCode className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>Have a physical diploma with a QR code? Point your camera to open the instant audit report directly.</span>
            </div>
          </div>

          {/* 4 Protocol Dimensions */}
          <div className="grid sm:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-blue-400 transition">
              <span className="text-blue-600 font-bold block mb-1">1. Existence</span>
              <span className="text-slate-600">Confirms accredited university issuance record in database.</span>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-emerald-400 transition">
              <span className="text-emerald-600 font-bold block mb-1">2. Data Integrity</span>
              <span className="text-slate-600">Recalculates RFC 8785 SHA-256 fingerprint to detect any modification.</span>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-indigo-400 transition">
              <span className="text-indigo-600 font-bold block mb-1">3. Blockchain Proof</span>
              <span className="text-slate-600">Live query against Ethereum Sepolia smart contract registry.</span>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-teal-400 transition">
              <span className="text-teal-600 font-bold block mb-1">4. Lifecycle Status</span>
              <span className="text-slate-600">Validates status is ACTIVE and not suspended or revoked.</span>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
