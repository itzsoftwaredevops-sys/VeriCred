'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { ApiPlayground } from '../../components/api-playground';
import {
  Home,
  Rocket,
  Download,
  Settings,
  Lock,
  FileText,
  Building2,
  Users,
  ShieldCheck,
  Clock,
  Code2,
  Boxes,
  Database,
  FileCode,
  HelpCircle,
  MessageSquare,
  History,
  CheckCircle2,
  Monitor,
  Copy,
  Check,
  ArrowRight,
  Zap,
} from 'lucide-react';

export default function DocsPage() {
  const [activeNav, setActiveNav] = useState('getting-started');
  const [activeTab, setActiveTab] = useState<'prerequisites' | 'installation' | 'env' | 'running'>('prerequisites');
  const [copied, setCopied] = useState(false);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const codeSnippet = `git clone https://github.com/itzsoftwaredevops-sys/VeriCred.git\ncd VeriCred\nnpm install\nnpm run build`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
      <PublicHeader showSearch={true} />

      <div className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 max-w-7xl">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: SIDEBAR NAVIGATION */}
          <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
            {/* Group 1: Documentation */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-3">
                Documentation
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveNav('getting-started')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                    activeNav === 'getting-started'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>Getting Started</span>
                </button>

                <button
                  onClick={() => setActiveNav('quick-start')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    activeNav === 'quick-start'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Rocket className="w-4 h-4" />
                  <span>Quick Start</span>
                </button>

                <button
                  onClick={() => setActiveNav('installation')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    activeNav === 'installation'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>Installation</span>
                </button>

                <button
                  onClick={() => setActiveNav('configuration')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    activeNav === 'configuration'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  <span>Configuration</span>
                </button>
              </div>
            </div>

            {/* Group 2: User Guides */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-3">
                User Guides
              </div>
              <div className="space-y-1">
                {[
                  { id: 'auth', label: 'Authentication & Roles', icon: Lock },
                  { id: 'cred-mgmt', label: 'Credential Lifecycle', icon: FileText },
                  { id: 'institutions', label: 'University Registry', icon: Building2 },
                  { id: 'users', label: 'Access Control (RBAC)', icon: Users },
                  { id: 'verification', label: '4-Point Verification', icon: ShieldCheck },
                  { id: 'audit', label: 'Forensic Audit Logs', icon: Clock },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveNav(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                        activeNav === item.id
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 font-bold border border-blue-200 dark:border-blue-900/60'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Group 3: Developer Resources */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-3">
                Developer Resources
              </div>
              <div className="space-y-1">
                {[
                  { id: 'api-ref', label: 'REST API Reference', icon: Code2 },
                  { id: 'smart-contracts', label: 'Sepolia Smart Contracts', icon: Boxes },
                  { id: 'database-schema', label: 'Prisma Schema Models', icon: Database },
                  { id: 'code-examples', label: 'Verification SDK', icon: FileCode },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveNav(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                        activeNav === item.id
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 font-bold border border-blue-200 dark:border-blue-900/60'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Group 4: Additional */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-3">
                Support &amp; Community
              </div>
              <div className="space-y-1">
                {[
                  { id: 'troubleshooting', label: 'Troubleshooting Guide', icon: HelpCircle },
                  { id: 'faq', label: 'Platform FAQ', icon: MessageSquare },
                  { id: 'changelog', label: 'Version Changelog', icon: History },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveNav(item.id)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition"
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* MIDDLE COLUMN: MAIN DOCUMENTATION CONTENT */}
          <main className="lg:col-span-6 space-y-10">
            {/* Header Badge & Title */}
            <div>
              <div className="inline-block px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 text-blue-700 dark:text-blue-400 text-xs font-semibold mb-3">
                Documentation &bull; v1.0.0
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                VeriCred Architecture &amp; Developer Guides
              </h1>

              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                VeriCred is a decentralized academic credential verification infrastructure that leverages Ethereum smart contracts, RFC 8785 deterministic canonicalization, and zero-PII proofs to make academic credentials permanently tamper-evident and immediately verifiable.
              </p>
            </div>

            {/* 4 Feature Highlight Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle">
                <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">Secure</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Cryptographic hashing &amp; consensus integrity
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle">
                <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-2.5">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">Decentralized</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Immutable records on Ethereum Sepolia
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle">
                <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-2.5">
                  <Users className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">Transparent</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Openly verifiable by employers anywhere
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle">
                <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2.5">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">Zero PII</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Full GDPR &amp; NDPR privacy compliance
                </div>
              </div>
            </div>

            {/* Interactive API Gateway Sandbox */}
            <ApiPlayground />

            {/* SECTION 1: QUICK START */}
            <div id="quick-start" className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Quick Start</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Get up and running with VeriCred in a few steps. Follow this guide to set up your local development environment or explore the live testnet application.
              </p>

              {/* Quick Start Tabs */}
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { id: 'prerequisites', label: 'Prerequisites' },
                  { id: 'installation', label: 'Installation' },
                  { id: 'env', label: 'Environment Setup' },
                  { id: 'running', label: 'Running the App' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as any)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                      activeTab === t.id
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white dark:bg-[#0F172A] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* System Requirements Card */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/60">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Development Environment</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Ensure your system satisfies the following prerequisites:</p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1 text-xs">
                  {[
                    'Node.js 18.x or 20.x (LTS recommended)',
                    'npm, pnpm, or yarn package manager',
                    'PostgreSQL 14+ (for local API backend)',
                    'Git command line tools',
                    'Modern browser (Chrome, Safari, Firefox, Edge)',
                  ].map((req, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span>{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* SECTION 2: INSTALLATION */}
            <div id="installation" className="space-y-4 pt-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Installation &amp; Setup</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Clone the repository and install all monorepo dependencies:
              </p>

              {/* Code Snippet Box */}
              <div className="rounded-2xl bg-navy-950 border border-slate-800 overflow-hidden font-mono text-xs shadow-elevated">
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
                  <span className="text-[11px] text-slate-400">bash</span>
                  <button
                    onClick={() => handleCopy(codeSnippet)}
                    className="flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-white transition"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-semibold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 space-y-1 text-slate-200">
                  <div className="flex">
                    <span className="w-6 text-slate-600 select-none">1</span>
                    <span className="text-teal-300">git clone https://github.com/itzsoftwaredevops-sys/VeriCred.git</span>
                  </div>
                  <div className="flex">
                    <span className="w-6 text-slate-600 select-none">2</span>
                    <span className="text-white">cd VeriCred</span>
                  </div>
                  <div className="flex">
                    <span className="w-6 text-slate-600 select-none">3</span>
                    <span className="text-blue-300">npm install</span>
                  </div>
                  <div className="flex">
                    <span className="w-6 text-slate-600 select-none">4</span>
                    <span className="text-emerald-300">npm run build</span>
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* RIGHT COLUMN: ON THIS PAGE TOC & ACTION CARD */}
          <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-24">
            {/* Table of Contents */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle">
              <div className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                On this page
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { id: '1', title: '1. Quick Start', active: true },
                  { id: '2', title: '2. Installation & Setup' },
                  { id: '3', title: '3. Project Structure' },
                  { id: '4', title: '4. Environment Variables' },
                  { id: '5', title: '5. Running the Application' },
                  { id: '6', title: '6. Cryptographic Protocol' },
                  { id: '7', title: '7. REST API Overview' },
                  { id: '8', title: '8. Smart Contract Deployment' },
                ].map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-2 py-1 transition cursor-pointer ${
                      item.active
                        ? 'text-blue-600 dark:text-teal-400 font-bold'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    {item.active && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-teal-400" />}
                    <span>{item.title}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* "Ready to Build?" Callout Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-800 text-white shadow-elevated border border-slate-800 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-teal-300 flex items-center justify-center border border-white/10">
                <Rocket className="w-5 h-5" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-1">Ready to Deploy?</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Start experimenting with VeriCred and inspect our verifiable smart contracts on Ethereum Sepolia.
                </p>
              </div>

              <Link
                href="/register"
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-navy-950 bg-teal-400 hover:bg-teal-300 transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>Create Account</span>
                <ArrowRight className="w-3.5 h-3.5 text-navy-950" />
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
