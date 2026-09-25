import Link from "next/link";
import { ShieldCheck, Award, Lock, Search, FileCheck, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b bg-white dark:bg-slate-900 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-8 w-8 text-blue-600" />
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">
              Veri<span className="text-blue-600">Cred</span>
            </span>
          </div>
          <nav className="flex items-center space-x-4">
            <Link
              href="/verify"
              className="text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition"
            >
              Verify Credential
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition"
            >
              Portal Login
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="py-20 bg-gradient-to-b from-blue-50/50 to-white dark:from-slate-900 dark:to-slate-950">
          <div className="container mx-auto px-4 text-center max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-xs font-semibold text-blue-700 bg-blue-100 rounded-full dark:bg-blue-900/40 dark:text-blue-300">
              <Lock className="w-3.5 h-3.5" />
              Ethereum Sepolia & Zero-PII Anchored
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
              Decentralized Academic Credential Issuance & Instant Verification
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">
              Eliminate diploma fraud and verification delays. VeriCred anchors deterministic cryptographic fingerprints to the blockchain while strictly protecting student privacy off-chain.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/verify"
                className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 transition"
              >
                <Search className="w-5 h-5 mr-2" />
                Verify a Credential (Zero Auth)
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-800 transition"
              >
                Institution Portal
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
        </section>

        {/* 4-Pillar Features */}
        <section className="py-16 bg-white dark:bg-slate-900 border-t">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-slate-900 dark:text-white mb-12">
              The 4-Point Independent Verification Protocol
            </h2>
            <div className="grid md:grid-cols-4 gap-8">
              <div className="p-6 rounded-xl border bg-slate-50 dark:bg-slate-800/50">
                <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center mb-4 text-blue-600">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-2">1. Existence</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Validates the credential ID in accredited university registry records.
                </p>
              </div>

              <div className="p-6 rounded-xl border bg-slate-50 dark:bg-slate-800/50">
                <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mb-4 text-emerald-600">
                  <FileCheck className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-2">2. Data Integrity</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  RFC 8785 deterministic JSON canonicalization & SHA-256 fingerprint re-computation.
                </p>
              </div>

              <div className="p-6 rounded-xl border bg-slate-50 dark:bg-slate-800/50">
                <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center mb-4 text-purple-600">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-2">3. Blockchain Proof</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Direct cryptographic verification against on-chain Ethereum smart contract state.
                </p>
              </div>

              <div className="p-6 rounded-xl border bg-slate-50 dark:bg-slate-800/50">
                <div className="w-12 h-12 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center mb-4 text-amber-600">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-2">4. Lifecycle Status</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Real-time status check: ACTIVE, SUSPENDED, or permanently REVOKED.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t bg-slate-50 dark:bg-slate-950 text-center text-sm text-slate-500">
        <div className="container mx-auto px-4">
          VeriCred &copy; {new Date().getFullYear()} &mdash; Decentralized Academic Credential Platform (SIWES MVP)
        </div>
      </footer>
    </div>
  );
}
