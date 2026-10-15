'use client';

import React, { useState } from 'react';
import { AppShell } from '../../components/app-shell';
import { useAuth } from '../../lib/auth-context';
import {
  User,
  Building,
  ShieldCheck,
  Key,
  Lock,
  ExternalLink,
  Copy,
  CheckCircle2,
  AlertCircle,
  Database,
  Cpu,
  RefreshCw,
  LogOut,
  Info,
} from 'lucide-react';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const contractAddress =
    process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || '0x0165878A594ca255338adfa4d48449f69242Eb8F';

  return (
    <AppShell
      title="Platform & Account Settings"
      subtitle="Institutional identity binding, session security parameters, and cryptographic network configurations."
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Settings' }]}
    >
      <div className="max-w-4xl space-y-6">
        {/* User Identity Card */}
        <div className="bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm p-6 space-y-6">
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 flex items-center justify-center font-bold text-xl">
                {user?.firstName?.[0] || 'U'}
                {user?.lastName?.[0] || ''}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {user?.firstName} {user?.lastName}
                </h2>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs text-slate-500 font-mono">{user?.email}</span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                    {user?.role}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => logout()}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400 rounded-lg transition"
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Sign Out
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 space-y-1">
              <span className="text-slate-400 font-medium text-[10px] uppercase tracking-wider block">
                User Record Identifier (UUID)
              </span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-slate-800 dark:text-slate-200 truncate pr-2">
                  {user?.id}
                </span>
                <button
                  onClick={() => user?.id && handleCopy(user.id, 'userId')}
                  className="text-slate-400 hover:text-slate-600 flex-shrink-0"
                >
                  {copiedText === 'userId' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {user?.matricNumber && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <span className="text-slate-400 font-medium text-[10px] uppercase tracking-wider block">
                  Matriculation / Student ID
                </span>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {user.matricNumber}
                  </span>
                  <button
                    onClick={() => handleCopy(user.matricNumber || '', 'matric')}
                    className="text-slate-400 hover:text-slate-600 flex-shrink-0"
                  >
                    {copiedText === 'matric' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Institutional Affiliation & Governance Notice */}
        <div className="bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm p-6 space-y-5">
          <div className="flex items-center space-x-2">
            <Building className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Institutional Affiliation & Multi-Tenant Authority
            </h3>
          </div>

          {user?.institution ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <span className="text-slate-400 font-medium text-[10px] uppercase tracking-wider block">
                  University / College Name
                </span>
                <span className="font-bold text-slate-900 dark:text-white block text-sm">
                  {user.institution.name}
                </span>
                <span className="font-mono text-[11px] text-blue-600">Code: {user.institution.code}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <span className="text-slate-400 font-medium text-[10px] uppercase tracking-wider block">
                  Institution ID
                </span>
                <span className="font-mono text-slate-700 dark:text-slate-300 block select-all">
                  {user.institution.id}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/40 text-xs text-purple-900 dark:text-purple-300">
              <span className="font-semibold block mb-0.5">Global Super Administrator:</span>
              Your account operates with unbounded system-wide scope across all federated universities and root platform settings.
            </div>
          )}

          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-900/40 flex items-start space-x-3 text-xs text-amber-900 dark:text-amber-300">
            <Info className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="leading-relaxed">
              <span className="font-semibold">Institutional Governance Policy:</span> To guarantee academic integrity and prevent impersonation, user profile roles, academic departments, and institutional affiliations are cryptographically bound to your university’s registry. To request changes, contact your university registrar or system administrator.
            </div>
          </div>
        </div>

        {/* Cryptographic Security & Smart Contract Architecture */}
        <div className="bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm p-6 space-y-5">
          <div className="flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Cryptographic Anchoring & Network Configuration
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Target Blockchain Network
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
                  Ethereum Sepolia Testnet (Chain ID: 11155111)
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
                  VeriCred Smart Contract Registry Address
                </span>
                <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs">
                  <span className="text-slate-800 dark:text-slate-200 select-all truncate pr-2">
                    {contractAddress}
                  </span>
                  <div className="flex items-center space-x-1 flex-shrink-0">
                    <button
                      onClick={() => handleCopy(contractAddress, 'contract')}
                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-600 transition"
                      title="Copy Contract Address"
                    >
                      {copiedText === 'contract' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <a
                      href={`https://sepolia.etherscan.io/address/${contractAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-blue-600 transition"
                      title="View on Etherscan"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Canonicalization Standard
                </span>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  RFC 8785 JSON Canonicalization Scheme (JCS) deterministically formats academic payloads before SHA-256 fingerprinting.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Relayer Architecture
                </span>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Institutional transactions are signed server-side by an authorized Ethers.js relayer wallet, removing student gas fee requirements.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900/40 flex items-start space-x-2 text-xs text-blue-900 dark:text-blue-300">
              <ShieldCheck className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-semibold">Zero-PII On-Chain Guarantee:</span> No student names, matriculation numbers, emails, grades, or personal identifiers are stored on the Ethereum ledger. The smart contract holds only a 32-byte cryptographic root hash (`bytes32`), preserving strict GDPR and NDPR privacy compliance.
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
