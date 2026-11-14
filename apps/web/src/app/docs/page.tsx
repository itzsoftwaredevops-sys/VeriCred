'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { ApiPlayground } from '../../components/api-playground';
import { soundFx } from '../../lib/sound-fx';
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
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  ChevronUp,
  Search,
  Sparkles,
  ExternalLink,
  GraduationCap,
  Award,
  Globe2,
} from 'lucide-react';

type AudienceFilter = 'all' | 'university' | 'employer' | 'student' | 'developer';

export default function DocsPage() {
  const [activeNav, setActiveNav] = useState('getting-started');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isTocCollapsed, setIsTocCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [audienceFilter, setAudienceFilter] = useState<AudienceFilter>('all');
  const [activeTab, setActiveTab] = useState<'prerequisites' | 'installation' | 'env' | 'running'>('prerequisites');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Keyboard shortcut listener: Cmd+B or Ctrl+B to toggle sidebar on desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        soundFx.playClick();
        setIsSidebarCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    soundFx.playSuccess();
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const navItems = [
    // Group 1: Quick Start & Foundations
    { id: 'getting-started', label: 'Platform Overview', icon: Home, audience: ['all', 'university', 'student', 'employer'] },
    { id: 'quick-start', label: 'Quick Start Walkthrough', icon: Rocket, audience: ['all', 'university', 'developer'] },
    { id: 'architecture', label: 'Cryptographic Protocol', icon: ShieldCheck, audience: ['all', 'developer'] },
    
    // Group 2: Approachable User Role Guides
    { id: 'university-guide', label: 'University Registrar Guide', icon: Building2, audience: ['all', 'university'] },
    { id: 'verifier-guide', label: 'Employer & Embassy Verification', icon: Award, audience: ['all', 'employer'] },
    { id: 'student-guide', label: 'Student Credential Ownership', icon: GraduationCap, audience: ['all', 'student'] },

    // Group 3: Technical & Integration
    { id: 'api-reference', label: 'REST API & Webhooks', icon: Code2, audience: ['all', 'developer'] },
    { id: 'smart-contracts', label: 'Ethereum Sepolia Contract', icon: Boxes, audience: ['all', 'developer'] },
    { id: 'sis-integration', label: 'Student Portal (SIS) Sync', icon: Database, audience: ['all', 'university', 'developer'] },

    // Group 4: Compliance & Support
    { id: 'data-privacy', label: 'UNESCO & NDPR Privacy', icon: Lock, audience: ['all', 'university', 'employer'] },
    { id: 'troubleshooting', label: 'Troubleshooting & FAQ', icon: HelpCircle, audience: ['all', 'university', 'student', 'employer'] },
  ];

  const filteredNav = navItems.filter((item) => {
    const matchesAudience = audienceFilter === 'all' || item.audience.includes(audienceFilter);
    const matchesSearch = item.label.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesAudience && matchesSearch;
  });

  const curlVerification = `curl -X POST https://api.vericred.org/v1/credentials/verify \\
  -H "Content-Type: application/json" \\
  -d '{"credentialNumber": "VC-2026-FUD-001042"}'`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <PublicHeader showSearch={true} />

      <div className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 max-w-7xl">
        {/* Top Control Bar: Audience Filter + Desktop Collapse Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            {/* Desktop Collapse / Expand Sidebar Button */}
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setIsSidebarCollapsed(!isSidebarCollapsed);
              }}
              className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 shadow-sm transition active:scale-95"
              title={isSidebarCollapsed ? 'Expand sidebar (Ctrl+B / ⌘B)' : 'Collapse sidebar (Ctrl+B / ⌘B)'}
            >
              {isSidebarCollapsed ? (
                <>
                  <PanelLeftOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Show Sidebar</span>
                  <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">⌘B</kbd>
                </>
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4 text-slate-400" />
                  <span>Collapse Sidebar</span>
                  <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">⌘B</kbd>
                </>
              )}
            </button>

            <span className="hidden lg:inline-block w-[1px] h-4 bg-slate-200 dark:bg-slate-800" />

            {/* Audience Segment Switcher */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold overflow-x-auto max-w-full">
              {[
                { id: 'all', label: 'All Guides' },
                { id: 'university', label: 'Universities' },
                { id: 'employer', label: 'Employers & Embassies' },
                { id: 'student', label: 'Graduates' },
                { id: 'developer', label: 'Developers & API' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundFx.playClick();
                    setAudienceFilter(tab.id as AudienceFilter);
                  }}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
                    audienceFilter === tab.id
                      ? 'bg-white dark:bg-[#0F172A] text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search guides, endpoints..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition shadow-sm"
            />
          </div>
        </div>

        {/* 3-Column or 2-Column Responsive Layout */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: COLLAPSIBLE SIDEBAR NAVIGATION */}
          {!isSidebarCollapsed && (
            <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 animate-fadeIn">
              <div className="flex items-center justify-between px-3 mb-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Documentation Hub
                </span>
                <button
                  onClick={() => setIsSidebarCollapsed(true)}
                  className="hidden lg:block text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition p-1 rounded-lg"
                  title="Collapse sidebar"
                >
                  <PanelLeftClose className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        soundFx.playClick();
                        setActiveNav(item.id);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Sepolia Smart Contract Quick Reference Card */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Boxes className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Sepolia Contract</span>
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div className="text-[10px] font-mono text-slate-700 dark:text-slate-300 break-all bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                  {process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || 'Pending Sepolia Deployment'}
                </div>
                <a
                  href={
                    process.env.NEXT_PUBLIC_REGISTRY_ADDRESS
                      ? `https://sepolia.etherscan.io/address/${process.env.NEXT_PUBLIC_REGISTRY_ADDRESS}`
                      : 'https://sepolia.etherscan.io'
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-blue-600 dark:text-blue-400 font-bold hover:underline inline-flex items-center gap-1 pt-0.5"
                >
                  <span>View Contract on Etherscan</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </aside>
          )}

          {/* MAIN DOCUMENTATION CONTENT */}
          <main
            className={`${
              isSidebarCollapsed
                ? isTocCollapsed
                  ? 'lg:col-span-12 max-w-4xl mx-auto'
                  : 'lg:col-span-9'
                : isTocCollapsed
                ? 'lg:col-span-9'
                : 'lg:col-span-6'
            } space-y-10 transition-all duration-200`}
          >
            {/* Header Badge & Title */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Approachable Documentation Hub</span>
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">v1.0.0 · Production Ready</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                VeriCred Guides &amp; Integration Specs
              </h1>

              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Everything you need to understand, issue, verify, and integrate tamper-proof academic credentials anchored on the Ethereum blockchain. Designed for university administrators, employers, graduates, and engineers.
              </p>
            </div>

            {/* Approachable Guide Cards */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div
                onClick={() => setActiveNav('university-guide')}
                className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600 shadow-sm transition cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2.5">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                  For Universities
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Batch issue degrees via CSV, sponsor gas via relayer, and manage faculty registries.
                </div>
              </div>

              <div
                onClick={() => setActiveNav('verifier-guide')}
                className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-600 shadow-sm transition cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                  For Verifiers &amp; Embassies
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Verify certificates in 3 seconds via QR code, dropzone, or direct hash inspector.
                </div>
              </div>

              <div
                onClick={() => setActiveNav('student-guide')}
                className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-600 shadow-sm transition cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2.5">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                  For Graduates
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Own your degree permanently, download W3C JSON-LD, and share verified proof links.
                </div>
              </div>
            </div>

            {/* SECTION 1: UNIVERSITY REGISTRAR GUIDE */}
            <div id="university-guide" className="space-y-4 pt-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  University Registrar &amp; Issuance Walkthrough
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Learn how university registrars issue tamper-proof diplomas with zero Ethereum gas costs using VeriCred&apos;s sponsored ERC-2771 meta-transaction relayer.
              </p>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block mb-1">Step 1</span>
                    <strong className="block text-slate-900 dark:text-white mb-1">Enroll Registry</strong>
                    <span className="text-slate-500 dark:text-slate-400">Institutional admins assign issuer roles to accredited registrar officers.</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block mb-1">Step 2</span>
                    <strong className="block text-slate-900 dark:text-white mb-1">Batch CSV Upload</strong>
                    <span className="text-slate-500 dark:text-slate-400">Import graduation lists with matric numbers, CGPA, degree title, and recipient email.</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block mb-1">Step 3</span>
                    <strong className="block text-slate-900 dark:text-white mb-1">Sponsored Relayer</strong>
                    <span className="text-slate-500 dark:text-slate-400">Credentials commit to Sepolia automatically with zero gas fees charged to university staff.</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-blue-900 dark:text-blue-300">
                  <span className="text-xs">Ready to try credential issuance in our sandbox?</span>
                  <Link
                    href="/credentials/new"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
                  >
                    <span>Open Issuance Sandbox</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* SECTION 2: VERIFICATION PROTOCOL */}
            <div id="verifier-guide" className="space-y-4 pt-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  4-Point Cryptographic Verification
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                VeriCred performs an instant, 4-point cryptographic audit on every diploma presented:
              </p>

              <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                    <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center text-[10px]">1</span>
                    <span>RFC 8785 Canonical Hash Check</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                    Deterministic JSON serialization guarantees that any byte alteration changes the SHA-256 digest immediately.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center text-[10px]">2</span>
                    <span>On-Chain Commitment Lookup</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                    Queries the deployed smart contract on Ethereum Sepolia to prove the hash was registered by an authorized authority.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 flex items-center justify-center text-[10px]">3</span>
                    <span>Accredited Issuer Public Key</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                    Cross-references the signing Ethereum address with the national university registry (e.g. FUD Dutse 0x15d34...A65).
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                    <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center text-[10px]">4</span>
                    <span>Lifecycle Status (Revoke/Suspend)</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                    Real-time state machine inspection verifies the certificate has not been revoked or suspended by the university senate.
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive API Playground Sandbox */}
            <div id="api-reference" className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Interactive API Gateway
                  </h2>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 font-bold">
                  LIVE REST ENGINE
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Test API endpoints directly in your browser. Send live verification requests and inspect real JSON responses.
              </p>

              <ApiPlayground />
            </div>

            {/* SECTION 3: QUICK START CODE & REPOSITORY SETUP */}
            <div id="quick-start" className="space-y-4 pt-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Quick Start &amp; Integration</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Connect your backend or student information system to verify credentials programmatically:
              </p>

              {/* cURL Snippet Box */}
              <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden font-mono text-xs shadow-md">
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950 border-b border-slate-800">
                  <span className="text-[11px] text-slate-400">cURL Example</span>
                  <button
                    onClick={() => handleCopy(curlVerification, 'curl')}
                    className="flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-white transition"
                  >
                    {copiedCode === 'curl' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-semibold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy cURL</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 text-emerald-300 overflow-x-auto text-[11px] leading-relaxed">
                  {curlVerification}
                </pre>
              </div>
            </div>
          </main>

          {/* RIGHT COLUMN: COLLAPSIBLE TABLE OF CONTENTS */}
          {!isTocCollapsed && (
            <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-24">
              <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                  <span>On This Page</span>
                  <button
                    onClick={() => setIsTocCollapsed(true)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    title="Collapse TOC"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  {[
                    { id: 'university-guide', title: '1. University Registrar Guide' },
                    { id: 'verifier-guide', title: '2. 4-Point Verification Engine' },
                    { id: 'api-reference', title: '3. Interactive REST API' },
                    { id: 'quick-start', title: '4. cURL & Code Examples' },
                  ].map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block py-1 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
                    >
                      {item.title}
                    </a>
                  ))}
                </div>
              </div>

              {/* Ready to Deploy Box */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white shadow-md space-y-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 text-white flex items-center justify-center">
                  <Rocket className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-white">Need Custom SIS Integration?</h4>
                <p className="text-xs text-blue-200 leading-relaxed">
                  Our engineering team assists universities with bespoke SIS/ERP connectors for Moodle, Canvas, and custom portals.
                </p>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-1.5 w-full py-2 px-3 rounded-xl bg-white text-blue-900 hover:bg-blue-50 text-xs font-bold transition justify-center shadow-sm"
                >
                  <span>Explore Campus Plans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </aside>
          )}
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
