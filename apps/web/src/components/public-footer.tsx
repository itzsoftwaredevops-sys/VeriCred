import React from 'react';
import Link from 'next/link';
import { VeriCredLogo } from './vericred-logo';
import {
  ShieldCheck,
  Lock,
  Github,
  ExternalLink,
  Cpu,
  FileCheck2,
  Building2,
  Award,
  BookOpen,
  Scale,
  Sparkles,
  ArrowRight,
  Globe2,
  CheckCircle2,
  Key,
} from 'lucide-react';

export function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#0A192F] dark:bg-[#070B12] text-slate-300 transition-colors">
      
      {/* 1. INSTITUTIONAL CALL-TO-ACTION PRE-FOOTER */}
      <div className="border-b border-slate-800/80 bg-gradient-to-r from-blue-950/40 via-[#0F2438] to-slate-900/60 py-10 lg:py-12">
        <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 p-6 sm:p-8 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-xs font-semibold text-teal-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Zero-PII Academic Credential Coalition</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Ready to eradicate credential forgery at your institution?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Join Federal University Dutse (FUD) and federated universities anchoring tamper-proof diplomas directly to Ethereum Sepolia with sub-second verification latency.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/pricing"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-semibold transition active:scale-95 flex items-center gap-1.5 shadow-sm"
              >
                <span>Calculate University ROI</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/register"
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition active:scale-95 flex items-center gap-1.5 shadow-md"
              >
                <span>Request Consortium Pilot</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN 5-COLUMN FOOTER CONTEXT */}
      <div className="container mx-auto px-4 lg:px-8 py-14 lg:py-16 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 lg:gap-8">
          
          {/* Column 1 & 2: Brand Identity, Mission & Blockchain Telemetry */}
          <div className="lg:col-span-2 space-y-5">
            <div className="space-y-3">
              <VeriCredLogo size="md" theme="dark" />
              <p className="text-xs leading-relaxed text-slate-300">
                VeriCred is a decentralized academic credential platform engineered to eradicate diploma forgery globally. Powered by RFC 8785 deterministic canonicalization, Zero-Knowledge student privacy, and Ethereum Sepolia smart contract anchoring.
              </p>
            </div>

            {/* Smart Contract Proof Pill */}
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5 font-mono">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                  Sepolia Ledger Active
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Chain ID: 11155111</span>
              </div>
              <div className="font-mono text-[11px] text-slate-300 break-all bg-black/40 p-2 rounded-lg border border-white/5">
                0x0165878A594ca255338adfa4d48449f69242Eb8F
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                <span>EIP-712 Gasless Meta-Tx</span>
                <a
                  href="https://sepolia.etherscan.io/address/0x0165878A594ca255338adfa4d48449f69242Eb8F"
                  target="_blank"
                  rel="noreferrer"
                  className="text-teal-400 hover:text-teal-300 inline-flex items-center gap-1 transition"
                >
                  <span>Etherscan</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Zero-PII Privacy Notice */}
            <div className="inline-flex items-center space-x-2 px-3 py-2 rounded-xl bg-teal-950/40 border border-teal-500/30 text-xs font-medium text-teal-300">
              <Lock className="w-3.5 h-3.5 text-teal-400 flex-shrink-0" />
              <span>Zero Student PII On-Chain Guarantee</span>
            </div>
          </div>

          {/* Column 3: Platform & Verification Suite */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-blue-400" />
              <span>Verification Suite</span>
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/verify" className="hover:text-white transition flex items-center gap-1">
                  <span>Public Verifier (Zero Auth)</span>
                </Link>
              </li>
              <li>
                <Link href="/verify/VC-2026-FUD-001042" className="hover:text-white transition flex items-center gap-1">
                  <span>FUD Flagship Degree Audit</span>
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-white transition flex items-center gap-1">
                  <span>4-Point Protocol Invariants</span>
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition flex items-center gap-1">
                  <span>University ROI Calculator</span>
                </Link>
              </li>
              <li>
                <Link href="/audit" className="hover:text-white transition flex items-center gap-1">
                  <span>Senate Multi-Sig Simulator</span>
                </Link>
              </li>
              <li>
                <Link href="/credentials/demo" className="hover:text-white transition flex items-center gap-1">
                  <span>Digital Diploma (SVG / PDF)</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Engineering & Developers */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-teal-400" />
              <span>Developers & API</span>
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/docs" className="hover:text-white transition">
                  Documentation Hub
                </Link>
              </li>
              <li>
                <Link href="/docs#quick-start" className="hover:text-white transition">
                  Interactive API Playground
                </Link>
              </li>
              <li>
                <Link href="/docs#cryptography" className="hover:text-white transition">
                  RFC 8785 Canonicalizer Spec
                </Link>
              </li>
              <li>
                <Link href="/docs#architecture" className="hover:text-white transition">
                  Meta-Transaction Relayer
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/itzsoftwaredevops-sys/VeriCred"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition inline-flex items-center gap-1"
                >
                  <span>Smart Contract Source</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <Link href="/docs" className="hover:text-white transition">
                  W3C VC v2.0 JSON-LD Schema
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Academic Consortium */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Consortium Nodes</span>
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/institutions" className="hover:text-white transition font-medium text-white flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  <span>Federal Univ. Dutse (Flagship)</span>
                </Link>
              </li>
              <li>
                <Link href="/institutions" className="hover:text-white transition">
                  Fed. Univ. of Tech. Akure (FUTA)
                </Link>
              </li>
              <li>
                <Link href="/institutions" className="hover:text-white transition">
                  University of Lagos (UNILAG)
                </Link>
              </li>
              <li>
                <Link href="/institutions" className="hover:text-white transition">
                  Ahmadu Bello University (ABU)
                </Link>
              </li>
              <li>
                <Link href="/institutions" className="hover:text-white transition">
                  University of Nigeria Nsukka (UNN)
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-blue-400 hover:text-blue-300 transition font-semibold">
                  + Onboard Your University
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 6: Standards, Law & Compliance */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-purple-400" />
              <span>Legal & Standards</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="space-y-0.5">
                <div className="font-semibold text-white">UNESCO Global Convention</div>
                <div className="text-[11px] text-slate-400">Recognition of Higher Education Qualifications</div>
              </li>
              <li className="space-y-0.5">
                <div className="font-semibold text-white">W3C Verifiable Credentials</div>
                <div className="text-[11px] text-slate-400">v2.0 Data Model & JSON-LD Canonicalization</div>
              </li>
              <li className="space-y-0.5">
                <div className="font-semibold text-white">Evidence Act 2023 (Nigeria)</div>
                <div className="text-[11px] text-slate-400">Section 84 Digital Admissibility Standard</div>
              </li>
              <li className="space-y-0.5">
                <div className="font-semibold text-white">NDPR & GDPR Privacy</div>
                <div className="text-[11px] text-slate-400">Data Minimization & Zero-PII Compliance</div>
              </li>
            </ul>
          </div>

        </div>

        {/* 3. BOTTOM AUDIT BAR */}
        <div className="mt-14 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
            <span>&copy; {currentYear} VeriCred Global Infrastructure. All rights reserved.</span>
            <span className="hidden sm:inline text-slate-600">&bull;</span>
            <span className="text-slate-300">
              Architected by <span className="font-semibold text-white">Abdulganiyyu Mustapha Muhammad</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/contact" className="hover:text-white transition font-semibold text-teal-400">
              Contact Consortium
            </Link>
            <Link href="/docs" className="hover:text-white transition">
              Security Model
            </Link>
            <Link href="/docs" className="hover:text-white transition">
              Privacy Architecture
            </Link>
            <Link href="/about" className="hover:text-white transition">
              Consortium Charter
            </Link>
            <a
              href="mailto:security@vericred.org"
              className="hover:text-white transition"
              title="Report vulnerability"
            >
              Vulnerability Disclosure
            </a>
            <a
              href="https://github.com/itzsoftwaredevops-sys/VeriCred"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center hover:text-white transition text-slate-300"
            >
              <Github className="w-3.5 h-3.5 mr-1 text-slate-400" />
              <span>GitHub</span>
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}
