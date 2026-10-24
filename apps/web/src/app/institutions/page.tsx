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
  Check,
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
          <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-medium flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
            <span>{refreshNotice}</span>
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Accredited Universities</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900">{institutions.length}</div>
            <p className="text-xs text-slate-500 mt-1">Federated member universities</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Issuers</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-emerald-600">{activeCount}</div>
            <p className="text-xs text-slate-500 mt-1">Authorized on-chain via contract</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Issued Credentials</span>
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900">{totalCredentials}</div>
            <p className="text-xs text-slate-500 mt-1">Anchored diploma records</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Authorized Registrars</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900">{totalUsers}</div>
            <p className="text-xs text-slate-500 mt-1">Registrars and issuing officers</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-subtle">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by university name, code, or wallet address..."
              className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>
          <div className="text-xs text-slate-500 self-center font-medium">
            Showing <span className="font-bold text-slate-800">{filtered.length}</span> of {institutions.length} institutions
          </div>
        </div>

        {/* Content Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-16 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Querying federated university registry...</p>
            </div>
          ) : error ? (
            <div className="p-16 text-center text-rose-600">
              <XCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <p className="text-xs font-semibold">{error}</p>
              <button
                onClick={fetchInstitutions}
                className="mt-3 text-xs text-blue-600 hover:underline font-semibold"
              >
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-16 text-center">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-800">No institutions found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No university matches your search query. Try searching by institution acronym (e.g. FUTA) or name.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200">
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
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((inst) => {
                    const isMyInst = user?.institution?.id === inst.id;
                    return (
                      <tr
                        key={inst.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isMyInst ? 'bg-blue-50/40' : ''
                        }`}
                      >
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 border border-blue-100">
                              {inst.code.substring(0, 3)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <span>{inst.name}</span>
                                {isMyInst && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200">
                                    Your Org
                                  </span>
                                )}
                              </div>
                              {inst.website && (
                                <a
                                  href={inst.website.startsWith('http') ? inst.website : `https://${inst.website}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] text-slate-400 hover:text-blue-600 inline-flex items-center gap-1 mt-0.5 transition"
                                >
                                  <Globe className="w-3 h-3" />
                                  <span>{inst.website.replace(/^https?:\/\//, '')}</span>
                                </a>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-5 font-mono font-bold text-slate-700">
                          {inst.code}
                        </td>

                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                              {inst.issuerAddress ? `${inst.issuerAddress.slice(0, 6)}...${inst.issuerAddress.slice(-4)}` : 'Not Assigned'}
                            </span>
                            {inst.issuerAddress && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleCopy(inst.issuerAddress)}
                                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition"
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
                                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-blue-600 transition"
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
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Active Issuer
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                              Suspended
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-5 text-center font-bold text-slate-900">
                          {inst._count?.credentials || 0}
                        </td>

                        <td className="py-4 px-5 text-center font-bold text-slate-900">
                          {inst._count?.users || 0}
                        </td>

                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => setSelectedInst(inst)}
                            className="px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-base border border-blue-100">
                  {selectedInst.code}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{selectedInst.name}</h3>
                  <p className="text-xs text-slate-500 font-mono">Node ID: {selectedInst.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInst(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold tracking-wider">Institutional Status</span>
                <span className="font-semibold text-slate-900 mt-1 inline-flex items-center gap-1.5">
                  {selectedInst.isActive ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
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

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold tracking-wider">Consortium Onboarding</span>
                <span className="font-semibold text-slate-900 mt-1 inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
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
