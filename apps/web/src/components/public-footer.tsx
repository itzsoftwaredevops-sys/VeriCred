import React from 'react';
import Link from 'next/link';
import { VeriCredLogo } from './vericred-logo';
import { Lock, ExternalLink, Github } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-black text-zinc-400">
      <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand & Mission */}
          <div className="md:col-span-2 space-y-4">
            <VeriCredLogo size="md" />
            <p className="text-xs leading-relaxed text-zinc-400 max-w-sm">
              Decentralized academic credential issuance and verification network. Protecting graduate credentials through RFC 8785 canonicalization and blockchain anchoring with zero on-chain student PII.
            </p>
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs font-medium text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
              <Lock className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
              <span>Zero Student PII On-Chain Guarantee</span>
            </div>
          </div>

          {/* Verification & Portals */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Platform & Verification
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/verify" className="hover:text-cyan-400 transition">
                  Public Verifier (Zero Auth)
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-cyan-400 transition">
                  4-Point Protocol Breakdown
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-cyan-400 transition">
                  Institution Portal Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-cyan-400 transition">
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
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/docs" className="hover:text-cyan-400 transition">
                  Documentation Hub
                </Link>
              </li>
              <li>
                <Link href="/docs#architecture" className="hover:text-cyan-400 transition">
                  Architecture & Relayer
                </Link>
              </li>
              <li>
                <Link href="/docs#cryptography" className="hover:text-cyan-400 transition">
                  RFC 8785 Canonicalizer
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-cyan-400 transition">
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
            <div className="space-y-2 text-xs leading-relaxed text-zinc-400">
              <p>
                <strong className="text-zinc-200">Target Network:</strong> Ethereum Sepolia Testnet (Chain ID: 11155111) & Hardhat Local (31337).
              </p>
              <p>
                <strong className="text-zinc-200">Project Stage:</strong> SIWES Industrial Training MVP & Final Year Project (FYP) Evolution.
              </p>
              <p className="pt-1 text-[11px] text-zinc-500">
                Institutional names and credentials presented are synthetic demonstration data for evaluation.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            VeriCred &copy; {new Date().getFullYear()} &mdash; Verified Credentials. Trusted Futures.
          </div>
          <div className="flex items-center space-x-6">
            <Link href="/docs" className="hover:text-zinc-300 transition">
              Security Model
            </Link>
            <Link href="/docs" className="hover:text-zinc-300 transition">
              Privacy & Zero-PII
            </Link>
            <a
              href="https://github.com/itzsoftwaredevops-sys/VeriCred"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center hover:text-zinc-300 transition"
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
