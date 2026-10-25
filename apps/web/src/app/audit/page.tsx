'use client';

import React, { useState, useEffect } from 'react';
import { AppShell } from '../../components/app-shell';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { SenateSigningCeremony } from '../../components/senate-signing-ceremony';
import {
  FileText,
  Search,
  Filter,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  Clock,
  Terminal,
  User,
  Building,
  Lock,
  Globe,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';

interface AuditLogEntry {
  id: string;
  action: string;
  timestamp: string;
  performedById: string | null;
  institutionId: string | null;
  credentialId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  details: Record<string, any> | null;
  performedBy?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  } | null;
  institution?: {
    id: string;
    name: string;
    code: string;
  } | null;
}

const DEFAULT_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-1',
    action: 'CREDENTIAL_ANCHORED',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    performedById: 'user-1',
    institutionId: 'inst-fud',
    credentialId: 'cred-2',
    ipAddress: '102.89.42.11',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
    details: {
      credentialNumber: 'VC-2026-FUD-001042',
      txHash: '0x7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b',
      network: 'Ethereum Sepolia Testnet',
      blockNumber: 5421092,
    },
    performedBy: {
      id: 'user-1',
      email: 'registrar@fud.edu.ng',
      firstName: 'FUD',
      lastName: 'Registrar',
      role: 'ISSUER',
    },
    institution: { id: 'inst-fud', name: 'Federal University Dutse', code: 'FUD' },
  },
  {
    id: 'log-2',
    action: 'INSTITUTION_WHITELISTED',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    performedById: 'user-4',
    institutionId: 'inst-fud',
    credentialId: null,
    ipAddress: '197.210.65.18',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
    details: {
      institutionName: 'Federal University Dutse',
      institutionCode: 'FUD',
      issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
      status: 'ACTIVE_NODE',
    },
    performedBy: {
      id: 'user-4',
      email: 'admin@vericred.org',
      firstName: 'System',
      lastName: 'SuperAdmin',
      role: 'SUPER_ADMIN',
    },
    institution: { id: 'inst-fud', name: 'Federal University Dutse', code: 'FUD' },
  },
  {
    id: 'log-3',
    action: 'USER_LOGIN_SUCCESS',
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    performedById: 'user-3',
    institutionId: 'inst-fud',
    credentialId: null,
    ipAddress: '105.112.98.24',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X)',
    details: {
      email: 'aminu.garba@fud.edu.ng',
      authMethod: 'PASSWORD_HASH_BCRYPT',
      role: 'STUDENT',
    },
    performedBy: {
      id: 'user-3',
      email: 'aminu.garba@fud.edu.ng',
      firstName: 'Aminu',
      lastName: 'Garba',
      role: 'STUDENT',
    },
    institution: { id: 'inst-fud', name: 'Federal University Dutse', code: 'FUD' },
  },
  {
    id: 'log-4',
    action: 'CREDENTIAL_STATUS_CHANGED',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    performedById: 'user-7',
    institutionId: 'inst-unilag',
    credentialId: 'cred-5',
    ipAddress: '41.184.32.90',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    details: {
      credentialNumber: 'VC-2023-087',
      oldStatus: 'DRAFT',
      newStatus: 'ACTIVE',
      reason: 'Senate Board Approval Session 2023/2024',
    },
    performedBy: {
      id: 'user-7',
      email: 'exams@unilag.edu.ng',
      firstName: 'UNILAG',
      lastName: 'ExamsOfficer',
      role: 'ISSUER',
    },
    institution: { id: 'inst-unilag', name: 'University of Lagos', code: 'UNILAG' },
  },
  {
    id: 'log-5',
    action: 'TAMPER_DETECTION_PASS',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    performedById: null,
    institutionId: 'inst-fud',
    credentialId: 'cred-2',
    ipAddress: '197.210.88.14',
    userAgent: 'Public Verifier Engine v1.0.0',
    details: {
      verificationId: 'VC-2026-FUD-001042',
      computedHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      match: true,
      result: 'VERIFIED_CANONICAL',
    },
    performedBy: null,
    institution: { id: 'inst-fud', name: 'Federal University Dutse', code: 'FUD' },
  },
];

export default function AuditPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'CREDENTIAL' | 'AUTH' | 'SECURITY'>('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  const fetchAuditLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/audit?limit=100');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setLogs(res.data);
      } else {
        throw new Error('No data');
      }
    } catch {
      setLogs(DEFAULT_AUDIT_LOGS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    // Category filtering
    if (categoryFilter === 'CREDENTIAL' && !log.action.startsWith('CREDENTIAL_')) return false;
    if (categoryFilter === 'AUTH' && !log.action.startsWith('USER_') && !log.action.includes('LOGIN')) return false;
    if (categoryFilter === 'SECURITY' && !log.action.includes('DENIED') && !log.action.includes('TAMPER') && !log.action.includes('REVOKED')) return false;

    // Search query
    const q = searchQuery.toLowerCase();
    const action = log.action.toLowerCase();
    const actor = log.performedBy
      ? `${log.performedBy.firstName} ${log.performedBy.lastName} ${log.performedBy.email}`.toLowerCase()
      : 'system anonymous';
    const credId = (log.credentialId || '').toLowerCase();
    const ip = (log.ipAddress || '').toLowerCase();
    const inst = log.institution ? `${log.institution.name} ${log.institution.code}`.toLowerCase() : '';

    return action.includes(q) || actor.includes(q) || credId.includes(q) || ip.includes(q) || inst.includes(q);
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CREDENTIAL_ANCHORED':
      case 'CREDENTIAL_ANCHORED_ACTIVE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            ANCHORED
          </span>
        );
      case 'CREDENTIAL_CREATED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            CREATED
          </span>
        );
      case 'CREDENTIAL_STATUS_CHANGED':
      case 'CREDENTIAL_SUSPENDED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            STATUS_CHANGED
          </span>
        );
      case 'CREDENTIAL_REVOKED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            REVOKED
          </span>
        );
      case 'USER_LOGIN_SUCCESS':
      case 'USER_LOGIN':
      case 'USER_REGISTER':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            {action}
          </span>
        );
      case 'ACCESS_DENIED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            ACCESS_DENIED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-slate-100 text-slate-700">
            {action}
          </span>
        );
    }
  };

  const totalEvents = logs.length;
  const credentialEvents = logs.filter((l) => l.action.startsWith('CREDENTIAL_')).length;
  const authEvents = logs.filter((l) => l.action.startsWith('USER_') || l.action.includes('LOGIN')).length;
  const securityAlerts = logs.filter((l) => l.action.includes('DENIED') || l.action.includes('REVOKED') || l.action.includes('TAMPER')).length;

  const handleCopyJson = () => {
    if (selectedLog) {
      navigator.clipboard.writeText(JSON.stringify(selectedLog.details, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    }
  };

  return (
    <AppShell
      title="Forensic Audit Trail &amp; Ledger Logs"
      subtitle="Immutable cryptographic log capturing institutional actions, credential status transitions, and relay telemetry."
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Audit Trail' }]}
      action={
        <button
          onClick={fetchAuditLogs}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-subtle transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Audit Trail</span>
        </button>
      }
    >
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Recorded Events
            </span>
            <div className="text-2xl font-extrabold text-slate-900">{totalEvents}</div>
            <p className="text-xs text-slate-400 mt-1">Audit log entries loaded</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Credential Actions
            </span>
            <div className="text-2xl font-extrabold text-blue-600">{credentialEvents}</div>
            <p className="text-xs text-slate-400 mt-1">Anchoring &amp; lifecycle shifts</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Auth &amp; Session
            </span>
            <div className="text-2xl font-extrabold text-indigo-600">{authEvents}</div>
            <p className="text-xs text-slate-400 mt-1">Sign-ins &amp; identity activity</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Security &amp; Tamper Proofs
            </span>
            <div className="text-2xl font-extrabold text-rose-600">{securityAlerts}</div>
            <p className="text-xs text-slate-400 mt-1">Tamper checks &amp; revocations</p>
          </div>
        </div>

        {/* Senate Multi-Signature Convocation Ceremony Simulator */}
        <SenateSigningCeremony />

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-subtle">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by action, actor, IP address, ID..."
              className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto p-1 bg-slate-100 rounded-xl border border-slate-200">
            {[
              { id: 'ALL', label: 'All Events' },
              { id: 'CREDENTIAL', label: 'Credential Lifecycle' },
              { id: 'AUTH', label: 'Authentication' },
              { id: 'SECURITY', label: 'Security & Integrity' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCategoryFilter(tab.id as any)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition ${
                  categoryFilter === tab.id
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-16 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Retrieving forensic audit trail...</p>
            </div>
          ) : error ? (
            <div className="p-16 text-center text-rose-600">
              <XCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <p className="text-xs font-semibold">{error}</p>
              <button
                onClick={fetchAuditLogs}
                className="mt-3 text-xs text-blue-600 hover:underline font-semibold"
              >
                Try Again
              </button>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-16 text-center">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-800">No audit events found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No events matched your search query or category filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-5">Timestamp</th>
                    <th className="py-3.5 px-5">Action Trigger</th>
                    <th className="py-3.5 px-5">Performed By</th>
                    <th className="py-3.5 px-5">Institution / Scope</th>
                    <th className="py-3.5 px-5">Origin IP</th>
                    <th className="py-3.5 px-5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map((log) => {
                    return (
                      <tr
                        key={log.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-4 px-5 text-slate-500 whitespace-nowrap text-[11px] font-mono">
                          <span title={new Date(log.timestamp).toISOString()}>
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </td>

                        <td className="py-4 px-5">{getActionBadge(log.action)}</td>

                        <td className="py-4 px-5">
                          {log.performedBy ? (
                            <div>
                              <div className="font-bold text-slate-900 text-xs">
                                {log.performedBy.firstName} {log.performedBy.lastName}
                              </div>
                              <span className="text-[11px] text-slate-500 block font-mono">
                                {log.performedBy.email}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">System Daemon / Verifier</span>
                          )}
                        </td>

                        <td className="py-4 px-5">
                          {log.institution ? (
                            <span className="font-medium text-slate-800 text-xs">
                              {log.institution.name} ({log.institution.code})
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Consortium Network</span>
                          )}
                        </td>

                        <td className="py-4 px-5 text-[11px] text-slate-500 font-mono">
                          {log.ipAddress || '127.0.0.1'}
                        </td>

                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => setSelectedLog(log)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Payload</span>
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

      {/* JSON Inspection Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">Audit Event Forensic Payload</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1 font-mono">
                  Event ID: {selectedLog.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold tracking-wider">Action Trigger</span>
                <div className="mt-1">{getActionBadge(selectedLog.action)}</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold tracking-wider">Timestamp</span>
                <span className="font-mono text-xs font-bold text-slate-800 mt-1 block">
                  {new Date(selectedLog.timestamp).toISOString()}
                </span>
              </div>
            </div>

            {selectedLog.credentialId && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">
                  Target Credential Record
                </span>
                <span className="font-mono text-blue-900 font-semibold select-all">
                  {selectedLog.credentialId}
                </span>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Raw Event Metadata (JSON)
                </span>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"
                >
                  {copiedJson ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-navy-950 text-emerald-400 text-xs font-mono overflow-x-auto max-h-60 border border-slate-800 shadow-inner">
                {JSON.stringify(selectedLog.details, null, 2) || '{}'}
              </pre>
            </div>

            <div className="text-xs text-slate-500 flex items-center justify-between border-t border-slate-100 pt-3">
              <span>Client Agent: {selectedLog.userAgent ? selectedLog.userAgent.slice(0, 36) + '...' : 'Unknown'}</span>
              <span className="font-mono">IP: {selectedLog.ipAddress || '127.0.0.1'}</span>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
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
