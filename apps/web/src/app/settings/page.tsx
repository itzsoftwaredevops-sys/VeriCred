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
  Check,
  Camera,
  Upload,
  Trash2,
} from 'lucide-react';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = useState<string | null>(null);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('vericred_user_avatar');
      if (stored) setAvatarUrl(stored);
    }
  }, []);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Avatar file size must be under 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setAvatarUrl(base64);
      localStorage.setItem('vericred_user_avatar', base64);
      window.dispatchEvent(new Event('vericred_avatar_updated'));
      setAvatarSuccess('Avatar updated successfully.');
      setTimeout(() => setAvatarSuccess(null), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl(null);
    localStorage.removeItem('vericred_user_avatar');
    window.dispatchEvent(new Event('vericred_avatar_updated'));
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const contractAddress =
    process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || '0x0165878A594ca255338adfa4d48449f69242Eb8F';

  return (
    <AppShell
      title="Platform &amp; Account Settings"
      subtitle="Identity authorization, multi-tenant boundaries, and Ethereum cryptographic network configuration."
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Settings' }]}
    >
      <div className="max-w-4xl space-y-6 pb-12 mx-auto">
        {/* User Identity Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 pb-5 gap-4">
            <div className="flex items-center gap-4">
              {/* Interactive Avatar / Crest Frame */}
              <div className="relative group">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="User Avatar"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500 shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center font-bold text-xl border border-blue-200 dark:border-blue-800 shadow-sm">
                    {user?.firstName?.[0] || 'U'}
                    {user?.lastName?.[0] || ''}
                  </div>
                )}
                
                <label
                  htmlFor="avatar-file-input"
                  className="absolute inset-0 bg-slate-900/60 rounded-2xl flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition cursor-pointer"
                  title="Upload avatar or university crest"
                >
                  <Camera className="w-4 h-4" />
                  <span className="text-[9px] font-semibold mt-0.5">Change</span>
                </label>
                <input
                  id="avatar-file-input"
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {user?.firstName} {user?.lastName}
                  </h2>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="p-1 text-slate-400 hover:text-rose-500 transition"
                      title="Remove custom avatar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{user?.email}</span>
                  <span className="text-slate-300 dark:text-slate-700">&bull;</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    {user?.role}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-3 h-3" />
                    Domain Verified
                  </span>
                </div>
                {avatarSuccess && (
                  <p className="text-[11px] text-emerald-600 font-medium mt-1 animate-fade-in">
                    {avatarSuccess}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-rose-700 hover:text-rose-800 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 rounded-xl border border-rose-200 dark:border-rose-800 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-slate-500 font-bold text-[10px] uppercase tracking-wider block">
                User Record Identifier (UUID)
              </span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-slate-800 truncate pr-2">
                  {user?.id}
                </span>
                <button
                  type="button"
                  onClick={() => user?.id && handleCopy(user.id, 'userId')}
                  className="text-slate-400 hover:text-slate-600 flex-shrink-0 transition"
                >
                  {copiedText === 'userId' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {user?.matricNumber && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 font-bold text-[10px] uppercase tracking-wider block">
                  Matriculation / Student ID
                </span>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-800">
                    {user.matricNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(user.matricNumber || '', 'matric')}
                    className="text-slate-400 hover:text-slate-600 flex-shrink-0 transition"
                  >
                    {copiedText === 'matric' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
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
        <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Institutional Affiliation &amp; Multi-Tenant Scope
              </h3>
              <p className="text-xs text-slate-500">Authorized registrar boundary</p>
            </div>
          </div>

          {user?.institution ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 font-bold text-[10px] uppercase tracking-wider block">
                  University / College Name
                </span>
                <span className="font-bold text-slate-900 block text-sm">
                  {user.institution.name}
                </span>
                <span className="font-mono text-xs text-blue-600 font-semibold">Code: {user.institution.code}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-500 font-bold text-[10px] uppercase tracking-wider block">
                  Institution ID
                </span>
                <span className="font-mono text-slate-800 block select-all">
                  {user.institution.id}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-900">
              <span className="font-bold block mb-1">Global Super Administrator Authority</span>
              Your account operates with unbounded system-wide scope across all member universities and consortium root parameters.
            </div>
          )}

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="leading-relaxed">
              <span className="font-bold">Institutional Security Policy:</span> To guarantee provenance and eliminate unauthorized minting, user roles and affiliations are cryptographically bound to your university registry. Changes require verification by the university senate or registrar.
            </div>
          </div>
        </div>

        {/* Cryptographic Security & Smart Contract Architecture */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Cryptographic Anchoring &amp; Network Parameters
              </h3>
              <p className="text-xs text-slate-500">Live consensus configuration</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="font-bold text-slate-800">
                  Target Blockchain Consensus
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Ethereum Sepolia (Chain ID: 11155111)
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1.5">
                  VeriCred Smart Contract Registry Address
                </span>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 font-mono text-xs">
                  <span className="text-slate-800 select-all truncate pr-2">
                    {contractAddress}
                  </span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(contractAddress, 'contract')}
                      className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition"
                      title="Copy Contract Address"
                    >
                      {copiedText === 'contract' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <a
                      href={`https://sepolia.etherscan.io/address/${contractAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-blue-600 transition"
                      title="View on Etherscan"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block mb-1">
                  Canonicalization Standard
                </span>
                <p className="text-slate-600 text-xs leading-relaxed">
                  RFC 8785 JSON Canonicalization Scheme (JCS) deterministically formats academic payloads before SHA-256 fingerprinting.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block mb-1">
                  ERC-2771 Gasless Relayers
                </span>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Institutional mints are dispatched server-side via trusted Ethers.js relayers, fully sponsoring gas fees for students.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3 text-xs text-blue-900">
              <ShieldCheck className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="leading-relaxed">
                <span className="font-bold">Zero-PII On-Chain Policy:</span> No student names, grades, matric numbers, or private emails are stored on the public blockchain. The smart contract holds only a 32-byte cryptographic root hash (`bytes32`), strictly compliant with GDPR and NDPR.
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
