import React from 'react';
import Link from 'next/link';
import { VeriCredLogo } from './vericred-logo';
import { Lock, Github, ShieldCheck } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-850 bg-[#102A43] dark:bg-[#080C14] text-slate-300">
      <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand & Mission */}
          <div className="md:col-span-2 space-y-4">
            <VeriCredLogo size="md" theme="dark" />
            <p className="text-xs leading-relaxed text-slate-300 max-w-sm">
              Decentralized academic credential issuance and verification network. Protecting graduate credentials through RFC 8785 canonicalization and blockchain anchoring with zero on-chain student PII.
            </p>
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-teal-950/60 border border-teal-500/40 text-xs font-medium text-teal-300">
              <Lock className="w-3.5 h-3.5 text-teal-400 flex-shrink-0" />
              <span>Zero Student PII On-Chain Guarantee</span>
            </div>
          </div>

          {/* Verification & Portals */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Platform & Verification
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/verify" className="hover:text-white transition">
                  Public Verifier (Zero Auth)
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-white transition">
                  4-Point Protocol Breakdown
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition">
                  Institution Portal Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition">
                  Student & Staff Access
                </Link>
              </li>
            </ul>
          </div>

          {/* Engineering & Docs */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Engineering & Docs
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/docs" className="hover:text-white transition">
                  Documentation Hub
                </Link>
              </li>
              <li>
                <Link href="/docs#architecture" className="hover:text-white transition">
                  Architecture & Relayer
                </Link>
              </li>
              <li>
                <Link href="/docs#cryptography" className="hover:text-white transition">
                  RFC 8785 Canonicalizer
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition">
                  Institutional Pilot Model
                </Link>
              </li>
            </ul>
          </div>

          {/* Academic Context */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Academic Context
            </h4>
            <div className="space-y-2 text-xs leading-relaxed text-slate-300">
              <p>
                <strong className="text-white">Target Network:</strong> Ethereum Sepolia Testnet (Chain ID: 11155111) & Hardhat Local (31337).
              </p>
              <p>
                <strong className="text-white">Project Stage:</strong> SIWES Industrial Training MVP & Final Year Project (FYP) Evolution.
              </p>
              <p className="pt-1 text-[11px] text-slate-400">
                Institutional names and credentials presented are synthetic demonstration data for evaluation.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            VeriCred &copy; {new Date().getFullYear()} &mdash; Verified Credentials. Trusted Futures.
          </div>
          <div className="flex items-center space-x-6">
            <Link href="/docs" className="hover:text-white transition">
              Security Model
            </Link>
            <Link href="/docs" className="hover:text-white transition">
              Privacy & Zero-PII
            </Link>
            <a
              href="https://github.com/itzsoftwaredevops-sys/VeriCred"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center hover:text-white transition"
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
