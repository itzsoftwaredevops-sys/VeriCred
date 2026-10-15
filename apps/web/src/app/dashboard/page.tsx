'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../lib/auth-context';
import { apiClient } from '../../lib/api';
import { AppShell } from '../../components/app-shell';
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
  Clock,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    drafts: 0,
    suspended: 0,
    revoked: 0,
  });
  const [credentials, setCredentials] = useState<any[]>([]);
  const [recentAudit, setRecentAudit] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch real aggregated stats
      try {
        const statsRes = await apiClient.get('/credentials/stats');
        setStats(statsRes.data);
      } catch {
        // Fallback calculation if stats endpoint unavailable
      }

      // 2. Fetch recent credentials
      const credsRes = await apiClient.get('/credentials', { params: { limit: 8 } });
      setCredentials(credsRes.data.data || []);

      // 3. If admin, fetch recent audit events
      if (user?.role === 'SUPER_ADMIN' || user?.role === 'INSTITUTION_ADMIN') {
        try {
          const auditRes = await apiClient.get('/audit', { params: { limit: 5 } });
          setRecentAudit(auditRes.data || []);
        } catch {
          // Audit not accessible for this role
        }
      }
    } catch {
      setMessage({ text: 'Failed to synchronize live dashboard data from API.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [authLoading, isAuthenticated, router, loadDashboardData]);

  // Blockchain Anchoring Action
  const handleAnchor = async (id: string) => {
    setActionLoadingId(id);
    setMessage(null);
    try {
      const { data } = await apiClient.post(`/credentials/${id}/anchor`);
      setMessage({
        text: `Credential ${data.credential.credentialNumber} anchored to Ethereum blockchain! Tx: ${data.credential.txHash?.slice(0, 10)}...`,
        type: 'success',
      });
      loadDashboardData();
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
  const handleViewQr = async (id: string) => {
    setActionLoadingId(id);
    setMessage(null);
    try {
      const { data } = await apiClient.get(`/credentials/${id}/qr`);
      const targetCred = credentials.find((c) => c.id === id);
      setQrModalData({
        qrDataUrl: data.qrDataUrl,
        verificationUrl: data.verificationUrl,
        credentialNumber: targetCred?.credentialNumber || 'VC-CREDENTIAL',
        recipientName: targetCred?.recipientName || 'Graduate',
      });
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Failed to fetch verification QR code.',
        type: 'error',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  // Status Change Submit
  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalData) return;

    if (
      (statusModalData.targetStatus === 'SUSPENDED' || statusModalData.targetStatus === 'REVOKED') &&
      !statusModalData.reason.trim()
    ) {
      setMessage({ text: 'Justification reason is required for status mutations.', type: 'error' });
      return;
    }

    setActionLoadingId(statusModalData.id);
    try {
      await apiClient.patch(`/credentials/${statusModalData.id}/status`, {
        status: statusModalData.targetStatus,
        reason: statusModalData.reason.trim(),
      });
      setMessage({
        text: `Credential status updated to ${statusModalData.targetStatus}.`,
        type: 'success',
      });
      setStatusModalData(null);
      loadDashboardData();
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Failed to update credential status.',
        type: 'error',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Active
          </span>
        );
      case 'DRAFT':
        return (
          <span className="inline-flex items-center text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            <Clock className="w-3 h-3 mr-1" />
            Draft
          </span>
        );
      case 'ANCHORING_PENDING':
        return (
          <span className="inline-flex items-center text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 animate-pulse">
            <RotateCw className="w-3 h-3 mr-1 animate-spin" />
            Anchoring
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="inline-flex items-center text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Suspended
          </span>
        );
      case 'REVOKED':
        return (
          <span className="inline-flex items-center text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-800">
            <XCircle className="w-3 h-3 mr-1" />
            Revoked
          </span>
        );
      default:
        return <span className="text-[10px] text-slate-500 font-mono">{status}</span>;
    }
  };

  const isIssuerOrAdmin =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'INSTITUTION_ADMIN' ||
    user?.role === 'ISSUER';

  return (
    <AppShell
      title={user?.role === 'STUDENT' ? 'Student Credential Vault' : 'Institutional Operations Overview'}
      subtitle={
        user?.institution
          ? `${user.institution.name} (${user.institution.code}) — Operational Dashboard`
          : 'VeriCred Global Platform Management'
      }
      breadcrumbs={[{ label: 'Dashboard' }]}
      action={
        isIssuerOrAdmin ? (
          <Link
            href="/credentials/new"
            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Issue Credential</span>
          </Link>
        ) : undefined
      }
    >
      {/* Alert Banner */}
      {message && (
        <div
          className={`mb-6 p-4 rounded-xl border text-xs flex items-start justify-between space-x-3 ${
            message.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
          <button
            onClick={() => setMessage(null)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            &times;
          </button>
        </div>
      )}

      {/* OPERATIONAL METRICS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Total Records</span>
            <Award className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</div>
          <span className="text-[10px] text-slate-400 mt-1 block">Registered in database</span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-emerald-600">Active (Anchored)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{stats.active}</div>
          <span className="text-[10px] text-slate-400 mt-1 block">Live on Sepolia testnet</span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Pending Drafts</span>
            <Clock className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{stats.drafts}</div>
          <span className="text-[10px] text-slate-400 mt-1 block">Awaiting blockchain relay</span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-amber-600">Suspended</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{stats.suspended}</div>
          <span className="text-[10px] text-slate-400 mt-1 block">Under academic inquiry</span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-red-600">Revoked</span>
            <XCircle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{stats.revoked}</div>
          <span className="text-[10px] text-slate-400 mt-1 block">Permanently invalidated</span>
        </div>
      </div>

      {/* QUICK ACTIONS & SEPOLIA PROVENANCE CARD */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-2 p-6 rounded-2xl bg-gradient-to-r from-blue-900 to-slate-900 text-white shadow-sm flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-200 text-[11px] font-semibold mb-3 border border-blue-400/30">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
              <span>Network State: Ethereum Sepolia Testnet</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-1">
              Cryptographic Provenance &amp; Relayer Active
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xl mb-4">
              Credentials drafted by accredited institutions receive an RFC 8785 canonical fingerprint and are automatically broadcast to the <code className="text-blue-300">VeriCredRegistry.sol</code> smart contract on Ethereum Sepolia.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-mono pt-3 border-t border-white/10">
            <span className="text-slate-400">Chain ID: <strong className="text-white">11155111</strong></span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-400">Standard: <strong className="text-white">RFC 8785 + SHA-256</strong></span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-400">PII On-Chain: <strong className="text-emerald-400">ZERO</strong></span>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
              Quick Operations
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Direct access to primary administrative and verification flows.
            </p>
            <div className="space-y-2">
              <Link
                href="/verify"
                className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
              >
                <div className="flex items-center space-x-2">
                  <Search className="w-4 h-4 text-blue-600" />
                  <span>Public 4-Point Verifier</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/credentials"
                className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
              >
                <div className="flex items-center space-x-2">
                  <Award className="w-4 h-4 text-purple-600" />
                  <span>Browse All Credentials</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          </div>
          <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
            Role: <strong className="text-slate-700 dark:text-slate-300">{user?.role}</strong>
          </div>
        </div>
      </div>

      {/* CREDENTIALS DATA TABLE */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm mb-8 overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Academic Credentials
            </h3>
            <p className="text-xs text-slate-500">
              {user?.role === 'STUDENT'
                ? 'Your personal academic credentials issued by your university'
                : 'Credentials issued within your authorized institutional boundary'}
            </p>
          </div>
          <Link
            href="/credentials"
            className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center"
          >
            <span>View All Records</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-slate-400 text-xs flex flex-col items-center">
            <RotateCw className="w-6 h-6 animate-spin text-blue-600 mb-2" />
            <span>Loading credentials from database...</span>
          </div>
        ) : credentials.length === 0 ? (
          <div className="py-16 text-center px-4">
            <Award className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
              No Credentials Found
            </h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
              {user?.role === 'STUDENT'
                ? 'No credentials have been linked to your student account yet. Contact your university registrar.'
                : 'No credentials have been drafted yet. Click Issue Credential to create your first verifiable degree.'}
            </p>
            {isIssuerOrAdmin && (
              <Link
                href="/credentials/new"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 shadow-sm transition"
              >
                <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                Draft First Credential
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider text-[10px] font-semibold border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Certificate ID &amp; Degree</th>
                  <th className="py-3 px-4">Graduate / Matric</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Fingerprint (SHA-256)</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {credentials.map((cred) => (
                  <tr
                    key={cred.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                  >
                    <td className="py-3 px-4">
                      <Link
                        href={`/credentials/${cred.id}`}
                        className="font-semibold text-slate-900 dark:text-white hover:text-blue-600 block text-xs"
                      >
                        {cred.title}
                      </Link>
                      <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400">
                        {cred.credentialNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {cred.recipientName}
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">
                        {cred.recipientMatric}
                      </span>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(cred.status)}</td>
                    <td className="py-3 px-4 font-mono text-[10px] text-slate-500">
                      <span className="truncate max-w-[140px] block" title={cred.canonicalHash}>
                        {cred.canonicalHash?.slice(0, 14)}...
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        {/* Anchor button for drafts */}
                        {cred.status === 'DRAFT' && isIssuerOrAdmin && (
                          <button
                            onClick={() => handleAnchor(cred.id)}
                            disabled={actionLoadingId === cred.id}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded text-[11px] font-semibold transition flex items-center space-x-1"
                            title="Broadcast to Ethereum Sepolia"
                          >
                            {actionLoadingId === cred.id ? (
                              <RotateCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <span>Anchor</span>
                            )}
                          </button>
                        )}

                        {/* View QR Code */}
                        <button
                          onClick={() => handleViewQr(cred.id)}
                          disabled={actionLoadingId === cred.id}
                          className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded transition"
                          title="View Verification QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>

                        {/* Lifecycle Status mutation modal trigger */}
                        {isIssuerOrAdmin && cred.status === 'ACTIVE' && (
                          <button
                            onClick={() =>
                              setStatusModalData({
                                id: cred.id,
                                currentStatus: cred.status,
                                targetStatus: 'SUSPENDED',
                                reason: '',
                              })
                            }
                            className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded transition"
                            title="Suspend Credential"
                          >
                            <AlertTriangle className="w-4 h-4" />
                          </button>
                        )}

                        {/* View Detail Link */}
                        <Link
                          href={`/credentials/${cred.id}`}
                          className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded transition"
                          title="View Official Diploma"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RECENT AUDIT LOGS (If Admin) */}
      {(user?.role === 'SUPER_ADMIN' || user?.role === 'INSTITUTION_ADMIN') && recentAudit.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Recent Forensic Audit Trail</span>
            </h3>
            <Link href="/audit" className="text-xs font-semibold text-blue-600 hover:underline">
              View Complete Audit Log &rarr;
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {recentAudit.map((log: any) => (
              <div
                key={log.id}
                className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between"
              >
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold">
                    {log.action}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 truncate max-w-xs sm:max-w-md">
                    {log.performedBy ? `${log.performedBy.firstName} ${log.performedBy.lastName}` : 'System'} &mdash;{' '}
                    {log.details?.reason || log.details?.credentialNumber || 'Operational action'}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QR MODAL */}
      {qrModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 text-center shadow-xl border border-slate-200 dark:border-slate-800">
            <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Verification QR Code
            </h4>
            <p className="text-xs text-slate-500 mb-4 font-mono">
              {qrModalData.credentialNumber}
            </p>

            <div className="bg-white p-4 rounded-xl border border-slate-200 inline-block mb-4 shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrModalData.qrDataUrl}
                alt="Verification QR Code"
                className="w-48 h-48 mx-auto"
              />
            </div>

            <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
              Scan with any mobile camera to verify this credential across all 4 cryptographic points. Zero student PII is embedded in this code.
            </p>

            <div className="flex space-x-2">
              <a
                href={qrModalData.verificationUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition"
              >
                Open Verification
              </a>
              <button
                onClick={() => setQrModalData(null)}
                className="py-2 px-4 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATUS CHANGE MODAL */}
      {statusModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 dark:border-slate-800">
            <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Update Credential Lifecycle Status
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              State transitions are synchronized on-chain to the Ethereum Sepolia smart contract and logged in the forensic audit trail.
            </p>

            <form onSubmit={handleStatusSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Status
                </label>
                <select
                  value={statusModalData.targetStatus}
                  onChange={(e) =>
                    setStatusModalData({
                      ...statusModalData,
                      targetStatus: e.target.value as any,
                    })
                  }
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="ACTIVE">ACTIVE (Reactivate)</option>
                  <option value="SUSPENDED">SUSPENDED (Temporary Hold)</option>
                  <option value="REVOKED">REVOKED (Permanent Invalidation)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mandatory Justification Reason *
                </label>
                <textarea
                  required
                  rows={3}
                  value={statusModalData.reason}
                  onChange={(e) =>
                    setStatusModalData({ ...statusModalData, reason: e.target.value })
                  }
                  placeholder="e.g. Under disciplinary review regarding examination clearance..."
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStatusModalData(null)}
                  className="py-2 px-3 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoadingId === statusModalData.id}
                  className="py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
                >
                  {actionLoadingId === statusModalData.id ? 'Submitting to Chain...' : 'Apply Status Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
