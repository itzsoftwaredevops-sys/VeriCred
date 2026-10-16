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
    <div className="flex flex-col min-h-screen bg-black text-slate-100 cyber-bg-radial">
      <PublicHeader />

      <main className="flex-1 py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 text-xs font-semibold text-cyan-400 bg-cyan-950/40 rounded-full border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Public Independent Verification (Zero Auth)</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-3">
              Verify an Academic Credential
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Real-time cryptographic audit checking university accreditation, RFC 8785 canonical data integrity, and Ethereum Sepolia on-chain smart contract proof.
            </p>
          </div>

          {/* Search Card */}
          <div className="bg-black/60 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.8)] p-6 sm:p-10 mb-8 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-blue-500/5 to-fuchsia-500/5 pointer-events-none" />
            <form onSubmit={handleSearch} className="space-y-4 relative z-10">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2">
                  Enter Credential UUID, Certificate Number, or SHA-256 Fingerprint
                </label>
                <div className="relative">
                  <Search className="w-5 h-5 text-zinc-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. VC-2026-FUTA-001042 or 0xd662... or UUID"
                    className="w-full pl-11 pr-4 py-3 bg-zinc-950/80 border border-white/10 rounded-xl text-xs sm:text-sm font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/50 shadow-inner"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center py-3.5 px-6 bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:brightness-110 text-white rounded-xl font-semibold text-xs sm:text-sm transition shadow-[0_0_20px_rgba(6,182,212,0.3)] border border-cyan-300/30 transform hover:-translate-y-0.5"
              >
                <ShieldCheck className="w-4 h-4 mr-2" />
                <span>Execute 4-Point Cryptographic Audit</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </form>

            {/* Quick Fill Samples */}
            <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-2 text-xs relative z-10">
              <span className="text-zinc-400 font-medium">Try Synthetic Demo Inputs:</span>
              <button
                type="button"
                onClick={() => handleSampleFill('VC-2026-FUTA-001042')}
                className="px-2.5 py-1 rounded-lg bg-cyan-950/40 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-900/40 font-mono text-[11px] transition"
              >
                VC-2026-FUTA-001042
              </button>
              <button
                type="button"
                onClick={() => handleSampleFill('VC-2025-001')}
                className="px-2.5 py-1 rounded-lg bg-emerald-950/40 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-900/40 font-mono text-[11px] transition"
              >
                VC-2025-001 (FUD)
              </button>
              <button
                type="button"
                onClick={() => handleSampleFill('0xd6622b90a3c4ea4b446eb747bab076a9f6db3b1f45e71be0343aae98152a366f')}
                className="px-2.5 py-1 rounded-lg bg-fuchsia-950/40 text-fuchsia-300 border border-fuchsia-500/30 hover:bg-fuchsia-900/40 font-mono text-[11px] transition"
              >
                0xd6622b90... (SHA-256)
              </button>
            </div>

            {/* QR Scanner notice */}
            <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center space-x-2 text-xs text-zinc-400 relative z-10">
              <QrCode className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              <span>Have a physical diploma with a QR code? Point your smartphone camera to open the instant audit report directly.</span>
            </div>
          </div>

          {/* 4 Protocol Dimensions */}
          <div className="grid sm:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md hover:border-cyan-500/30 transition">
              <span className="text-cyan-400 font-bold block mb-1">1. Existence</span>
              <span className="text-zinc-400">Confirms accredited university issuance record in database.</span>
            </div>
            <div className="p-4 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md hover:border-emerald-500/30 transition">
              <span className="text-emerald-400 font-bold block mb-1">2. Data Integrity</span>
              <span className="text-zinc-400">Recalculates RFC 8785 SHA-256 fingerprint to detect any modification.</span>
            </div>
            <div className="p-4 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md hover:border-fuchsia-500/30 transition">
              <span className="text-fuchsia-400 font-bold block mb-1">3. Blockchain Proof</span>
              <span className="text-zinc-400">Live query against Ethereum Sepolia smart contract registry.</span>
            </div>
            <div className="p-4 rounded-xl border border-white/10 bg-black/40 backdrop-blur-md hover:border-amber-500/30 transition">
              <span className="text-amber-400 font-bold block mb-1">4. Lifecycle Status</span>
              <span className="text-zinc-400">Validates status is ACTIVE and not suspended or revoked.</span>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
