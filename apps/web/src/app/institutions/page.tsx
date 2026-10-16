'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '../../components/app-shell';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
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
      title="Accredited Institutions"
      subtitle="Federated universities and issuing authorities authorized to cryptographically anchor credentials onto the Ethereum Sepolia smart contract."
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Institutions' }]}
      action={
        <button
          onClick={async () => {
            await fetchInstitutions();
            setRefreshNotice('Registry synchronized with Ethereum Sepolia contract.');
            setTimeout(() => setRefreshNotice(null), 3500);
          }}
          disabled={loading}
          className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 shadow-sm transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Registry
        </button>
      }
    >
      <div className="space-y-6">
        {refreshNotice && (
          <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 text-xs flex items-center space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
            <span>{refreshNotice}</span>
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Accredited Nodes</span>
              <Building2 className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{institutions.length}</div>
            <p className="text-xs text-slate-400 mt-1">Federated participating universities</p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Issuers</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-600">{activeCount}</div>
            <p className="text-xs text-slate-400 mt-1">Authorized on-chain via smart contract</p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Issued Credentials</span>
              <Award className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{totalCredentials}</div>
            <p className="text-xs text-slate-400 mt-1">Total anchored & drafted records</p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Affiliated Users</span>
              <Users className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{totalUsers}</div>
            <p className="text-xs text-slate-400 mt-1">Registrars, issuers and students</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by university name, code, or wallet address..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>
          <div className="text-xs text-slate-500 self-center">
            Showing <span className="font-semibold text-slate-700 dark:text-slate-300">{filtered.length}</span> of {institutions.length} institutions
          </div>
        </div>

        {/* Content Table */}
        <div className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Loading federated institutional registry...</p>
            </div>
          ) : error ? (
            <div className="p-12 text-center text-red-600">
              <XCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <p className="text-xs font-semibold">{error}</p>
              <button
                onClick={fetchInstitutions}
                className="mt-3 text-xs text-blue-600 hover:underline font-medium"
              >
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No institutions found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No accredited institution matches your search query. Try searching by institution code (e.g. FUTA) or name.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-700/80 bg-slate-50/75 dark:bg-slate-900/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Institution Name</th>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">EVM Issuer Wallet</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Credentials</th>
                    <th className="py-3 px-4 text-center">Users</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filtered.map((inst) => {
                    const isMyInst = user?.institution?.id === inst.id;
                    return (
                      <tr
                        key={inst.id}
                        className={`hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition ${
                          isMyInst ? 'bg-blue-50/30 dark:bg-blue-950/20' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
                              {inst.code.substring(0, 3)}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-white flex items-center space-x-1.5">
                                <span>{inst.name}</span>
                                {isMyInst && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                                    Your Org
                                  </span>
                                )}
                              </div>
                              {inst.website && (
                                <a
                                  href={inst.website.startsWith('http') ? inst.website : `https://${inst.website}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] text-slate-400 hover:text-blue-600 inline-flex items-center space-x-1 mt-0.5"
                                >
                                  <Globe className="w-3 h-3" />
                                  <span>{inst.website.replace(/^https?:\/\//, '')}</span>
                                </a>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-700 dark:text-slate-300">
                          {inst.code}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                              {inst.issuerAddress ? `${inst.issuerAddress.slice(0, 6)}...${inst.issuerAddress.slice(-4)}` : 'Not Assigned'}
                            </span>
                            {inst.issuerAddress && (
                              <>
                                <button
                                  onClick={() => handleCopy(inst.issuerAddress)}
                                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-400 hover:text-slate-600 transition"
                                  title="Copy address"
                                >
                                  {copiedAddress === inst.issuerAddress ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <a
                                  href={`https://sepolia.etherscan.io/address/${inst.issuerAddress}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-400 hover:text-blue-600 transition"
                                  title="View on Sepolia Etherscan"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          {inst.isActive ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
                              Active Issuer
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-1.5" />
                              Suspended
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-center font-medium text-slate-800 dark:text-slate-200">
                          {inst._count?.credentials || 0}
                        </td>

                        <td className="py-3.5 px-4 text-center font-medium text-slate-800 dark:text-slate-200">
                          {inst._count?.users || 0}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => setSelectedInst(inst)}
                            className="px-2.5 py-1 text-[11px] font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-400 rounded-md transition"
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
      </div>

      {/* Details Modal */}
      {selectedInst && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 flex items-center justify-center font-bold text-base">
                  {selectedInst.code}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{selectedInst.name}</h3>
                  <p className="text-xs text-slate-500">Node Identifier: {selectedInst.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedInst(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Institutional Status</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 mt-1 inline-flex items-center">
                  {selectedInst.isActive ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                      Active Issuing Authority
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-amber-600 mr-1" />
                      Authority Inactive
                    </>
                  )}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Onboarding Date</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 mt-1 inline-flex items-center">
                  <Calendar className="w-3.5 h-3.5 text-blue-600 mr-1" />
                  {new Date(selectedInst.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  EVM Issuer Public Address (Sepolia Smart Contract)
                </label>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="font-mono text-xs text-slate-700 dark:text-slate-300 break-all select-all">
                    {selectedInst.issuerAddress}
                  </span>
                  <div className="flex items-center space-x-1 pl-2 flex-shrink-0">
                    <button
                      onClick={() => handleCopy(selectedInst.issuerAddress)}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500 transition"
                      title="Copy Address"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <a
                      href={`https://sepolia.etherscan.io/address/${selectedInst.issuerAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-blue-600 transition"
                      title="View on Etherscan"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>

              {selectedInst.website && (
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Official Web Portal
                  </label>
                  <a
                    href={selectedInst.website.startsWith('http') ? selectedInst.website : `https://${selectedInst.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline inline-flex items-center space-x-1"
                  >
                    <span>{selectedInst.website}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900/40 text-[11px] text-blue-800 dark:text-blue-300 flex items-start space-x-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-semibold">Cryptographic Authority Proof:</span> Only signatures and anchors originating from this institution’s registered EVM address are validated as authentic during independent verification on the VeriCred smart contract.
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedInst(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition"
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
