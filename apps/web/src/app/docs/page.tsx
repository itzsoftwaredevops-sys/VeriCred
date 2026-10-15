'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { Diploma3DRibbon } from '../../components/cyber-3d-illustrations';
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

  const codeSnippet = `git clone https://github.com/your-username/vericred.git\ncd vericred\nnpm install`;

  return (
    <div className="min-h-screen flex flex-col bg-[#05081b] text-slate-100 cyber-bg-radial">
      <PublicHeader showSearch={true} />

      <div className="flex-1 container mx-auto px-4 lg:px-8 py-8 max-w-7xl">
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
                  className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                    activeNav === 'getting-started'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <Home className="w-4 h-4 text-cyan-300" />
                  <span>Getting Started</span>
                </button>

                <button
                  onClick={() => setActiveNav('quick-start')}
                  className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    activeNav === 'quick-start'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Rocket className="w-4 h-4" />
                  <span>Quick Start</span>
                </button>

                <button
                  onClick={() => setActiveNav('installation')}
                  className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    activeNav === 'installation'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>Installation</span>
                </button>

                <button
                  onClick={() => setActiveNav('configuration')}
                  className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    activeNav === 'configuration'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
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
                  { id: 'auth', label: 'Authentication', icon: Lock },
                  { id: 'cred-mgmt', label: 'Credential Management', icon: FileText },
                  { id: 'institutions', label: 'Institutions', icon: Building2 },
                  { id: 'users', label: 'Users & Roles', icon: Users },
                  { id: 'verification', label: 'Verification Process', icon: ShieldCheck },
                  { id: 'audit', label: 'Audit Logs', icon: Clock },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveNav(item.id)}
                      className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                        activeNav === item.id
                          ? 'bg-blue-600/30 text-cyan-300 border border-cyan-500/30'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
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
                  { id: 'api-ref', label: 'API Reference', icon: Code2 },
                  { id: 'smart-contracts', label: 'Smart Contracts', icon: Boxes },
                  { id: 'database-schema', label: 'Database Schema', icon: Database },
                  { id: 'code-examples', label: 'Code Examples', icon: FileCode },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveNav(item.id)}
                      className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                        activeNav === item.id
                          ? 'bg-blue-600/30 text-cyan-300 border border-cyan-500/30'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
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
                Additional
              </div>
              <div className="space-y-1">
                {[
                  { id: 'troubleshooting', label: 'Troubleshooting', icon: HelpCircle },
                  { id: 'faq', label: 'FAQ', icon: MessageSquare },
                  { id: 'changelog', label: 'Changelog', icon: History },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveNav(item.id)}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition"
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
              <div className="inline-block px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-cyan-400 text-xs font-semibold mb-3">
                Getting Started
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Welcome to VeriCred Documentation
              </h1>

              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                VeriCred is a decentralized academic credential verification network that leverages blockchain technology, cryptography and modern web stack to provide a secure, transparent and efficient way to issue and verify academic credentials.
              </p>
            </div>

            {/* 3D Certificate Graphic */}
            <div className="flex justify-center py-2">
              <Diploma3DRibbon />
            </div>

            {/* 4 Feature Highlight Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Card 1 */}
              <div className="p-3.5 rounded-2xl bg-[#0a1030]/80 border border-slate-800/80">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-2">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-white mb-0.5">Secure</div>
                <div className="text-[10px] text-slate-400 leading-tight">
                  Cryptographic hashing &amp; blockchain integrity
                </div>
              </div>

              {/* Card 2 */}
              <div className="p-3.5 rounded-2xl bg-[#0a1030]/80 border border-slate-800/80">
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-2">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-white mb-0.5">Decentralized</div>
                <div className="text-[10px] text-slate-400 leading-tight">
                  Immutable records on blockchain
                </div>
              </div>

              {/* Card 3 */}
              <div className="p-3.5 rounded-2xl bg-[#0a1030]/80 border border-slate-800/80">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-2">
                  <Users className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-white mb-0.5">Transparent</div>
                <div className="text-[10px] text-slate-400 leading-tight">
                  Verifiable by anyone, anywhere
                </div>
              </div>

              {/* Card 4 */}
              <div className="p-3.5 rounded-2xl bg-[#0a1030]/80 border border-slate-800/80">
                <div className="w-8 h-8 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-2">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-white mb-0.5">Trusted</div>
                <div className="text-[10px] text-slate-400 leading-tight">
                  Built for institutions, employers and individuals
                </div>
              </div>
            </div>

            {/* SECTION 1: QUICK START */}
            <div id="quick-start" className="space-y-4">
              <h2 className="text-xl font-bold text-white">1. Quick Start</h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Get up and running with VeriCred in just a few steps. This guide will help you set up your environment, install the project and start using the core features.
              </p>

              {/* Quick Start Tabs */}
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  { id: 'prerequisites', label: 'Prerequisites' },
                  { id: 'installation', label: 'Installation' },
                  { id: 'env', label: 'Environment Setup' },
                  { id: 'running', label: 'Running the Application' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as any)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                      activeTab === t.id
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-[#0a1030] text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* System Requirements Card */}
              <div className="p-6 rounded-2xl bg-[#090f2d]/90 border border-slate-800/90 shadow-sm space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">System Requirements</h3>
                    <p className="text-[11px] text-slate-400">Make sure your development environment meets the following requirements:</p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 text-xs">
                  {[
                    'Node.js 18+ (LTS recommended)',
                    'npm or yarn package manager',
                    'PostgreSQL 14+',
                    'Git',
                    'A modern browser (Chrome, Firefox, Edge, or Safari)',
                  ].map((req, idx) => (
                    <div key={idx} className="flex items-center space-x-2.5 text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                      <span>{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* SECTION 2: INSTALLATION */}
            <div id="installation" className="space-y-4 pt-4">
              <h2 className="text-xl font-bold text-white">2. Installation</h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Clone the repository and install the required dependencies.
              </p>

              {/* Code Snippet Box */}
              <div className="rounded-2xl bg-[#080d26] border border-slate-800 overflow-hidden font-mono text-xs">
                <div className="flex items-center justify-between px-4 py-2.5 bg-[#0b1338] border-b border-slate-800">
                  <span className="text-[11px] text-slate-400">bash</span>
                  <button
                    onClick={() => handleCopy(codeSnippet)}
                    className="flex items-center space-x-1 text-[11px] text-slate-400 hover:text-white transition"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 space-y-1 text-slate-300">
                  <div className="flex">
                    <span className="w-6 text-slate-600 select-none">1</span>
                    <span className="text-cyan-300">git clone https://github.com/your-username/vericred.git</span>
                  </div>
                  <div className="flex">
                    <span className="w-6 text-slate-600 select-none">2</span>
                    <span className="text-white">cd vericred</span>
                  </div>
                  <div className="flex">
                    <span className="w-6 text-slate-600 select-none">3</span>
                    <span className="text-pink-400">npm install</span>
                  </div>
                </div>
              </div>
            </div>

          </main>

          {/* RIGHT COLUMN: ON THIS PAGE TOC & ACTION CARD */}
          <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-24">
            
            {/* Table of Contents */}
            <div className="p-5 rounded-2xl bg-[#090f2d]/70 border border-slate-800/80">
              <div className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                On this page
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { id: '1', title: '1. Quick Start', active: true },
                  { id: '2', title: '2. Installation' },
                  { id: '3', title: '3. Project Structure' },
                  { id: '4', title: '4. Environment Variables' },
                  { id: '5', title: '5. Running the Application' },
                  { id: '6', title: '6. Core Features' },
                  { id: '7', title: '7. API Overview' },
                  { id: '8', title: '8. Next Steps' },
                ].map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center space-x-2 py-1 transition cursor-pointer ${
                      item.active
                        ? 'text-cyan-400 font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.active && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                    <span>{item.title}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* "Ready to Build?" Callout Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0c1642] to-[#14123d] border border-cyan-500/20 shadow-lg space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-cyan-400">
                <Rocket className="w-5 h-5" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-1">Ready to Build?</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Start exploring VeriCred and become part of a more secure academic future.
                </p>
              </div>

              <Link
                href="/register"
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:opacity-95 shadow-md shadow-blue-600/30 transition flex items-center justify-center space-x-1.5"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </aside>

        </div>
      </div>
    </div>
  );
}
