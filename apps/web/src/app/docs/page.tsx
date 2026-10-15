'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import {
  BookOpen,
  FileText,
  ShieldCheck,
  Building,
  GraduationCap,
  Briefcase,
  ExternalLink,
  Code2,
  Terminal,
  CheckCircle2,
  Search,
  Lock,
  ArrowRight,
  Database,
  Layers,
} from 'lucide-react';

export default function DocsPage() {
  const [activeTab, setActiveTab] = useState<'guides' | 'architecture' | 'api' | 'cli'>('guides');

  const docSections = [
    {
      title: 'Requirements Specification',
      file: 'docs/requirements.md',
      desc: 'Traceability matrix for functional requirements FR-01 through FR-18 and non-functional guarantees.',
      icon: CheckCircle2,
    },
    {
      title: 'System Architecture Specification',
      file: 'docs/architecture.md',
      desc: 'Detailed 3-tier architecture, data flow diagrams, zero-PII proofs, and backend relayer mechanics.',
      icon: Layers,
    },
    {
      title: 'PostgreSQL Database & Data Dictionary',
      file: 'docs/database.md',
      desc: 'Prisma schema models, entity-relationship diagrams, foreign keys, cascade rules, and query indexes.',
      icon: Database,
    },
    {
      title: 'REST API & Endpoint Documentation',
      file: 'docs/api.md',
      desc: 'Complete HTTP endpoints, DTO contracts, JWT bearer headers, error responses, and Swagger details.',
      icon: Code2,
    },
    {
      title: 'Security Architecture & Threat Model',
      file: 'docs/security.md',
      desc: 'STRIDE threat analysis, zero-PII guarantees, token reuse detection, rate limiting, and contract security.',
      icon: Lock,
    },
    {
      title: 'QA Testing & Tamper Verification Guide',
      file: 'docs/testing.md',
      desc: 'Comprehensive breakdown of 100 passing tests (82 API + 18 Hardhat) and tamper testing methodology.',
      icon: ShieldCheck,
    },
    {
      title: 'Production Deployment & Operations',
      file: 'docs/deployment.md',
      desc: 'Step-by-step instructions for Ethereum Sepolia, Neon PostgreSQL, Render backend, and Vercel frontend.',
      icon: Terminal,
    },
    {
      title: 'Implementation Roadmap & FYP Evolution',
      file: 'docs/roadmap.md',
      desc: 'Comparison matrix contrasting SIWES MVP deliverables with FYP thesis research deliverables across 15 phases.',
      icon: FileText,
    },
    {
      title: 'FYP Academic Research Extension',
      file: 'docs/fyp-extension.md',
      desc: 'Research specifications for W3C VCs, DIDs (did:ethr), Circom zk-SNARK circuits, and Soulbound Tokens.',
      icon: BookOpen,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicHeader />

      <main className="flex-1 py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2 block">
              Knowledge Base & Guides
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-3">
              VeriCred Documentation Hub
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Explore user guides, repository documentation, REST API specifications, and live demonstration instructions.
            </p>
          </div>

          {/* Quick Tabs */}
          <div className="flex items-center justify-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-4 mb-10 overflow-x-auto">
            <button
              onClick={() => setActiveTab('guides')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                activeTab === 'guides'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Role User Guides
            </button>
            <button
              onClick={() => setActiveTab('architecture')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                activeTab === 'architecture'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Repository Docs Index
            </button>
            <button
              onClick={() => setActiveTab('api')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                activeTab === 'api'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              REST API & Swagger
            </button>
            <button
              onClick={() => setActiveTab('cli')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                activeTab === 'cli'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              SIWES CLI Demo Guide
            </button>
          </div>

          {/* TAB 1: ROLE USER GUIDES */}
          {activeTab === 'guides' && (
            <div className="grid md:grid-cols-2 gap-8">
              {/* Institution Admin Guide */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      Institutional Administrator Guide
                    </h3>
                    <span className="text-[11px] font-semibold text-purple-600">Role: INSTITUTION_ADMIN</span>
                  </div>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Staff Management:</strong> Authorize examination officers and registrars as credential issuers within your university.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Credential Oversight:</strong> Review drafted, anchored, and suspended credentials belonging to your university.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Audit Logs:</strong> Monitor forensic audit events to inspect who created, updated, or anchored credentials.</span>
                  </li>
                </ul>
              </div>

              {/* Issuer Guide */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      Credential Issuer Guide
                    </h3>
                    <span className="text-[11px] font-semibold text-blue-600">Role: ISSUER (Registrar)</span>
                  </div>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Draft Credential:</strong> Fill recipient academic data (matric, degree, class of degree, GPA). Canonical hash is automatically computed.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Blockchain Anchoring:</strong> Click &quot;Anchor to Blockchain&quot; to relay the transaction to Ethereum Sepolia without manual gas management.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Lifecycle Mutation:</strong> Suspend or revoke credentials with mandatory justification audit notes.</span>
                  </li>
                </ul>
              </div>

              {/* Student Guide */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      Student / Graduate Guide
                    </h3>
                    <span className="text-[11px] font-semibold text-emerald-600">Role: STUDENT</span>
                  </div>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Access Diploma:</strong> View your official digital academic diploma with verified status badge.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>QR Code & Share Link:</strong> Copy your verification URL or download your high-res verification QR code for CVs and applications.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>On-Chain Inspector:</strong> Inspect transaction hash, block height, and smart contract registry proof on Sepolia Etherscan.</span>
                  </li>
                </ul>
              </div>

              {/* Public Verifier Guide */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      Public Verifier Guide
                    </h3>
                    <span className="text-[11px] font-semibold text-amber-600">Access: ZERO_AUTH (Public)</span>
                  </div>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Instant Search:</strong> Enter credential UUID, certificate number (e.g. VC-2026-FUTA-001042), or SHA-256 fingerprint.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Scan QR Code:</strong> Point your camera at a printed diploma QR code to immediately land on the 4-point verification audit report.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Detect Tampering:</strong> Receive immediate warnings if the presented diploma data deviates from the immutable blockchain commitment.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: REPOSITORY DOCS INDEX */}
          {activeTab === 'architecture' && (
            <div className="grid md:grid-cols-3 gap-6">
              {docSections.map((doc, idx) => {
                const Icon = doc.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 mb-4">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1.5">
                        {doc.title}
                      </h3>
                      <code className="text-[11px] text-blue-600 dark:text-blue-400 block mb-3 font-mono">
                        {doc.file}
                      </code>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                        {doc.desc}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
                      <span>Available in repo</span>
                      <FileText className="w-3.5 h-3.5 opacity-60" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: REST API & SWAGGER */}
          {activeTab === 'api' && (
            <div className="space-y-6">
              <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                      Interactive Swagger / OpenAPI Documentation
                    </h3>
                    <p className="text-xs text-slate-500">
                      Explore and test live REST API endpoints directly in your browser.
                    </p>
                  </div>
                  <a
                    href="http://localhost:4000/api/docs"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition"
                  >
                    <span>Open Swagger UI</span>
                    <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                  </a>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 font-mono text-xs space-y-2">
                  <div><strong className="text-blue-600">Base API URL:</strong> http://localhost:4000/api/v1</div>
                  <div><strong className="text-blue-600">Swagger URL:</strong> http://localhost:4000/api/docs</div>
                  <div><strong className="text-blue-600">Auth Header:</strong> Authorization: Bearer &lt;access_token&gt;</div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
                    Core REST Endpoint Groups
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg border bg-slate-50 dark:bg-slate-800/40">
                      <strong className="block text-slate-900 dark:text-white font-mono">/api/v1/auth/*</strong>
                      <span className="text-slate-500">register, login, refresh, logout, me</span>
                    </div>
                    <div className="p-3 rounded-lg border bg-slate-50 dark:bg-slate-800/40">
                      <strong className="block text-slate-900 dark:text-white font-mono">/api/v1/credentials/*</strong>
                      <span className="text-slate-500">create, list, getById, anchor, updateStatus, getQr</span>
                    </div>
                    <div className="p-3 rounded-lg border bg-slate-50 dark:bg-slate-800/40">
                      <strong className="block text-slate-900 dark:text-white font-mono">/api/v1/verify/*</strong>
                      <span className="text-slate-500">Public 4-point verification &amp; QR data URL generator</span>
                    </div>
                    <div className="p-3 rounded-lg border bg-slate-50 dark:bg-slate-800/40">
                      <strong className="block text-slate-900 dark:text-white font-mono">/api/v1/users/*</strong>
                      <span className="text-slate-500">User listing by institution &amp; role scoping</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CLI DEMO GUIDE */}
          {activeTab === 'cli' && (
            <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                  SIWES Defense CLI Demonstration Script
                </h3>
                <p className="text-xs text-slate-500">
                  Run our automated 6-step end-to-end simulation script in any terminal for defense presentations.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto">
                <span className="text-slate-500"># Run automated SIWES Defense CLI demonstration</span>
                <br />
                <span className="text-emerald-400">npm run demo</span>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  What the Script Demonstrates:
                </h4>
                <ol className="list-decimal list-inside space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  <li><strong>Step 1: Credential Construction:</strong> Builds a synthetic graduate record (Chinedu Adeleke, FUTA, GPA 4.85).</li>
                  <li><strong>Step 2: Deterministic Canonicalization:</strong> Executes RFC 8785 key sorting and outputs SHA-256 fingerprint H1.</li>
                  <li><strong>Step 3: Blockchain Anchoring Simulation:</strong> Broadcasts H1 to <code className="text-blue-500">VeriCredRegistry.sol</code> with zero on-chain PII.</li>
                  <li><strong>Step 4: 4-Point Verification:</strong> Audits existence, integrity, blockchain proof, and lifecycle status to yield <strong>VERIFIED</strong>.</li>
                  <li><strong>Step 5: Tamper Detection (Fraud Attempt):</strong> Simulates grade forgery (modifying degree title/GPA), recomputes H2 != H1, and proves immediate <strong>INTEGRITY_MISMATCH</strong> detection.</li>
                  <li><strong>Step 6: Smart Contract State Machine:</strong> Demonstrates transition to SUSPENDED, REACTIVATED, and permanent REVOKED states.</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
