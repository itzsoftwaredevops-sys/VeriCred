'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  Search,
  QrCode,
  ArrowRight,
  Lock,
  Award,
  Sparkles,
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

  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 text-xs font-semibold text-emerald-700 bg-emerald-100 rounded-full dark:bg-emerald-950/60 dark:text-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5" />
          Zero-Authentication Public Verifier
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
          Verify an Academic Credential
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Independent 4-point verification against university accreditation, RFC 8785 data integrity, and Ethereum Sepolia on-chain smart contract proof.
        </p>
      </div>

      {/* Main Search Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-md p-6 sm:p-10 mb-8">
        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Credential Identifier, Certificate Number, or Cryptographic Fingerprint
            </label>
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. VC-2026-FUTA-00192 or 0x6e9f... or UUID"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition shadow-sm"
          >
            <ShieldCheck className="w-4 h-4 mr-2" />
            <span>Verify Credential Authenticity</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </button>
        </form>

        {/* QR Verification Guide */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <QrCode className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <span>Have a physical diploma with a QR code? Scan it using your mobile camera to open direct proof.</span>
          </div>
        </div>
      </div>

      {/* 4 Points Overview Banner */}
      <div className="grid sm:grid-cols-4 gap-4 text-xs">
        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900">
          <div className="font-semibold text-slate-900 dark:text-white mb-1">1. Existence</div>
          <div className="text-slate-500">Confirms accredited university issuance record.</div>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900">
          <div className="font-semibold text-slate-900 dark:text-white mb-1">2. Data Integrity</div>
          <div className="text-slate-500">Recalculates SHA-256 fingerprint to detect any tampering.</div>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900">
          <div className="font-semibold text-slate-900 dark:text-white mb-1">3. Blockchain Proof</div>
          <div className="text-slate-500">Live query against Ethereum smart contract registry.</div>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900">
          <div className="font-semibold text-slate-900 dark:text-white mb-1">4. Lifecycle Status</div>
          <div className="text-slate-500">Validates status is ACTIVE and not suspended or revoked.</div>
        </div>
      </div>
    </div>
  );
}
