import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, ExternalLink, Github, FileText, CheckCircle2 } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400">
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand & Mission */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
                Veri<span className="text-blue-600">Cred</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-sm">
              Decentralized academic credential issuance and verification network. Protecting graduate credentials through RFC 8785 canonicalization and blockchain anchoring with zero on-chain student PII.
            </p>
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <Lock className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>Zero Student PII On-Chain Guarantee</span>
            </div>
          </div>

          {/* Verification & Portals */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Platform & Verification
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/verify" className="hover:text-blue-600 transition">
                  Public Verifier (Zero Auth)
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-blue-600 transition">
                  4-Point Protocol Breakdown
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-blue-600 transition">
                  Institution Portal Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-blue-600 transition">
                  Student & Staff Access
                </Link>
              </li>
            </ul>
          </div>

          {/* Research & Documentation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Engineering & Docs
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/docs" className="hover:text-blue-600 transition">
                  Documentation Hub
                </Link>
              </li>
              <li>
                <a
                  href="http://localhost:4000/api/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center hover:text-blue-600 transition"
                >
                  <span>Interactive Swagger API</span>
                  <ExternalLink className="w-3 h-3 ml-1 opacity-60" />
                </a>
              </li>
              <li>
                <Link href="/docs#architecture" className="hover:text-blue-600 transition">
                  Architecture & Relayer
                </Link>
              </li>
              <li>
                <Link href="/docs#cryptography" className="hover:text-blue-600 transition">
                  RFC 8785 Canonicalizer
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-blue-600 transition">
                  Institutional Pilot Model
                </Link>
              </li>
            </ul>
          </div>

          {/* Network & Academic Status */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Academic Context
            </h4>
            <div className="space-y-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              <p>
                <strong className="text-slate-700 dark:text-slate-300">Target Network:</strong> Ethereum Sepolia Testnet (Chain ID: 11155111) & Hardhat Local (31337).
              </p>
              <p>
                <strong className="text-slate-700 dark:text-slate-300">Project Stage:</strong> SIWES Industrial Training MVP & Final Year Project (FYP) Evolution.
              </p>
              <p className="pt-2 text-[11px] text-slate-400">
                Institutional names (e.g. FUTA) and credentials presented in demo scripts are synthetic demonstration data for evaluation.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            VeriCred &copy; {new Date().getFullYear()} &mdash; Software Engineering SIWES Defense MVP & FYP Architecture.
          </div>
          <div className="flex items-center space-x-6">
            <Link href="/docs#security" className="hover:text-slate-700 dark:hover:text-slate-300 transition">
              Security Model
            </Link>
            <Link href="/docs#privacy" className="hover:text-slate-700 dark:hover:text-slate-300 transition">
              Privacy & Zero-PII
            </Link>
            <a
              href="https://github.com/itzsoftwaredevops-sys/VeriCred"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center hover:text-slate-700 dark:hover:text-slate-300 transition"
            >
              <Github className="w-3.5 h-3.5 mr-1" />
              Repository
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
