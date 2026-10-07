'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../lib/auth-context';
import { apiClient } from '../../lib/api';
import {
  Award,
  PlusCircle,
  QrCode,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCw,
  Search,
  Building,
  UserCheck,
  FileText,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [credentials, setCredentials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // QR Modal State
  const [qrModalData, setQrModalData] = useState<{
    qrDataUrl: string;
    verificationUrl: string;
    credentialNumber: string;
    recipientName: string;
  } | null>(null);

  // Status Change Modal State
  const [statusModalData, setStatusModalData] = useState<{
    id: string;
    currentStatus: string;
    targetStatus: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
    reason: string;
  } | null>(null);

  const loadCredentials = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: any = {};
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;

      const { data } = await apiClient.get('/credentials', { params });
      setCredentials(data.data || []);
    } catch {
      setMessage({ text: 'Failed to load credentials from API.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadCredentials();
    }
  }, [authLoading, isAuthenticated, router, loadCredentials]);

  // Blockchain Anchoring Action
  const handleAnchor = async (id: string) => {
    setActionLoadingId(id);
    setMessage(null);
    try {
      const { data } = await apiClient.post(`/credentials/${id}/anchor`);
      setMessage({
        text: `Credential ${data.credentialNumber} anchored to Ethereum blockchain! Tx: ${data.txHash.slice(0, 10)}...`,
        type: 'success',
      });
      loadCredentials();
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Blockchain anchoring failed. Check relayer status.',
        type: 'error',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  // View QR Code Action
  const handleShowQr = async (id: string) => {
    try {
      const { data } = await apiClient.get(`/credentials/${id}/qr`);
      const targetCred = credentials.find((c) => c.id === id);
      setQrModalData({
        qrDataUrl: data.qrDataUrl,
        verificationUrl: data.verificationUrl,
        credentialNumber: data.credentialNumber,
        recipientName: targetCred?.recipientName || 'Holder',
      });
    } catch {
      setMessage({ text: 'Failed to generate verification QR code.', type: 'error' });
    }
  };

  // Submit Lifecycle Status Change
  const handleStatusSubmit = async () => {
    if (!statusModalData) return;
    setActionLoadingId(statusModalData.id);
    setMessage(null);

    try {
      await apiClient.patch(`/credentials/${statusModalData.id}/status`, {
        status: statusModalData.targetStatus,
        reason: statusModalData.reason,
      });

      setMessage({
        text: `Credential status updated to ${statusModalData.targetStatus} successfully.`,
        type: 'success',
      });
      setStatusModalData(null);
      loadCredentials();
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Failed to update credential status.',
        type: 'error',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="flex items-center space-x-2 text-slate-500">
          <RotateCw className="w-5 h-5 animate-spin text-blue-600" />
          <span>Loading session...</span>
        </div>
      </div>
    );
  }

  const isStaff = user?.role === 'ISSUER' || user?.role === 'INSTITUTION_ADMIN' || user?.role === 'SUPER_ADMIN';

  // Calculate statistics
  const stats = {
    total: credentials.length,
    active: credentials.filter((c) => c.status === 'ACTIVE').length,
    draft: credentials.filter((c) => c.status === 'DRAFT').length,
    suspended: credentials.filter((c) => c.status === 'SUSPENDED').length,
    revoked: credentials.filter((c) => c.status === 'REVOKED').length,
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Top Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
            <Building className="w-4 h-4" />
            <span>{user?.institution?.name || 'Academic Credential Registry'} ({user?.institution?.code || user?.role})</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isStaff ? 'Institution Credential Workspace' : 'My Academic Credentials'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Logged in as <span className="font-semibold">{user?.firstName} {user?.lastName}</span> ({user?.role})
          </p>
        </div>

        {isStaff && (
          <Link
            href="/credentials/new"
            className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition shadow-sm self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4 mr-2" />
            Issue Academic Credential
          </Link>
        )}
      </div>

      {/* Alert Notifications */}
      {message && (
        <div
          className={`mb-6 p-4 rounded-lg flex items-center space-x-3 text-sm border ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900'
              : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          )}
          <span className="flex-1">{message.text}</span>
          <button
            onClick={() => setMessage(null)}
            className="text-xs font-semibold hover:opacity-75 uppercase"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900 shadow-sm">
          <div className="text-xs font-medium text-slate-500 uppercase">Total Issued</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stats.total}</div>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900 shadow-sm">
          <div className="text-xs font-medium text-emerald-600 uppercase flex items-center">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Active
          </div>
          <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">{stats.active}</div>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900 shadow-sm">
          <div className="text-xs font-medium text-amber-600 uppercase flex items-center">
            <FileText className="w-3.5 h-3.5 mr-1" /> Drafts
          </div>
          <div className="text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1">{stats.draft}</div>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900 shadow-sm">
          <div className="text-xs font-medium text-orange-600 uppercase flex items-center">
            <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Suspended
          </div>
          <div className="text-2xl font-bold text-orange-700 dark:text-orange-400 mt-1">{stats.suspended}</div>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-slate-900 shadow-sm">
          <div className="text-xs font-medium text-red-600 uppercase flex items-center">
            <XCircle className="w-3.5 h-3.5 mr-1" /> Revoked
          </div>
          <div className="text-2xl font-bold text-red-700 dark:text-red-400 mt-1">{stats.revoked}</div>
        </div>
      </div>

      {/* Credentials Table Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        {/* Table Filter Controls */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search recipient, matric, or number..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-800 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white dark:bg-slate-800 border rounded-lg focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="DRAFT">DRAFT</option>
              <option value="SUSPENDED">SUSPENDED</option>
              <option value="REVOKED">REVOKED</option>
            </select>

            <button
              onClick={() => loadCredentials()}
              className="p-2 text-slate-600 hover:text-blue-600 rounded-lg border hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Refresh credentials"
            >
              <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Credentials Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 uppercase font-semibold text-slate-500 border-b">
              <tr>
                <th className="px-4 py-3">Certificate No</th>
                <th className="px-4 py-3">Graduate / Recipient</th>
                <th className="px-4 py-3">Degree & Major</th>
                <th className="px-4 py-3">Classification</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">On-Chain Proof</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {credentials.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    <Award className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                    <span>No credentials found matching query.</span>
                  </td>
                </tr>
              ) : (
                credentials.map((cred) => {
                  const isPending = cred.status === 'ANCHORING_PENDING';
                  const isActionLoading = actionLoadingId === cred.id;

                  return (
                    <tr key={cred.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3.5 font-mono font-medium text-slate-900 dark:text-white">
                        <Link href={`/credentials/${cred.id}`} className="text-blue-600 hover:underline">
                          {cred.credentialNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white">{cred.recipientName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{cred.recipientMatric}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{cred.title}</div>
                        <div className="text-[11px] text-slate-500">{cred.major}</div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                        {cred.degreeClass}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            cred.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                              : cred.status === 'DRAFT'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                              : cred.status === 'SUSPENDED'
                              ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300'
                              : cred.status === 'REVOKED'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {cred.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {cred.txHash ? (
                          <div className="flex items-center space-x-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            <a
                              href={`https://sepolia.etherscan.io/tx/${cred.txHash}`}
                              target="_blank"
                              rel="noreferrer"
                              className="font-mono text-[11px] text-blue-600 hover:underline flex items-center"
                            >
                              <span>{cred.txHash.slice(0, 8)}...</span>
                              <ExternalLink className="w-3 h-3 ml-0.5" />
                            </a>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">Off-chain only</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        {/* Anchor Button (for Drafts) */}
                        {isStaff && cred.status === 'DRAFT' && (
                          <button
                            onClick={() => handleAnchor(cred.id)}
                            disabled={isActionLoading}
                            className="inline-flex items-center px-2 py-1 text-[11px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition disabled:opacity-50"
                            title="Anchor credential fingerprint to Ethereum Sepolia"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                            {isActionLoading ? 'Anchoring...' : 'Anchor to Sepolia'}
                          </button>
                        )}

                        {/* View QR Code */}
                        <button
                          onClick={() => handleShowQr(cred.id)}
                          className="inline-flex items-center px-2 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 rounded transition"
                          title="View verification QR code"
                        >
                          <QrCode className="w-3.5 h-3.5 mr-1 text-slate-600" />
                          QR
                        </button>

                        {/* Lifecycle Action: Suspend (for ACTIVE) */}
                        {isStaff && cred.status === 'ACTIVE' && (
                          <button
                            onClick={() =>
                              setStatusModalData({
                                id: cred.id,
                                currentStatus: cred.status,
                                targetStatus: 'SUSPENDED',
                                reason: '',
                              })
                            }
                            className="inline-flex items-center px-2 py-1 text-[11px] font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 rounded transition"
                            title="Suspend credential"
                          >
                            <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                            Suspend
                          </button>
                        )}

                        {/* Lifecycle Action: Reactivate (for SUSPENDED) */}
                        {isStaff && cred.status === 'SUSPENDED' && (
                          <button
                            onClick={() =>
                              setStatusModalData({
                                id: cred.id,
                                currentStatus: cred.status,
                                targetStatus: 'ACTIVE',
                                reason: 'Reactivated by institution panel',
                              })
                            }
                            className="inline-flex items-center px-2 py-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded transition"
                            title="Reactivate credential"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            Reactivate
                          </button>
                        )}

                        {/* Lifecycle Action: Revoke */}
                        {isStaff && (cred.status === 'ACTIVE' || cred.status === 'SUSPENDED') && (
                          <button
                            onClick={() =>
                              setStatusModalData({
                                id: cred.id,
                                currentStatus: cred.status,
                                targetStatus: 'REVOKED',
                                reason: '',
                              })
                            }
                            className="inline-flex items-center px-2 py-1 text-[11px] font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded transition"
                            title="Permanently revoke credential"
                          >
                            <ShieldAlert className="w-3.5 h-3.5 mr-1" />
                            Revoke
                          </button>
                        )}

                        {/* View Certificate */}
                        <Link
                          href={`/credentials/${cred.id}`}
                          className="inline-flex items-center px-2 py-1 text-[11px] font-medium text-slate-700 hover:text-blue-600 rounded transition"
                        >
                          Certificate
                          <ExternalLink className="w-3 h-3 ml-1" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Code Presentation Modal */}
      {qrModalData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-w-sm w-full p-6 text-center">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">
              Public Verification QR
            </h3>
            <p className="text-xs text-slate-500 mb-4 font-mono">
              {qrModalData.credentialNumber}
            </p>

            <div className="p-4 bg-white border border-slate-200 rounded-xl inline-block shadow-inner mb-4">
              <img
                src={qrModalData.qrDataUrl}
                alt="Verification QR Code"
                className="w-56 h-56 mx-auto"
              />
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
              Scan with any mobile camera to independently verify authenticity, cryptographic hash, and Sepolia blockchain proof without an account.
            </p>

            <div className="flex gap-2">
              <a
                href={qrModalData.qrDataUrl}
                download={`${qrModalData.credentialNumber}-QR.png`}
                className="flex-1 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition"
              >
                Download PNG
              </a>
              <button
                onClick={() => setQrModalData(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lifecycle Status Modification Modal */}
      {statusModalData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center space-x-3 text-slate-900 dark:text-white mb-4">
              <div
                className={`p-2 rounded-xl ${
                  statusModalData.targetStatus === 'REVOKED'
                    ? 'bg-red-100 text-red-600'
                    : 'bg-orange-100 text-orange-600'
                }`}
              >
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">
                  Confirm {statusModalData.targetStatus} Status
                </h3>
                <p className="text-xs text-slate-500">
                  {statusModalData.targetStatus === 'REVOKED'
                    ? 'Permanent action: this credential will be permanently invalidated on-chain.'
                    : 'Temporary status change: credential can be reactivated later.'}
                </p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Justification / Regulatory Reason (Required)
                </label>
                <textarea
                  rows={3}
                  value={statusModalData.reason}
                  onChange={(e) =>
                    setStatusModalData({ ...statusModalData, reason: e.target.value })
                  }
                  placeholder="e.g. Disciplinary board review completed; degree revoked due to academic misconduct."
                  className="w-full p-3 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setStatusModalData(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusSubmit}
                disabled={!statusModalData.reason || statusModalData.reason.length < 5}
                className={`px-4 py-2 text-xs font-semibold text-white rounded-lg transition disabled:opacity-50 ${
                  statusModalData.targetStatus === 'REVOKED'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-orange-600 hover:bg-orange-700'
                }`}
              >
                Confirm {statusModalData.targetStatus}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
