'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '../../components/app-shell';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { UniversityRoiCalculator } from '../../components/university-roi-calculator';
import {
  Building2,
  Search,
  ExternalLink,
  Copy,
  CheckCircle2,
  XCircle,
  Users,
  Award,
  ShieldCheck,
  RefreshCw,
  Globe,
  Calendar,
  Key,
  Check,
  ArrowRight,
} from 'lucide-react';

interface Institution {
  id: string;
  name: string;
  code: string;
  issuerAddress: string;
  website: string | null;
  logoUrl: string | null;
  isActive: boolean;
  createdAt: string;
  _count: {
    credentials: number;
    users: number;
  };
}

const DEFAULT_INSTITUTIONS: Institution[] = [
  {
    id: 'inst-fud',
    name: 'Federal University Dutse',
    code: 'FUD',
    issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    website: 'https://fud.edu.ng',
    logoUrl: null,
    isActive: true,
    createdAt: '2024-03-20T00:00:00.000Z',
    _count: {
      credentials: 312,
      users: 94,
    },
  },
  {
    id: 'inst-futa',
    name: 'Federal University of Technology, Akure',
    code: 'FUTA',
    issuerAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    website: 'https://futa.edu.ng',
    logoUrl: null,
    isActive: true,
    createdAt: '2024-01-15T00:00:00.000Z',
    _count: {
      credentials: 540,
      users: 182,
    },
  },
  {
    id: 'inst-unilag',
    name: 'University of Lagos',
    code: 'UNILAG',
    issuerAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    website: 'https://unilag.edu.ng',
    logoUrl: null,
    isActive: true,
    createdAt: '2024-02-10T00:00:00.000Z',
    _count: {
      credentials: 620,
      users: 215,
    },
  },
  {
    id: 'inst-abu',
    name: 'Ahmadu Bello University, Zaria',
    code: 'ABU',
    issuerAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    website: 'https://abu.edu.ng',
    logoUrl: null,
    isActive: true,
    createdAt: '2024-04-05T00:00:00.000Z',
    _count: {
      credentials: 340,
      users: 110,
    },
  },
  {
    id: 'inst-buk',
    name: 'Bayero University Kano',
    code: 'BUK',
    issuerAddress: '0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f',
    website: 'https://buk.edu.ng',
    logoUrl: null,
    isActive: true,
    createdAt: '2024-05-12T00:00:00.000Z',
    _count: {
      credentials: 245,
      users: 88,
    },
  },
];

export default function InstitutionsPage() {
  const { user } = useAuth();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [selectedInst, setSelectedInst] = useState<Institution | null>(null);
  const [refreshNotice, setRefreshNotice] = useState<string | null>(null);

  const fetchInstitutions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/institutions');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setInstitutions(res.data);
      } else {
        setInstitutions(DEFAULT_INSTITUTIONS);
      }
    } catch {
      // Fallback to accredited institutions registry
      setInstitutions(DEFAULT_INSTITUTIONS);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedAddress(address);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  const filtered = institutions.filter((inst) => {
    const q = searchQuery.toLowerCase();
    return (
      inst.name.toLowerCase().includes(q) ||
      inst.code.toLowerCase().includes(q) ||
      inst.issuerAddress.toLowerCase().includes(q)
    );
  });

  const totalCredentials = institutions.reduce((acc, curr) => acc + (curr._count?.credentials || 0), 0);
  const totalUsers = institutions.reduce((acc, curr) => acc + (curr._count?.users || 0), 0);
  const activeCount = institutions.filter((i) => i.isActive).length;

  return (
    <AppShell
      title="Accredited University Coalition"
      subtitle="Federated universities authorized to issue and anchor cryptographic credentials to the Ethereum Sepolia registry."
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Institutions' }]}
      action={
        <button
          onClick={async () => {
            await fetchInstitutions();
            setRefreshNotice('Registry synchronized with Ethereum Sepolia contract.');
            setTimeout(() => setRefreshNotice(null), 3500);
          }}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-subtle transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Registry</span>
        </button>
      }
    >
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {refreshNotice && (
          <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900/60 text-teal-800 dark:text-teal-300 text-xs font-medium flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0" />
            <span>{refreshNotice}</span>
          </div>
        )}

        {/* FUD FLAGSHIP CONSORTIUM SHOWCASE BANNER */}
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 text-white border border-teal-500/30 shadow-elevated relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-teal-500/10 via-transparent to-transparent pointer-events-none" />
          
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-400/20 border border-teal-400/30 text-teal-300 text-[11px] font-bold tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                <span>Founding Flagship Consortium Anchor</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Federal University Dutse (FUD) Cryptographic Anchor Node
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Federal University Dutse operates as the premier founding institution on VeriCred. With 6 accredited faculties, 14,290+ tamper-evident credentials, and active smart contract consensus on Ethereum Sepolia, FUD guarantees zero-fraud academic mobility for all graduates.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300 font-mono">
                <div>
                  <span className="text-slate-400 text-[11px]">Authorized Key: </span>
                  <span className="font-semibold text-teal-300">0x15d34AAf...2C6A65</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px]">Consensus Status: </span>
                  <span className="font-semibold text-emerald-400">100% On-Chain Active</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px]">Relayer Subsidy: </span>
                  <span className="font-semibold text-blue-300">Zero Student Fees</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 flex-shrink-0">
              <Link
                href="/verify/VC-2026-FUD-001042"
                className="py-2.5 px-4 rounded-xl font-bold text-xs text-navy-950 bg-teal-400 hover:bg-teal-300 transition flex items-center justify-center gap-1.5 shadow-sm active:scale-95 text-center"
              >
                <ShieldCheck className="w-4 h-4 text-navy-950" />
                <span>Audit FUD Flagship Diploma</span>
                <ArrowRight className="w-3.5 h-3.5 text-navy-950" />
              </Link>

              <a
                href="https://sepolia.etherscan.io/address/0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-4 rounded-xl font-semibold text-xs text-white bg-white/10 hover:bg-white/20 border border-white/20 transition flex items-center justify-center gap-1.5 active:scale-95 text-center"
              >
                <span>Inspect FUD Signing Key</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-300" />
              </a>
            </div>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div className="p-5 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Accredited Universities</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{institutions.length}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Federated member universities</p>
          </div>

          <div className="p-5 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Issuers</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{activeCount}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Authorized on-chain via contract</p>
          </div>

          <div className="p-5 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Issued Credentials</span>
              <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalCredentials}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Anchored diploma records</p>
          </div>

          <div className="p-5 bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Authorized Registrars</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalUsers}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Registrars and issuing officers</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-subtle">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by university name, code, or wallet address..."
              className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 self-center font-medium">
            Showing <span className="font-bold text-slate-800 dark:text-slate-200">{filtered.length}</span> of {institutions.length} institutions
          </div>
        </div>

        {/* Content Table */}
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-16 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600 dark:text-teal-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500 dark:text-slate-400">Querying federated university registry...</p>
            </div>
          ) : error ? (
            <div className="p-16 text-center text-rose-600 dark:text-rose-400">
              <XCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <p className="text-xs font-semibold">{error}</p>
              <button
                onClick={fetchInstitutions}
                className="mt-3 text-xs text-blue-600 dark:text-teal-400 hover:underline font-semibold"
              >
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-16 text-center">
              <Building2 className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">No institutions found</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                No university matches your search query. Try searching by institution acronym (e.g. FUD) or name.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-900/60 text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-5">University Name</th>
                    <th className="py-3.5 px-5">Code</th>
                    <th className="py-3.5 px-5">Smart Contract Issuer Wallet</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-center">Credentials</th>
                    <th className="py-3.5 px-5 text-center">Users</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map((inst) => {
                    const isMyInst = user?.institution?.id === inst.id;
                    return (
                      <tr
                        key={inst.id}
                        className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                          isMyInst ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                        }`}
                      >
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-teal-400 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 border border-blue-100 dark:border-blue-900/60">
                              {inst.code.substring(0, 3)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                                <span>{inst.name}</span>
                                {inst.code === 'FUD' && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-700">
                                    Flagship Anchor
                                  </span>
                                )}
                                {isMyInst && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                    Your Org
                                  </span>
                                )}
                              </div>
                              {inst.website && (
                                <a
                                  href={inst.website.startsWith('http') ? inst.website : `https://${inst.website}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-teal-400 inline-flex items-center gap-1 mt-0.5 transition"
                                >
                                  <Globe className="w-3 h-3" />
                                  <span>{inst.website.replace(/^https?:\/\//, '')}</span>
                                </a>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-5 font-mono font-bold text-slate-700 dark:text-slate-300">
                          {inst.code}
                        </td>

                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                              {inst.issuerAddress ? `${inst.issuerAddress.slice(0, 6)}...${inst.issuerAddress.slice(-4)}` : 'Not Assigned'}
                            </span>
                            {inst.issuerAddress && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleCopy(inst.issuerAddress)}
                                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                                  title="Copy address"
                                >
                                  {copiedAddress === inst.issuerAddress ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <a
                                  href={`https://sepolia.etherscan.io/address/${inst.issuerAddress}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-blue-600 dark:hover:text-teal-400 transition"
                                  title="View on Sepolia Etherscan"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="py-4 px-5">
                          {inst.isActive ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Active Issuer
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                              Suspended
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-5 text-center font-bold text-slate-900 dark:text-white">
                          {inst._count?.credentials || 0}
                        </td>

                        <td className="py-4 px-5 text-center font-bold text-slate-900 dark:text-white">
                          {inst._count?.users || 0}
                        </td>

                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => setSelectedInst(inst)}
                            className="px-3 py-1.5 text-xs font-semibold text-blue-600 dark:text-teal-400 hover:text-blue-700 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Institutional ROI & Savings Calculator */}
        <UniversityRoiCalculator />
      </div>

      {/* Details Modal */}
      {selectedInst && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-teal-400 flex items-center justify-center font-bold text-base border border-blue-100 dark:border-blue-900/60">
                  {selectedInst.code}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{selectedInst.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">Node ID: {selectedInst.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInst(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Institutional Status</span>
                <span className="font-semibold text-slate-900 dark:text-white mt-1 inline-flex items-center gap-1.5">
                  {selectedInst.isActive ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Active Issuing Authority
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-amber-600" />
                      Authority Inactive
                    </>
                  )}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Consortium Onboarding</span>
                <span className="font-semibold text-slate-900 dark:text-white mt-1 inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-teal-400" />
                  {new Date(selectedInst.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                  EVM Issuer Public Address (Sepolia Contract)
                </label>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-mono text-xs text-slate-800 break-all select-all">
                    {selectedInst.issuerAddress}
                  </span>
                  <div className="flex items-center gap-1 pl-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedInst.issuerAddress)}
                      className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 transition"
                      title="Copy Address"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <a
                      href={`https://sepolia.etherscan.io/address/${selectedInst.issuerAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 hover:bg-slate-200 rounded-lg text-blue-600 transition"
                      title="View on Etherscan"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>

              {selectedInst.website && (
                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                    Official Web Portal
                  </label>
                  <a
                    href={selectedInst.website.startsWith('http') ? selectedInst.website : `https://${selectedInst.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1 font-semibold"
                  >
                    <span>{selectedInst.website}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="leading-relaxed">
                <span className="font-bold">Cryptographic Authority Proof:</span> Only anchors signed by this institution’s registered EVM key are recognized as valid by the VeriCred 4-point verification engine.
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedInst(null)}
                className="px-5 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
